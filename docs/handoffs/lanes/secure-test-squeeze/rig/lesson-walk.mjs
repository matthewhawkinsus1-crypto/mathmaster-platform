// The real assignment screen with the reference sheet open: is each part of the question in reach, whole, once scrolled to?
import { openLocalOnly } from './localOnly.mjs';
import { school, signIn } from './student.mjs';
const OUT = process.env.OUT; const NAME = process.env.NAME; const rig = await openLocalOnly({ log: `${OUT}/requests-lesson-${NAME}.jsonl` });
const page = await rig.newPage({ viewport: { width: 1366, height: 768 } }); // A sealed network makes the browser say it is offline, and the app then holds this screen back.
await page.context().addInitScript(() => Object.defineProperty(Navigator.prototype, 'onLine', { get: () => true }));
const word = page.getByText('The table shows how').first();
try {
  await signIn(page, school.students[Number(process.env.WHO) || 0]);
  await page.locator('nav[aria-label="Student navigation"]').first().getByText('Assignments', { exact: true }).click(); await page.waitForTimeout(800);
  await page.getByText(/^Upcoming/).first().click(); await page.waitForTimeout(500);
  await page.getByRole('button', { name: /^(Start|Continue|Resume)$/ }).first().click();
  for (let i = 0; i < 20 && !await word.isVisible().catch(() => false); i += 1) { const b = page.locator('main').getByRole('button', { name: /^(open|begin|start|classwork|go to)/i }).first(); if (i > 3 && await b.isVisible().catch(() => false)) await b.click().catch(() => {}); await page.waitForTimeout(500); }
  const button = page.getByRole('button', { name: /References/ }).first(); await page.waitForTimeout(500);
  for (const [width, height] of [[768, 1024], [780, 439], [844, 390], [820, 1180], [1366, 768], [390, 844]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(500); const wide = () => page.evaluate(() => Math.round(document.querySelector('.mathmaster-question-engine').getBoundingClientRect().width)); const before = await wide();
    await button.evaluate((n) => n.click()); await page.waitForTimeout(700); await page.screenshot({ path: `${OUT}/lesson-${NAME}-${width}.png` });
    const seen = await page.evaluate(async () => {
      const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const whole = async (node, range = node) => { if (!node) return 'none'; let best = 0; for (const block of ['center', 'start', 'end']) { node.scrollIntoView({ block, behavior: 'instant' }); await frames(); const b = range.getBoundingClientRect(); best = Math.max(best, [0.05, 0.5, 0.95].filter((f) => { const top = document.elementFromPoint(b.left + b.width * f, b.top + b.height / 2); return top && (node.contains(top) || top.contains(node)) && !top.closest('[data-reference-sheet]'); }).length); } return best === 3 ? 'yes' : `${best}/3`; };
      const text = [...document.querySelectorAll('*')].filter((n) => !n.children.length && /The table shows how/.test(n.textContent) && n.checkVisibility()).pop();
      const cells = [...document.querySelectorAll('td')].filter((n) => /^\d/.test(n.textContent.trim())); let ok = 0; for (const cell of cells) { const r = document.createRange(); r.selectNodeContents(cell); if (await whole(cell, r) === 'yes') ok += 1; }
      const box = [...document.querySelectorAll('.mathmaster-question-engine math-field, .mathmaster-question-engine input')].find((n) => n.getBoundingClientRect().width > 20); const submit = [...document.querySelectorAll('button')].filter((n) => /^Submit/.test(n.innerText.trim()) && n.checkVisibility()).pop();
      return { sheet: document.querySelector('[data-reference-sheet]')?.dataset.referenceSheet, task: await whole(text), numbers: `${ok}/${cells.length}`, answer: await whole(box), submit: await whole(submit) };
    });
    await button.evaluate((n) => n.click()); await page.waitForTimeout(400); const after = await wide();
    console.log(`${NAME} ${width}x${height} ${JSON.stringify(seen)}${after === before ? '' : ` closed: ${after}, was ${before}`}`);
  }
} catch (error) { console.log(`${NAME} STOPPED ${error.message.split('\n')[0]}`); await page.screenshot({ path: `${OUT}/lesson-${NAME}-STOPPED.png` }); }
await rig.close();
