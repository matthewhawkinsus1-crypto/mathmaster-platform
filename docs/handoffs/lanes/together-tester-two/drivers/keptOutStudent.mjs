// SERVER=1: the demo school answers the grading call with the platform's own shared ingestion code, and what it stored is printed.
// What a student is given by each stored lesson of keptOutSeed.mjs: is the tool there, how many tries, a hint, and what a wrong Submit says.
import fs from 'node:fs';
import { done, school, settle, shot, student, words } from './lib.mjs';
const names = JSON.parse(fs.readFileSync(`${process.env.STATE}.names.json`, 'utf8')).filter((n) => !process.env.ONLY || new RegExp(process.env.ONLY).test(n)); const context = await school();
for (const name of names) {
  const role = /quiz/.test(name) ? 'quiz' : /^\w+-(dol|test)-/.exec(name)?.[1] || 'classwork';
  const page = await student(context, '910119', { at: `/assignments/kept-${name}/${role}/1`, extra: process.env.SERVER ? '&server=1' : '' }); page.setDefaultTimeout(6000);
  try {
    const skip = page.getByRole('button', { name: /Skip to my question/ }); if (await skip.count()) await skip.first().click(); await settle(page, 1200);
    const see = async () => page.evaluate(() => { const b = [...document.querySelectorAll('main button, button')].filter((e) => e.checkVisibility()); const find = (re) => b.find((e) => re.test(e.innerText.trim()))?.innerText.replace(/\s+/g, ' ').trim() || null; const t = document.body.innerText.replace(/\s+/g, ' '); return { planes: Boolean(document.querySelector('[data-plane-space-mode]')), shapes: Boolean(document.querySelector('[data-plane-figure-grid]')), says: document.querySelector('[data-plane-space-description]')?.innerText.replace(/\s+/g, ' ').slice(0, 90) || null, submit: find(/^(Submit|Check)/), hint: find(/Hint$/), section: t.match(/(Exit ticket|Quiz|Test|Classwork|Practice)[^.]{0,16}\d of \d (done|answered)/i)?.[0] || t.match(/QUESTION \d OF \d/)?.[0] || null, locked: t.match(/(Opens? (at|automatically)|not open|locked|closed)[^.]{0,60}/i)?.[0] || null }; });
    const first = await see(); console.log(`${name}: ${first.planes ? 'PLANE SPACE' : first.shapes ? 'SHAPES' : 'no new tool'} |`, JSON.stringify(first)); await shot(page, name);
    if (first.planes) { await page.locator('[data-plane-space-choose="A"]').click(); await page.locator('[data-plane-space-stepper="d"] [data-step="up"]').click(); await page.locator('[data-plane-space-submit]').click(); }
    else if (first.shapes) { for (const n of ['A', 'B', 'C']) { await page.locator(`[data-plane-figure-vertex="${n}"]`).click(); const b = await page.locator('[data-plane-figure-grid] [data-mm-plane-part="paper"]').boundingBox(); await page.mouse.click(b.x + b.width * { A: 0.25, B: 0.5, C: 0.75 }[n], b.y + b.height * 0.75); } await page.locator('[data-mm-enter-action="submit"]').first().click(); }
    if (first.planes || first.shapes) { await settle(page, 1800); const t = await words(page); const after = await see(); console.log('    after a wrong Submit:', (t.match(/(Not quite|Correct!|Answer recorded|Submitted|saved)[^.]{0,70}/g) || []).slice(0, 3).join(' / '), '| next:', after.submit, '|', (t.match(/\d of \d vertices[^.]*|How the planes meet[^.]*\./) || [''])[0]); await shot(page, `${name}-tried`);
      if (process.env.SERVER) { const held = await page.evaluate((id) => { const rows = JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')); const grade = rows.find(([at]) => at === 'grades/910119')?.[1]?.gradesByAssignment?.[id]; const tries = rows.filter(([at, row]) => /attempt/i.test(at) && JSON.stringify(row).includes(id)); return { grade, attempts: tries.map(([at, row]) => ({ at: at.slice(0, 70), result: row.isCorrect ?? row.correct ?? row.result, role: row.activityRole, tool: row.toolId || row.questionType })) }; }, `kept-${name}`); console.log('    the server holds:', JSON.stringify(held).slice(0, 900)); } }
  } catch (error) { console.log(`${name}: stopped: ${error.message.split('\n')[0]}`); await shot(page, `${name}-stopped`); }
  await page.close();
}
await done();
