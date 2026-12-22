// The rest of the walk: the places in the rail, a finished section's results, Grades. New student view, opted in. Seeds its own school.
import { device, tab, enter, at, type, log, browser, text, shot, field } from './work.mjs'; import { ORIGIN } from './lib.mjs'; import { seed } from './seed.mjs';
await seed('questions=real'); const c = await device(); const p = await tab(c); await enter(p, '910003');
const step = async (name, wait = 3000) => { await p.waitForTimeout(wait); await shot(p, `nv-${name}`); log(`== ${name}`, new URL(p.url()).pathname + new URL(p.url()).search, '|', (await text(p)).slice(60, 900)); };
const rail = (name) => p.locator('nav a, nav button').filter({ hasText: new RegExp(`^${name}$`) }).first();
for (const name of ['Assignments', 'Grades', 'My Path', 'Rewards', 'Tests', 'Home']) { const l = rail(name); log(name, 'in the rail', await l.count()); if (await l.count()) { await l.click(); await step(`rail-${name.replace(' ', '')}`); } }
await p.goBack(); await step('browser-back', 2000);
await p.goto(at('classwork', 1)); await field(p).waitFor(); await p.waitForTimeout(2000); await type(p, '3/'); await rail('Grades').click(); await step('left-mid-answer', 2500); await p.goBack(); await p.waitForTimeout(4000); log('half answer on Back', new URL(p.url()).pathname, await p.evaluate(() => document.querySelector('.mathmaster-question-stage math-field')?.value));
await browser.close(); process.exit(0);
