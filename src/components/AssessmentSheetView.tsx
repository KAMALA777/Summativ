import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DIFFICULTY_ROMAN, formatGradeLabel } from '../data/curriculumBank';
import type { AssessmentDocument, AssessmentQuestion } from '../types/assessment';
import { getEffectiveSubject } from '../utils/assessmentEngine';
import { DIFFICULTY_COLOR_BAR, getSubjectTheme } from '../utils/subjectTheme';
import { VisualRenderer } from './VisualRenderer';

interface AssessmentSheetViewProps {
  doc: AssessmentDocument;
  regeneratingId: string | null;
  onEditQuestion: (q: AssessmentQuestion) => void;
  onEditVisual: (q: AssessmentQuestion) => void;
  onRegenerateQuestion: (q: AssessmentQuestion) => void;
  onMoveQuestion: (index: number, direction: -1 | 1) => void;
  onDeleteQuestion: (id: string) => void;
  onUpdatePoints: (id: string, points: number) => void;
  onAddBlankQuestion: () => void;
}

export const AssessmentSheetView: React.FC<AssessmentSheetViewProps> = ({
  doc,
  regeneratingId,
  onEditQuestion,
  onEditVisual,
  onRegenerateQuestion,
  onMoveQuestion,
  onDeleteQuestion,
  onUpdatePoints,
  onAddBlankQuestion,
}) => {
  const { config, questions } = doc;
  const subject = getEffectiveSubject(config);
  const theme = getSubjectTheme(subject);
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="a4-sheet mx-auto bg-white border border-slate-200/90 shadow-lg shadow-slate-900/5 rounded-xs p-7 sm:p-10 text-slate-900 relative overflow-hidden"
    >
      {/* Subtle top tonal accent bar on screen */}
      <div
        className={`no-print absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${theme.headerStrip}`}
      />

      {/* Official Header */}
      <header className="border-b-2 border-slate-900 pb-3 mb-4 text-center">
        <div className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
          {config.schoolName || 'Azərbaycan Respublikası Ümumtəhsil Məktəbi'}
        </div>
        <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1 font-serif-print">
          {formatGradeLabel(config.grade)} · {subject} — {config.kind} №
          {config.assessmentNumber} ({config.variant} variantı)
        </h1>
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
          <span>{config.semester}</span>
          <span aria-hidden="true">·</span>
          <span>Bölmə: {config.unitTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">Vaxt: {config.durationMinutes} dəqiqə</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">Maksimum bal: {totalPoints}</span>
        </div>
      </header>

      {/* Student Metadata Block */}
      <div className="border border-slate-400 rounded-xs mb-6 text-xs bg-slate-50/40 print:bg-white">
        <div className="grid grid-cols-12 border-b border-slate-300">
          <div className="col-span-6 px-3 py-2 border-r border-slate-300">
            <span className="font-semibold">Ad, Soyad:</span>{' '}
            <span className="inline-block border-b border-dotted border-slate-400 w-36 sm:w-48 align-bottom" />
          </div>
          <div className="col-span-3 px-3 py-2 border-r border-slate-300">
            <span className="font-semibold">Sinif:</span>{' '}
            <span className="inline-block border-b border-dotted border-slate-400 w-12 align-bottom" />
          </div>
          <div className="col-span-3 px-3 py-2">
            <span className="font-semibold">Tarix:</span>{' '}
            <span className="font-mono-tabular text-slate-400">___.___.202_</span>
          </div>
        </div>
        <div className="grid grid-cols-12">
          <div className="col-span-6 px-3 py-2 border-r border-slate-300">
            <span className="font-semibold">Fənn müəllimi:</span>{' '}
            <span>{config.teacherName || '_______________________'}</span>
          </div>
          <div className="col-span-3 px-3 py-2 border-r border-slate-300">
            <span className="font-semibold">Topladığı bal:</span>{' '}
            <span className="font-mono-tabular text-slate-400">___ / {totalPoints}</span>
          </div>
          <div className="col-span-3 px-3 py-2">
            <span className="font-semibold">Qiymət:</span>{' '}
            <span className="inline-block border-b border-dotted border-slate-400 w-12 align-bottom" />
          </div>
        </div>
      </div>

      {/* Empty State */}
      {questions.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-lg p-10 text-center my-8">
          <p className="text-sm font-medium text-slate-700 mb-3">
            Hazırda vərəqdə sual yoxdur.
          </p>
          <button
            type="button"
            onClick={onAddBlankQuestion}
            className={`px-4 py-2 text-xs font-medium text-white bg-gradient-to-r ${theme.gradientClass} rounded-md inline-flex items-center gap-1.5 no-print shadow-xs`}
          >
            <Plus className="w-3.5 h-3.5" /> Yeni Sual Əlavə Et
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {questions.map((q, idx) => {
              const isRegen = regeneratingId === q.id;
              const diffColor = DIFFICULTY_COLOR_BAR[q.difficulty];
              return (
                <motion.article
                  key={q.id}
                  layout="position"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative pb-4 pt-1.5 px-2 -mx-2 rounded-md border-b border-slate-200 last:border-b-0 hover:bg-slate-50/70 transition-colors print:hover:bg-transparent print-break-avoid"
                >
                  {/* Question Header + Inline Toolbar */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 text-[13.5px] leading-relaxed text-slate-900">
                      <span className={`font-bold mr-1.5 ${theme.accentText} print:text-slate-900`}>
                        {idx + 1}.
                      </span>
                      <span>{q.prompt}</span>
                      <span className="ml-2 text-[11px] font-mono-tabular whitespace-nowrap text-slate-500">
                        ({q.points} bal ·{' '}
                        <span className={`${diffColor.text} print:text-slate-600 font-medium`}>
                          {DIFFICULTY_ROMAN[q.difficulty]} səv.
                        </span>{' '}
                        · Alt-st: {q.standardCode})
                      </span>
                    </div>

                  {/* Interactive Question Actions (Hidden on print) */}
                  <div className="no-print flex items-center gap-1 shrink-0 opacity-90 sm:opacity-60 sm:group-hover:opacity-100 transition-opacity">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={q.points}
                      onChange={(e) =>
                        onUpdatePoints(q.id, Math.max(1, Number(e.target.value) || 1))
                      }
                      title="Balı dəyiş"
                      className="w-12 px-1.5 py-1 text-[11px] font-mono-tabular border border-slate-300 rounded text-center bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => onEditQuestion(q)}
                      title="Sualı redaktə et"
                      className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditVisual(q)}
                      title="Cədvəl / Diaqram / Sxem / Şəkil əlavə et və ya redaktə et"
                      className={`p-1.5 rounded ${
                        q.visual
                          ? 'text-blue-700 bg-blue-50 hover:bg-blue-100'
                          : 'text-slate-600 hover:text-blue-700 hover:bg-blue-50'
                      }`}
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRegenerateQuestion(q)}
                      disabled={isRegen}
                      title="Bu sualı yenidən yarat"
                      className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded disabled:opacity-40"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isRegen ? 'animate-spin' : ''}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveQuestion(idx, -1)}
                      disabled={idx === 0}
                      title="Yuxarı qaldır"
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveQuestion(idx, 1)}
                      disabled={idx === questions.length - 1}
                      title="Aşağı endir"
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteQuestion(q.id)}
                      title="Sualı sil"
                      className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Attached Visual (Table / Chart / Diagram / Image) */}
                {q.visual && (
                  <div className="pl-5">
                    <VisualRenderer visual={q.visual} />
                  </div>
                )}

                {/* Question Type Body */}
                <div className="pl-5 mt-2 text-[13px] text-slate-800">
                  {q.type === 'mcq' && q.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-baseline gap-2">
                          <span className="font-semibold text-slate-900">
                            {letters[oIdx]})
                          </span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {q.type === 'true_false' && (
                    <div className="flex items-center gap-6 text-xs font-medium text-slate-700 mt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block w-3.5 h-3.5 border border-slate-500 rounded-xs" />
                        Doğru
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block w-3.5 h-3.5 border border-slate-500 rounded-xs" />
                        Yanlış
                      </span>
                    </div>
                  )}

                  {q.type === 'fill_blank' && (
                    <div className="space-y-1.5">
                      <p className="leading-relaxed text-slate-900">
                        {q.fillBlankText}
                      </p>
                      {q.wordBank && q.wordBank.length > 0 && (
                        <div className="text-xs text-slate-600">
                          <span className="font-semibold">Açar sözlər:</span>{' '}
                          {q.wordBank.join(' · ')}
                        </div>
                      )}
                    </div>
                  )}

                  {q.type === 'matching' && q.matchingLeft && q.matchingRight && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1.5">
                      <div className="space-y-1">
                        {q.matchingLeft.map((item) => (
                          <div key={item.id} className="flex gap-1.5">
                            <span className="font-semibold">{item.id}.</span>
                            <span>{item.prompt}</span>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-1">
                        {q.matchingRight.map((opt) => (
                          <div key={opt.key} className="flex gap-1.5">
                            <span className="font-semibold">{opt.key})</span>
                            <span>{opt.text}</span>
                          </div>
                        ))}
                      </div>
                      <div className="sm:col-span-2 text-xs text-slate-600 pt-1">
                        Cavab: {q.matchingLeft.map((l) => `${l.id} — ____`).join('   ')}
                      </div>
                    </div>
                  )}

                  {q.type === 'open_situation' && (
                    <div className="space-y-2 mt-1">
                      {q.subQuestions?.map((sq, sIdx) => (
                        <div key={sIdx}>
                          <p className="text-slate-900">{sq}</p>
                          <div className="mt-2 space-y-3">
                            <div className="border-b border-dotted border-slate-400 h-4" />
                            <div className="border-b border-dotted border-slate-400 h-4" />
                          </div>
                        </div>
                      ))}
                      {(!q.subQuestions || q.subQuestions.length === 0) && (
                        <div className="mt-2 space-y-3">
                          <div className="border-b border-dotted border-slate-400 h-4" />
                          <div className="border-b border-dotted border-slate-400 h-4" />
                          <div className="border-b border-dotted border-slate-400 h-4" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Bottom Add Question Button (No print) */}
      <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between no-print">
        <button
          type="button"
          onClick={onAddBlankQuestion}
          className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Sual Əlavə Et
        </button>
        <div className="text-xs text-slate-500 font-mono-tabular">
          Cəmi sual: {questions.length} · Ümumi bal: {totalPoints}
        </div>
      </div>
    </motion.div>
  );
};
