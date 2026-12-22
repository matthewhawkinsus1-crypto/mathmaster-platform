// The graph a student matches (Transformations Lab, absolute value), 1366 by 768: is one unit across as long as one unit up, and is Submit on the screen?
//   VIEW=new|today, with ORIGIN naming a build
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { done, newTeacher, press, school, settle, shot, student, teacher } from './lib.mjs';
import { assignTour } from './tourAssign.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const context = await school(); const t = await teacher(context); await newTeacher(t);
await assignTour(t, { options: { file: path.join(here, 'match-the-graph.json') } }); await t.close();
for (const view of ['new', 'today']) {
  const page = await student(context, '910122', { view });
  const start = page.getByRole('button', { name: 'Start: Match the Graph' });
  if (await start.count()) await start.first().click(); else await page.locator('article, section, li, tr, div').filter({ has: page.getByText('Match the Graph', { exact: true }) }).filter({ has: page.getByRole('button', { name: /^Start/ }) }).last().getByRole('button', { name: /^Start/ }).last().click();
  await page.locator('svg[data-mm-plane]').first().waitFor({ timeout: 30000 }); await settle(page, 2000);
  const found = await page.evaluate(() => {
    const box = (el) => { const b = el?.getBoundingClientRect(); return b ? { w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top), bottom: Math.round(b.bottom) } : null; };
    const plane = document.querySelector('svg[data-mm-plane]'); const paper = plane.querySelector('[data-mm-plane-part="paper"]');
    const submit = [...document.querySelectorAll('button')].find((b) => /^Submit/.test(b.innerText.trim()) && b.checkVisibility());
    return { frame: Boolean(document.querySelector('[data-student-frame-places]')), grab: Boolean(document.querySelector('[data-grab-the-graph]')), paper: box(paper), svg: box(plane), submit: box(submit), fold: innerHeight };
  });
  console.log(`${process.env.ORIGIN.slice(-4)} view=${view} frame=${found.frame} grab=${found.grab} grid ${found.paper?.w}x${found.paper?.h} (a unit up is ${(100 * found.paper?.h / found.paper?.w).toFixed(0)}% of a unit across) submit ${found.submit?.top}-${found.submit?.bottom} of ${found.fold}`);
  await shot(page, `${process.env.ORIGIN.slice(-4)}-${view}`); await page.close();
}
await done();
