import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { BUILTIN_BANKS, QUESTION_TYPE_LABELS, formatGradeLabel } from '../data/curriculumBank';
import { VisualRenderer } from './VisualRenderer';

interface BuiltinLibraryViewProps {
  onSelectBank: (grade: number, subject: string, unitTitle: string) => void;
}

export const BuiltinLibraryView: React.FC<BuiltinLibraryViewProps> = ({
  onSelectBank,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeBank = BUILTIN_BANKS[activeIndex] ?? BUILTIN_BANKS[0];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Saytın Daxili Kurikulum və Sual Bankı
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              6-cı sinif Təbiət, 9-cu sinif Biologiya və digər fənlər üzrə hazır faktoloji xülasələr, cədvəllər və diaqramlı suallar.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
            {BUILTIN_BANKS.map((bank, idx) => (
              <button
                key={`${bank.grade}-${bank.subject}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeIndex === idx
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {formatGradeLabel(bank.grade)} · {bank.subject}
              </button>
            ))}
          </div>
        </div>

        {/* Units */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Bölmələr və Hazır Faktoloji Baza ({activeBank.units.length} bölmə)
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {activeBank.units.map((unit) => (
              <div
                key={unit.id}
                className="border border-slate-200 rounded-md p-4 bg-slate-50/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {unit.title}
                    </div>
                    <div className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                      Alt-standartlar: {unit.standards.join(', ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectBank(
                        activeBank.grade,
                        activeBank.subject,
                        unit.title
                      )
                    }
                    className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md inline-flex items-center gap-1.5 shrink-0"
                  >
                    Bu bölmə ilə KSQ yarat
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed mb-2">
                  {unit.factualSummary}
                </p>
                <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                  {unit.keyFacts.map((fact, fIdx) => (
                    <li key={fIdx}>{fact}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Sample Questions in Bank */}
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-700" />
              Hazır Sual Bankı Nümunələri ({activeBank.questions.length} sual)
            </h3>
          </div>
          <div className="space-y-3">
            {activeBank.questions.slice(0, 6).map((q, idx) => (
              <div
                key={q.id}
                className="border border-slate-200 rounded-md p-4 bg-white"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                  <span className="font-semibold text-slate-900">
                    Sual {idx + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{QUESTION_TYPE_LABELS[q.type]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    Alt-st: {q.standardCode}
                  </span>
                </div>
                <p className="text-sm text-slate-900">{q.prompt}</p>
                {q.visual && (
                  <div className="mt-2">
                    <VisualRenderer visual={q.visual} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
