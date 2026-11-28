import React, { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import {
  DIFFICULTY_LABELS,
  QUESTION_TYPE_LABELS,
} from '../data/curriculumBank';
import type {
  AssessmentQuestion,
  DifficultyLevel,
  QuestionType,
} from '../types/assessment';

interface QuestionEditorModalProps {
  question: AssessmentQuestion;
  onSave: (updated: AssessmentQuestion) => void;
  onClose: () => void;
}

export const QuestionEditorModal: React.FC<QuestionEditorModalProps> = ({
  question,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<AssessmentQuestion>(() =>
    structuredClone(question)
  );
  const letters = ['A', 'B', 'C', 'D', 'E'];

  const handleTypeChange = (newType: QuestionType) => {
    const next: AssessmentQuestion = { ...draft, type: newType };
    if (newType === 'mcq' && (!next.options || next.options.length === 0)) {
      next.options = ['Variant A', 'Variant B', 'Variant C', 'Variant D'];
      next.correctOptionIndex = 0;
    }
    if (newType === 'true_false' && next.trueFalseAnswer === undefined) {
      next.trueFalseAnswer = true;
      next.trueFalseExplanation = '';
    }
    if (newType === 'fill_blank' && !next.fillBlankText) {
      next.fillBlankText = 'Mətn daxilində ___ hissəsini tamamlayın.';
      next.wordBank = ['açar söz'];
      next.fillBlankAnswers = ['açar söz'];
    }
    if (
      newType === 'matching' &&
      (!next.matchingLeft || next.matchingLeft.length === 0)
    ) {
      next.matchingLeft = [
        { id: '1', prompt: 'Anlayış 1' },
        { id: '2', prompt: 'Anlayış 2' },
      ];
      next.matchingRight = [
        { key: 'a', text: 'Uyğun izah 1' },
        { key: 'b', text: 'Uyğun izah 2' },
        { key: 'c', text: 'Əlavə variant' },
      ];
      next.matchingAnswers = { '1': 'a', '2': 'b' };
    }
    if (newType === 'open_situation' && !next.expectedAnswer) {
      next.subQuestions = ['1) İzah edin.', '2) Nümunə göstərin.'];
      next.expectedAnswer = 'Elmi əsaslandırılmış cavab.';
      next.rubricSteps = [
        { criterion: 'Əsas anlayışı düzgün izah edir', points: 50 },
        { criterion: 'Nümunə ilə əsaslandırır', points: 50 },
      ];
    }
    setDraft(next);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 no-print">
      <div className="bg-white border border-slate-200 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Sualı Redaktə Et
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sual tipi
              </label>
              <select
                value={draft.type}
                onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              >
                {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((t) => (
                  <option key={t} value={t}>
                    {QUESTION_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Çətinlik
              </label>
              <select
                value={draft.difficulty}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    difficulty: Number(e.target.value) as DifficultyLevel,
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
              >
                {([1, 2, 3, 4] as DifficultyLevel[]).map((d) => (
                  <option key={d} value={d}>
                    {DIFFICULTY_LABELS[d]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Alt-standart
              </label>
              <input
                type="text"
                value={draft.standardCode}
                onChange={(e) =>
                  setDraft({ ...draft, standardCode: e.target.value })
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md font-mono-tabular"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bal
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={draft.points}
                onChange={(e) =>
                  setDraft({ ...draft, points: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md font-mono-tabular"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Sualın şərti / mətni
            </label>
            <textarea
              rows={3}
              value={draft.prompt}
              onChange={(e) => setDraft({ ...draft, prompt: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {draft.type === 'mcq' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700">
                  Cavab variantları (Düzgün variantı seçin)
                </span>
                {(draft.options?.length ?? 0) < 5 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        options: [...(draft.options ?? []), 'Yeni variant'],
                      })
                    }
                    className="px-2 py-1 text-xs border border-slate-300 rounded hover:bg-slate-50 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Variant
                  </button>
                )}
              </div>
              {(draft.options ?? []).map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correct-mcq"
                    checked={(draft.correctOptionIndex ?? 0) === idx}
                    onChange={() => setDraft({ ...draft, correctOptionIndex: idx })}
                    className="accent-blue-700"
                  />
                  <span className="text-xs font-semibold w-5 text-slate-700">
                    {letters[idx]})
                  </span>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...(draft.options ?? [])];
                      next[idx] = e.target.value;
                      setDraft({ ...draft, options: next });
                    }}
                    className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                  />
                </div>
              ))}
            </div>
          )}

          {draft.type === 'true_false' && (
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <span className="text-xs font-medium text-slate-700">Düzgün cavab:</span>
                <label className="flex items-center gap-1.5 text-xs">
                  <input
                    type="radio"
                    checked={draft.trueFalseAnswer === true}
                    onChange={() => setDraft({ ...draft, trueFalseAnswer: true })}
                    className="accent-blue-700"
                  />
                  Doğru
                </label>
                <label className="flex items-center gap-1.5 text-xs">
                  <input
                    type="radio"
                    checked={draft.trueFalseAnswer === false}
                    onChange={() => setDraft({ ...draft, trueFalseAnswer: false })}
                    className="accent-blue-700"
                  />
                  Yanlış
                </label>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Cavab açarı üçün qısa izah
                </label>
                <input
                  type="text"
                  value={draft.trueFalseExplanation ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, trueFalseExplanation: e.target.value })
                  }
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
            </div>
          )}

          {draft.type === 'fill_blank' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Boşluqlu cümlə (boşluqlar üçün ___ yazın)
                </label>
                <textarea
                  rows={2}
                  value={draft.fillBlankText ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, fillBlankText: e.target.value })
                  }
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Açar sözlər (vergüllə ayırın)
                </label>
                <input
                  type="text"
                  value={(draft.wordBank ?? []).join(', ')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      wordBank: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Düzgün cavablar ardıcıllıqla (vergüllə ayırın)
                </label>
                <input
                  type="text"
                  value={(draft.fillBlankAnswers ?? []).join(', ')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      fillBlankAnswers: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
            </div>
          )}

          {draft.type === 'matching' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-700">Sol sütun (1, 2, 3...)</div>
                {(draft.matchingLeft ?? []).map((item, idx) => (
                  <div key={item.id} className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold w-5">{item.id}.</span>
                    <input
                      type="text"
                      value={item.prompt}
                      onChange={(e) => {
                        const next = [...(draft.matchingLeft ?? [])];
                        next[idx] = { ...item, prompt: e.target.value };
                        setDraft({ ...draft, matchingLeft: next });
                      }}
                      className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded"
                    />
                    <select
                      value={draft.matchingAnswers?.[item.id] ?? 'a'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          matchingAnswers: {
                            ...(draft.matchingAnswers ?? {}),
                            [item.id]: e.target.value,
                          },
                        })
                      }
                      className="px-1.5 py-1 text-xs border border-slate-300 rounded"
                      title="Düzgün hərf"
                    >
                      {(draft.matchingRight ?? []).map((r) => (
                        <option key={r.key} value={r.key}>
                          → {r.key}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-700">Sağ sütun (a, b, c...)</div>
                {(draft.matchingRight ?? []).map((opt, idx) => (
                  <div key={opt.key} className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold w-5">{opt.key})</span>
                    <input
                      type="text"
                      value={opt.text}
                      onChange={(e) => {
                        const next = [...(draft.matchingRight ?? [])];
                        next[idx] = { ...opt, text: e.target.value };
                        setDraft({ ...draft, matchingRight: next });
                      }}
                      className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {draft.type === 'open_situation' && (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-700">
                    Alt tapşırıqlar
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        subQuestions: [
                          ...(draft.subQuestions ?? []),
                          `${(draft.subQuestions?.length ?? 0) + 1}) Yeni alt sual`,
                        ],
                      })
                    }
                    className="px-2 py-0.5 text-xs border border-slate-300 rounded hover:bg-slate-50 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Alt sual
                  </button>
                </div>
                <div className="space-y-1.5">
                  {(draft.subQuestions ?? []).map((sq, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={sq}
                        onChange={(e) => {
                          const next = [...(draft.subQuestions ?? [])];
                          next[idx] = e.target.value;
                          setDraft({ ...draft, subQuestions: next });
                        }}
                        className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            subQuestions: (draft.subQuestions ?? []).filter(
                              (_, si) => si !== idx
                            ),
                          })
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nümunəvi cavab (Cavab açarı üçün)
                </label>
                <textarea
                  rows={2}
                  value={draft.expectedAnswer ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, expectedAnswer: e.target.value })
                  }
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 bg-slate-50 rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-md"
          >
            Ləğv et
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
          >
            Dəyişiklikləri Saxla
          </button>
        </div>
      </div>
    </div>
  );
};
