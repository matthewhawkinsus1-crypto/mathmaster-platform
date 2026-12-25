// The new student view with every lane's fixes on one tree: the same walk at 1366x768 and 390x844, real lessons, real server functions.
//   seed.mjs 'questions=real&p3StartMin=30', journeys/seedPathOnly.mjs, then: RIG_NEW_VIEW=1 node togetherWalk.mjs laptop|phone
// It logs, for each screen: its first words, page errors, anything cut, covered or off the side, and words no visitor should read. Pictures go to RIG_SHOTS.
import { browser, tab, log, text, shot, layout, signIn, truth, ORIGIN } from './work.mjs'; import { guard } from './block.mjs';
const phone = process.argv[2] === 'phone'; const id = process.argv[3] || (phone ? '910004' : '910003'); const tag = phone ? 'ph' : 'lt';
const c = await browser.newContext({ serviceWorkers: 'block', viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 768 }, hasTouch: phone, isMobile: phone, deviceScaleFactor: phone ? 2 : 1, timezoneId: 'America/Chicago', locale: 'en-US' });
await guard(c); const p = await tab(c); const seen = new Set();
p.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource/.test(m.text())) log('CONSOLE', m.text().slice(0, 260)); });
const look = async (name, wait = 2500) => {
  await p.waitForTimeout(wait); const words = await text(p); await shot(p, `tw-${tag}-${name}`);
  log(`== ${name}`, new URL(p.url()).pathname, '|', words.slice(0, 420));
  const bad = words.match(/.{0,40}(undefined|NaN|\[object|null\b|TODO|lorem|Something went wrong|could not be shown).{0,60}/gi); if (bad) log('   WORDS', JSON.stringify(bad.slice(0, 5)));
  for (const l of await layout(p)) if (!seen.has(l)) { seen.add(l); log('   LAYOUT', l); }
};
const step = async (name, run) => { try { await run(); } catch (e) { log(`STEP FAILED ${name}:`, String(e).split('\n')[0].slice(0, 240)); await shot(p, `tw-${tag}-FAILED-${name}`).catch(() => {}); } };
const place = (name) => p.locator('.sv-place').filter({ hasText: name }).first();
await p.goto(`${ORIGIN}/?studentView=new`); await look('01-signin'); await signIn(p, { id, first: false, url: `${ORIGIN}/?studentView=new` }); await p.locator('.sv-place').first().waitFor({ timeout: 60000 }); await look('02-home', 5000);
const places = await p.locator('.sv-place').evaluateAll((l) => l.filter((e) => e.offsetParent).map((e) => e.innerText.trim().split('\n')[0])); log('PLACES', JSON.stringify(places));
for (const name of places) await step(name, async () => { await place(name).click({ timeout: 5000 }); await look(`03-place-${name.replace(/\W+/g, '-')}`, 3500); });
for (const a of ['a-today', 'a-lastweek']) await step(a, async () => { await p.goto(`${ORIGIN}/assignments/${a}`); await look(`04-${a}`, 4000); });
const stage = '.mathmaster-question-stage';
for (const [section, most] of [['warmup', 3], ['classwork', 9], ['practice', 9], ['dol', 2]]) for (let n = 1; n <= most; n += 1) {
  let there = true; await step(`${section}-${n}`, async () => { await p.goto(`${ORIGIN}/assignments/a-today/${section}/${n}`); await p.locator(stage).first().waitFor({ timeout: 20000 }); await look(`05-${section}-${n}`, 3500); there = new URL(p.url()).pathname.endsWith(`/${section}/${n}`); }); if (!there) { log('no more in', section, 'after', n - 1); break; }
}
await step('answer', async () => {
  await p.goto(`${ORIGIN}/assignments/a-today/classwork/1`); const box = p.locator(`${stage} math-field`).first(); await box.waitFor({ timeout: 30000 }); await p.waitForTimeout(1500);
  await box.click(); await p.keyboard.type('3/5', { delay: 60 }); await p.waitForTimeout(3000); await look('06-typed', 500); await p.keyboard.press('Enter'); await look('07-miss', 4000);
  await box.click(); await p.keyboard.press('Control+a'); await p.keyboard.type('3/4', { delay: 60 }); await p.keyboard.press('Enter'); await look('08-right', 4000); log('SERVER', JSON.stringify((await truth(id)).brief).slice(0, 500));
});
await step('tools', async () => {
  await p.goto(`${ORIGIN}/assignments/a-today/classwork/3`); await p.locator(stage).first().waitFor({ timeout: 30000 }); await p.waitForTimeout(3000);
  for (const name of [/^Hint/, /^(See an )?Example|worked example/i, /Reference/, /Calculator/, /Scratchpad/]) { const b = p.getByRole('button', { name }).filter({ visible: true }).first(); if (!await b.count()) { log('no button', String(name)); continue; } await b.click({ timeout: 4000 }); await look(`09-tool-${String(name).replace(/\W+/g, '')}`, 2500); await p.keyboard.press('Escape'); await p.waitForTimeout(800); }
});
await step('path', async () => {
  await p.goto(`${ORIGIN}/`); await p.locator('.sv-place').first().waitFor({ timeout: 60000 }); await place(/Path/).click(); await p.waitForTimeout(5000); const start = p.getByRole('button', { name: /^(Start|Resume|Continue)/ }).filter({ visible: true }).first(); log('path buttons', await start.count()); await start.click(); await look('10-path-session', 7000);
});
await step('home again', async () => { await p.goto(`${ORIGIN}/`); await p.locator('.sv-place').first().waitFor({ timeout: 60000 }); await look('11-home-after', 5000); });
await browser.close(); process.exit(0);
