// hand.mjs '<equation>' 'op:add:3' ... ; mouse and real keystrokes only.
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs');
const [eq, shot, ...steps] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
p.on('pageerror', (e) => console.log('pageerror', String(e)));
await p.goto(`http://127.0.0.1:5199/tests/browser/pmStep.html?eq=${encodeURIComponent(eq)}`);
await p.waitForSelector('[data-math-state]', { timeout: 60000 });
await p.waitForTimeout(1200);
if (process.env.LABELS) console.log(await p.locator("button[aria-label]").evaluateAll((e) => e.map((x) => x.getAttribute("aria-label"))));
const type = async (field, v) => { await field.click(); await p.keyboard.press('Control+A'); await p.keyboard.type(v, { delay: 40 }); await p.waitForTimeout(250); };
const state = async (label) => {
  const s = await p.evaluate(() => ({ r: window.__pm.record(), n: window.__pm.sent().length }));
  const fields = await p.locator('math-field').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  const cancel = await p.locator('[aria-label$="select to cancel"]').evaluateAll((els) => els.map((e) => e.dataset.termText));
  const factor = await p.locator('[aria-label$="mark this factor for cancellation"]').count();
  console.log(`${label} | credit ${s.r.partialCredit} tries ${s.r.attemptCount} sent ${s.n} status ${s.r.status || ''} | cancel ${JSON.stringify(cancel)} factors ${factor} fields ${JSON.stringify(fields)}`);
};
for (const step of steps) {
  const [kind, a, c] = step.split(':');
  try {
    if (kind === 'op') {
      await p.locator(`button[aria-label="Choose ${a} operation"]`).first().click();
      await type(p.locator('math-field').first(), c);
      await p.locator('button.algebra-pickup-button').click();
      await p.locator('[aria-label$="on the left side"]').first().click(); await p.waitForTimeout(300);
      await p.locator('[aria-label$="on the right side"]').first().click(); await p.waitForTimeout(900);
    } else if (kind === 'cancel') { await p.locator(`[data-term-text="${a}"][aria-label$="select to cancel"]`).first().click(); await p.waitForTimeout(900); }
    else if (kind === 'keep') { await p.getByRole('button', { name: 'Keep as written' }).first().click(); await p.waitForTimeout(900); }
    else if (kind === 'submit') { await p.getByRole('button', { name: /^Submit/ }).first().click(); await p.waitForTimeout(1500); }
    else if (kind === 'factorN') { await p.locator('[aria-label$="mark this factor for cancellation"]').nth(Number(a)).click(); await p.waitForTimeout(1000); }
    else if (kind === 'whole') { const t = p.locator('button.algebra-simplify-toggle').first(); if ((await t.getAttribute('aria-expanded')) !== 'true') await t.click(); await p.locator('.mm-simplify-side-choice', { hasText: `the ${a} side` }).first().click(); await type(p.locator(`math-field[aria-label^="A simpler version of the ${a} side"]`).first(), c); await p.locator('button.mm-simplify-side-check').first().click(); await p.waitForTimeout(900); }
    else if (kind === 'factor') { await p.locator('[aria-label$="mark this factor for cancellation"]').first().click(); await p.waitForTimeout(1000); }
    else if (kind === 'simp') { await type(p.locator(`math-field[aria-label="${a === 'left' ? 'Left' : 'Right'} side: enter your simplification"]`), c); await p.locator('button.algebra-check-simplification').click(); await p.waitForTimeout(900); }
    await state(step);
  } catch (e) { console.log(step, 'STUCK', e.message.split('\n')[0]); break; }
}
await p.screenshot({ path: shot });
console.log((await p.locator('body').innerText()).replace(/\n+/g, ' / ').slice(0, 800));
if (process.env.OUT) (await import('node:fs')).writeFileSync(process.env.OUT, JSON.stringify(await p.evaluate(() => window.__pm.sent())));
await b.close();
