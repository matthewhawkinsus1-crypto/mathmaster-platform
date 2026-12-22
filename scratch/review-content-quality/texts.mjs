// Read only. What the platform shows as help, per question (draw 0): authored and platform-built hints, Notes tips, worked example slides.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { buildQuestionHints, questionHintAudit } from '../../src/platform/supports/hints/questionHints.js';
import { resolveGuidedNotes } from '../../src/guidedNotes.js';
import { workedExampleFor } from '../../src/platform/supports/workedExample/examplePlayer.js';
import { backUpStepFor } from '../../src/platform/supports/feedback/backUpStep.js';
const [,, dir, out] = process.argv; const rows = []; const c = {}; let e1 = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) for (const { question: q, questionId: id } of JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))) {
  const add = (kind, source, text) => { if (text && typeof text === 'string') { rows.push({ lesson: f.slice(0, -5), id, kind, source, text }); c[`${kind}/${source}`] = (c[`${kind}/${source}`] || 0) + 1; } };
  const shown = buildQuestionHints(q); shown.forEach((h) => add('hint', h.source, h.text));
  questionHintAudit(q).filter((h) => !h.shown).forEach((h) => add('hiddenHint', h.source, `${h.reason || h.leak || ''} :: ${h.text}`));
  const n = resolveGuidedNotes(q); (n?.steps || n || []).forEach?.((s) => add('note', n?.source || (q.guidedNotes ? 'authored' : 'built'), [s.title, s.instruction || s.text].filter(Boolean).join('. ')));
  try { const x = workedExampleFor(q, { sectionRole: 'practice' }); if (x) { const st = x.steps || x.slides || []; st.forEach((s) => add('example', x.source || 'x', typeof s === 'string' ? s : [s.text || s.line || s.title, s.why].filter(Boolean).join(' ')));} } catch { e1 += 1; }
  const b = backUpStepFor(q); if (b) add('backUp', b.source, b.prompt);
}
writeFileSync(out, JSON.stringify(rows)); console.log(c, 'example errors', e1);
