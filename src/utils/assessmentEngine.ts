import {
  BUILTIN_BANKS,
  formatGradeLabel,
  getSubjectUnits,
} from '../data/curriculumBank';
import type {
  AssessmentConfig,
  AssessmentDocument,
  AssessmentQuestion,
  DifficultyLevel,
  QuestionType,
  ScoringMode,
} from '../types/assessment';

export function distributePoints(
  questions: AssessmentQuestion[],
  mode: ScoringMode
): AssessmentQuestion[] {
  if (questions.length === 0) return [];
  const totalTarget = 100;

  if (mode === 'equal') {
    const base = Math.floor(totalTarget / questions.length);
    const remainder = totalTarget - base * questions.length;
    return questions.map((q, idx) => ({
      ...q,
      points: base + (idx >= questions.length - remainder ? 1 : 0),
    }));
  }

  // Tiered by difficulty: I=1, II=1.5, III=2, IV=3
  const weightMap: Record<DifficultyLevel, number> = {
    1: 1,
    2: 1.5,
    3: 2,
    4: 3,
  };
  const weights = questions.map((q) => weightMap[q.difficulty] ?? 1.5);
  const weightSum = weights.reduce((a, b) => a + b, 0) || 1;

  const rawPoints = weights.map((w) => Math.max(1, Math.floor((w / weightSum) * totalTarget)));
  let currentSum = rawPoints.reduce((a, b) => a + b, 0);

  // Adjust from highest difficulty questions downward/upward to hit exact 100
  const indicesByDifficulty = questions
    .map((q, idx) => ({ idx, diff: q.difficulty }))
    .sort((a, b) => b.diff - a.diff)
    .map((x) => x.idx);

  let ptr = 0;
  while (currentSum < totalTarget) {
    const targetIdx = indicesByDifficulty[ptr % indicesByDifficulty.length];
    rawPoints[targetIdx] += 1;
    currentSum += 1;
    ptr += 1;
  }
  while (currentSum > totalTarget) {
    const targetIdx = indicesByDifficulty[ptr % indicesByDifficulty.length];
    if (rawPoints[targetIdx] > 1) {
      rawPoints[targetIdx] -= 1;
      currentSum -= 1;
    }
    ptr += 1;
    if (ptr > 500) break;
  }

  return questions.map((q, idx) => ({
    ...q,
    points: rawPoints[idx],
  }));
}

export function getEffectiveSubject(config: AssessmentConfig): string {
  return config.customSubject.trim() ? config.customSubject.trim() : config.subject;
}

export function normalizeMcqOptions(
  options: string[] | undefined,
  correctIndex: number | undefined,
  targetCount: 4 | 5
): { options: string[]; correctOptionIndex: number } {
  const base = options && options.length > 0 ? [...options] : ['Variant A', 'Variant B', 'Variant C', 'Variant D'];
  const safeCorrect = Math.min(Math.max(0, correctIndex ?? 0), base.length - 1);

  if (base.length === targetCount) {
    return { options: base, correctOptionIndex: safeCorrect };
  }
  if (base.length > targetCount) {
    // Keep the correct option inside the slice
    if (safeCorrect < targetCount) {
      return { options: base.slice(0, targetCount), correctOptionIndex: safeCorrect };
    }
    const sliced = base.slice(0, targetCount);
    sliced[targetCount - 1] = base[safeCorrect];
    return { options: sliced, correctOptionIndex: targetCount - 1 };
  }
  const padded = [...base];
  const fillers = ['Yuxarıdakıların hamısı doğrudur', 'Heç biri doğru deyil'];
  let f = 0;
  while (padded.length < targetCount) {
    padded.push(fillers[f % fillers.length]);
    f++;
  }
  return { options: padded, correctOptionIndex: safeCorrect };
}

export function generateFromBuiltinBank(
  config: AssessmentConfig
): AssessmentDocument {
  const effectiveSubject = getEffectiveSubject(config);
  const exactBank = BUILTIN_BANKS.find(
    (b) => b.grade === config.grade && b.subject === effectiveSubject
  );
  const subjectBank =
    exactBank ?? BUILTIN_BANKS.find((b) => b.subject === effectiveSubject);

  const units = getSubjectUnits(config.grade, effectiveSubject);
  const activeUnit =
    units.find((u) => u.title === config.unitTitle) ?? units[0];

  const pool = subjectBank ? [...subjectBank.questions] : [];
  const enabledSet = new Set(config.enabledTypes);

  // Filter pool by enabled types first
  let filteredPool = pool.filter((q) => enabledSet.has(q.type));
  if (filteredPool.length === 0) {
    filteredPool = pool;
  }

  // Filter by difficulty if single level chosen
  if (config.difficultyMode !== 'mixed') {
    const byDiff = filteredPool.filter(
      (q) => q.difficulty === config.difficultyMode
    );
    if (byDiff.length > 0) filteredPool = byDiff;
  }

  const desiredCount = Math.max(1, Math.min(50, config.questionCount));
  const selected: AssessmentQuestion[] = [];

  for (let i = 0; i < desiredCount; i++) {
    if (i < filteredPool.length) {
      const src = filteredPool[i];
      const cloned: AssessmentQuestion = structuredClone({
        ...src,
        id: `q-${Date.now()}-${i + 1}`,
        points: 10,
      });
      if (cloned.type === 'mcq') {
        const norm = normalizeMcqOptions(
          cloned.options,
          cloned.correctOptionIndex,
          config.mcqOptionCount
        );
        cloned.options = norm.options;
        cloned.correctOptionIndex = norm.correctOptionIndex;
      }
      if (!config.includeVisuals) {
        delete cloned.visual;
      }
      selected.push(cloned);
    } else {
      // Synthesize curriculum-grounded template questions when requested count exceeds static pool
      const typesList =
        config.enabledTypes.length > 0 ? config.enabledTypes : (['mcq'] as QuestionType[]);
      const qType = typesList[i % typesList.length];
      const diff: DifficultyLevel =
        config.difficultyMode !== 'mixed'
          ? config.difficultyMode
          : (((i % 4) + 1) as DifficultyLevel);

      selected.push(
        createTemplateQuestion({
          index: i + 1,
          grade: config.grade,
          subject: effectiveSubject,
          unitTitle: activeUnit?.title ?? config.unitTitle,
          fact:
            activeUnit?.keyFacts[i % (activeUnit.keyFacts.length || 1)] ??
            activeUnit?.factualSummary ??
            `${effectiveSubject} fənni üzrə əsas anlayışlar`,
          standardCode:
            activeUnit?.standards[i % (activeUnit.standards.length || 1)] ?? '1.1.1',
          type: qType,
          difficulty: diff,
          mcqOptionCount: config.mcqOptionCount,
        })
      );
    }
  }

  const scored = distributePoints(selected, config.scoringMode);

  return {
    id: `doc-${Date.now()}`,
    config: {
      ...config,
      unitTitle: activeUnit?.title ?? config.unitTitle,
    },
    questions: scored,
    sourceSummary:
      activeUnit?.factualSummary ??
      `${formatGradeLabel(config.grade)} ${effectiveSubject} daxili kurikulum bazası`,
    createdAt: new Date().toISOString(),
  };
}

function createTemplateQuestion(params: {
  index: number;
  grade: number;
  subject: string;
  unitTitle: string;
  fact: string;
  standardCode: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  mcqOptionCount: 4 | 5;
}): AssessmentQuestion {
  const { index, grade, subject, unitTitle, fact, standardCode, type, difficulty, mcqOptionCount } =
    params;
  const id = `q-tpl-${Date.now()}-${index}`;

  if (type === 'true_false') {
    return {
      id,
      type,
      difficulty,
      points: 10,
      standardCode,
      prompt: `${formatGradeLabel(grade)} "${subject}" (${unitTitle}) bölməsinə əsasən: "${fact}" müddəası doğrudur.`,
      trueFalseAnswer: true,
      trueFalseExplanation: `Doğrudur. ${fact}`,
    };
  }

  if (type === 'matching') {
    return {
      id,
      type,
      difficulty,
      points: 10,
      standardCode,
      prompt: `"${unitTitle}" bölməsi üzrə anlayışları uyğun izahlarla uyğunlaşdırın:`,
      matchingLeft: [
        { id: '1', prompt: `${subject} — əsas anlayış` },
        { id: '2', prompt: `${unitTitle} — tətbiq` },
        { id: '3', prompt: 'Təhlil və nəticə' },
      ],
      matchingRight: [
        { key: 'a', text: 'Faktların praktiki situasiyaya tətbiq edilməsi' },
        { key: 'b', text: fact.slice(0, 85) },
        { key: 'c', text: 'Səbəb-nəticə əlaqələrinin müəyyən olunması' },
        { key: 'd', text: 'Mövzu ilə əlaqəsiz kənar mühakimə' },
      ],
      matchingAnswers: { '1': 'b', '2': 'a', '3': 'c' },
    };
  }

  if (type === 'fill_blank') {
    return {
      id,
      type,
      difficulty,
      points: 10,
      standardCode,
      prompt: `"${unitTitle}" mövzusuna əsasən buraxılmış ifadəni bərpa edin:`,
      fillBlankText: `${formatGradeLabel(grade)} ${subject} proqramında "${unitTitle}" bölməsi çərçivəsində ___ və ___ əsas təlim nəticələrini təşkil edir.`,
      wordBank: ['əsas anlayışlar', 'praktik tətbiq', 'təsadüfi fakt'],
      fillBlankAnswers: ['əsas anlayışlar', 'praktik tətbiq'],
    };
  }

  if (type === 'open_situation') {
    return {
      id,
      type,
      difficulty,
      points: 10,
      standardCode,
      prompt: `Situasiya tapşırığı (${unitTitle}): "${fact}" müddəasına əsaslanaraq aşağıdakı sualları cavablandırın.`,
      subQuestions: [
        '1) Bu proses və ya anlayışın əsas xüsusiyyətini qısa izah edin.',
        '2) Gündəlik həyatdan və ya təcrübədən bir konkret nümunə göstərin.',
      ],
      expectedAnswer: `${fact}. Nümunə: Şagird mövzuya uyğun elmi əsaslandırılmış nümunə təqdim edir.`,
      rubricSteps: [
        { criterion: 'Əsas anlayışı elmi cəhətdən düzgün izah edir', points: 50 },
        { criterion: 'Mövzuya uyğun konkret nümunə göstərir', points: 50 },
      ],
    };
  }

  const baseOptions = [
    fact,
    `${unitTitle} ilə əlaqəsi olmayan kənar məlumat`,
    'Proses yalnız xarici müdaxilə olmadan dayanır',
    'Heç bir qanunauyğunluq müşahidə olunmur',
    'Yuxarıdakı variantların heç biri uyğun deyil',
  ];
  return {
    id,
    type: 'mcq',
    difficulty,
    points: 10,
    standardCode,
    prompt: `"${unitTitle}" bölməsinə əsasən hansı fikir doğrudur?`,
    options: baseOptions.slice(0, mcqOptionCount),
    correctOptionIndex: 0,
  };
}

export const GRADING_SCALE = [
  { range: '0 – 30 bal', grade: '2', label: 'Qeyri-kafi' },
  { range: '31 – 60 bal', grade: '3', label: 'Kafi' },
  { range: '61 – 80 bal', grade: '4', label: 'Yaxşı' },
  { range: '81 – 100 bal', grade: '5', label: 'Əla' },
];
