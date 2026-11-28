import React, { useState } from 'react';
import { X, Plus, Trash2, Upload } from 'lucide-react';
import type {
  ChartKind,
  DiagramKind,
  QuestionVisual,
  VisualType,
} from '../types/assessment';
import { VisualRenderer } from './VisualRenderer';

interface VisualEditorModalProps {
  initialVisual?: QuestionVisual;
  onSave: (visual: QuestionVisual | undefined) => void;
  onClose: () => void;
}

function createDefaultVisual(type: VisualType): QuestionVisual {
  if (type === 'table') {
    return {
      type: 'table',
      title: 'Müqayisəli göstəricilər cədvəli',
      headers: ['Göstərici', 'I Nümunə', 'II Nümunə'],
      rows: [
        ['Parametr 1', '12', '24'],
        ['Parametr 2', 'Yüksək', 'Aşağı'],
      ],
    };
  }
  if (type === 'chart') {
    return {
      type: 'chart',
      chartType: 'bar',
      title: 'Təcrübə göstəricilərinin müqayisəsi',
      xLabel: 'Mərhələlər',
      yLabel: 'Göstərici',
      data: [
        { label: 'Mərhələ 1', value: 25 },
        { label: 'Mərhələ 2', value: 48 },
        { label: 'Mərhələ 3', value: 72 },
        { label: 'Mərhələ 4', value: 40 },
      ],
    };
  }
  if (type === 'diagram') {
    return {
      type: 'diagram',
      diagramKind: 'cycle_flow',
      title: 'Prosesin mərhələli sxemi',
      nodes: [
        { id: 'n1', label: 'Başlanğıc mərhələ', sublabel: 'Təsir amili' },
        { id: 'n2', label: 'Əsas reaksiya', sublabel: 'Çevrilmə' },
        { id: 'n3', label: 'Son nəticə', sublabel: 'Məhsul' },
      ],
      caption: 'Sxem: Ardıcıl mərhələlər',
    };
  }
  return {
    type: 'image',
    title: 'Əlavə edilmiş sxem / şəkil',
    dataUrl: '',
    caption: '',
  };
}

export const VisualEditorModal: React.FC<VisualEditorModalProps> = ({
  initialVisual,
  onSave,
  onClose,
}) => {
  const [visual, setVisual] = useState<QuestionVisual>(
    initialVisual ? structuredClone(initialVisual) : createDefaultVisual('table')
  );

  const switchType = (newType: VisualType) => {
    if (visual.type === newType) return;
    setVisual(createDefaultVisual(newType));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setVisual({
          type: 'image',
          title: file.name.replace(/\.[^.]+$/, ''),
          dataUrl: reader.result,
          caption: '',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 no-print">
      <div className="bg-white border border-slate-200 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Vizual Element Redaktoru (Cədvəl, Diaqram, Sxem, Şəkil)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100"
            aria-label="Bağla"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Type Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
            {(
              [
                ['table', 'Cədvəl'],
                ['chart', 'Diaqram (Qrafik)'],
                ['diagram', 'Proses Sxemi'],
                ['image', 'Şəkil Yüklə'],
              ] as [VisualType, string][]
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => switchType(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  visual.type === t
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Form Controls */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Başlıq
                </label>
                <input
                  type="text"
                  value={visual.title}
                  onChange={(e) => setVisual({ ...visual, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {visual.type === 'table' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">
                      Sütunlar və Sətirlər
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setVisual({
                            ...visual,
                            headers: [...visual.headers, `Sütun ${visual.headers.length + 1}`],
                            rows: visual.rows.map((r) => [...r, '']),
                          })
                        }
                        className="px-2.5 py-1 text-xs border border-slate-300 rounded hover:bg-slate-50 flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Sütun
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setVisual({
                            ...visual,
                            rows: [...visual.rows, visual.headers.map(() => '')],
                          })
                        }
                        className="px-2.5 py-1 text-xs border border-slate-300 rounded hover:bg-slate-50 flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Sətir
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${visual.headers.length}, minmax(0, 1fr))` }}>
                      {visual.headers.map((h, hIdx) => (
                        <div key={hIdx} className="relative">
                          <input
                            type="text"
                            value={h}
                            onChange={(e) => {
                              const next = [...visual.headers];
                              next[hIdx] = e.target.value;
                              setVisual({ ...visual, headers: next });
                            }}
                            className="w-full px-2 py-1 text-xs font-semibold bg-slate-50 border border-slate-300 rounded"
                            placeholder={`Başlıq ${hIdx + 1}`}
                          />
                        </div>
                      ))}
                    </div>

                    {visual.rows.map((row, rIdx) => (
                      <div key={rIdx} className="flex items-center gap-1.5">
                        <div
                          className="grid gap-1.5 flex-1"
                          style={{
                            gridTemplateColumns: `repeat(${visual.headers.length}, minmax(0, 1fr))`,
                          }}
                        >
                          {row.map((cell, cIdx) => (
                            <input
                              key={cIdx}
                              type="text"
                              value={cell}
                              onChange={(e) => {
                                const nextRows = visual.rows.map((r, ri) =>
                                  ri === rIdx
                                    ? r.map((c, ci) => (ci === cIdx ? e.target.value : c))
                                    : r
                                );
                                setVisual({ ...visual, rows: nextRows });
                              }}
                              className="w-full px-2 py-1 text-xs border border-slate-300 rounded"
                            />
                          ))}
                        </div>
                        {visual.rows.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setVisual({
                                ...visual,
                                rows: visual.rows.filter((_, ri) => ri !== rIdx),
                              })
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                            title="Sətri sil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {visual.type === 'chart' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Diaqram növü
                    </label>
                    <select
                      value={visual.chartType}
                      onChange={(e) =>
                        setVisual({ ...visual, chartType: e.target.value as ChartKind })
                      }
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                    >
                      <option value="bar">Sütunlu diaqram</option>
                      <option value="line">Xətti qrafik</option>
                      <option value="pie">Dairəvi diaqram</option>
                    </select>
                  </div>

                  {visual.chartType !== 'pie' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          X oxu adı
                        </label>
                        <input
                          type="text"
                          value={visual.xLabel}
                          onChange={(e) =>
                            setVisual({ ...visual, xLabel: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Y oxu adı
                        </label>
                        <input
                          type="text"
                          value={visual.yLabel}
                          onChange={(e) =>
                            setVisual({ ...visual, yLabel: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">
                      Dəyərlər
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setVisual({
                          ...visual,
                          data: [
                            ...visual.data,
                            { label: `Göstərici ${visual.data.length + 1}`, value: 20 },
                          ],
                        })
                      }
                      className="px-2.5 py-1 text-xs border border-slate-300 rounded hover:bg-slate-50 flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Dəyər əlavə et
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {visual.data.map((pt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={pt.label}
                          onChange={(e) => {
                            const next = visual.data.map((d, di) =>
                              di === idx ? { ...d, label: e.target.value } : d
                            );
                            setVisual({ ...visual, data: next });
                          }}
                          className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded"
                          placeholder="Etiket"
                        />
                        <input
                          type="number"
                          value={pt.value}
                          onChange={(e) => {
                            const next = visual.data.map((d, di) =>
                              di === idx ? { ...d, value: Number(e.target.value) || 0 } : d
                            );
                            setVisual({ ...visual, data: next });
                          }}
                          className="w-24 px-2.5 py-1 text-xs border border-slate-300 rounded font-mono-tabular"
                        />
                        {visual.data.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setVisual({
                                ...visual,
                                data: visual.data.filter((_, di) => di !== idx),
                              })
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {visual.type === 'diagram' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Sxem şablonu
                    </label>
                    <select
                      value={visual.diagramKind}
                      onChange={(e) =>
                        setVisual({
                          ...visual,
                          diagramKind: e.target.value as DiagramKind,
                        })
                      }
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                    >
                      <option value="cycle_flow">Ardıcıl proses axını (A → B → C)</option>
                      <option value="photosynthesis">Fotosintez / Giriş-Çıxış sxemi</option>
                      <option value="food_pyramid">Ekoloji qida piramidası</option>
                      <option value="pennett_square">Pennet cədvəli (Genetika)</option>
                      <option value="cell_structure">Hüceyrə və zülal sintezi axını</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">
                      Sxem bəndləri
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setVisual({
                          ...visual,
                          nodes: [
                            ...visual.nodes,
                            {
                              id: `n-${Date.now()}`,
                              label: `Bənd ${visual.nodes.length + 1}`,
                              sublabel: 'İzah',
                            },
                          ],
                        })
                      }
                      className="px-2.5 py-1 text-xs border border-slate-300 rounded hover:bg-slate-50 flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Bənd
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {visual.nodes.map((node, idx) => (
                      <div key={node.id} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={node.label}
                          onChange={(e) => {
                            const next = visual.nodes.map((n, ni) =>
                              ni === idx ? { ...n, label: e.target.value } : n
                            );
                            setVisual({ ...visual, nodes: next });
                          }}
                          className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded"
                          placeholder="Əsas ad"
                        />
                        <input
                          type="text"
                          value={node.sublabel ?? ''}
                          onChange={(e) => {
                            const next = visual.nodes.map((n, ni) =>
                              ni === idx ? { ...n, sublabel: e.target.value } : n
                            );
                            setVisual({ ...visual, nodes: next });
                          }}
                          className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded"
                          placeholder="Alt qeyd"
                        />
                        {visual.nodes.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setVisual({
                                ...visual,
                                nodes: visual.nodes.filter((_, ni) => ni !== idx),
                              })
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {visual.type === 'image' && (
                <div className="space-y-3">
                  <label className="flex flex-col items-center justify-center border border-dashed border-slate-300 rounded-lg p-5 cursor-pointer hover:bg-slate-50 transition-colors">
                    <Upload className="w-5 h-5 text-slate-500 mb-1.5" />
                    <span className="text-xs font-medium text-slate-700">
                      Kompüterdən şəkil və ya sxem seçin (PNG, JPG, SVG)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Şəkilaltı qeyd
                    </label>
                    <input
                      type="text"
                      value={visual.caption ?? ''}
                      onChange={(e) =>
                        setVisual({ ...visual, caption: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded"
                      placeholder="Məs: Şəkil 1. Təcrübə sxemi"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Right: Live Preview */}
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex flex-col">
              <div className="text-xs font-medium text-slate-500 mb-2">
                Canlı A4 Önizləmə
              </div>
              <div className="bg-white border border-slate-200 rounded p-3 flex-1 flex items-center justify-center">
                {visual.type === 'image' && !visual.dataUrl ? (
                  <p className="text-xs text-slate-400">
                    Önizləmə üçün soldan şəkil faylı seçin.
                  </p>
                ) : (
                  <div className="w-full">
                    <VisualRenderer visual={visual} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-200 bg-slate-50 rounded-b-lg">
          <div>
            {initialVisual && (
              <button
                type="button"
                onClick={() => onSave(undefined)}
                className="px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-md border border-red-200"
              >
                Vizualı Sualdan Sil
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-md"
            >
              Ləğv et
            </button>
            <button
              type="button"
              onClick={() => onSave(visual)}
              disabled={visual.type === 'image' && !visual.dataUrl}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 rounded-md"
            >
              Vizualı Tətbiq Et
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
