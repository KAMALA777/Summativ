import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mammoth from 'mammoth';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY mühit dəyişəni təyin edilməyib.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const QUESTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    type: {
      type: Type.STRING,
      description:
        'Must be one of: mcq, matching, true_false, fill_blank, open_situation',
    },
    difficulty: {
      type: Type.INTEGER,
      description: 'Difficulty level from 1 to 4 (I, II, III, IV)',
    },
    standardCode: {
      type: Type.STRING,
      description: 'Azerbaijan curriculum sub-standard code, e.g. 1.1.2',
    },
    prompt: {
      type: Type.STRING,
      description: 'Question stem in fluent Azerbaijani',
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '4 or 5 options for mcq questions',
    },
    correctOptionIndex: {
      type: Type.INTEGER,
      description: '0-based index of the correct option for mcq',
    },
    matchingLeft: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          prompt: { type: Type.STRING },
        },
        required: ['id', 'prompt'],
      },
    },
    matchingRight: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          key: { type: Type.STRING },
          text: { type: Type.STRING },
        },
        required: ['key', 'text'],
      },
    },
    matchingAnswersJson: {
      type: Type.STRING,
      description:
        'JSON string mapping left id to right key for matching type, e.g. {"1":"b","2":"a","3":"c"}',
    },
    trueFalseAnswer: {
      type: Type.BOOLEAN,
    },
    trueFalseExplanation: {
      type: Type.STRING,
    },
    fillBlankText: {
      type: Type.STRING,
      description: 'Sentence containing ___ placeholders for blanks',
    },
    wordBank: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    fillBlankAnswers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    subQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    expectedAnswer: {
      type: Type.STRING,
    },
    rubricSteps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          criterion: { type: Type.STRING },
          points: { type: Type.INTEGER },
        },
        required: ['criterion', 'points'],
      },
    },
    visual: {
      type: Type.OBJECT,
      description:
        'Optional visual element (table, chart, or diagram) for data/diagram analysis questions',
      properties: {
        type: {
          type: Type.STRING,
          description: 'table, chart, or diagram',
        },
        title: { type: Type.STRING },
        headers: { type: Type.ARRAY, items: { type: Type.STRING } },
        rows: {
          type: Type.ARRAY,
          items: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        chartType: {
          type: Type.STRING,
          description: 'bar, line, or pie',
        },
        xLabel: { type: Type.STRING },
        yLabel: { type: Type.STRING },
        data: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.NUMBER },
            },
            required: ['label', 'value'],
          },
        },
        diagramKind: {
          type: Type.STRING,
          description:
            'food_pyramid, pennett_square, cell_structure, photosynthesis, or cycle_flow',
        },
        nodes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              label: { type: Type.STRING },
              sublabel: { type: Type.STRING },
            },
            required: ['id', 'label'],
          },
        },
        caption: { type: Type.STRING },
      },
    },
  },
  required: ['type', 'difficulty', 'standardCode', 'prompt'],
};

const ASSESSMENT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    sourceSummary: {
      type: Type.STRING,
      description: 'Short factual summary in Azerbaijani of the curriculum source used',
    },
    questions: {
      type: Type.ARRAY,
      items: QUESTION_SCHEMA,
    },
  },
  required: ['sourceSummary', 'questions'],
};

function sanitizeGeneratedQuestion(raw: Record<string, unknown>, idx: number, mcqOptionCount: number) {
  const validTypes = new Set(['mcq', 'matching', 'true_false', 'fill_blank', 'open_situation']);
  const qType = typeof raw.type === 'string' && validTypes.has(raw.type) ? raw.type : 'mcq';
  const rawDiff = Number(raw.difficulty);
  const difficulty = rawDiff >= 1 && rawDiff <= 4 ? Math.round(rawDiff) : ((idx % 4) + 1);

  const out: Record<string, unknown> = {
    id: `q-ai-${Date.now()}-${idx + 1}`,
    type: qType,
    difficulty,
    points: 10,
    standardCode: typeof raw.standardCode === 'string' && raw.standardCode ? raw.standardCode : '1.1.1',
    prompt: typeof raw.prompt === 'string' ? raw.prompt : 'Sual mətni',
  };

  if (qType === 'mcq') {
    const opts = Array.isArray(raw.options) ? raw.options.map(String).filter(Boolean) : [];
    while (opts.length < mcqOptionCount) {
      opts.push(`Variant ${opts.length + 1}`);
    }
    const sliced = opts.slice(0, mcqOptionCount);
    const cIdx = Number(raw.correctOptionIndex);
    out.options = sliced;
    out.correctOptionIndex = Number.isInteger(cIdx) && cIdx >= 0 && cIdx < sliced.length ? cIdx : 0;
  } else if (qType === 'matching') {
    out.matchingLeft = Array.isArray(raw.matchingLeft) && raw.matchingLeft.length > 0
      ? raw.matchingLeft
      : [
          { id: '1', prompt: 'Anlayış 1' },
          { id: '2', prompt: 'Anlayış 2' },
          { id: '3', prompt: 'Anlayış 3' },
        ];
    out.matchingRight = Array.isArray(raw.matchingRight) && raw.matchingRight.length > 0
      ? raw.matchingRight
      : [
          { key: 'a', text: 'İzah A' },
          { key: 'b', text: 'İzah B' },
          { key: 'c', text: 'İzah C' },
          { key: 'd', text: 'İzah D' },
        ];
    let parsedMap: Record<string, string> = { '1': 'a', '2': 'b', '3': 'c' };
    if (typeof raw.matchingAnswersJson === 'string') {
      try {
        const candidate = JSON.parse(raw.matchingAnswersJson);
        if (candidate && typeof candidate === 'object') {
          parsedMap = candidate;
        }
      } catch {
        // keep default
      }
    }
    out.matchingAnswers = parsedMap;
  } else if (qType === 'true_false') {
    out.trueFalseAnswer = Boolean(raw.trueFalseAnswer);
    out.trueFalseExplanation =
      typeof raw.trueFalseExplanation === 'string' ? raw.trueFalseExplanation : '';
  } else if (qType === 'fill_blank') {
    out.fillBlankText =
      typeof raw.fillBlankText === 'string' && raw.fillBlankText ? raw.fillBlankText : String(out.prompt);
    out.wordBank = Array.isArray(raw.wordBank) ? raw.wordBank.map(String) : [];
    out.fillBlankAnswers = Array.isArray(raw.fillBlankAnswers)
      ? raw.fillBlankAnswers.map(String)
      : [];
  } else if (qType === 'open_situation') {
    out.subQuestions = Array.isArray(raw.subQuestions) ? raw.subQuestions.map(String) : [];
    out.expectedAnswer =
      typeof raw.expectedAnswer === 'string' ? raw.expectedAnswer : 'Əsaslandırılmış cavab.';
    out.rubricSteps =
      Array.isArray(raw.rubricSteps) && raw.rubricSteps.length > 0
        ? raw.rubricSteps
        : [
            { criterion: 'Elmi anlayışı düzgün tətbiq edir', points: 50 },
            { criterion: 'Nəticəni düzgün əsaslandırır', points: 50 },
          ];
  }

  if (raw.visual && typeof raw.visual === 'object') {
    const v = raw.visual as Record<string, unknown>;
    if (v.type === 'table' && Array.isArray(v.headers) && Array.isArray(v.rows)) {
      out.visual = {
        type: 'table',
        title: String(v.title || 'Məlumat cədvəli'),
        headers: v.headers.map(String),
        rows: v.rows.map((r) => (Array.isArray(r) ? r.map(String) : [])),
      };
    } else if (v.type === 'chart' && Array.isArray(v.data) && v.data.length > 0) {
      const cType = v.chartType === 'line' || v.chartType === 'pie' ? v.chartType : 'bar';
      out.visual = {
        type: 'chart',
        chartType: cType,
        title: String(v.title || 'Göstərici diaqramı'),
        xLabel: String(v.xLabel || 'Kateqoriya'),
        yLabel: String(v.yLabel || 'Dəyər'),
        data: v.data.map((d: unknown) => {
          const pt = (d && typeof d === 'object' ? d : {}) as Record<string, unknown>;
          return {
            label: String(pt.label || ''),
            value: Number(pt.value) || 0,
          };
        }),
      };
    } else if (v.type === 'diagram' && Array.isArray(v.nodes) && v.nodes.length > 0) {
      const allowedKinds = new Set([
        'food_pyramid',
        'pennett_square',
        'cell_structure',
        'photosynthesis',
        'cycle_flow',
      ]);
      const dKind =
        typeof v.diagramKind === 'string' && allowedKinds.has(v.diagramKind)
          ? v.diagramKind
          : 'cycle_flow';
      out.visual = {
        type: 'diagram',
        diagramKind: dKind,
        title: String(v.title || 'Proses sxemi'),
        nodes: v.nodes.map((n: unknown, nIdx: number) => {
          const node = (n && typeof n === 'object' ? n : {}) as Record<string, unknown>;
          return {
            id: String(node.id || `n${nIdx + 1}`),
            label: String(node.label || ''),
            sublabel: node.sublabel ? String(node.sublabel) : undefined,
          };
        }),
        caption: v.caption ? String(v.caption) : undefined,
      };
    }
  }

  return out;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/extract-document', async (req, res) => {
    try {
      const { fileName, mimeType, base64Data, textContent } = req.body ?? {};
      if (typeof fileName !== 'string' || !fileName.trim()) {
        res.status(400).json({ error: 'Fayl adı təqdim edilməyib.' });
        return;
      }

      if (typeof textContent === 'string' && textContent.trim()) {
        res.json({
          fileName,
          extractedText: textContent.trim().slice(0, 45000),
        });
        return;
      }

      if (typeof base64Data !== 'string' || !base64Data) {
        res.status(400).json({ error: 'Fayl məzmunu boşdur.' });
        return;
      }

      const lower = fileName.toLowerCase();
      const buffer = Buffer.from(base64Data, 'base64');

      if (lower.endsWith('.docx')) {
        const result = await mammoth.extractRawText({ buffer });
        res.json({
          fileName,
          extractedText: (result.value || '').trim().slice(0, 45000),
        });
        return;
      }

      if (lower.endsWith('.pdf') || mimeType === 'application/pdf') {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: 'application/pdf',
                  data: base64Data,
                },
              },
              {
                text: 'Bu PDF sənədindəki bütün əsas dərs mətnini, tərifləri, faktları, düsturları və cədvəl məlumatlarını səlis Azərbaycan dilində dəqiq şəkildə çıxar. Şərh əlavə etmə, yalnız sənədin məzmununu strukturlaşdırılmış mətn kimi yaz.',
              },
            ],
          },
        });
        res.json({
          fileName,
          extractedText: (response.text || '').trim().slice(0, 45000),
        });
        return;
      }

      // Fallback plain text decode
      const decoded = buffer.toString('utf8').trim();
      res.json({
        fileName,
        extractedText: decoded.slice(0, 45000),
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Sənəd emalı zamanı xəta baş verdi.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/generate-assessment', async (req, res) => {
    try {
      const { config, builtinContext } = req.body ?? {};
      if (!config || typeof config !== 'object') {
        res.status(400).json({ error: 'Parametrlər göndərilməyib.' });
        return;
      }

      const grade = Number(config.grade) || 6;
      const subject = String(config.customSubject || config.subject || 'Təbiət').trim();
      const kind = config.kind === 'BSQ' ? 'BSQ' : 'KSQ';
      const questionCount = Math.max(1, Math.min(30, Number(config.questionCount) || 10));
      const mcqOptionCount = config.mcqOptionCount === 5 ? 5 : 4;
      const enabledTypes = Array.isArray(config.enabledTypes) && config.enabledTypes.length > 0
        ? config.enabledTypes
        : ['mcq', 'matching', 'true_false', 'fill_blank', 'open_situation'];
      const includeVisuals = Boolean(config.includeVisuals);

      const sourceInstruction =
        config.sourceMode === 'document' && config.documentText
          ? `Yalnız müəllimin yüklədiyi aşağıdakı sənəd mətni əsasında suallar qur:\n"""\n${String(
              config.documentText
            ).slice(0, 28000)}\n"""`
          : config.sourceMode === 'builtin' && builtinContext
          ? `Daxili kurikulum mənbə xülasəsinə əsaslan:\n"""\n${String(builtinContext)}\n"""`
          : `Azərbaycan Respublikasının ümumtəhsil kurikulum standartlarına və elmi faktlara əsaslan. Mövzu / alt-standart fokusu: ${
              config.topicFocus || config.unitTitle || subject
            }`;

      const diffInstruction =
        config.difficultyMode !== 'mixed'
          ? `Bütün suallar ${config.difficultyMode}-ci çətinlik səviyyəsində olsun.`
          : `Çətinlik paylanması: I səviyyə ~${config.difficultyDistribution?.level1 ?? 20}%, II səviyyə ~${config.difficultyDistribution?.level2 ?? 30}%, III səviyyə ~${config.difficultyDistribution?.level3 ?? 30}%, IV səviyyə ~${config.difficultyDistribution?.level4 ?? 20}%.`;

      const visualInstruction = includeVisuals
        ? 'Sualların ən azı 2-3-nə (xüsusilə Açıq/Situasiya və ya Təhlil suallarına) mütləq "visual" obyekti əlavə et: real rəqəmlərlə strukturlaşdırılmış cədvəl ("table"), qrafik/diaqram ("chart": bar, line və ya pie) və ya proses sxemi ("diagram": photosynthesis, food_pyramid, pennett_square, cell_structure, cycle_flow).'
        : 'Vizual əlavələr tələb olunmur (visual sahəsini boş saxla).';

      const prompt = `Sən Azərbaycan Respublikasının Təhsil İnstitutu standartlarına uyğun peşəkar metodist və fənn müəllimisən.
Tapşırıq: ${grade}-ci sinif "${subject}" fənni üzrə ${kind} №${config.assessmentNumber || 1} (${
        config.semester || 'I yarımil'
      }, Bölmə: "${config.unitTitle || 'Ümumi'}") üçün tam ${questionCount} sualdan ibarət summativ qiymətləndirmə hazırla.

Mənbə təlimatı:
${sourceInstruction}

Texniki tələblər:
1. Dəqiq ${questionCount} ədəd sual yarat.
2. Yalnız bu sual tiplərindən istifadə et: ${enabledTypes.join(', ')}.
3. Qapalı testlərdə (mcq) dəqiq ${mcqOptionCount} variant (options massivində ${mcqOptionCount} element) yaz.
4. ${diffInstruction}
5. ${visualInstruction}
6. Bütün mətnlər, terminlər, variantlar, cədvəllər və rubriklər səlis, qrammatik cəhətdən qüsursuz Azərbaycan dilində olsun.
7. "matching" suallarında matchingAnswersJson sahəsini düzgün JSON mətni kimi yaz (məsələn: "{\\"1\\":\\"b\\",\\"2\\":\\"a\\",\\"3\\":\\"c\\"}").`;

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Azərbaycan dili akademik və məktəb dərslik üslubuna riayət et. Yalnız verilmiş JSON sxemə uyğun cavab qaytar.',
          responseMimeType: 'application/json',
          responseSchema: ASSESSMENT_SCHEMA,
        },
      });

      const rawText = (response.text || '{}').trim();
      const parsed = JSON.parse(rawText) as {
        sourceSummary?: string;
        questions?: Record<string, unknown>[];
      };

      const questions = Array.isArray(parsed.questions)
        ? parsed.questions.map((q, idx) =>
            sanitizeGeneratedQuestion(q, idx, mcqOptionCount)
          )
        : [];

      res.json({
        sourceSummary:
          parsed.sourceSummary ||
          `${grade}-ci sinif ${subject} (${kind}) üzrə generasiya edilmiş material`,
        questions,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Sual generasiyası zamanı xəta baş verdi.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/regenerate-question', async (req, res) => {
    try {
      const { config, currentQuestion, builtinContext } = req.body ?? {};
      if (!config || !currentQuestion) {
        res.status(400).json({ error: 'Sual məlumatları tam deyil.' });
        return;
      }

      const grade = Number(config.grade) || 6;
      const subject = String(config.customSubject || config.subject || 'Təbiət').trim();
      const mcqOptionCount = config.mcqOptionCount === 5 ? 5 : 4;

      const prompt = `${grade}-ci sinif "${subject}" fənni (${config.unitTitle || ''}) üzrə aşağıdakı sualın yerinə tam YENİ, fərqli məzmunlu bir sual hazırla.
Sual tipi: "${currentQuestion.type}"
Çətinlik səviyyəsi: ${currentQuestion.difficulty} (1-4 arası)
Alt-standart: ${currentQuestion.standardCode || '1.1.1'}
Əvvəlki sual (bunu təkrarlama): "${currentQuestion.prompt}"
${
  config.sourceMode === 'document' && config.documentText
    ? `Sənəd konteksti: ${String(config.documentText).slice(0, 10000)}`
    : builtinContext
    ? `Mənbə konteksti: ${String(builtinContext)}`
    : ''
}
${
  currentQuestion.visual
    ? `Bu sualda "${currentQuestion.visual.type}" tipində aktual vizual element də yarat.`
    : ''
}
${
  currentQuestion.type === 'mcq'
    ? `Dəqiq ${mcqOptionCount} variantlı qapalı test olsun.`
    : ''
}`;

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Səlis Azərbaycan dilində dəqiq kurikulum sualı hazırla və JSON sxemə uyğun qaytar.',
          responseMimeType: 'application/json',
          responseSchema: QUESTION_SCHEMA,
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim()) as Record<string, unknown>;
      const sanitized = sanitizeGeneratedQuestion(parsed, 0, mcqOptionCount);
      sanitized.points = currentQuestion.points || 10;

      res.json({ question: sanitized });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Sual yenilənərkən xəta baş verdi.';
      res.status(500).json({ error: message });
    }
  });

  // =========================================================================
  // TRIMS (trims.edu.az) & E-DƏRSLİK (e-derslik.edu.az) İNTEQRASİYASI
  // =========================================================================
  const decodeHtmlEntities = (input: string): string =>
    input
      .replace(/&quot;/g, '"')
      .replace(/&#039;|&apos;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  interface CachedCatalogEntry {
    expiresAt: number;
    books: Array<{
      id: string;
      bookId: string;
      portal: 'trims' | 'ederslik';
      title: string;
      grade: number;
      resourceType: string;
      coverUrl: string;
      detailUrl: string;
      readUrl?: string;
    }>;
  }

  const catalogCache = new Map<string, CachedCatalogEntry>();
  const ALLOWED_TRIMS_CATEGORIES = new Set(['', 'c-1', 'c-8', 'c-9']);

  app.get('/api/books/catalog', async (req, res) => {
    try {
      const portalParam = String(req.query.portal || 'all');
      const gradeNum = Math.max(1, Math.min(11, Number(req.query.grade) || 6));
      const rawCat = String(req.query.category || 'c-1');
      const category = ALLOWED_TRIMS_CATEGORIES.has(rawCat) ? rawCat : 'c-1';
      const q = String(req.query.q || '').trim().slice(0, 80);

      const cacheKey = `${portalParam}|${gradeNum}|${category}|${q.toLowerCase()}`;
      const cached = catalogCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.json({ books: cached.books, cached: true });
        return;
      }

      const books: CachedCatalogEntry['books'] = [];

      const fetchTrims = async () => {
        const params = new URLSearchParams();
        params.set('search', 'ok');
        params.append('classes_id[]', String(gradeNum));
        if (category) params.set('category_id', category);
        if (q) params.set('q', q);

        const url = `https://trims.edu.az/site/search.php?${params.toString()}`;
        const resp = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KurikulumQiymet/1.0)' },
          signal: AbortSignal.timeout(10000),
        });
        if (!resp.ok) return;
        const html = await resp.text();
        const itemRegex =
          /<li>[\s\S]*?<a href="resource\.php\?id=(\d+)"[\s\S]*?<img src="(https:\/\/trims\.edu\.az\/cache\/[^"]+)"[^>]*>[\s\S]*?<h1>([\s\S]*?)<\/h1>[\s\S]*?<p>([\s\S]*?)<\/p>[\s\S]*?<\/li>/gi;
        let match: RegExpExecArray | null;
        while ((match = itemRegex.exec(html)) !== null) {
          const bookId = match[1];
          const coverUrl = match[2];
          const title = decodeHtmlEntities(match[3].replace(/<[^>]+>/g, ''));
          const resourceType = decodeHtmlEntities(match[4].replace(/<[^>]+>/g, '')) || 'Dərslik';
          books.push({
            id: `trims-${bookId}`,
            bookId,
            portal: 'trims',
            title,
            grade: gradeNum,
            resourceType,
            coverUrl,
            detailUrl: `https://trims.edu.az/site/resource.php?id=${bookId}`,
          });
        }
      };

      const fetchEderslik = async () => {
        const url = `https://www.e-derslik.edu.az/portal/index.php?class_id=${gradeNum}`;
        const resp = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KurikulumQiymet/1.0)' },
          signal: AbortSignal.timeout(10000),
        });
        if (!resp.ok) return;
        const html = await resp.text();
        const itemRegex =
          /<a href="book\.php\?id=(\d+)"[^>]*>\s*<img src="(https:\/\/e-derslik\.edu\.az\/cache\/[^"]+)"[^>]*alt="([^"]*)"/gi;
        const qLower = q.toLowerCase();
        let match: RegExpExecArray | null;
        while ((match = itemRegex.exec(html)) !== null) {
          const bookId = match[1];
          const coverUrl = match[2];
          const title = decodeHtmlEntities(match[3]);
          if (qLower && !title.toLowerCase().includes(qLower)) continue;
          books.push({
            id: `ederslik-${bookId}`,
            bookId,
            portal: 'ederslik',
            title,
            grade: gradeNum,
            resourceType: 'Elektron dərslik',
            coverUrl,
            detailUrl: `https://www.e-derslik.edu.az/portal/book.php?id=${bookId}`,
            readUrl: `https://www.e-derslik.edu.az/player/index3.php?book_id=${bookId}`,
          });
        }
      };

      const tasks: Promise<void>[] = [];
      if (portalParam === 'all' || portalParam === 'trims') {
        tasks.push(fetchTrims().catch(() => undefined));
      }
      if (portalParam === 'all' || portalParam === 'ederslik') {
        tasks.push(fetchEderslik().catch(() => undefined));
      }
      await Promise.all(tasks);

      catalogCache.set(cacheKey, {
        expiresAt: Date.now() + 15 * 60 * 1000,
        books,
      });

      res.json({ books, cached: false });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Dərslik kataloqu yüklənərkən xəta baş verdi.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/books/load-content', async (req, res) => {
    try {
      const { portal, bookId, title, grade } = req.body ?? {};
      const cleanId = String(bookId || '').trim();
      if (!/^\d+$/.test(cleanId)) {
        res.status(400).json({ error: 'Etibarsız dərslik identifikatoru.' });
        return;
      }

      const bookTitle = String(title || 'Dərslik').trim();
      const gradeNum = Math.max(1, Math.min(11, Number(grade) || 6));

      if (portal === 'trims') {
        const detailUrl = `https://trims.edu.az/site/resource.php?id=${cleanId}`;
        const detailResp = await fetch(detailUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KurikulumQiymet/1.0)' },
          signal: AbortSignal.timeout(10000),
        });
        if (!detailResp.ok) {
          res.status(502).json({ error: 'TRIMS kitab səhifəsinə qoşulmaq mümkün olmadı.' });
          return;
        }
        const detailHtml = await detailResp.text();
        const pdfMatch = detailHtml.match(/href="([^"]+\.pdf)"[^>]*class="btn-pdf"/i)
          || detailHtml.match(/href="(\.\.\/noduploads\/book\/[^"]+\.pdf)"/i);

        let pdfUrl: string | undefined;
        let extractedText = '';

        if (pdfMatch?.[1]) {
          const resolved = new URL(pdfMatch[1], 'https://trims.edu.az/site/');
          if (resolved.origin === 'https://trims.edu.az') {
            pdfUrl = resolved.toString();
            // Try reading PDF if size <= 16 MB for direct Gemini curriculum extraction
            try {
              const headResp = await fetch(pdfUrl, {
                method: 'HEAD',
                signal: AbortSignal.timeout(5000),
              });
              const contentLen = Number(headResp.headers.get('content-length') || '0');
              if (contentLen > 0 && contentLen <= 16 * 1024 * 1024) {
                const pdfResp = await fetch(pdfUrl, {
                  signal: AbortSignal.timeout(20000),
                });
                if (pdfResp.ok) {
                  const arrBuf = await pdfResp.arrayBuffer();
                  const base64Data = Buffer.from(arrBuf).toString('base64');
                  const ai = getAiClient();
                  const aiRes = await ai.models.generateContent({
                    model: 'gemini-4-hydrogen',
                    contents: {
                      parts: [
                        {
                          inlineData: {
                            mimeType: 'application/pdf',
                            data: base64Data,
                          },
                        },
                        {
                          text: `Bu rəsmi TRIMS dərsliyinin ("${bookTitle}", ${gradeNum}-ci sinif) mündəricatını, əsas bölmələrini, əsas anlayışlarını, təriflərini və mühüm faktlarını səlis Azərbaycan dilində strukturlaşdırılmış konspekt kimi çıxar ki, müəllim onun əsasında KSQ və BSQ sualları hazırlaya bilsin.`,
                        },
                      ],
                    },
                  });
                  extractedText = (aiRes.text || '').trim();
                }
              }
            } catch {
              // Fallback to metadata-assisted extraction below
            }
          }
        }

        if (!extractedText) {
          const plainMeta = decodeHtmlEntities(
            detailHtml
              .replace(/<script[\s\S]*?<\/script>/gi, ' ')
              .replace(/<style[\s\S]*?<\/style>/gi, ' ')
              .replace(/<[^>]+>/g, ' ')
          ).slice(0, 3000);

          const ai = getAiClient();
          const aiRes = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: `Azərbaycan Respublikası Elm və Təhsil Nazirliyinin TRIMS portalındakı "${bookTitle}" (${gradeNum}-ci sinif) dərsliyi üçün dəqiq kurikulum bölmələrinin siyahısını, əsas mövzuları və summativ qiymətləndirmə üçün faktoloji xülasəni Azərbaycan dilində tərtib et.\nPortal məlumatı: ${plainMeta}`,
          });
          extractedText = (aiRes.text || '').trim();
        }

        res.json({
          title: bookTitle,
          detailUrl,
          pdfUrl,
          extractedText: extractedText.slice(0, 45000),
        });
        return;
      }

      // E-Derslik portal
      const detailUrl = `https://www.e-derslik.edu.az/portal/book.php?id=${cleanId}`;
      const readUrl = `https://www.e-derslik.edu.az/player/index3.php?book_id=${cleanId}`;
      let plainMeta = '';
      try {
        const detailResp = await fetch(detailUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KurikulumQiymet/1.0)' },
          signal: AbortSignal.timeout(8000),
        });
        if (detailResp.ok) {
          const html = await detailResp.text();
          plainMeta = decodeHtmlEntities(
            html
              .replace(/<script[\s\S]*?<\/script>/gi, ' ')
              .replace(/<style[\s\S]*?<\/style>/gi, ' ')
              .replace(/<[^>]+>/g, ' ')
          ).slice(0, 2500);
        }
      } catch {
        // Proceed with title & grade
      }

      const ai = getAiClient();
      const aiRes = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Azərbaycan Respublikası Elm və Təhsil Nazirliyinin E-Dərslik (e-derslik.edu.az) portalındakı "${bookTitle}" (${gradeNum}-ci sinif) elektron dərsliyi üzrə əsas fəsilləri, təlim standartlarını və summativ qiymətləndirmə (KSQ/BSQ) üçün əsas faktoloji xülasəni səlis Azərbaycan dilində hazırla.\nPortal məlumatı: ${plainMeta}`,
      });

      res.json({
        title: bookTitle,
        detailUrl,
        readUrl,
        extractedText: (aiRes.text || '').trim().slice(0, 45000),
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Dərslik məzmunu yüklənərkən xəta baş verdi.';
      res.status(500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
