// Every size, mode, question and set of open tools: how wide the question's card is, how many words fit a line,
// and whether a tool covers the card or the toolbar. One made-up student per row of JOBS, side by side.
//   node matrix.mjs [text]     "text": the browser's text size at 150% and 200% instead of the ordinary sizes
import fs from 'node:fs';
import { openLocalOnly } from './localOnly.mjs';
import { LAUNCH, PANEL, goTo, openTest, school, signIn } from './student.mjs';

const OUT = process.env.OUT || '/tmp/secure-test-squeeze'; fs.mkdirSync(OUT, { recursive: true });
const ALL = ['short', 'long', 'graph', 'table', 'parts', 'tool'];
const set = process.argv[2] || 'sizes';
const SETS = {
  sizes: { args: [], jobs: [['1366x768', {}, ALL], ['1366x633', {}, ALL], ['1024x768', {}, ALL], ['390x844', {}, ALL]] },
  more: { args: [], jobs: [['911x512', {}, ['short', 'long', 'table', 'tool']], ['820x1180', {}, ['short', 'long', 'table', 'tool']], ['768x1024', {}, ['short', 'long', 'table', 'tool']], ['720x900', {}, ['short', 'long', 'table', 'tool']]] },
  modes: { args: [], jobs: [['1366x768', { colorScheme: 'dark' }, ['short', 'long']], ['1366x768', { forcedColors: 'active' }, ['short', 'long']], ['1024x768', { colorScheme: 'dark' }, ['short', 'long']], ['390x844', { forcedColors: 'active' }, ['short', 'long']]] },
  text150: { args: ['--blink-settings=defaultFontSize=24'], jobs: [['1366x768', {}, ALL], ['1366x633', {}, ['short', 'long']], ['1024x768', {}, ['short', 'long']], ['390x844', {}, ['short', 'long']]] },
  text200: { args: ['--blink-settings=defaultFontSize=32'], jobs: [['1366x768', {}, ALL], ['1366x633', {}, ['short', 'long']], ['1024x768', {}, ['short', 'long']], ['390x844', {}, ['short', 'long']]] },
};
const { args, jobs } = SETS[set];
const rig = await openLocalOnly({ log: `${OUT}/requests-${set}.jsonl`, args });
const rows = [];
const read = (page) => page.evaluate((panels) => {
  const column = document.querySelector('[data-secure-question-column]'); const main = column.querySelector('main');
  const card = main.querySelector(':scope > section') || main.firstElementChild;
  const c = card.getBoundingClientRect();
  // The longest run of words in the card: words, and the lines they take.
  let best = null; const walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const node = walk.currentNode; const words = node.data.trim().split(/\s+/).filter(Boolean).length; if (words < 3 || !node.parentElement.checkVisibility()) continue; const range = document.createRange(); range.selectNodeContents(node); const tops = new Set([...range.getClientRects()].filter((r) => r.width > 2).map((r) => Math.round(r.top / 6))); if (tops.size && (!best || words > best.words)) best = { words, lines: tops.size }; }
  const open = Object.entries(panels).map(([name, selector]) => [name, document.querySelector(selector)?.getBoundingClientRect()]).filter(([, r]) => r);
  const over = Math.max(0, ...open.map(([, r]) => Math.min(c.right, r.right) - Math.max(c.left, r.left)));
  const buttons = [...document.querySelectorAll('[data-secure-exam-header] button')].filter((b) => { const r = b.getBoundingClientRect(); const y = r.top + r.height / 2; if (y < 0 || y > innerHeight) return false; const top = document.elementFromPoint(r.left + r.width / 2, y); return Object.values(panels).some((s) => top?.closest(s)); }).length;
  return { open: open.map(([name]) => name).join('+') || 'none', card: Math.round(c.width), pad: getComputedStyle(column).paddingLeft.replace('px', '') + '/' + getComputedStyle(column).paddingRight.replace('px', ''), root: Math.round(document.getElementById('root').getBoundingClientRect().width), perLine: best ? +(best.words / best.lines).toFixed(1) : null, over: Math.round(over), toolbarCovered: buttons, cardSpill: Math.max(0, card.scrollWidth - card.clientWidth), inert: column.inert };
}, PANEL);
const press = async (page, tool, want) => { const isOpen = await page.locator(PANEL[tool]).count() > 0; if (isOpen !== want) { await page.locator(LAUNCH[tool]).evaluate((b) => b.click()); await page.waitForTimeout(350); } };
await Promise.all(jobs.map(async ([size, options, questions], at) => {
  const [width, height] = size.split('x').map(Number); const mode = Object.values(options)[0] || (set.startsWith('text') ? set : 'light');
  const page = await rig.newPage({ viewport: { width, height }, ...options });
  try {
    await signIn(page, school.students[(Number(process.env.FROM) || 0) + at]); await openTest(page); await page.waitForTimeout(500);
    for (const question of questions) {
      await press(page, 'calculator', false); await press(page, 'sheet', false);
      await goTo(page, ALL.indexOf(question));
      for (const [tools, wanted] of [['none', []], ['calculator', ['calculator']], ['sheet', ['sheet']], ['both', ['calculator', 'sheet']]]) {
        await press(page, 'calculator', wanted.includes('calculator')); await press(page, 'sheet', wanted.includes('sheet'));
        rows.push({ size, mode, question, asked: tools, ...(await read(page)) });
        if (tools === 'both' || rows.at(-1).card < 360) await page.screenshot({ path: `${OUT}/${set}-${size}-${mode}-${question}-${tools}.png` });
      }
      if (question === 'parts') { await page.locator('[data-secure-question-column] button', { hasText: 'Linear regression calculator' }).evaluate((b) => b.click()).catch(() => {}); await page.waitForTimeout(500); rows.push({ size, mode, question, asked: 'both + regression', ...(await read(page)) }); }
      if (question === 'graph' || question === 'tool') {
        await page.locator('[data-secure-question-column] button', { hasText: 'Open Work View' }).first().evaluate((b) => b.click()); await page.waitForTimeout(900);
        rows.push({ size, mode, question, asked: 'both + Work View', ...(await read(page)), workView: await page.evaluate(() => { const d = [...document.querySelectorAll('[role=dialog]')].filter((n) => !n.matches('[data-exam-tool-panel]') && n.checkVisibility()).pop(); const r = d?.getBoundingClientRect(); return r ? `${Math.round(r.left)}..${Math.round(r.right)}` : 'no dialog'; }) });
        await page.screenshot({ path: `${OUT}/${set}-${size}-${mode}-${question}-workview.png` });
        await page.keyboard.press('Escape'); await page.waitForTimeout(400); if (await page.locator('.mathmaster-work-view-host[data-open="true"]').count()) { await page.getByRole('button', { name: /Close Work View|Close ✕|Close/ }).last().evaluate((b) => b.click()); await page.waitForTimeout(300); }
      }
    }
  } catch (error) { rows.push({ size, mode, stopped: error.message.split('\n')[0].slice(0, 200) }); await page.screenshot({ path: `${OUT}/${set}-${size}-${mode}-STOPPED.png` }); }
}));
fs.writeFileSync(`${OUT}/${set}.json`, JSON.stringify(rows, null, 1));
for (const r of rows.sort((a, b) => (a.size + a.mode).localeCompare(b.size + b.mode))) console.log(r.stopped ? `${r.size} ${r.mode} STOPPED ${r.stopped}` : `${r.size} ${r.mode} ${r.question.padEnd(5)} ${r.asked.padEnd(17)} open=${r.open.padEnd(16)} card ${r.card} pad ${r.pad} root ${r.root} words/line ${r.perLine} over ${r.over} bar ${r.toolbarCovered} spill ${r.cardSpill}${r.inert ? ' behind sheet' : ''}${r.workView ? ` wv ${r.workView}` : ''}`);
await rig.close();
