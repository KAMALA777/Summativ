import React from 'react';
import type { ChartVisual, DiagramVisual, QuestionVisual } from '../types/assessment';

const CHART_COLORS = ['#2563eb', '#0d9488', '#7c3aed', '#d97706', '#e11d48', '#0284c7'];

function BarChartSvg({ visual }: { visual: ChartVisual }) {
  const data = visual.data.length > 0 ? visual.data : [{ label: 'Nümunə', value: 10 }];
  const maxVal = Math.max(...data.map((d) => d.value), 1) * 1.15;
  const width = 520;
  const height = 220;
  const padL = 52;
  const padR = 20;
  const padT = 20;
  const padB = 46;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const barWidth = Math.min(54, (plotW / data.length) * 0.56);
  const step = plotW / data.length;
  const ticks = 4;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full max-w-[540px] h-auto block mx-auto"
      role="img"
      aria-label={visual.title}
    >
      <defs>
        {data.map((d, idx) => {
          const base = d.color || CHART_COLORS[idx % CHART_COLORS.length];
          return (
            <linearGradient key={idx} id={`bar-grad-${idx}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={base} stopOpacity="0.95" />
              <stop offset="100%" stopColor={base} stopOpacity="0.65" />
            </linearGradient>
          );
        })}
      </defs>

      {/* Grid lines & Y ticks */}
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const val = Math.round((maxVal / ticks) * i);
        const y = padT + plotH - (plotH * i) / ticks;
        return (
          <g key={i}>
            <line
              x1={padL}
              y1={y}
              x2={width - padR}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray={i === 0 ? undefined : '3 3'}
            />
            <text
              x={padL - 8}
              y={y + 3}
              textAnchor="end"
              fontSize="10"
              fill="#475569"
              fontFamily="JetBrains Mono, monospace"
            >
              {val}
            </text>
          </g>
        );
      })}

      {/* Axes */}
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.2" />
      <line
        x1={padL}
        y1={padT + plotH}
        x2={width - padR}
        y2={padT + plotH}
        stroke="#64748b"
        strokeWidth="1.2"
      />

      {/* Bars */}
      {data.map((d, idx) => {
        const barH = Math.max(2, (d.value / maxVal) * plotH);
        const cx = padL + step * idx + step / 2;
        const x = cx - barWidth / 2;
        const y = padT + plotH - barH;
        return (
          <g key={`${d.label}-${idx}`} className="transition-opacity duration-150 hover:opacity-85">
            <rect x={x} y={y} width={barWidth} height={barH} rx="4" fill={`url(#bar-grad-${idx})`} />
            <text
              x={cx}
              y={y - 5}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#0f172a"
              fontFamily="JetBrains Mono, monospace"
            >
              {d.value}
            </text>
            <text
              x={cx}
              y={padT + plotH + 15}
              textAnchor="middle"
              fontSize="10"
              fill="#334155"
            >
              {d.label.length > 14 ? `${d.label.slice(0, 13)}…` : d.label}
            </text>
          </g>
        );
      })}

      {/* Axis labels */}
      <text x={padL + plotW / 2} y={height - 6} textAnchor="middle" fontSize="10.5" fill="#475569" fontWeight="500">
        {visual.xLabel}
      </text>
      <text
        x={14}
        y={padT + plotH / 2}
        textAnchor="middle"
        fontSize="10.5"
        fill="#475569"
        fontWeight="500"
        transform={`rotate(-90 14 ${padT + plotH / 2})`}
      >
        {visual.yLabel}
      </text>
    </svg>
  );
}

function LineChartSvg({ visual }: { visual: ChartVisual }) {
  const data = visual.data.length > 0 ? visual.data : [{ label: '1', value: 10 }];
  const maxVal = Math.max(...data.map((d) => d.value), 1) * 1.15;
  const width = 520;
  const height = 220;
  const padL = 52;
  const padR = 24;
  const padT = 22;
  const padB = 46;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const ticks = 4;

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? padL + plotW / 2
        : padL + (i / (data.length - 1)) * plotW;
    const y = padT + plotH - (d.value / maxVal) * plotH;
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    points.length > 1
      ? `M ${points[0].x},${padT + plotH} L ${points
          .map((p) => `${p.x},${p.y}`)
          .join(' L ')} L ${points[points.length - 1].x},${padT + plotH} Z`
      : '';

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full max-w-[540px] h-auto block mx-auto"
      role="img"
      aria-label={visual.title}
    >
      <defs>
        <linearGradient id="line-area-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="line-stroke-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="50%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
      </defs>

      {Array.from({ length: ticks + 1 }, (_, i) => {
        const val = Math.round((maxVal / ticks) * i);
        const y = padT + plotH - (plotH * i) / ticks;
        return (
          <g key={i}>
            <line
              x1={padL}
              y1={y}
              x2={width - padR}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray={i === 0 ? undefined : '3 3'}
            />
            <text
              x={padL - 8}
              y={y + 3}
              textAnchor="end"
              fontSize="10"
              fill="#475569"
              fontFamily="JetBrains Mono, monospace"
            >
              {val}
            </text>
          </g>
        );
      })}

      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748b" strokeWidth="1.2" />
      <line
        x1={padL}
        y1={padT + plotH}
        x2={width - padR}
        y2={padT + plotH}
        stroke="#64748b"
        strokeWidth="1.2"
      />

      {areaPath && <path d={areaPath} fill="url(#line-area-grad)" />}
      {points.length > 1 && (
        <polyline
          fill="none"
          stroke="url(#line-stroke-grad)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polyline}
        />
      )}

      {points.map((p, idx) => (
        <g key={`${p.label}-${idx}`}>
          <circle cx={p.x} cy={p.y} r="4" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2.2" />
          <text
            x={p.x}
            y={p.y - 9}
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="#0f172a"
            fontFamily="JetBrains Mono, monospace"
          >
            {p.value}
          </text>
          <text
            x={p.x}
            y={padT + plotH + 15}
            textAnchor="middle"
            fontSize="10"
            fill="#334155"
          >
            {p.label.length > 10 ? `${p.label.slice(0, 9)}…` : p.label}
          </text>
        </g>
      ))}

      <text x={padL + plotW / 2} y={height - 6} textAnchor="middle" fontSize="10.5" fill="#475569" fontWeight="500">
        {visual.xLabel}
      </text>
      <text
        x={14}
        y={padT + plotH / 2}
        textAnchor="middle"
        fontSize="10.5"
        fill="#475569"
        fontWeight="500"
        transform={`rotate(-90 14 ${padT + plotH / 2})`}
      >
        {visual.yLabel}
      </text>
    </svg>
  );
}

function PieChartSvg({ visual }: { visual: ChartVisual }) {
  const data = visual.data.length > 0 ? visual.data : [{ label: 'Pay', value: 100 }];
  const total = data.reduce((acc, d) => acc + Math.max(0, d.value), 0) || 1;
  const cx = 100;
  const cy = 100;
  const r = 78;

  let currentAngle = -Math.PI / 2;
  const slices = data.map((d, idx) => {
    const portion = Math.max(0, d.value) / total;
    const sweep = portion * Math.PI * 2;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sweep;
    currentAngle = endAngle;

    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = sweep > Math.PI ? 1 : 0;

    const pathData =
      data.length === 1
        ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`
        : `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

    return {
      ...d,
      pathData,
      pct: Math.round(portion * 100),
      color: d.color || CHART_COLORS[idx % CHART_COLORS.length],
    };
  });

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-1">
      <svg viewBox="0 0 200 200" className="w-40 h-40 shrink-0" role="img" aria-label={visual.title}>
        {slices.map((s, idx) => (
          <path key={idx} d={s.pathData} fill={s.color} stroke="#ffffff" strokeWidth="1.5" />
        ))}
      </svg>
      <div className="space-y-1.5 text-xs">
        {slices.map((s, idx) => (
          <div key={idx} className="flex items-center gap-2 text-slate-700">
            <span
              className="inline-block w-3 h-3 rounded-xs shrink-0"
              style={{ backgroundColor: s.color }}
            />
            <span className="font-medium">{s.label}:</span>
            <span className="font-mono-tabular text-slate-900">
              {s.value} ({s.pct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DiagramSvg({ visual }: { visual: DiagramVisual }) {
  const nodes = visual.nodes;

  if (visual.diagramKind === 'food_pyramid') {
    const levels = nodes.slice(0, 4);
    const count = levels.length || 1;
    const widths = [340, 260, 185, 115];
    const colors = ['#ecfdf5', '#f0f9ff', '#eff6ff', '#fef3c7'];
    const strokes = ['#059669', '#0284c7', '#1d4ed8', '#d97706'];

    return (
      <svg viewBox="0 0 460 210" className="w-full max-w-[460px] h-auto block mx-auto">
        {[...levels].reverse().map((node, revIdx) => {
          const origIdx = count - 1 - revIdx;
          const boxW = widths[origIdx] ?? 200;
          const y = 16 + revIdx * 46;
          const x = (460 - boxW) / 2;
          return (
            <g key={node.id}>
              <rect
                x={x}
                y={y}
                width={boxW}
                height="38"
                rx="4"
                fill={colors[origIdx % colors.length]}
                stroke={strokes[origIdx % strokes.length]}
                strokeWidth="1.3"
              />
              <text x="230" y={y + 16} textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">
                {node.label}
              </text>
              {node.sublabel && (
                <text x="230" y={y + 30} textAnchor="middle" fontSize="9.5" fill="#475569">
                  {node.sublabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  if (visual.diagramKind === 'pennett_square') {
    const top = nodes.slice(0, 2);
    const grid = nodes.slice(2, 6);
    return (
      <div className="space-y-2">
        {top.length > 0 && (
          <div className="flex flex-wrap justify-center gap-3 text-xs text-slate-700">
            {top.map((n) => (
              <div key={n.id} className="px-2.5 py-1 border border-slate-300 rounded bg-slate-50">
                <span className="font-semibold">{n.label}:</span> {n.sublabel}
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-1.5 max-w-[420px] mx-auto">
          {grid.map((cell) => (
            <div
              key={cell.id}
              className="border border-slate-300 rounded p-2 text-center bg-white"
            >
              <div className="text-xs font-semibold text-slate-900">{cell.label}</div>
              {cell.sublabel && (
                <div className="text-[11px] font-mono-tabular text-blue-700 mt-0.5">
                  {cell.sublabel}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.diagramKind === 'photosynthesis') {
    const inputs = nodes.slice(0, 3);
    const core = nodes[3] ?? { id: 'core', label: 'Xloroplast', sublabel: 'Fotosintez' };
    const outputs = nodes.slice(4, 6);

    return (
      <svg viewBox="0 0 540 165" className="w-full max-w-[540px] h-auto block mx-auto">
        <defs>
          <marker id="arrow-head" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#475569" />
          </marker>
        </defs>
        {/* Inputs */}
        {inputs.map((n, i) => {
          const y = 14 + i * 50;
          return (
            <g key={n.id}>
              <rect x="12" y={y} width="142" height="38" rx="5" fill="#f8fafc" stroke="#94a3b8" />
              <text x="83" y={y + 16} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0f172a">
                {n.label}
              </text>
              {n.sublabel && (
                <text x="83" y={y + 30} textAnchor="middle" fontSize="9" fill="#475569">
                  {n.sublabel}
                </text>
              )}
              <line
                x1="154"
                y1={y + 19}
                x2="198"
                y2="82"
                stroke="#475569"
                strokeWidth="1.3"
                markerEnd="url(#arrow-head)"
              />
            </g>
          );
        })}

        {/* Core */}
        <rect x="202" y="46" width="136" height="72" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="1.6" />
        <text x="270" y="76" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">
          {core.label}
        </text>
        {core.sublabel && (
          <text x="270" y="94" textAnchor="middle" fontSize="9.5" fill="#047857">
            {core.sublabel}
          </text>
        )}

        {/* Outputs */}
        {outputs.map((n, i) => {
          const y = 30 + i * 64;
          return (
            <g key={n.id}>
              <line
                x1="338"
                y1="82"
                x2="384"
                y2={y + 20}
                stroke="#475569"
                strokeWidth="1.3"
                markerEnd="url(#arrow-head)"
              />
              <rect x="388" y={y} width="140" height="42" rx="5" fill="#eff6ff" stroke="#1d4ed8" />
              <text x="458" y={y + 18} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0f172a">
                {n.label}
              </text>
              {n.sublabel && (
                <text x="458" y={y + 33} textAnchor="middle" fontSize="9" fill="#1e40af">
                  {n.sublabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // Horizontal process / cell_structure / cycle_flow
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-1">
      {nodes.map((node, idx) => (
        <React.Fragment key={node.id}>
          <div className="border border-slate-300 rounded-md px-3 py-2 bg-slate-50 text-center min-w-[105px]">
            <div className="text-xs font-semibold text-slate-900">{node.label}</div>
            {node.sublabel && (
              <div className="text-[11px] text-slate-600 mt-0.5">{node.sublabel}</div>
            )}
          </div>
          {idx < nodes.length - 1 && (
            <span className="text-slate-500 font-semibold text-sm select-none" aria-hidden="true">
              →
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export const VisualRenderer: React.FC<{ visual: QuestionVisual }> = ({ visual }) => {
  if (visual.type === 'table') {
    return (
      <div className="my-3 print-break-avoid">
        <div className="text-xs font-semibold text-slate-700 mb-1.5">
          Cədvəl: {visual.title}
        </div>
        <div className="overflow-x-auto border border-slate-300 rounded-md">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300">
                {visual.headers.map((h, i) => (
                  <th
                    key={i}
                    className="px-2.5 py-1.5 text-left font-semibold text-slate-900 border-r last:border-r-0 border-slate-300"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visual.rows.map((row, rIdx) => (
                <tr key={rIdx} className="border-b last:border-b-0 border-slate-200">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-2.5 py-1.5 text-slate-800 border-r last:border-r-0 border-slate-200 tabular-nums"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (visual.type === 'chart') {
    return (
      <div className="my-3 p-3 border border-slate-200 rounded-md bg-white print-break-avoid">
        <div className="text-xs font-semibold text-slate-800 text-center mb-2">
          Diaqram: {visual.title}
        </div>
        {visual.chartType === 'bar' && <BarChartSvg visual={visual} />}
        {visual.chartType === 'line' && <LineChartSvg visual={visual} />}
        {visual.chartType === 'pie' && <PieChartSvg visual={visual} />}
      </div>
    );
  }

  if (visual.type === 'diagram') {
    return (
      <div className="my-3 p-3 border border-slate-200 rounded-md bg-white print-break-avoid">
        <div className="text-xs font-semibold text-slate-800 text-center mb-2">
          {visual.title}
        </div>
        <DiagramSvg visual={visual} />
        {visual.caption && (
          <div className="text-[11px] text-slate-500 text-center mt-1.5 italic">
            {visual.caption}
          </div>
        )}
      </div>
    );
  }

  if (visual.type === 'image') {
    return (
      <div className="my-3 p-2 border border-slate-200 rounded-md bg-white text-center print-break-avoid">
        {visual.title && (
          <div className="text-xs font-semibold text-slate-700 mb-1.5">{visual.title}</div>
        )}
        <img
          src={visual.dataUrl}
          alt={visual.title || 'Sual şəkli'}
          referrerPolicy="no-referrer"
          className="max-h-56 w-auto mx-auto rounded object-contain"
        />
        {visual.caption && (
          <div className="text-[11px] text-slate-500 mt-1">{visual.caption}</div>
        )}
      </div>
    );
  }

  return null;
};
