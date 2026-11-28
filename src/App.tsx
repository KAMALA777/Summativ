import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileDown,
  Printer,
  Scale,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AnswerKeyView } from './components/AnswerKeyView';
import { AssessmentSheetView } from './components/AssessmentSheetView';
import { BuiltinLibraryView } from './components/BuiltinLibraryView';
import { QuestionEditorModal } from './components/QuestionEditorModal';
import { SidebarControls } from './components/SidebarControls';
import { TextbookPortalView } from './components/TextbookPortalView';
import { VisualEditorModal } from './components/VisualEditorModal';
import { SUBJECTS, formatGradeLabel, getSubjectUnits } from './data/curriculumBank';
import type {
  AssessmentConfig,
  AssessmentDocument,
  AssessmentQuestion,
  DifficultyLevel,
  PortalBook,
  QuestionVisual,
} from './types/assessment';
import {
  distributePoints,
  generateFromBuiltinBank,
  getEffectiveSubject,
  normalizeMcqOptions,
} from './utils/assessmentEngine';
import { exportAsText, exportAsWordDoc } from './utils/exporters';
import { DIFFICULTY_COLOR_BAR, getSubjectTheme } from './utils/subjectTheme';

type WorkspaceTab = 'sheet' | 'answer_key' | 'library' | 'textbooks';

const INITIAL_CONFIG: AssessmentConfig = {
  schoolName: 'Azərbaycan Respublikası Ümumtəhsil Məktəbi',
  teacherName: '',
  grade: 6,
  subject: 'Təbiət',
  customSubject: '',
  kind: 'KSQ',
  semester: 'I yarımil',
  assessmentNumber: 1,
  unitTitle: 'Canlıların müxtəlifliyi və təsnifatı',
  topicFocus: '',
  durationMinutes: 45,
  variant: 'A',
  sourceMode: 'builtin',
  documentName: '',
  documentText: '',
  questionCount: 10,
  mcqOptionCount: 4,
  scoringMode: 'tiered',
  difficultyMode: 'mixed',
  difficultyDistribution: {
    level1: 20,
    level2: 30,
    level3: 30,
    level4: 20,
  },
  enabledTypes: [
    'mcq',
    'matching',
    'true_false',
    'fill_blank',
    'open_situation',
  ],
  includeVisuals: true,
};

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Fayl oxuna bilmədi.'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [config, setConfig] = useState<AssessmentConfig>(INITIAL_CONFIG);
  const [doc, setDoc] = useState<AssessmentDocument>(() =>
    generateFromBuiltinBank(INITIAL_CONFIG)
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('sheet');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExtractingDoc, setIsExtractingDoc] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] =
    useState<AssessmentQuestion | null>(null);
  const [editingVisualQuestion, setEditingVisualQuestion] =
    useState<AssessmentQuestion | null>(null);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showNotice = (type: 'success' | 'error', message: string) => {
    setNotice({ type, message });
    setTimeout(() => {
      setNotice((curr) => (curr?.message === message ? null : curr));
    }, 5500);
  };

  const handleQuickPreset = (grade: number, subject: string) => {
    const units = getSubjectUnits(grade, subject);
    const nextConfig: AssessmentConfig = {
      ...config,
      grade,
      subject,
      customSubject: '',
      unitTitle: units[0]?.title ?? '',
      sourceMode: 'builtin',
    };
    setConfig(nextConfig);
    setDoc(generateFromBuiltinBank(nextConfig));
    setActiveTab('sheet');
    showNotice(
      'success',
      `${formatGradeLabel(grade)} · ${subject} daxili mənbə bazası yükləndi.`
    );
  };

  const handleSelectFromLibrary = (
    grade: number,
    subject: string,
    unitTitle: string
  ) => {
    const nextConfig: AssessmentConfig = {
      ...config,
      grade,
      subject,
      customSubject: '',
      unitTitle,
      sourceMode: 'builtin',
    };
    setConfig(nextConfig);
    setDoc(generateFromBuiltinBank(nextConfig));
    setActiveTab('sheet');
    showNotice('success', `"${unitTitle}" bölməsi üzrə summativ vərəqi hazırlandı.`);
  };

  const handleUploadDocument = async (file: File) => {
    setIsExtractingDoc(true);
    setNotice(null);
    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.txt') || lower.endsWith('.md') || lower.endsWith('.csv')) {
        const text = await file.text();
        setConfig((prev) => ({
          ...prev,
          documentName: file.name,
          documentText: text.slice(0, 45000),
        }));
        showNotice('success', `"${file.name}" faylı uğurla oxundu.`);
        return;
      }

      const base64Data = await readFileAsBase64(file);
      const res = await fetch('/api/extract-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          base64Data,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Sənəd emal edilə bilmədi.');
      }
      setConfig((prev) => ({
        ...prev,
        documentName: file.name,
        documentText: data.extractedText || '',
      }));
      showNotice(
        'success',
        `"${file.name}" sənədindən mətn uğurla çıxarıldı.`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Fayl yüklənərkən xəta baş verdi.';
      showNotice('error', msg);
    } finally {
      setIsExtractingDoc(false);
    }
  };

  const handleGenerate = async (useAiWithBuiltin = false) => {
    if (config.sourceMode === 'builtin' && !useAiWithBuiltin) {
      const generated = generateFromBuiltinBank(config);
      setDoc(generated);
      setActiveTab('sheet');
      showNotice(
        'success',
        `Daxili bazadan ${generated.questions.length} suallıq ${config.kind} vərəqi hazırlandı.`
      );
      return;
    }

    if (config.sourceMode === 'document' && !config.documentText.trim()) {
      showNotice(
        'error',
        'Zəhmət olmasa PDF, DOCX/TXT faylı yükləyin və ya dərs mətnini sahəyə daxil edin.'
      );
      return;
    }

    setIsGenerating(true);
    setNotice(null);
    try {
      const effectiveSubject = getEffectiveSubject(config);
      const units = getSubjectUnits(config.grade, effectiveSubject);
      const activeUnit =
        units.find((u) => u.title === config.unitTitle) ?? units[0];
      const builtinContext = activeUnit
        ? `${activeUnit.title}: ${activeUnit.factualSummary} Əsas faktlar: ${activeUnit.keyFacts.join(
            '; '
          )}`
        : '';

      const res = await fetch('/api/generate-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config, builtinContext }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Summativ material yaradıla bilmədi.');
      }

      const rawQuestions: AssessmentQuestion[] = (data.questions || []).map(
        (q: AssessmentQuestion) => {
          if (q.type === 'mcq') {
            const norm = normalizeMcqOptions(
              q.options,
              q.correctOptionIndex,
              config.mcqOptionCount
            );
            return { ...q, ...norm };
          }
          return q;
        }
      );

      const scored = distributePoints(rawQuestions, config.scoringMode);
      setDoc({
        id: `doc-${Date.now()}`,
        config: { ...config },
        questions: scored,
        sourceSummary: data.sourceSummary || '',
        createdAt: new Date().toISOString(),
      });
      setActiveTab('sheet');
      showNotice(
        'success',
        `${scored.length} sualdan ibarət ${config.kind} vərəqi uğurla yaradıldı.`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Generasiya zamanı xəta baş verdi.';
      showNotice('error', msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateSingle = async (target: AssessmentQuestion) => {
    setRegeneratingId(target.id);
    try {
      const effectiveSubject = getEffectiveSubject(config);
      const units = getSubjectUnits(config.grade, effectiveSubject);
      const activeUnit =
        units.find((u) => u.title === config.unitTitle) ?? units[0];
      const builtinContext = activeUnit?.factualSummary ?? '';

      const res = await fetch('/api/regenerate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: doc.config,
          currentQuestion: target,
          builtinContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Sual yenilənə bilmədi.');
      }
      const replacement: AssessmentQuestion = data.question;
      setDoc((prev) => ({
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === target.id ? { ...replacement, id: target.id } : q
        ),
      }));
      showNotice('success', 'Seçilmiş sual yenidən yaradıldı.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Sual yenilənərkən xəta baş verdi.';
      showNotice('error', msg);
    } finally {
      setRegeneratingId(null);
    }
  };

  const handleSaveEditedQuestion = (updated: AssessmentQuestion) => {
    setDoc((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === updated.id ? updated : q
      ),
    }));
    setEditingQuestion(null);
  };

  const handleSaveVisual = (visual: QuestionVisual | undefined) => {
    if (!editingVisualQuestion) return;
    setDoc((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === editingVisualQuestion.id ? { ...q, visual } : q
      ),
    }));
    setEditingVisualQuestion(null);
  };

  const handleMoveQuestion = (index: number, direction: -1 | 1) => {
    setDoc((prev) => {
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= prev.questions.length) return prev;
      const copy = [...prev.questions];
      const [item] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, item);
      return { ...prev, questions: copy };
    });
  };

  const handleDeleteQuestion = (id: string) => {
    setDoc((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== id),
    }));
  };

  const handleUpdatePoints = (id: string, points: number) => {
    setDoc((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === id ? { ...q, points } : q
      ),
    }));
  };

  const handleAddBlankQuestion = () => {
    const newQ: AssessmentQuestion = {
      id: `q-manual-${Date.now()}`,
      type: 'mcq',
      difficulty: 2,
      points: 10,
      standardCode: '1.1.1',
      prompt: 'Yeni əlavə edilmiş sualın şərtini daxil edin.',
      options: ['Variant A', 'Variant B', 'Variant C', 'Variant D'].slice(
        0,
        config.mcqOptionCount
      ),
      correctOptionIndex: 0,
    };
    setDoc((prev) => ({
      ...prev,
      questions: [...prev.questions, newQ],
    }));
    setActiveTab('sheet');
    setEditingQuestion(newQ);
  };

  const handleRebalancePoints = (mode: 'equal' | 'tiered') => {
    setDoc((prev) => ({
      ...prev,
      questions: distributePoints(prev.questions, mode),
    }));
    showNotice(
      'success',
      mode === 'equal'
        ? 'Ballar 100 bal üzərindən bərabər bölündü.'
        : 'Ballar çətinlik səviyyəsinə görə 100 bal üzərindən bölündü.'
    );
  };

  const totalPoints = doc.questions.reduce((s, q) => s + q.points, 0);
  const effectiveSubject = getEffectiveSubject(doc.config);
  const theme = getSubjectTheme(effectiveSubject);
  const pointsByLevel = ([1, 2, 3, 4] as DifficultyLevel[]).map((lvl) => ({
    level: lvl,
    points: doc.questions
      .filter((q) => q.difficulty === lvl)
      .reduce((acc, q) => acc + q.points, 0),
    ...DIFFICULTY_COLOR_BAR[lvl],
  }));

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col workspace-ambient text-slate-900">
        {/* Top Subject Gradient Strip */}
        <div
          className={`no-print h-1 w-full bg-gradient-to-r ${theme.headerStrip} transition-all duration-300`}
        />

        {/* 3-Zone Top Bar Contract (No-print) */}
        <header className="no-print bg-white/95 backdrop-blur-xs border-b border-slate-200 px-6 py-3 flex items-center justify-between gap-8 sticky top-0 z-30">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('sheet');
            }}
            className="text-lg font-bold tracking-tight bg-gradient-to-r from-slate-900 via-blue-900 to-teal-800 bg-clip-text text-transparent whitespace-nowrap shrink-0"
          >
            KurikulumQiymət
          </a>

          {/* Zone 2: Clean Text Navigation Links with animated indicator */}
          <nav className="flex items-center gap-6 text-sm font-medium overflow-x-auto">
            {(
              [
                ['sheet', 'Summativ Vərəqi'],
                ['answer_key', 'Cavab Açarı'],
                ['library', 'Daxili Baza'],
                ['textbooks', 'TRIMS / E-Dərslik'],
              ] as [WorkspaceTab, string][]
            ).map(([tabKey, label]) => {
              const isActive = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? theme.accentText
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                  {isActive && (
                    <motion.span
                      layoutId="top-nav-underline"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r ${theme.gradientClass}`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className={`px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r ${theme.gradientClass} hover:brightness-110 active:scale-[0.98] rounded-md inline-flex items-center gap-2 transition-all duration-150 shadow-xs whitespace-nowrap shrink-0`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Çap et / PDF</span>
            </button>
          </div>
        </header>

        {/* Main Split Workspace */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          <SidebarControls
            config={config}
            isGenerating={isGenerating}
            isExtractingDoc={isExtractingDoc}
            onChangeConfig={(updater) =>
              setConfig((prev) => {
                const next = updater(prev);
                setDoc((currDoc) => ({ ...currDoc, config: next }));
                return next;
              })
            }
            onUploadDocument={handleUploadDocument}
            onGenerate={handleGenerate}
            onQuickPreset={handleQuickPreset}
            onAddBlankQuestion={handleAddBlankQuestion}
            onOpenTextbooks={() => setActiveTab('textbooks')}
          />

          {/* Right Preview & Export Area */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto print-only-full">
            {/* Workspace Toolbar & Notices (No-print) */}
            <div className="no-print max-w-[210mm] mx-auto mb-4 space-y-3">
              <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg px-4 py-3 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className={`font-semibold ${theme.accentText}`}>
                      {formatGradeLabel(doc.config.grade)} · {effectiveSubject}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {doc.questions.length} sual
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-mono-tabular font-semibold ${
                        totalPoints === 100 ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      Cəmi: {totalPoints} / 100 bal
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRebalancePoints('equal')}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-50 inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                      title="Bütün suallara bərabər bal ver"
                    >
                      <Scale className="w-3.5 h-3.5" />
                      Bərabər bal
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRebalancePoints('tiered')}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-50 whitespace-nowrap transition-colors"
                      title="Çətinlik səviyyəsinə görə artan bal ver"
                    >
                      Artan bal
                    </button>
                    <button
                      type="button"
                      onClick={() => exportAsWordDoc(doc)}
                      className="px-3 py-1.5 text-xs font-medium text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      Word (.doc)
                    </button>
                    <button
                      type="button"
                      onClick={() => exportAsText(doc)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Mətn (.txt)
                    </button>
                  </div>
                </div>

                {/* Proportional Color-Coded Difficulty Score Bar */}
                {doc.questions.length > 0 && (
                  <div className="pt-1 space-y-1.5">
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
                      {pointsByLevel.map((item) => {
                        const pct = totalPoints > 0 ? (item.points / totalPoints) * 100 : 0;
                        if (pct <= 0) return null;
                        return (
                          <div
                            key={item.level}
                            style={{ width: `${pct}%` }}
                            className={`${item.bar} transition-all duration-300`}
                            title={`${item.label}: ${item.points} bal`}
                          />
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600 font-mono-tabular">
                      {pointsByLevel.map((item) => (
                        <span key={item.level} className="inline-flex items-center gap-1.5">
                          <span className={`inline-block w-2 h-2 rounded-xs ${item.bar}`} />
                          <span>{item.label}:</span>
                          <span className="font-semibold text-slate-900">{item.points} bal</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <AnimatePresence>
                {notice && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-xs font-medium shadow-xs ${
                      notice.type === 'error'
                        ? 'bg-red-50 border-red-200 text-red-800'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    }`}
                    role="status"
                  >
                    {notice.type === 'error' ? (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    )}
                    <span>{notice.message}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {activeTab === 'sheet' && (
              <AssessmentSheetView
                doc={doc}
                regeneratingId={regeneratingId}
                onEditQuestion={(q) => setEditingQuestion(q)}
                onEditVisual={(q) => setEditingVisualQuestion(q)}
                onRegenerateQuestion={handleRegenerateSingle}
                onMoveQuestion={handleMoveQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onUpdatePoints={handleUpdatePoints}
                onAddBlankQuestion={handleAddBlankQuestion}
              />
            )}

            {activeTab === 'answer_key' && <AnswerKeyView doc={doc} />}

            {activeTab === 'library' && (
              <BuiltinLibraryView onSelectBank={handleSelectFromLibrary} />
            )}

            {activeTab === 'textbooks' && (
              <TextbookPortalView
                initialGrade={config.grade}
                onUseBookForAssessment={({ book, extractedText }) => {
                  const matchedSubject =
                    SUBJECTS.find((sub) =>
                      book.title.toLowerCase().includes(sub.toLowerCase())
                    ) ?? config.subject;
                  const nextConfig: AssessmentConfig = {
                    ...config,
                    grade: book.grade,
                    subject: matchedSubject,
                    customSubject: '',
                    unitTitle: book.title,
                    sourceMode: 'document',
                    documentName: `${book.portal.toUpperCase()}: ${book.title}`,
                    documentText: extractedText,
                  };
                  setConfig(nextConfig);
                  setDoc((curr) => ({ ...curr, config: nextConfig }));
                  setActiveTab('sheet');
                  showNotice(
                    'success',
                    `"${book.title}" dərsliyi mənbə kimi yükləndi. Soldakı "Summativ Materialı Yarat" düyməsi ilə suallar yarada bilərsiniz.`
                  );
                }}
              />
            )}

            {/* Print-only automatic page break for Answer Key when printing */}
            {activeTab === 'sheet' && (
              <div className="hidden print:block print-page-break">
                <AnswerKeyView doc={doc} />
              </div>
            )}
          </main>
        </div>

        {/* Modals */}
        {editingQuestion && (
          <QuestionEditorModal
            question={editingQuestion}
            onSave={handleSaveEditedQuestion}
            onClose={() => setEditingQuestion(null)}
          />
        )}

        {editingVisualQuestion && (
          <VisualEditorModal
            initialVisual={editingVisualQuestion.visual}
            onSave={handleSaveVisual}
            onClose={() => setEditingVisualQuestion(null)}
          />
        )}
      </div>
    </MotionConfig>
  );
}
