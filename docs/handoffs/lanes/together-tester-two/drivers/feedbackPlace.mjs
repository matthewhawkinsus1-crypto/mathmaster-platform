// After Submit on a graph match: where is the verdict, and where is the graph? Bisected by build (ORIGIN).
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { done, newTeacher, school, settle, shot, student, teacher } from './lib.mjs';
import { assignTour } from './tourAssign.mjs'; import { submitButton } from './studentTools.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)); const context = await school(); const t = await teacher(context); await newTeacher(t);
await assignTour(t, { options: { file: path.join(here, 'match-the-graph.json') } }); await t.close();
const page = await student(context, '910122'); const named = page.getByRole('button', { name: 'Start: Match the Graph' });
if (await named.count()) await named.first().click(); else await page.locator('article, section, li, tr, div').filter({ has: page.getByText('Match the Graph', { exact: true }) }).filter({ has: page.getByRole('button', { name: /^Start/ }) }).last().getByRole('button', { name: /^Start/ }).last().click();
await page.locator('svg[data-mm-plane]').first().waitFor({ timeout: 30000 }); await settle(page, 1500);
const boxes = page.locator('input[type=number]'); for (const [i, v] of ['0.5', '3', '-2'].entries()) { await boxes.nth(i).fill(v); }
await submitButton(page).click(); await settle(page, 2000);
console.log(process.env.ORIGIN.slice(-4), await page.evaluate(() => { const g = document.querySelector('svg[data-mm-plane]').getBoundingClientRect(); const v = [...document.querySelectorAll('*')].filter((e) => /^Correct!/.test(e.textContent.trim()) && e.checkVisibility()).pop()?.getBoundingClientRect(); return `graph ${Math.round(g.top)} to ${Math.round(g.bottom)}, "Correct!" at ${Math.round(v?.top)}, page scrolled ${Math.round(scrollY)}`; }));
await shot(page, `${process.env.ORIGIN.slice(-4)}-correct`); await done();
