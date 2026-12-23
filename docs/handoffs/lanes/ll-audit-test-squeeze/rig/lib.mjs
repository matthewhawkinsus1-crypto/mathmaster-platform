import fs from 'node:fs'; const { chromium } = await import(`${process.env.RIG}/engine.mjs`);
export const PORT = { main: 5410, p1: 5411, p12: 5412, f1: 5412, f2: 5413, f2c: 5414, as: 5415, asf2: 5416 };
export const LAUNCH = { calc: '[data-graphing-calculator-launcher]', sheet: '[data-sat-reference-launcher]' };
export const PANEL = { calc: '[data-exam-tool-panel="graphingCalculator"]', sheet: '[data-exam-tool-panel="referenceSheet"]' };
export const launch = (text = 1) => chromium.launch({ args: ['--no-sandbox', `--blink-settings=defaultFontSize=${16 * text}`] });
export const student = async (browser, build, id, options = {}) => {
  const c = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'America/Chicago', reducedMotion: 'reduce', ...options });
  await c.addInitScript(() => { Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => false }); Element.prototype.requestFullscreen = () => Promise.reject(new Error('off for the walk')); });
  const p = await c.newPage(); p.setDefaultTimeout(12000); p.app = `http://127.0.0.1:${PORT[build]}/`; p.problems = []; p.on('pageerror', (e) => p.problems.push(e.message.slice(0, 200)));
  await p.goto(p.app); await p.locator('input[name=studentId]').fill(String(id)); await p.locator('input[name=passcode]').fill('2580'); await p.locator('.mm-login__submit').click();
  await p.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 30000 }); return p;
};
export const openTest = async (p, own = false) => {
  await p.goto(`${p.app}tests`); const card = own ? p.locator('article', { hasText: 'Unit 5 Test: Data' }).first().getByRole('button').last() : p.locator('article', { hasText: /SAT/ }).first().getByRole('button', { name: /^(Start|Resume|Continue|Open)/ }).last();
  await card.click({ timeout: 30000 });
  for (let i = 0; i < 25 && !(await p.locator('[data-secure-question-column] main').count()); i += 1) { const b = p.getByRole('button', { name: /^(start|resume|begin).*test/i }).first(); if (await b.isVisible().catch(() => false)) await b.click().catch(() => {}); await p.waitForTimeout(400); }
  await p.locator('[data-secure-question-column] main').waitFor({ timeout: 40000 });
};
export const openLesson = async (p) => {
  await p.locator('nav[aria-label="Student navigation"]').first().getByText('Assignments', { exact: true }).click(); await p.waitForTimeout(600);
  await p.getByText(/^Upcoming/).first().click(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: 'Start', exact: true }).or(p.getByRole('button', { name: /^(Continue|Resume)$/ })).first().click();
  for (let i = 0; i < 16 && !await p.getByText('The table shows how far').first().isVisible().catch(() => false); i += 1) { const b = p.locator('main').getByRole('button', { name: /^(open|begin|start|classwork|go to)/i }).first(); if (i > 3 && await b.isVisible().catch(() => false)) await b.click().catch(() => {}); await p.waitForTimeout(400); }
  await p.getByText('The table shows how far').first().waitFor();
};
