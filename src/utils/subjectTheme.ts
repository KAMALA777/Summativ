import type { DifficultyLevel } from '../types/assessment';

export interface SubjectTheme {
  gradientClass: string;
  accentText: string;
  accentBorder: string;
  softBg: string;
  headerStrip: string;
}

export function getSubjectTheme(subject: string): SubjectTheme {
  const s = subject.toLowerCase();
  if (s.includes('biologiya') || s.includes('təbiət') || s.includes('həyat')) {
    return {
      gradientClass: 'from-emerald-600 via-teal-600 to-cyan-600',
      accentText: 'text-teal-700',
      accentBorder: 'border-teal-300',
      softBg: 'bg-teal-50/70',
      headerStrip: 'from-emerald-600 via-teal-500 to-sky-500',
    };
  }
  if (s.includes('kimya') || s.includes('fizika') || s.includes('informatika')) {
    return {
      gradientClass: 'from-indigo-600 via-violet-600 to-blue-600',
      accentText: 'text-indigo-700',
      accentBorder: 'border-indigo-300',
      softBg: 'bg-indigo-50/70',
      headerStrip: 'from-indigo-600 via-violet-500 to-cyan-500',
    };
  }
  if (s.includes('riyaziyyat') || s.includes('coğrafiya')) {
    return {
      gradientClass: 'from-blue-700 via-sky-600 to-cyan-600',
      accentText: 'text-blue-700',
      accentBorder: 'border-blue-300',
      softBg: 'bg-blue-50/70',
      headerStrip: 'from-blue-700 via-sky-500 to-teal-500',
    };
  }
  if (s.includes('tarix') || s.includes('azərbaycan') || s.includes('ədb')) {
    return {
      gradientClass: 'from-rose-600 via-orange-600 to-amber-600',
      accentText: 'text-rose-700',
      accentBorder: 'border-rose-300',
      softBg: 'bg-rose-50/60',
      headerStrip: 'from-rose-600 via-amber-500 to-indigo-600',
    };
  }
  return {
    gradientClass: 'from-blue-700 via-indigo-700 to-teal-600',
    accentText: 'text-blue-700',
    accentBorder: 'border-blue-300',
    softBg: 'bg-blue-50/70',
    headerStrip: 'from-blue-700 via-indigo-600 to-teal-500',
  };
}

export const DIFFICULTY_COLOR_BAR: Record<
  DifficultyLevel,
  { bar: string; text: string; label: string }
> = {
  1: { bar: 'bg-emerald-500', text: 'text-emerald-700', label: 'I · Asan' },
  2: { bar: 'bg-sky-500', text: 'text-sky-700', label: 'II · Orta' },
  3: { bar: 'bg-amber-500', text: 'text-amber-700', label: 'III · Çətin' },
  4: { bar: 'bg-rose-600', text: 'text-rose-700', label: 'IV · Yüksək' },
};
