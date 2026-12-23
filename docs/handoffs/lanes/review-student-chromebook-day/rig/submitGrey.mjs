// A lesson question reached by loading the page again: a complete answer is typed, and Submit is watched for ten seconds.
//   node submitGrey.mjs [case ...]
// Then: does typing again wake it, does leaving the box, does Enter send it? The same question is also reached by its menu, for comparison.
import { device, net, tab, signIn, home, log, browser, text, db, truth } from './work.mjs';
import { ORIGIN } from './lib.mjs';
import { seed } from './seed.mjs';
const graph = { xMin: 0, xMax: 12, yMin: 0, yMax: 160, xStep: 1, yStep: 10, functions: [{ type: 'line', m: 5, b: 60, label: 'Maria' }, { type: 'line', m: 15, b: 20, label: 'Jordan' }] };
const EXTRA = [
  { questionId: 'x-ineq', activityRole: 'practice', type: 'multiAnswer', prompt: 'For what numbers of weeks, x, has Jordan saved more money than Maria? Write an inequality.', graph, answerFields: [{ id: 'weeks', label: 'Jordan has saved more when…', answer: 'x > 4', inputProfile: 'inequality' }] },
  { questionId: 'x-gen', activityRole: 'practice', type: 'multiAnswer', prompt: 'For what x is {{m}}x > {{t}}? Write an inequality.', generator: { parameters: { m: { type: 'int', min: 3, max: 6 }, h: { type: 'int', min: 3, max: 9 } }, derived: { t: 'm*h' } }, questionFamily: { scope: 'assignment' }, answerFields: [{ id: 'w', label: 'Answer', answer: 'x > {{h}}', inputProfile: 'inequality' }] },
  { questionId: 'x-plain', activityRole: 'practice', type: 'multiAnswer', prompt: 'Write 6/8 in lowest terms.', answerFields: [{ id: 'f', label: 'Fraction', answer: '3/4' }] },
];
// REAL=1: the review file itself, through the app's own import (check-teacher-import.mjs), in place of the lesson.
let real = null;
if (process.env.REAL) {
  const { readFileSync } = await import('node:fs'); const root = '../../../../../';
  const { compileTeacherImport } = await import(`${root}scripts/check-teacher-import.mjs`);
  real = compileTeacherImport(readFileSync(new URL(`${root}teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Review.json`, import.meta.url), 'utf8')).model.assignmentV5;
}
await seed(process.env.REAL ? 'questions=real' : 'questions=familyChoice', { edit: (f) => { const a = f['assignments/a-today']; if (real) Object.assign(a, { sections: real.sections, variantPolicy: real.variantPolicy, questions: undefined }); else a.sections = a.sections.map((s) => (s.role === 'practice' ? { ...s, questions: [...s.questions, ...EXTRA] } : s)); } });
const CASES = process.env.REAL ? { q26: ['practice', 26, 'x>5'], q25: ['practice', 25, 'x>5'], q1: ['practice', 1, '5'], q14: ['practice', 14, '5'] } : { slope: ['classwork', 1, '5'], choice: ['classwork', 2, '5'], ineq: ['practice', 3, 'x>5'], gen: ['practice', 4, 'x>1'], plain: ['practice', 5, '5'], frac: ['classwork', 1, '5'], pair: ['practice', 2, '(9,9)'], literal: ['warmup', 1, '7'] };
const button = (p) => p.getByRole('button', { name: /^(Submit|Check)/ }).first();
const watch = async (p, ms) => { const seen = []; const t0 = Date.now(); while (Date.now() - t0 < ms) { const b = button(p); const s = await b.count() ? (await b.isDisabled() ? 'grey' : 'on') : 'none'; if (seen.at(-1)?.[1] !== s) seen.push([((Date.now() - t0) / 1000).toFixed(1), s]); await p.waitForTimeout(100); } return seen.map(([t, s]) => `${s} at ${t}`).join(', '); };
const box = (p) => p.locator('.mathmaster-question-stage math-field').first();
const run = async (name, how, size, id) => {
  const [section, n, answer] = CASES[name]; const c = await device({ height: size[1] }); const p = await tab(c); await p.setViewportSize({ width: size[0], height: size[1] });
  await signIn(p, { id, first: false }); await home(p); const url = `${ORIGIN}/assignments/a-today/${section}/${n}`;
  if (how === 'menu') { await p.goto(`${ORIGIN}/assignments/a-today/${section}/${n === 1 ? 2 : 1}`); await p.waitForTimeout(6000); for (const x of [p.getByRole('button', { name: new RegExp(`^(Practice )?(question )?${n}\\b`, 'i') }), p.locator('button', { hasText: new RegExp(`^${n}$`) })]) if (await x.count()) { await x.first().click({ timeout: 4000 }).catch(() => {}); break; } await p.waitForTimeout(2500); if (!p.url().endsWith(`/${n}`)) throw new Error(`the menu did not open it: ${p.url()} ${(await p.getByRole('button').allInnerTexts()).slice(0, 60).join(';').slice(0, 400)}`); } else { if (!/first time/.test(how)) { await p.goto(url); await box(p).waitFor({ timeout: 60000 }); await p.waitForTimeout(3000); } if (/slow line/.test(how)) await net(p, 'slow'); if (/first time/.test(how)) await p.goto(url); else await p.reload(); }
  await box(p).waitFor({ timeout: 60000 }); if (how !== 'reload, typed after 8 s') await p.waitForTimeout(/at once|slow line/.test(how) ? 0 : 1200); else await p.waitForTimeout(8000);
  await box(p).click(); await p.keyboard.press('Control+a'); await p.keyboard.type(answer, { delay: 40 }); const first = await watch(p, 10000); const held = await box(p).evaluate((f) => f.value);
  let after = ''; if (/grey at [\d.]+$/.test(first)) {
    await p.keyboard.press('Tab'); after += ` | left the box: ${await watch(p, 1500)}`; await box(p).click(); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.waitForTimeout(2500); after += ` | Enter: ${Object.keys((await truth(id)).raw).length} on record`;
    await p.keyboard.type('1', { delay: 40 }); await p.keyboard.press('Backspace'); after += ` | typed one more and took it back: ${await watch(p, 6000)}`; await p.keyboard.type('0'); after += ` | typed another: ${await watch(p, 6000)}`; }
  const resets = await p.evaluate(() => globalThis.__resets || null); if (resets) after += ` | RESETS ${JSON.stringify(resets.map((r) => ({ ...r, at: undefined })))}`;
  const b = button(p); const can = await b.count() && !await b.isDisabled(); if (can) { await b.click(); await p.waitForTimeout(3000); }
  log(`${name} | ${how} | ${size[0]}x${size[1]} | box ${held} | Submit ${first}${after} | sent in the end: ${can ? Object.keys((await truth(id)).raw).join(',') || 'pressed, nothing on record' : 'NO'} | ${(await text(p)).split(' | ').filter((l) => /draft|sav|submit/i.test(l) && l.length < 90).slice(0, 4).join(' / ')}`); await c.close();
};
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CASES); let i = 0; const ids = ['910001', '910002', '910003', '910004', '910005', '910006', '910007', '910009', '910010', '910011', '910012', '910013'];
for (const n of names) for (const how of (process.env.HOW ? process.env.HOW.split(';') : ['reload, typed at once', 'reload', 'reload, typed after 8 s', 'menu'])) { await run(n, how, [1366, 768], ids[i % ids.length]).catch((e) => log('driver error', n, how, String(e).slice(0, 200))); i += 1; }
await run(names[0], 'reload', [1440, 900], ids[i % ids.length]).catch((e) => log('driver error', String(e).slice(0, 200)));
await browser.close(); process.exit(0);
