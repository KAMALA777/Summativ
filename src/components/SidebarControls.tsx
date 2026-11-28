import React, { useState } from 'react';
import {
  BookOpen,
  Database,
  FileText,
  Globe,
  Loader2,
  Plus,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  DIFFICULTY_LABELS,
  QUESTION_TYPE_LABELS,
  SUBJECTS,
  formatGradeLabel,
  getSubjectUnits,
} from '../data/curriculumBank';
import type {
  AssessmentConfig,
  DifficultyLevel,
  QuestionType,
  SourceMode,
} from '../types/assessment';
import { getEffectiveSubject } from '../utils/assessmentEngine';
import { getSubjectTheme } from '../utils/subjectTheme';

interface SidebarControlsProps {
  config: AssessmentConfig;
  isGenerating: boolean;
  isExtractingDoc: boolean;
  onChangeConfig: (updater: (prev: AssessmentConfig) => AssessmentConfig) => void;
  onUploadDocument: (file: File) => void;
  onGenerate: (useAiWithBuiltin?: boolean) => void;
  onQuickPreset: (grade: number, subject: string) => void;
  onAddBlankQuestion: () => void;
  onOpenTextbooks: () => void;
}

const PRESET_COUNTS = [5, 10, 15, 20, 25, 30];

export const SidebarControls: React.FC<SidebarControlsProps> = ({
  config,
  isGenerating,
  isExtractingDoc,
  onChangeConfig,
  onUploadDocument,
  onGenerate,
  onQuickPreset,
  onAddBlankQuestion,
  onOpenTextbooks,
}) => {
  const [customCountMode, setCustomCountMode] = useState(
    !PRESET_COUNTS.includes(config.questionCount)
  );
  const effectiveSubject = getEffectiveSubject(config);
  const theme = getSubjectTheme(effectiveSubject);
  const units = getSubjectUnits(config.grade, effectiveSubject);
  const activeUnit =
    units.find((u) => u.title === config.unitTitle) ?? units[0];

  const toggleType = (type: QuestionType) => {
    onChangeConfig((prev) => {
      const exists = prev.enabledTypes.includes(type);
      const next = exists
        ? prev.enabledTypes.filter((t) => t !== type)
        : [...prev.enabledTypes, type];
      if (next.length === 0) return prev;
      return { ...prev, enabledTypes: next };
    });
  };

  const handleGradeOrSubjectChange = (newGrade: number, newSubject: string) => {
    const nextUnits = getSubjectUnits(newGrade, newSubject);
    onChangeConfig((prev) => ({
      ...prev,
      grade: newGrade,
      subject: newSubject,
      unitTitle: nextUnits[0]?.title ?? '',
    }));
  };

  const totalDist =
    config.difficultyDistribution.level1 +
    config.difficultyDistribution.level2 +
    config.difficultyDistribution.level3 +
    config.difficultyDistribution.level4;

  return (
    <aside className="w-full lg:w-[410px] xl:w-[430px] shrink-0 bg-white border-r border-slate-200 flex flex-col no-print">
      <div className="p-5 space-y-6 overflow-y-auto flex-1">
        {/* Quick Demo Presets */}
        <div className={`border rounded-lg p-3 transition-colors ${theme.softBg} ${theme.accentBorder}`}>
          <div className="text-[11px] font-semibold text-slate-700 mb-2">
            Hazır Daxili Kurikulum Nümunələri
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onQuickPreset(6, 'Təbiət')}
              className={`px-2.5 py-2 text-xs font-medium rounded-md border text-left transition-all duration-150 ${
                config.grade === 6 && effectiveSubject === 'Təbiət'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-transparent shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-teal-400 hover:bg-teal-50/50'
              }`}
            >
              6-cı sinif · Təbiət
            </button>
            <button
              type="button"
              onClick={() => onQuickPreset(9, 'Biologiya')}
              className={`px-2.5 py-2 text-xs font-medium rounded-md border text-left transition-all duration-150 ${
                config.grade === 9 && effectiveSubject === 'Biologiya'
                  ? 'bg-gradient-to-r from-indigo-600 to-teal-600 text-white border-transparent shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/50'
              }`}
            >
              9-cu sinif · Biologiya
            </button>
          </div>
        </div>

        {/* 1. Əsas Parametrlər */}
        <section className="space-y-3 border-b border-slate-200 pb-5">
          <h2 className="text-sm font-semibold text-slate-900">
            01. Əsas Parametrlər və Sinif/Fənn
          </h2>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sinif (1–11)
              </label>
              <select
                value={config.grade}
                onChange={(e) =>
                  handleGradeOrSubjectChange(
                    Number(e.target.value),
                    effectiveSubject
                  )
                }
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => (
                  <option key={g} value={g}>
                    {formatGradeLabel(g)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Fənn seçimi
              </label>
              <select
                value={config.subject}
                onChange={(e) => {
                  const val = e.target.value;
                  onChangeConfig((prev) => {
                    const nextSub = prev.customSubject.trim() || val;
                    const nextUnits = getSubjectUnits(prev.grade, nextSub);
                    return {
                      ...prev,
                      subject: val,
                      unitTitle: nextUnits[0]?.title ?? '',
                    };
                  });
                }}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Fərdi fənn əlavə et (istəyə bağlı)
            </label>
            <input
              type="text"
              value={config.customSubject}
              onChange={(e) =>
                onChangeConfig((prev) => ({
                  ...prev,
                  customSubject: e.target.value,
                }))
              }
              placeholder="Məs: Məntiq, Həndəsə, Ədəbiyyat..."
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Növ
              </label>
              <div className="grid grid-cols-2 p-0.5 bg-slate-100 rounded-md">
                {(['KSQ', 'BSQ'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({ ...prev, kind: k }))
                    }
                    className={`py-1.5 text-xs font-medium rounded-xs transition-colors ${
                      config.kind === k
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Yarımil
              </label>
              <select
                value={config.semester}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    semester: e.target.value as 'I yarımil' | 'II yarımil',
                  }))
                }
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
              >
                <option value="I yarımil">I yarımil</option>
                <option value="II yarımil">II yarımil</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                № / Variant
              </label>
              <div className="flex gap-1">
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={config.assessmentNumber}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      assessmentNumber: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="w-1/2 px-2 py-1.5 text-xs border border-slate-300 rounded-md font-mono-tabular"
                />
                <select
                  value={config.variant}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      variant: e.target.value as 'A' | 'B',
                    }))
                  }
                  className="w-1/2 px-1.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Məktəb adı
              </label>
              <input
                type="text"
                value={config.schoolName}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    schoolName: e.target.value,
                  }))
                }
                placeholder="Bakı şəhəri ... nömrəli tam orta məktəb"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Müddət (dəq)
              </label>
              <input
                type="number"
                min={10}
                max={120}
                value={config.durationMinutes}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    durationMinutes: Math.max(10, Number(e.target.value) || 45),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bölmə seçimi
              </label>
              <select
                value={config.unitTitle}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    unitTitle: e.target.value,
                  }))
                }
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.title}>
                    {u.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Müəllimin adı
              </label>
              <input
                type="text"
                value={config.teacherName}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    teacherName: e.target.value,
                  }))
                }
                placeholder="Ad Soyad"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
          </div>
        </section>

        {/* 2. Çoxmənbəli Rejim */}
        <section className="space-y-3 border-b border-slate-200 pb-5">
          <h2 className="text-sm font-semibold text-slate-900">
            02. Çoxmənbəli Rejim (Mənbə Seçimi)
          </h2>

          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['builtin', 'Daxili Baza', Database],
                ['internet', 'Açıq Baza', Globe],
                ['document', 'PDF / Sənəd', FileText],
              ] as [SourceMode, string, React.FC<{ className?: string }>][]
            ).map(([mode, label, Icon]) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  onChangeConfig((prev) => ({ ...prev, sourceMode: mode }))
                }
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  config.sourceMode === mode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {config.sourceMode === 'builtin' && activeUnit && (
            <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-xs space-y-1.5">
              <div className="font-semibold text-slate-900">
                Daxili Faktoloji Xülasə ({activeUnit.standards.join(', ')})
              </div>
              <p className="text-slate-700 leading-relaxed">
                {activeUnit.factualSummary}
              </p>
            </div>
          )}

          {config.sourceMode === 'internet' && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Mövzu və ya Alt-standart fokusu
              </label>
              <textarea
                rows={2}
                value={config.topicFocus}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    topicFocus: e.target.value,
                  }))
                }
                placeholder="Məs: Fotosintez prosesi, Qida zənciri, Alt-standart 1.1.2..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <p className="text-[11px] text-slate-500">
                Seçilmiş sinif, fənn və mövzu üzrə elmi-faktoloji suallar və vizual elementlər yaradılacaq.
              </p>
            </div>
          )}

          {config.sourceMode === 'document' && (
            <div className="space-y-2.5">
              <label className="flex flex-col items-center justify-center border border-dashed border-slate-300 rounded-md p-4 cursor-pointer hover:bg-slate-50 transition-colors text-center">
                {isExtractingDoc ? (
                  <Loader2 className="w-5 h-5 text-blue-700 animate-spin mb-1" />
                ) : (
                  <Upload className="w-5 h-5 text-slate-500 mb-1" />
                )}
                <span className="text-xs font-medium text-slate-700">
                  {isExtractingDoc
                    ? 'Sənəd oxunur...'
                    : config.documentName
                    ? `Yüklənib: ${config.documentName}`
                    : 'PDF, DOCX və ya TXT faylı seçin'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.csv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadDocument(file);
                  }}
                  className="hidden"
                />
              </label>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Dərslik / Konspekt mətni (redaktə edilə bilər)
                </label>
                <textarea
                  rows={4}
                  value={config.documentText}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      documentText: e.target.value,
                    }))
                  }
                  placeholder="Yüklənmiş faylın mətni burada görünəcək və ya konspekti birbaşa bura yapışdıra bilərsiniz..."
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenTextbooks}
            className="w-full py-2 px-3 text-xs font-medium text-teal-800 bg-teal-50/80 hover:bg-teal-100 border border-teal-200 rounded-md flex items-center justify-center gap-1.5 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>TRIMS və E-Dərslik kitablarından seç</span>
          </button>
        </section>

        {/* 3. Sualların Sayı, Çətinlik və Tiplər */}
        <section className="space-y-3.5">
          <h2 className="text-sm font-semibold text-slate-900">
            03. Sual Sayı, Bal və Tiplər
          </h2>

          {/* Question Count */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-700">
                Sual sayı
              </label>
              <button
                type="button"
                onClick={() => setCustomCountMode((v) => !v)}
                className="text-[11px] text-blue-700 hover:underline font-medium"
              >
                {customCountMode ? 'Hazır seçimlər' : 'Əl ilə daxil et'}
              </button>
            </div>
            {customCountMode ? (
              <input
                type="number"
                min={1}
                max={50}
                value={config.questionCount}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    questionCount: Math.max(
                      1,
                      Math.min(50, Number(e.target.value) || 5)
                    ),
                  }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md font-mono-tabular"
              />
            ) : (
              <div className="grid grid-cols-6 gap-1">
                {PRESET_COUNTS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({ ...prev, questionCount: cnt }))
                    }
                    className={`py-1.5 text-xs font-mono-tabular font-medium rounded border transition-colors ${
                      config.questionCount === cnt
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Scoring Mode & MCQ Option Count */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bal bölgüsü (100 bal)
              </label>
              <select
                value={config.scoringMode}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    scoringMode: e.target.value as 'equal' | 'tiered',
                  }))
                }
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
              >
                <option value="tiered">Səviyyəyə görə artan</option>
                <option value="equal">Bərabər paylanma</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Test variant sayı
              </label>
              <div className="grid grid-cols-2 p-0.5 bg-slate-100 rounded-md">
                {([4, 5] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({ ...prev, mcqOptionCount: n }))
                    }
                    className={`py-1 text-xs font-medium rounded-xs ${
                      config.mcqOptionCount === n
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {n} variant
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Difficulty Distribution */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700">
              Çətinlik dərəcəsi
            </label>
            <select
              value={config.difficultyMode}
              onChange={(e) => {
                const v = e.target.value;
                onChangeConfig((prev) => ({
                  ...prev,
                  difficultyMode:
                    v === 'mixed' ? 'mixed' : (Number(v) as DifficultyLevel),
                }));
              }}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="mixed">Qarışıq (I–IV səviyyələr faizlə)</option>
              {([1, 2, 3, 4] as DifficultyLevel[]).map((d) => (
                <option key={d} value={d}>
                  Yalnız {DIFFICULTY_LABELS[d]}
                </option>
              ))}
            </select>

            {config.difficultyMode === 'mixed' && (
              <div className="grid grid-cols-4 gap-1.5 bg-slate-50 border border-slate-200 rounded-md p-2">
                {(
                  [
                    ['level1', 'I (%)'],
                    ['level2', 'II (%)'],
                    ['level3', 'III (%)'],
                    ['level4', 'IV (%)'],
                  ] as const
                ).map(([key, lbl]) => (
                  <div key={key}>
                    <div className="text-[10px] text-slate-600 mb-0.5 text-center">
                      {lbl}
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={config.difficultyDistribution[key]}
                      onChange={(e) =>
                        onChangeConfig((prev) => ({
                          ...prev,
                          difficultyDistribution: {
                            ...prev.difficultyDistribution,
                            [key]: Math.max(0, Number(e.target.value) || 0),
                          },
                        }))
                      }
                      className="w-full px-1 py-1 text-xs text-center border border-slate-300 rounded font-mono-tabular bg-white"
                    />
                  </div>
                ))}
                <div className="col-span-4 text-[10px] text-right font-mono-tabular text-slate-500">
                  Cəm: {totalDist}%
                </div>
              </div>
            )}
          </div>

          {/* Question Types */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Sual tipləri
            </label>
            <div className="space-y-1.5">
              {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((t) => {
                const checked = config.enabledTypes.includes(t);
                return (
                  <label
                    key={t}
                    className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleType(t)}
                      className="accent-blue-700 rounded-xs"
                    />
                    <span>{QUESTION_TYPE_LABELS[t]}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Include Visuals */}
          <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={config.includeVisuals}
              onChange={(e) =>
                onChangeConfig((prev) => ({
                  ...prev,
                  includeVisuals: e.target.checked,
                }))
              }
              className="accent-blue-700"
            />
            <span>Cədvəl, diaqram və proses sxemlərini daxil et</span>
          </label>
        </section>
      </div>

      {/* Primary Action Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/90 space-y-2">
        <button
          type="button"
          onClick={() => onGenerate(false)}
          disabled={isGenerating}
          className={`w-full py-2.5 px-4 text-xs font-semibold text-white bg-gradient-to-r ${theme.gradientClass} hover:brightness-110 active:scale-[0.99] disabled:opacity-60 rounded-md flex items-center justify-center gap-2 transition-all duration-150 shadow-sm`}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Hazırlanır...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Summativ Materialı Yarat</span>
            </>
          )}
        </button>

        {config.sourceMode === 'builtin' && (
          <button
            type="button"
            onClick={() => onGenerate(true)}
            disabled={isGenerating}
            className="w-full py-2 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors"
          >
            Daxili mənbə əsasında yeni suallar generasiya et
          </button>
        )}

        <button
          type="button"
          onClick={onAddBlankQuestion}
          className="w-full py-1.5 px-3 text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Vərəqə əl ilə yeni sual əlavə et</span>
        </button>
      </div>
    </aside>
  );
};
