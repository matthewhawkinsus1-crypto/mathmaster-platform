// THE PROJECTOR SHOWS THE EQUATION OF A SOLVER RACE ROUND.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/liveChallengeProjectorEquation.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in
//   teacherWorkflow/journeys.mjs; SHOTS=<dir> keeps the pictures.)
//
// The projector said "Solve for x using the algebra workspace." over an empty
// card, in every round. Here every Solver Race structure is drawn as the room
// draws it, and the real projector shows its equation: as mathematics with no
// `*`, `/` or `<=` left in it, large, and inside the question's box at
// 1024x768, 1280x800, 1366x768, 1920x1080 and 390 wide. The narrowest wall
// also takes a second draw of each structure, and every wall takes one long
// equation. A prompt that already says its equation does not say it twice.
//
// It also shows a bank question under the longest skill name, whose tag must
// not push the question out of its panel.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { SOLVER_RACE_CATALOG } from '../../../functions/shared/solverRace.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const failures = [];
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/liveChallengeProjectorEquation.html`;

// What is measured is the ink: every drawn sign in the shadow root, with the maths fonts loaded. The host's own box is narrower.
const read = (page) => page.evaluate(async () => {
  await Promise.all(['KaTeX_Main', 'KaTeX_Math'].map((name) => document.fonts.load(`20px ${name}`)));
  await document.fonts.ready;
  await new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); });
  const box = document.querySelector('[role="region"][aria-label="Question"]');
  const frame = box.getBoundingClientRect();
  const drawn = [...box.querySelectorAll('math-span')].map((node) => {
    const ink = [node, ...(node.shadowRoot?.querySelectorAll('.ML__latex *') || [])].map((part) => part.getBoundingClientRect()).filter(({ width }) => width);
    const rect = { left: Math.min(...ink.map(({ left }) => left)), right: Math.max(...ink.map(({ right }) => right)), bottom: Math.max(...ink.map(({ bottom }) => bottom)) };
    return {
      fonts: ['KaTeX_Main', 'KaTeX_Math'].every((name) => document.fonts.check(`20px ${name}`)),
      source: node.textContent,
      visible: (node.shadowRoot || node).textContent,
      drawn: Boolean(node.shadowRoot?.querySelector('.ML__latex, .ML__base')),
      size: parseFloat(getComputedStyle(node).fontSize),
      inside: rect.left >= frame.left - 1 && rect.right <= frame.right + 1 && rect.bottom <= frame.bottom + 1,
    };
  });
  return { drawn, equation: window.__equation };
});
// The equation down to its digits, letters and signs, however it is drawn.
const signs = (text) => text
  .replace(/\\le(?![a-z])/g, '<=').replace(/\\ge(?![a-z])/g, '>=')
  .replace(/\\[a-z]+/g, '').replace(/[\s{}()*/|]/g, '');

const wrongWith = ({ drawn: [one], equation }, innerWidth) => {
  if (!one) return 'no equation is shown';
  if (!one.drawn) return 'the equation did not draw';
  if (/[*/]|<=|>=/.test(one.visible)) return `it reads "${one.visible}"`;
  if (signs(one.source) !== signs(equation)) return `it says "${one.source}"`;
  if (!one.fonts) return 'the maths fonts did not load, so its width is not known';
  if (!one.inside) return 'it runs out of the box, so the class cannot see all of it';
  return one.size < (innerWidth > 1300 ? 48 : innerWidth > 1000 ? 36 : 20) ? `it is ${one.size}px` : '';
};

// Wider than any drawn below: it lost 173 px of itself at 1024x768.
const LONG = '5*(x-5)-2 = 2*(x+3)-42';
const draws = (width) => [
  ...(width === 1024 ? ['projector-0', 'a'] : ['projector-0']).flatMap((seed) => SOLVER_RACE_CATALOG.map(({ id }) => ({ id, query: `q=${encodeURIComponent(id)}&seed=${seed}` }))),
  { id: 'a long equation', query: `equation=${encodeURIComponent(LONG)}` },
];

for (const size of [{ width: 1024, height: 768 }, { width: 1280, height: 800 }, { width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
  const page = await browser.newPage({ viewport: size });
  page.on('pageerror', (error) => failures.push(`${size.width}: page error ${error.message}`));
  // One page for the size, and the projector mounted anew for each round (the harness's window.__show).
  await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__show, null, { timeout: 60000 });
  const show = (search) => page.evaluate((next) => window.__show(next), search);
  let good = 0;
  for (const structure of draws(size.width)) {
    if (failures.length >= 12) break; // as many as are printed below
    await show(`?${structure.query}`);
    await page.getByRole('region', { name: 'Question' }).waitFor({ timeout: 60000 });
    await page.waitForFunction(() => document.querySelector('[aria-label="Question"] math-span')?.shadowRoot?.querySelector('.ML__latex, .ML__base'), null, { timeout: 2500 }).catch(() => {});
    const seen = await read(page);
    const wrong = wrongWith(seen, size.width);
    if (wrong) failures.push(`${size.width}: ${structure.id} (${seen.equation}): ${wrong}`); else good += 1;
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${structure.id.replace(/ /g, '-')}-${size.width}.png`) });
  }
  console.log(`${size.width}: ${good} of ${draws(size.width).length} equations are shown whole`);
  await show('?plain=1');
  await page.locator('[aria-label="Question"] math-span').first().waitFor({ timeout: 10000 });
  const times = (await read(page)).drawn.length;
  if (times !== 1) failures.push(`${size.width}: a prompt that says its equation shows it ${times} times`);
  // The longest skill name is a tag beside the round's: all of the question's panel stays on the screen with it.
  await show('?skill=A2.5A');
  await page.getByText('Transformations of exponential and logarithmic graphs').waitFor({ timeout: 10000 });
  const past = await page.evaluate(() => {
    const panel = document.querySelector('[role="region"][aria-label="Question"]').closest('section');
    return Math.round(Math.max(...[...panel.querySelectorAll('*')].map((node) => node.getBoundingClientRect().right)) - panel.getBoundingClientRect().right);
  });
  if (past > 0) failures.push(`${size.width}: a long skill name pushes the question ${past}px out of its panel`);
  await page.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s):\n  ${failures.slice(0, 12).join('\n  ')}`); process.exit(1); }
console.log('\nThe projector shows every Solver Race equation.');
