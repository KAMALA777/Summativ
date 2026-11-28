import {
  DIFFICULTY_ROMAN,
  QUESTION_TYPE_LABELS,
  formatGradeLabel,
} from '../data/curriculumBank';
import type { AssessmentDocument, AssessmentQuestion } from '../types/assessment';
import { GRADING_SCALE, getEffectiveSubject } from './assessmentEngine';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getCorrectAnswerText(q: AssessmentQuestion): string {
  const letters = ['A', 'B', 'C', 'D', 'E'];
  if (q.type === 'mcq') {
    const idx = q.correctOptionIndex ?? 0;
    const text = q.options?.[idx] ?? '';
    return `${letters[idx] ?? 'A'}) ${text}`;
  }
  if (q.type === 'true_false') {
    return `${q.trueFalseAnswer ? 'Doğru' : 'Yanlış'}${
      q.trueFalseExplanation ? ` — ${q.trueFalseExplanation}` : ''
    }`;
  }
  if (q.type === 'matching' && q.matchingAnswers) {
    return Object.entries(q.matchingAnswers)
      .map(([k, v]) => `${k}-${v}`)
      .join(', ');
  }
  if (q.type === 'fill_blank' && q.fillBlankAnswers) {
    return q.fillBlankAnswers.join(' ; ');
  }
  if (q.type === 'open_situation') {
    return q.expectedAnswer ?? 'Rubrik meyarlarına əsasən qiymətləndirilir.';
  }
  return '';
}

export function exportAsWordDoc(doc: AssessmentDocument) {
  const { config, questions } = doc;
  const subject = getEffectiveSubject(config);
  const letters = ['A', 'B', 'C', 'D', 'E'];

  const questionsHtml = questions
    .map((q, idx) => {
      let bodyHtml = `<p style="margin:6px 0 4px 0;"><strong>${idx + 1}.</strong> ${escapeHtml(
        q.prompt
      )} <span style="color:#475569;font-size:10pt;">(${q.points} bal · ${
        DIFFICULTY_ROMAN[q.difficulty]
      } səviyyə)</span></p>`;

      if (q.visual?.type === 'table') {
        const ths = q.visual.headers
          .map(
            (h) =>
              `<th style="border:1px solid #94a3b8;padding:4px 8px;background:#f1f5f9;text-align:left;font-size:9.5pt;">${escapeHtml(
                h
              )}</th>`
          )
          .join('');
        const trs = q.visual.rows
          .map(
            (row) =>
              `<tr>${row
                .map(
                  (cell) =>
                    `<td style="border:1px solid #94a3b8;padding:4px 8px;font-size:9.5pt;">${escapeHtml(
                      cell
                    )}</td>`
                )
                .join('')}</tr>`
          )
          .join('');
        bodyHtml += `<p style="font-size:9.5pt;font-weight:bold;margin:6px 0 2px 0;">Cədvəl: ${escapeHtml(
          q.visual.title
        )}</p><table style="border-collapse:collapse;width:100%;margin-bottom:6px;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
      } else if (q.visual?.type === 'chart') {
        const rows = q.visual.data
          .map(
            (d) =>
              `<tr><td style="border:1px solid #cbd5e1;padding:3px 8px;">${escapeHtml(
                d.label
              )}</td><td style="border:1px solid #cbd5e1;padding:3px 8px;">${
                d.value
              }</td></tr>`
          )
          .join('');
        bodyHtml += `<p style="font-size:9.5pt;font-weight:bold;margin:6px 0 2px 0;">Diaqram göstəriciləri: ${escapeHtml(
          q.visual.title
        )}</p><table style="border-collapse:collapse;width:70%;margin-bottom:6px;font-size:9.5pt;"><tr><th style="border:1px solid #cbd5e1;padding:3px 8px;background:#f8fafc;text-align:left;">${escapeHtml(
          q.visual.xLabel
        )}</th><th style="border:1px solid #cbd5e1;padding:3px 8px;background:#f8fafc;text-align:left;">${escapeHtml(
          q.visual.yLabel
        )}</th></tr>${rows}</table>`;
      } else if (q.visual?.type === 'diagram') {
        const nodes = q.visual.nodes
          .map(
            (n) =>
              `<li><strong>${escapeHtml(n.label)}</strong>${
                n.sublabel ? ` — ${escapeHtml(n.sublabel)}` : ''
              }</li>`
          )
          .join('');
        bodyHtml += `<div style="border:1px solid #cbd5e1;padding:6px 10px;margin:4px 0;background:#f8fafc;font-size:9.5pt;"><strong>Sxem: ${escapeHtml(
          q.visual.title
        )}</strong><ul style="margin:4px 0 0 18px;">${nodes}</ul></div>`;
      }

      if (q.type === 'mcq' && q.options) {
        bodyHtml += `<div style="margin-left:16px;">${q.options
          .map(
            (opt, oIdx) =>
              `<p style="margin:2px 0;"><strong>${letters[oIdx]})</strong> ${escapeHtml(
                opt
              )}</p>`
          )
          .join('')}</div>`;
      } else if (q.type === 'true_false') {
        bodyHtml += `<p style="margin:4px 0 4px 16px;">[ &nbsp; ] Doğru &nbsp;&nbsp;&nbsp;&nbsp; [ &nbsp; ] Yanlış</p>`;
      } else if (q.type === 'fill_blank') {
        bodyHtml += `<p style="margin:4px 0 4px 16px;">${escapeHtml(
          q.fillBlankText ?? ''
        )}</p>`;
        if (q.wordBank?.length) {
          bodyHtml += `<p style="margin:2px 0 4px 16px;font-size:9.5pt;color:#334155;"><em>Açar sözlər:</em> ${q.wordBank
            .map(escapeHtml)
            .join(', ')}</p>`;
        }
      } else if (q.type === 'matching' && q.matchingLeft && q.matchingRight) {
        bodyHtml += `<table style="width:95%;margin-left:16px;border-collapse:collapse;font-size:10pt;"><tr><td style="vertical-align:top;width:48%;padding:2px 6px;">${q.matchingLeft
          .map((l) => `<div><strong>${escapeHtml(l.id)}.</strong> ${escapeHtml(l.prompt)}</div>`)
          .join('')}</td><td style="vertical-align:top;width:52%;padding:2px 6px;">${q.matchingRight
          .map((r) => `<div><strong>${escapeHtml(r.key)})</strong> ${escapeHtml(r.text)}</div>`)
          .join('')}</td></tr></table>`;
      } else if (q.type === 'open_situation') {
        if (q.subQuestions?.length) {
          bodyHtml += `<div style="margin-left:16px;">${q.subQuestions
            .map((sq) => `<p style="margin:3px 0;">${escapeHtml(sq)}</p>`)
            .join('')}</div>`;
        }
        bodyHtml += `<p style="margin:6px 0 12px 16px;border-bottom:1px dotted #94a3b8;height:18px;"></p><p style="margin:6px 0 12px 16px;border-bottom:1px dotted #94a3b8;height:18px;"></p>`;
      }

      return `<div style="margin-bottom:12px;">${bodyHtml}</div>`;
    })
    .join('');

  const answerRows = questions
    .map(
      (q, i) =>
        `<tr>
          <td style="border:1px solid #94a3b8;padding:4px 6px;text-align:center;">${i + 1}</td>
          <td style="border:1px solid #94a3b8;padding:4px 6px;">${escapeHtml(
            QUESTION_TYPE_LABELS[q.type]
          )}</td>
          <td style="border:1px solid #94a3b8;padding:4px 6px;text-align:center;">${
            DIFFICULTY_ROMAN[q.difficulty]
          }</td>
          <td style="border:1px solid #94a3b8;padding:4px 6px;text-align:center;">${
            q.points
          }</td>
          <td style="border:1px solid #94a3b8;padding:4px 6px;">${escapeHtml(
            getCorrectAnswerText(q)
          )}</td>
        </tr>`
    )
    .join('');

  const scaleRows = GRADING_SCALE.map(
    (s) =>
      `<tr><td style="border:1px solid #94a3b8;padding:4px 8px;">${s.range}</td><td style="border:1px solid #94a3b8;padding:4px 8px;text-align:center;"><strong>"${s.grade}"</strong></td><td style="border:1px solid #94a3b8;padding:4px 8px;">${s.label}</td></tr>`
  ).join('');

  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(subject)} - ${config.kind}</title>
    <style>
      body { font-family: "Calibri", "Arial", sans-serif; font-size: 11pt; color: #0f172a; line-height: 1.4; }
      h1, h2, h3 { margin: 0 0 6px 0; }
    </style>
  </head>
  <body>
    <div style="text-align:center;border-bottom:2px solid #0f172a;padding-bottom:8px;margin-bottom:10px;">
      <p style="margin:0;font-size:10pt;font-weight:bold;">${escapeHtml(
        config.schoolName || 'Azərbaycan Respublikası Ümumtəhsil Məktəbi'
      )}</p>
      <h2 style="margin:4px 0;font-size:14pt;">${escapeHtml(
        formatGradeLabel(config.grade)
      )} · ${escapeHtml(subject)} — ${config.kind} №${config.assessmentNumber} (${
    config.variant
  } variantı)</h2>
      <p style="margin:2px 0;font-size:10pt;">${escapeHtml(
        config.semester
      )} · Bölmə: ${escapeHtml(config.unitTitle)} · Müddət: ${
    config.durationMinutes
  } dəqiqə</p>
    </div>

    <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:10pt;">
      <tr>
        <td style="border:1px solid #64748b;padding:5px 8px;width:45%;"><strong>Ad, Soyad:</strong> ___________________________</td>
        <td style="border:1px solid #64748b;padding:5px 8px;width:20%;"><strong>Sinif:</strong> _______</td>
        <td style="border:1px solid #64748b;padding:5px 8px;width:35%;"><strong>Tarix:</strong> ____ . ____ . 202__</td>
      </tr>
      <tr>
        <td style="border:1px solid #64748b;padding:5px 8px;"><strong>Müəllim:</strong> ${escapeHtml(
          config.teacherName || '_______________________'
        )}</td>
        <td style="border:1px solid #64748b;padding:5px 8px;"><strong>Bal:</strong> ____ / 100</td>
        <td style="border:1px solid #64748b;padding:5px 8px;"><strong>Qiymət:</strong> ________</td>
      </tr>
    </table>

    ${questionsHtml}

    <br clear="all" style="page-break-before:always" />
    <h3 style="margin-top:10px;border-bottom:1px solid #0f172a;padding-bottom:4px;">Cavab Açarı və Qiymətləndirmə Meyarları</h3>
    <table style="width:100%;border-collapse:collapse;font-size:9.5pt;margin-top:8px;">
      <thead>
        <tr>
          <th style="border:1px solid #94a3b8;padding:4px 6px;background:#f1f5f9;">№</th>
          <th style="border:1px solid #94a3b8;padding:4px 6px;background:#f1f5f9;">Sual tipi</th>
          <th style="border:1px solid #94a3b8;padding:4px 6px;background:#f1f5f9;">Səviyyə</th>
          <th style="border:1px solid #94a3b8;padding:4px 6px;background:#f1f5f9;">Bal</th>
          <th style="border:1px solid #94a3b8;padding:4px 6px;background:#f1f5f9;">Düzgün cavab / Meyar</th>
        </tr>
      </thead>
      <tbody>${answerRows}</tbody>
    </table>

    <h4 style="margin:14px 0 6px 0;">Qiymətləndirmə Şkalası</h4>
    <table style="width:60%;border-collapse:collapse;font-size:9.5pt;">
      <tbody>${scaleRows}</tbody>
    </table>
  </body>
  </html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${subject.replace(/\s+/g, '_')}_${config.grade}_sinif_${config.kind}_${config.assessmentNumber}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAsText(doc: AssessmentDocument) {
  const { config, questions } = doc;
  const subject = getEffectiveSubject(config);
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const lines: string[] = [];

  lines.push(config.schoolName || 'Ümumtəhsil Məktəbi');
  lines.push(
    `${formatGradeLabel(config.grade)} · ${subject} — ${config.kind} №${config.assessmentNumber} (${config.variant} variantı)`
  );
  lines.push(
    `${config.semester} | Bölmə: ${config.unitTitle} | Vaxt: ${config.durationMinutes} dəqiqə`
  );
  lines.push('Ad, Soyad: ___________________  Sinif: _____  Tarix: __________  Bal: ___/100  Qiymət: ___');
  lines.push('='.repeat(72));
  lines.push('');

  questions.forEach((q, idx) => {
    lines.push(
      `${idx + 1}. ${q.prompt} [${q.points} bal · ${DIFFICULTY_ROMAN[q.difficulty]} səviyyə · Alt-st: ${q.standardCode}]`
    );
    if (q.visual?.type === 'table') {
      lines.push(`   [Cədvəl: ${q.visual.title}]`);
      lines.push(`   ${q.visual.headers.join(' | ')}`);
      q.visual.rows.forEach((r) => lines.push(`   ${r.join(' | ')}`));
    } else if (q.visual?.type === 'chart') {
      lines.push(`   [Diaqram: ${q.visual.title}]`);
      q.visual.data.forEach((d) => lines.push(`   - ${d.label}: ${d.value}`));
    }
    if (q.type === 'mcq' && q.options) {
      q.options.forEach((opt, i) => lines.push(`   ${letters[i]}) ${opt}`));
    } else if (q.type === 'true_false') {
      lines.push('   [ ] Doğru   [ ] Yanlış');
    } else if (q.type === 'fill_blank') {
      lines.push(`   ${q.fillBlankText ?? ''}`);
      if (q.wordBank?.length) lines.push(`   Açar sözlər: ${q.wordBank.join(', ')}`);
    } else if (q.type === 'matching' && q.matchingLeft && q.matchingRight) {
      q.matchingLeft.forEach((l) => lines.push(`   ${l.id}. ${l.prompt}`));
      q.matchingRight.forEach((r) => lines.push(`      ${r.key}) ${r.text}`));
    } else if (q.type === 'open_situation') {
      q.subQuestions?.forEach((sq) => lines.push(`   ${sq}`));
    }
    lines.push('');
  });

  lines.push('='.repeat(72));
  lines.push('CAVAB AÇARI VƏ QİYMƏTLƏNDİRMƏ MEYARLARI');
  lines.push('');
  questions.forEach((q, idx) => {
    lines.push(`${idx + 1}) ${getCorrectAnswerText(q)} (${q.points} bal)`);
  });
  lines.push('');
  lines.push('Bal şkalası: 0-30="2" | 31-60="3" | 61-80="4" | 81-100="5"');

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${subject.replace(/\s+/g, '_')}_${config.grade}_sinif_${config.kind}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
