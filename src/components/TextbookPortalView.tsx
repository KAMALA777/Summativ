import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { formatGradeLabel } from '../data/curriculumBank';
import type { PortalBook } from '../types/assessment';

interface TextbookPortalViewProps {
  initialGrade: number;
  onUseBookForAssessment: (payload: {
    book: PortalBook;
    extractedText: string;
    pdfUrl?: string;
    readUrl?: string;
  }) => void;
}

export const TextbookPortalView: React.FC<TextbookPortalViewProps> = ({
  initialGrade,
  onUseBookForAssessment,
}) => {
  const [grade, setGrade] = useState<number>(initialGrade);
  const [portal, setPortal] = useState<'all' | 'trims' | 'ederslik'>('all');
  const [category, setCategory] = useState<'c-1' | 'c-8' | ''>('c-1');
  const [query, setQuery] = useState('');
  const [books, setBooks] = useState<PortalBook[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingBookId, setLoadingBookId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [brokenCovers, setBrokenCovers] = useState<Record<string, boolean>>({});

  const fetchCatalog = async (
    targetGrade = grade,
    targetPortal = portal,
    targetCat = category,
    targetQ = query
  ) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams({
        grade: String(targetGrade),
        portal: targetPortal,
        category: targetCat,
        q: targetQ.trim(),
      });
      const res = await fetch(`/api/books/catalog?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Kitab kataloqu yüklənə bilmədi.');
      }
      setBooks(Array.isArray(data.books) ? data.books : []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Portallara qoşularkən xəta baş verdi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog(grade, portal, category, '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grade, portal, category]);

  const handleSelectBook = async (book: PortalBook) => {
    setLoadingBookId(book.id);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/books/load-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portal: book.portal,
          bookId: book.bookId,
          title: book.title,
          grade: book.grade,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Kitab məzmunu oxuna bilmədi.');
      }
      onUseBookForAssessment({
        book,
        extractedText: data.extractedText || book.title,
        pdfUrl: data.pdfUrl,
        readUrl: data.readUrl || book.readUrl,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Kitab yüklənərkən xəta baş verdi.'
      );
    } finally {
      setLoadingBookId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header & Filters */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              TRIMS və E-Dərslik Rəsmi Kitab Kataloqu
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Azərbaycan Respublikası Elm və Təhsil Nazirliyinin{' '}
              <a
                href="https://trims.edu.az"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 hover:underline font-medium"
              >
                trims.edu.az
              </a>{' '}
              və{' '}
              <a
                href="https://www.e-derslik.edu.az"
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-700 hover:underline font-medium"
              >
                e-derslik.edu.az
              </a>{' '}
              portallarındakı bütün 1–11-ci sinif dərslikləri birbaşa buradan seçilə bilər.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchCatalog()}
            disabled={isLoading}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 inline-flex items-center gap-1.5 shrink-0 self-start"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Yenilə
          </button>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Sinif (1–11)
            </label>
            <select
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value))}
              className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => (
                <option key={g} value={g}>
                  {formatGradeLabel(g)}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Portal
            </label>
            <select
              value={portal}
              onChange={(e) =>
                setPortal(e.target.value as 'all' | 'trims' | 'ederslik')
              }
              className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="all">Hər iki portal (TRIMS + E-Dərslik)</option>
              <option value="trims">Yalnız TRIMS (trims.edu.az)</option>
              <option value="ederslik">Yalnız E-Dərslik (e-derslik.edu.az)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              TRIMS Növü
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'c-1' | 'c-8' | '')}
              disabled={portal === 'ederslik'}
              className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white disabled:opacity-50"
            >
              <option value="c-1">Dərsliklər</option>
              <option value="c-8">Metodik vəsaitlər</option>
              <option value="">Bütün resurslar</option>
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Kitab və ya fənn axtarışı
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchCatalog();
              }}
              className="flex gap-1.5"
            >
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Məs: Təbiət, Biologiya, Riyaziyyat..."
                  className="w-full pl-8 pr-2.5 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md shrink-0"
              >
                Axtar
              </button>
            </form>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-xs font-medium px-4 py-3 rounded-lg">
          {errorMsg}
        </div>
      )}

      {/* Results Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="bg-white border border-slate-200 rounded-lg p-4 h-44 animate-pulse flex gap-3"
            >
              <div className="w-20 h-28 bg-slate-200 rounded shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-4 bg-slate-200 rounded w-full" />
                <div className="h-4 bg-slate-200 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">
            Seçilmiş filtr üzrə kitab tapılmadı.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Axtarış sözünü dəyişin və ya başqa sinif / portal seçin.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-xs text-slate-600 font-mono-tabular px-1">
            Tapılan kitab sayı: {books.length} ({formatGradeLabel(grade)})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map((book) => {
              const isSelecting = loadingBookId === book.id;
              const isCoverBroken = brokenCovers[book.id];
              return (
                <article
                  key={book.id}
                  className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-3 hover:border-blue-300 transition-colors shadow-xs"
                >
                  <div className="flex gap-3.5">
                    {isCoverBroken ? (
                      <div className="w-20 h-28 rounded bg-gradient-to-br from-slate-100 to-blue-50 border border-slate-200 flex flex-col items-center justify-center p-2 text-center shrink-0">
                        <BookOpen className="w-5 h-5 text-blue-700 mb-1" />
                        <span className="text-[10px] text-slate-600 font-medium line-clamp-2">
                          {formatGradeLabel(book.grade)}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenCovers((prev) => ({ ...prev, [book.id]: true }))
                        }
                        className="w-20 h-28 object-cover rounded border border-slate-200 shrink-0 bg-slate-100"
                      />
                    )}

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`font-semibold ${
                            book.portal === 'trims'
                              ? 'text-blue-700'
                              : 'text-teal-700'
                          }`}
                        >
                          {book.portal === 'trims' ? 'TRIMS' : 'E-Dərslik'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{book.resourceType}</span>
                      </div>
                      <h3 className="text-xs font-semibold text-slate-900 leading-snug line-clamp-3">
                        {book.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleSelectBook(book)}
                      disabled={isSelecting}
                      className="flex-1 py-1.5 px-2.5 text-xs font-medium text-white bg-gradient-to-r from-blue-700 to-teal-600 hover:brightness-110 disabled:opacity-60 rounded flex items-center justify-center gap-1.5 transition-all"
                    >
                      {isSelecting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Yüklənir...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Mənbə kimi seç</span>
                        </>
                      )}
                    </button>

                    <a
                      href={book.readUrl || book.detailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-1.5 px-2.5 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded inline-flex items-center gap-1 shrink-0"
                      title="Rəsmi portalda aç"
                    >
                      <span>Aç</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
