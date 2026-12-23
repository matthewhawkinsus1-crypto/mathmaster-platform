// A data display in My Math Path, new student view, on the emulator rig (review-student-chromebook-day/rig, unpacked into TREE): the real rules and functions.
// Every question in the bank becomes one of the 21 data-display drafts, in turn. A student opens a session, reads displays, answers wrong and right.
//   GUARD_LOG=<file> TREE=<checkout with the switches on> RIG_NEW_VIEW=1 RIG_SHOTS=<folder> node walkDataDisplays.mjs
import './guard.mjs'; // first: blocks and logs every host but this machine
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const TREE = path.resolve(process.env.TREE); const rig = (f) => import(pathToFileURL(path.join(TREE, 'docs/handoffs/lanes/review-student-chromebook-day/rig', f)).href);
const { device, tab, log, browser, shot, text } = await rig('work.mjs'); const { seed, db } = await rig('seed.mjs'); const { seedPath } = await rig('extras.mjs'); const { ORIGIN } = await rig('lib.mjs');
let bad = 0; const check = (ok, label, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? `: ${detail}` : ''}`); if (!ok) bad += 1; };
await seed('questions=real'); await seedPath();
const drafts = ['grade6', 'grade7'].flatMap((g) => JSON.parse(fs.readFileSync(path.join(TREE, `drafts/data-displays/${g}.json`), 'utf8')).documents);
const kinds = [...new Set(drafts.map((d) => d.stimulus?.display?.kind))]; console.log('  kinds of display in the drafts:', kinds.join(', '));
const spread = kinds.flatMap((k) => drafts.filter((d) => d.stimulus?.display?.kind === k).slice(0, 2)).concat(drafts);
const banked = (await db.collection('pathQuestionBank').get()).docs; const w = db.bulkWriter();
banked.forEach((d, i) => { const { id, alignmentKeys, courseId, familyId, familyVersion, ...question } = spread[i % spread.length]; const { responseFields: _r, solutionReview: _s, prompt: _p, questionType: _q, ...kept } = d.data(); w.set(d.ref, { ...question, ...Object.fromEntries(['id', 'alignmentKeys', 'courseId', 'familyId', 'familyVersion', 'active'].map((k) => [k, kept[k]])) }); }); await w.close();
const id = process.env.WHO || '910013'; const p = await tab(await device(), id);
await p.goto(`${ORIGIN}/?studentView=new`); await p.locator('input[name=studentId]').fill(id); await p.locator('input[name=passcode]').fill('2580'); await p.keyboard.press('Enter');
await p.getByRole('link', { name: 'My Path' }).first().click({ timeout: 60000 }); await p.waitForTimeout(3500); await shot(p, 'dd-1-path');
await p.getByRole('button', { name: /(Start|Resume|Continue).*session|^Resume|^Continue/i }).first().click(); await p.waitForTimeout(6000);
for (let n = 1; n <= 4; n += 1) {
  const found = await p.evaluate(() => { const box = (e) => { const b = e?.getBoundingClientRect(); return b ? `${Math.round(b.width)}x${Math.round(b.height)} at ${Math.round(b.top)}-${Math.round(b.bottom)}` : null; }; const d = document.querySelector('[data-display-kind], [data-data-display], .mm-data-display') || [...document.querySelectorAll('main svg')].filter((s) => s.getBoundingClientRect().width > 150).pop(); const b = [...document.querySelectorAll('button')].find((e) => /Check my answer|^Submit/.test(e.innerText) && e.checkVisibility()); return { frame: Boolean(document.querySelector('[data-student-frame-places]')), display: box(d), button: box(b), table: Boolean(document.querySelector('main table')), sideways: document.documentElement.scrollWidth - innerWidth }; });
  console.log(`  question ${n}:`, JSON.stringify(found)); console.log('    ', (await text(p, 'main')).slice(0, 700)); await shot(p, `dd-2-question-${n}`);
  check(Boolean(found.display), `question ${n}: a display is drawn`);
  const words = await text(p, 'main'); const bars = [...words.matchAll(/(Dog|Cat|Fish|Bird) (\d+)/g)].map((m) => Number(m[2])); const right = /percent of the students named a dog/i.test(words) && bars.length >= 4 ? String((100 * bars[0]) / bars.slice(0, 4).reduce((a, b) => a + b, 0)) : null;
  const reach = await p.evaluate(() => { const f = [...document.querySelectorAll('main math-field, main input')].find((e) => e.checkVisibility()); const b = f?.getBoundingClientRect(); const hit = b && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return f ? { top: Math.round(b.top), bottom: Math.round(b.bottom), over: hit && !f.contains(hit) && !hit.contains(f) ? hit.innerText?.slice(0, 40) || hit.tagName : null } : 'choices'; }); console.log('     the answer box:', JSON.stringify(reach));
  const field = p.locator('main math-field, main input[type=text], main input[inputmode]').first(); if (await field.count()) { await field.click(); await p.keyboard.type(process.env.RIGHT && right ? right : '999', { delay: 30 }); if (process.env.RIGHT && right) console.log('     typed the right answer', right); } else { await p.locator('main [role=radio]').first().click().catch(() => {}); }
  await p.getByRole('button', { name: /Check my answer|^Submit/ }).first().click(); await p.waitForTimeout(2500); console.log('     after a try:', (await text(p, 'main')).match(/(Correct|Not quite|Not yet|last attempt|try)[^|]{0,90}/g)?.slice(0, 3)); await shot(p, `dd-3-tried-${n}`);
  const next = p.getByRole('button', { name: /Next question|Continue|Next/ }).first(); if (await next.count() && await next.isEnabled()) { await next.click(); await p.waitForTimeout(3000); } else { await p.reload(); await p.waitForTimeout(6000); }
}
await browser.close(); console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
