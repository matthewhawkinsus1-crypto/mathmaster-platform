// A student's first lesson in the NEW student view, as a visiting teacher would watch it. Needs a build with RIG_NEW_STUDENT_VIEW=1.
//   node newViewWalk.mjs      (seeds its own school; opted in by the link, ?studentView=new; nothing is scrolled by the script)
import { device, tab, log, browser, text, shot, truth } from './work.mjs'; import { ORIGIN } from './lib.mjs'; import { seed } from './seed.mjs';
await seed('questions=real'); const id = '910003'; const c = await device(); const p = await tab(c);
const step = async (name, wait = 2500) => { await p.waitForTimeout(wait); await shot(p, `nv-${name}`); log(`== ${name}`, new URL(p.url()).pathname, '|', (await text(p)).slice(0, 1500)); };
await p.goto(`${ORIGIN}/?studentView=new`); await step('1-signin'); await p.locator('input[name=studentId]').fill(id); await p.locator('input[name=passcode]').fill('2580'); await p.keyboard.press('Enter'); await step('2-home', 7000);
await p.getByRole('button', { name: 'Assignments', exact: true }).first().click().catch(() => log('no Assignments button')); await step('3-assignments');
const open = p.getByRole('button', { name: /Lesson 3/ }).first(); log('open buttons', await p.getByRole('button').evaluateAll((l) => l.filter((b) => b.offsetParent).map((b) => (b.getAttribute('aria-label') || b.innerText).replace(/\n/g, ' ').slice(0, 60)).join(' / ')));
if (await open.count()) await open.click(); else await p.getByRole('button', { name: /^(Continue|Start|Open)/ }).first().click(); await step('4-lesson', 5000);
await p.goto(`${ORIGIN}/assignments/a-today/classwork/1`); await step('5-classwork', 6000); await p.keyboard.type('3/5', { delay: 60 }); await p.keyboard.press('Enter'); await step('6-miss');
await p.locator('.mathmaster-question-stage math-field').first().click(); await p.keyboard.press('Control+a'); await p.keyboard.type('3/4', { delay: 60 }); await p.keyboard.press('Enter'); await step('7-right'); log('server', JSON.stringify((await truth(id)).brief).slice(0, 300));
await p.keyboard.press('Enter'); await step('8-next', 4000); await p.goto(`${ORIGIN}/assignments/a-today/practice/2`); await step('9-graph', 6000);
await browser.close(); process.exit(0);
