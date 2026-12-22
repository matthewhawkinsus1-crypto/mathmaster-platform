// The new tools in the new student view: dark theme, or a student with the Larger text support. LOOK=dark|large. Pictures, what is off the screen, and words over words.
import { done, school, settle, shot, student } from './lib.mjs';
import { goTo, onScreen, openTour, submitButton } from './studentTools.mjs'; import { openPlanes } from './studentPlanes.mjs';
const look = process.env.LOOK; const context = await school(look === 'dark' ? { colorScheme: 'dark' } : {});
if (look === 'large') await context.addInitScript(() => { const key = 'mm-teacher-workflow-harness-db-v1'; const raw = localStorage.getItem(key); if (!raw) return; const rows = JSON.parse(raw); const row = rows.find(([path]) => path === 'grades/910102'); if (row) { row[1].profile = { ...row[1].profile, accommodations: ['large-text'] }; localStorage.setItem(key, JSON.stringify(rows)); } });
const page = await student(context, '910102');
const state = async (name) => { const s = await onScreen(submitButton(page)).catch(() => null); const m = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, large: Boolean(document.querySelector('.mathmaster-support-large-text')), sideways: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll('main button, main label, main p, main span')].filter((e) => e.checkVisibility() && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX === 'hidden').map((e) => e.innerText.slice(0, 30)).slice(0, 5) })); console.log(name, JSON.stringify(m), s ? `Submit ${s.top}-${s.bottom}` : 'no Submit'); await shot(page, `${look}-${name}`); };
await state('home'); await openTour(page); await state('grab');
for (const [q, n] of [['Classwork Q2', 'place'], ['Classwork Q4', 'moves']]) { await goTo(page, q); await state(n); }
await page.getByRole('link', { name: 'Home' }).first().click(); await settle(page, 1500); await openPlanes(page);
for (const [q, n] of [['Classwork Q1', 'build'], ['Practice Q4', 'turn']]) { await goTo(page, q); await settle(page, 800); await state(n); }
await done();
