// The page widens by itself for a wide tool (App.css, from 1400px), with no window resize. Do open tools still leave the
// question alone? Opened on an ordinary question then moved to the wide one, and the other way round.
//   APP=http://127.0.0.1:5299/ node wide-tool.mjs       (another APP for a copy with patches on it)
import { openLocalOnly } from './localOnly.mjs';
import { LAUNCH, PANEL, goTo, measure, openTest, school, signIn } from './student.mjs';
const OUT = process.env.OUT; const NAME = process.env.NAME || 'main'; const FROM = Number(process.env.FROM) || 0;
const rig = await openLocalOnly({ log: `${OUT}/requests-wide-${NAME}.jsonl` });
const lines = [];
const jobs = [[1366, 768], [1440, 900], [1920, 1080]];
await Promise.all(jobs.map(async ([width, height], at) => {
  const page = await rig.newPage({ viewport: { width, height } });
  try {
    await signIn(page, school.students[FROM + at]); await openTest(page);
    for (const tools of [['calculator'], ['calculator', 'sheet']]) for (const [from, to, way] of [[0, 6, 'ordinary to wide'], [6, 0, 'wide to ordinary']]) {
      for (const tool of ['calculator', 'sheet']) if (await page.locator(PANEL[tool]).count()) { await page.locator(LAUNCH[tool]).evaluate((b) => b.click()); await page.waitForTimeout(250); }
      await goTo(page, from); await page.waitForTimeout(900);
      for (const tool of tools) { await page.locator(LAUNCH[tool]).evaluate((b) => b.click()); await page.waitForTimeout(350); }
      await goTo(page, to); await page.waitForTimeout(900);
      const over = (m) => Math.max(0, m.calculator ? m.calculator.right - m.card.left : 0) + Math.max(0, m.sheet ? m.card.right - m.sheet.left : 0);
      const as = await measure(page); await page.screenshot({ path: `${OUT}/wide-${NAME}-${width}-${tools.length}-${to}.png` });
      await page.evaluate(() => window.dispatchEvent(new Event('resize'))); await page.waitForTimeout(400); const right = await measure(page);
      lines.push(`${NAME} ${width} ${tools.join('+').padEnd(16)} ${way}: #root ${as.root.width}, card ${as.card.width} (${as.card.left}..${as.card.right}), covered ${over(as)}px | once re-measured: card ${right.card.width}, covered ${over(right)}px`);
    }
  } catch (error) { lines.push(`${NAME} ${width} STOPPED ${error.message.split('\n')[0]}`); await page.screenshot({ path: `${OUT}/wide-${NAME}-${width}-STOPPED.png` }); }
}));
console.log(lines.sort().join('\n')); await rig.close();
