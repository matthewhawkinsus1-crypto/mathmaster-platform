// A double click, as a hand makes it, on every other button of classic Home's Student Support cards, and on "Save contact":
// how many records it saves, and for how many students. Made-up school; three rows on a card are added in the page's memory.
// Run as firstHour.mjs is; VIEW=new for the cards in the new view. Exit 1 while any double click saves more than one record.
import path from 'node:path';
const { newSchoolContext } = await import(path.join(process.env.RIG_TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const browser = await chromium.launch();
let wrong = 0;
const say = (ok, words) => { if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
const more = async (page, archived, answersAfter = 500) => page.route('**/teacherWorkflow/fixture.js*', async (route) => {
  const response = await route.fetch(); let text = await response.text();
  // The dev server prints the file its own way, so spaces and quotes are not looked at.
  const swap = (from, to) => { if ((text.match(from) || []).length < 1) throw new Error(`the fixture has changed: ${from}`); text = text.replace(from, to); };
  swap(/const marked = \[[\s\S]*?\];/, "const marked = [['c-alg2-p3', 'a-yesterday', 2], ['c-alg2-p3', 'a-yesterday', 3], ['c-alg2-p3', 'a-yesterday', 4]];");
  swap(/(const sharers = [^;]*\.slice\(0, )4\)/, (all, head) => `${head}8);
    students.filter((entry) => entry.classId === 'c-alg2-p3').forEach((student) => { fixture['studentSupportEvents/watch-' + student.id] = { kind: 'watchPractice', stage: 'actionTaken', studentId: student.id, studentName: null, classId: 'c-alg2-p3', classPeriod: 'Period 3', summary: 'Added to Watch Practice.', source: 'liveMonitor', teacherEmail: TEACHER_EMAIL, authorizedTeacherEmails: [TEACHER_EMAIL], createdAt: new Date(now - 2 * DAY).toISOString() }; })`);
  swap(/activeSeconds: index === 0 \? 240 : 1800,\s*answered: index === 0 \? 1 : 9,\s*focusLossCount: index === 0 \? 4 : 0,/, `activeSeconds: index < 3 ? 240 : 1800, answered: index < 3 ? 1 : 9, focusLossCount: index < 3 ? 4 : 0,
    ...(${archived} && index > 3 ? { accuracy: 95, rapidCorrectCount: 8, rapidDeepCorrectCount: 4, timedIndependentCorrectCount: 8, focusLossCount: 4 } : {}),`);
  await route.fulfill({ response, body: text });
}).then(() => page.route('**/teacherWorkflow/fakeFirestore.js*', async (route) => { // as the real one: seen at once on this page, answered by the server half a second later
  const response = await route.fetch(); const text = await response.text(); const slow = text.replace(/(const addDoc = async [\s\S]*?notify\(\);)/, `$1 await new Promise((done) => { setTimeout(done, ${answersAfter}); });`);
  if (slow === text) throw new Error('the stand-in database has changed'); await route.fulfill({ response, body: slow });
}));
const twice = async (page, button) => {
  await button.evaluate((e) => scrollTo({ top: scrollY + e.getBoundingClientRect().top - 300, behavior: 'instant' })); await page.waitForTimeout(600);
  const box = await button.boundingBox(); await page.mouse.move(box.x + 12, box.y + box.height / 2);
  for (const clickCount of [1, 2]) { await page.mouse.down({ clickCount }); await page.mouse.up({ clickCount }); if (process.env.WHERE && clickCount === 1) { await page.waitForTimeout(190); console.log('        under the pointer then:', await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.textContent.slice(0, 40), [box.x + 12, box.y + box.height / 2])); } await page.waitForTimeout(clickCount === 1 ? 200 : 1500); }
};
const start = async (answersAfter) => {
  const page = await (await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' })).newPage(); page.setDefaultTimeout(25_000);
  await more(page, true, answersAfter);
  await page.goto('http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale&conduct=1&p3StartMin=20&toReview=1&parity=1');
  await page.getByRole('button', { name: 'Parent follow-up', exact: true }).first().waitFor(); await page.waitForTimeout(1500);
  if (process.env.VIEW === 'new') { // the same cards, on To review
    await page.getByRole('button', { name: /try the new teacher view/i }).click(); await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ state: 'attached' }); await page.waitForTimeout(1500);
    const chooser = page.locator('.tn-class__select'); await chooser.selectOption(await chooser.locator('option').filter({ hasText: /Algebra II — Period 3/ }).first().getAttribute('value')); await page.waitForTimeout(1500);
    await page.locator('nav[aria-label="Teacher places"] [data-place="grading"]').locator('visible=true').first().click(); await page.waitForTimeout(700);
    await page.locator('nav[aria-label$=" screens"] button').filter({ hasText: /^To review$/ }).first().click(); await page.waitForTimeout(2500);
    await page.locator('summary').filter({ hasText: 'Productivity review and notes' }).click(); await page.waitForTimeout(1500);
  }
  return page;
};
const history = async (page) => page.locator('details').filter({ has: page.locator('summary', { hasText: 'Recent support history' }) }).last()
  .evaluate((e) => { e.open = true; return [...e.querySelectorAll('strong')].filter((s) => s.parentElement.querySelector('span')).map((s) => s.parentElement.parentElement.innerText.replace(/\s+/g, ' ')); });
for (const [card, name, words] of [
  ['Watch Practice', 'Check-in done', /completed a live check-in/], ['Watch Practice', 'Observed — okay', /marked the watch concern resolved/],
  ['Integrity Review', 'Log for review', /marked an unusual response pattern/], ['Integrity Review', 'Dismiss', /./], ['Integrity Review', 'Close review', /closed the integrity review/],
  ['Productivity Review', 'Observed off-task', /./], ['Productivity Review', 'Dismiss / legitimate', /./],
]) {
  const page = await start();
  const box = page.locator('div').filter({ has: page.locator(':scope > div', { hasText: new RegExp(`^${card}$`) }) }).last();
  const button = box.getByRole('button', { name, exact: true }); const rows = await button.count();
  if (rows < 2) { console.log(`      ${card}, "${name}": ${rows} row(s), not tried`); await page.context().close(); continue; }
  const before = await history(page); await twice(page, button.first());
  const saved = (await history(page)).filter((entry) => !before.includes(entry) && words.test(entry));
  const students = new Set(saved.map((entry) => entry.split(/ \d+\/| Dec| [A-Z][a-z]{2} \d/)[0].slice(0, 16)));
  say(saved.length === 1, `${card}, "${name}": rows ${rows} to ${await button.count()}; ${saved.length} records, ${students.size} student(s): ${[...students].join(', ')}`);
  if (process.env.WHERE) console.log(saved.map((s) => `        ${s.slice(0, 200)}`).join('\n'));
  await page.context().close();
}
if (process.env.VIEW !== 'new') { const page = await start();
  await page.locator('nav.mm-dashboard-nav').getByRole('button', { name: /Parent Contacts$/ }).first().click(); await page.waitForTimeout(2500);
  const student = page.locator('form select').first(); await student.selectOption({ index: 1 }); await page.locator('form textarea').last().fill('Spoke with the family.');
  await twice(page, page.getByRole('button', { name: 'Save contact' }));
  const saved = await page.getByText('Spoke with the family.').count(); const error = await page.locator('form [role="alert"]').allInnerTexts();
  say(saved === 1, `Parent Contacts, "Save contact": ${saved} contacts in the history${error.length ? `; the form then says "${error.join(' ')}"` : ''}`); await page.context().close(); }
// A slow connection: the first contact has no answer for four seconds. A second family is recorded meanwhile, and then a third
// is begun and not yet saved when the first answer comes.
if (process.env.VIEW !== 'new') { const page = await start(4000);
  await page.locator('nav.mm-dashboard-nav').getByRole('button', { name: /Parent Contacts$/ }).first().click(); await page.waitForTimeout(2500);
  const student = page.locator('form select').first(); const outcome = page.locator('form textarea').last(); const save = page.getByRole('button', { name: 'Save contact' });
  await student.selectOption({ index: 1 }); await outcome.fill('First family.'); await save.click();
  await student.selectOption({ index: 2 }); await outcome.fill('Second family.'); await save.click(); await page.waitForTimeout(600);
  await student.selectOption({ index: 3 }); await outcome.fill('Third family, being written.');
  await page.waitForTimeout(6500); const words = await outcome.inputValue();
  const inHistory = async (text) => page.locator('details').evaluateAll((all, wanted) => all.filter((e) => e.textContent.includes(wanted)).length, text);
  const [first, second] = [await inHistory('First family.'), await inHistory('Second family.')];
  say(first === 1 && second === 1, `Parent Contacts, slow connection: the first family's contact saved ${first}, a second family's saved ${second}`);
  console.log(`      the third family's words, not yet saved, once the answers have come: "${words}"`); await page.context().close(); }
await browser.close(); console.log(`\n${wrong} wrong`); process.exit(wrong ? 1 : 0);
