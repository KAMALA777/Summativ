import React from 'react';
import {
  DIFFICULTY_ROMAN,
  QUESTION_TYPE_LABELS,
  formatGradeLabel,
} from '../data/curriculumBank';
import type { AssessmentDocument, AssessmentQuestion } from '../types/assessment';
import { GRADING_SCALE, getEffectiveSubject } from '../utils/assessmentEngine';

function formatCorrectSummary(q: AssessmentQuestion): string {
  const letters = ['A', 'B', 'C', 'D', 'E'];
  if (q.type === 'mcq') {
    const idx = q.correctOptionIndex ?? 0;
    return `${letters[idx] ?? 'A'}) ${q.options?.[idx] ?? ''}`;
  }
  if (q.type === 'true_false') {
    return `${q.trueFalseAnswer ? 'Doğru' : 'Yanlış'}${
      q.trueFalseExplanation ? ` — ${q.trueFalseExplanation}` : ''
    }`;
  }
  if (q.type === 'matching' && q.matchingAnswers) {
    return Object.entries(q.matchingAnswers)
      .map(([k, v]) => `${k} → ${v}`)
      .join(' · ');
  }
  if (q.type === 'fill_blank' && q.fillBlankAnswers) {
    return q.fillBlankAnswers.join(' / ');
  }
  if (q.type === 'open_situation') {
    return q.expectedAnswer ?? 'Rubrik meyarları ilə qiymətləndirilir.';
  }
  return '';
}

export const AnswerKeyView: React.FC<{ doc: AssessmentDocument }> = ({ doc }) => {
  const { config, questions } = doc;
  const subject = getEffectiveSubject(config);
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
  const openQuestions = questions
    .map((q, idx) => ({ q, num: idx + 1 }))
    .filter(({ q }) => q.type === 'open_situation');

  return (
    <div className="a4-sheet mx-auto bg-white border border-slate-200 shadow-sm p-8 sm:p-10 text-slate-900">
      <div className="border-b-2 border-slate-900 pb-3 mb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            Cavab Açarı və Qiymətləndirmə Meyarları
          </h2>
          <span className="text-xs font-mono-tabular text-slate-600">
            Ümumi bal: {totalPoints}
          </span>
        </div>
        <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-2">
          <span>{formatGradeLabel(config.grade)}</span>
          <span aria-hidden="true">·</span>
          <span>{subject}</span>
          <span aria-hidden="true">·</span>
          <span>
            {config.kind} №{config.assessmentNumber} ({config.variant} variantı)
          </span>
          <span aria-hidden="true">·</span>
          <span>{config.unitTitle}</span>
        </div>
      </div>

      {/* Main Answer Key Table */}
      <div className="border border-slate-300 rounded-md overflow-hidden mb-6">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-300">
              <th className="px-2.5 py-2 text-center font-semibold border-r border-slate-300 w-10">
                №
              </th>
              <th className="px-2.5 py-2 text-left font-semibold border-r border-slate-300 w-32">
                Sual tipi
              </th>
              <th className="px-2.5 py-2 text-center font-semibold border-r border-slate-300 w-20">
                Səviyyə
              </th>
              <th className="px-2.5 py-2 text-center font-semibold border-r border-slate-300 w-20">
                Alt-st.
              </th>
              <th className="px-2.5 py-2 text-center font-semibold border-r border-slate-300 w-14">
                Bal
              </th>
              <th className="px-2.5 py-2 text-left font-semibold">
                Düzgün cavab / Qısa meyar
              </th>
            </tr>
          </thead>
          <tbody>
            {questions.map((q, idx) => (
              <tr
                key={q.id}
                className="border-b last:border-b-0 border-slate-200 align-top"
              >
                <td className="px-2.5 py-2 text-center font-mono-tabular font-semibold border-r border-slate-200">
                  {idx + 1}
                </td>
                <td className="px-2.5 py-2 text-slate-700 border-r border-slate-200">
                  {QUESTION_TYPE_LABELS[q.type]}
                </td>
                <td className="px-2.5 py-2 text-center font-mono-tabular border-r border-slate-200">
                  {DIFFICULTY_ROMAN[q.difficulty]}
                </td>
                <td className="px-2.5 py-2 text-center font-mono-tabular text-slate-600 border-r border-slate-200">
                  {q.standardCode}
                </td>
                <td className="px-2.5 py-2 text-center font-mono-tabular font-semibold border-r border-slate-200">
                  {q.points}
                </td>
                <td className="px-2.5 py-2 text-slate-900">
                  {formatCorrectSummary(q)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detailed Rubrics for Open/Situation Questions */}
      {openQuestions.length > 0 && (
        <div className="mb-6 print-break-avoid">
          <h3 className="text-sm font-semibold text-slate-900 mb-2.5">
            Açıq və Situasiya Tapşırıqları üzrə Qiymətləndirmə Rubriki
          </h3>
          <div className="space-y-3">
            {openQuestions.map(({ q, num }) => (
              <div
                key={q.id}
                className="border border-slate-300 rounded-md p-3 text-xs bg-slate-50/50"
              >
                <div className="flex items-center justify-between font-semibold text-slate-900 mb-1.5">
                  <span>
                    Sual {num} ({q.points} bal · Alt-standart {q.standardCode})
                  </span>
                </div>
                {q.expectedAnswer && (
                  <p className="text-slate-700 mb-2">
                    <span className="font-semibold">Gözlənilən cavab:</span>{' '}
                    {q.expectedAnswer}
                  </p>
                )}
                {q.rubricSteps && q.rubricSteps.length > 0 && (
                  <ul className="space-y-1 text-slate-700">
                    {q.rubricSteps.map((step, sIdx) => (
                      <li key={sIdx} className="flex items-center justify-between gap-4 border-t border-slate-200 pt-1">
                        <span>{step.criterion}</span>
                        <span className="font-mono-tabular font-semibold shrink-0">
                          {step.points}% ({Math.round((q.points * step.points) / 100)} bal)
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Official Grading Scale */}
      <div className="print-break-avoid">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">
          Qiymətləndirmə Şkalası (100 ballıq sistem)
        </h3>
        <div className="border border-slate-300 rounded-md overflow-hidden max-w-md">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300">
                <th className="px-3 py-1.5 text-left font-semibold border-r border-slate-300">
                  Bal aralığı
                </th>
                <th className="px-3 py-1.5 text-center font-semibold border-r border-slate-300">
                  Qiymət
                </th>
                <th className="px-3 py-1.5 text-left font-semibold">
                  Səviyyə
                </th>
              </tr>
            </thead>
            <tbody>
              {GRADING_SCALE.map((row) => {
                const tint =
                  row.grade === '5'
                    ? 'bg-emerald-50/70 text-emerald-900'
                    : row.grade === '4'
                    ? 'bg-sky-50/70 text-sky-900'
                    : row.grade === '3'
                    ? 'bg-amber-50/70 text-amber-900'
                    : 'bg-rose-50/70 text-rose-900';
                return (
                  <tr key={row.grade} className={`border-b last:border-b-0 border-slate-200 ${tint}`}>
                    <td className="px-3 py-1.5 font-mono-tabular border-r border-slate-200">
                      {row.range}
                    </td>
                    <td className="px-3 py-1.5 text-center font-bold border-r border-slate-200">
                      "{row.grade}"
                    </td>
                    <td className="px-3 py-1.5 font-medium">{row.label}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
