// Opens every tool question of every lesson in the browser and looks for a tool's built-in sample on the screen.
//   node scratch/review-content-quality/tool_screens.mjs [part] [parts]      (Vite on 5199, see misnamed_browser.mjs)
import { createRequire } from 'node:module'; import { readFileSync, readdirSync } from 'node:fs'; import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
const { chromium } = createRequire(import.meta.url)('playwright'); const [part, parts] = [Number(process.argv[2] || 0), Number(process.argv[3] || 1)];
const SAMPLE = /x² − 5x \+ 6|3 − 4i|f\(x\) = 2x \+ 3 |Vertex: \(1, -1\) p: 2|log2\(8\)|Inequality 1 — y ≥ x \+ 1 Inequality 2 — y ≤ −0\.5x \+ 6|Augmented matrix 2 1 7 1 -1 2|aₙ 1 2 3 4 5 6 7|could not be loaded|missing or written/;
const ROOT = new URL('../../teacher-import-jsons/', import.meta.url); const jobs = [];
for (const d of readdirSync(ROOT)) if (d !== 'zz-probe') for (const n of readdirSync(new URL(`${d}/`, ROOT))) if (n.endsWith('.json')) for (const q of parseAssignmentBlueprintText(readFileSync(new URL(`${d}/${n}`, ROOT), 'utf8')).questions) if (!['multiAnswer', 'figureMatch', 'graphChoicePreview', 'functionCharacteristics', 'table'].includes(q.type)) (jobs.at(-1)?.l === `${d}/${n}` ? jobs.at(-1) : jobs[jobs.push({ l: `${d}/${n}`, q: [] }) - 1]).q.push([q.questionId, q.type]);
const b = await chromium.launch(); let seen = 0; const hit = []; const bad = [];
for (const [i, j] of jobs.entries()) { if (i % parts !== part) continue; const p = await b.newPage({ viewport: { width: 1200, height: 1000 } });
  try { await p.goto(`http://127.0.0.1:5199/scratch/review-content-quality/lessonWalkthrough.html?lesson=${j.l}&run=s`); await p.waitForFunction(() => window.__walk || window.__walkError, null, { timeout: 60000 });
    for (const [id, type] of j.q) { const nav = p.locator(`[data-nav="${id}"]`).first(); if (!(await nav.count())) { bad.push(`${j.l}:${id} no nav`); continue; } await nav.click(); await p.waitForTimeout(450);
      const skip = p.getByRole('button', { name: /skip to my question/i }); if (await skip.count()) { await skip.first().click(); await p.waitForTimeout(300); }
      const t = await p.evaluate(() => document.querySelector('[data-question-id]').innerText.replace(/\s+/g, ' ')); seen += 1; const m = SAMPLE.exec(t); if (m) hit.push(`${j.l}:${id} ${type} [${m[0]}] ${t.slice(t.indexOf('YOUR TASK'), t.indexOf('YOUR TASK') + 130)}`); } } catch (e) { bad.push(`${j.l} ${e.message.slice(0, 120)}`); } await p.close(); }
await b.close(); console.log(`part ${part}: lessons ${jobs.length}, tool questions ${jobs.reduce((s, j) => s + j.q.length, 0)}, seen here ${seen}, sample text ${hit.length}, problems ${bad.length}`); hit.concat(bad).forEach((x) => console.log('  ', x));
