/*
 * PRIVACY, TERMS AND CONTACT IN A REAL BROWSER (docs/handoffs/lanes/public-pages.md).
 *
 * With the build switch on (the harness config below defines it; the app's own
 * switch stays false), at 390 and 1366 wide:
 *   O1  signed out, each of /privacy, /terms and /contact opens its page: the
 *       sign-in form is not drawn, the title names the page, there is one h1,
 *       every sentence of the draft is on the page, the draft notice shows,
 *       and the page does not scroll sideways;
 *   O2  Contact leaves its two blanks (business address, contact method), and
 *       no page holds an email address or a phone number;
 *   O3  keyboard: the first Tab is the skip link and it lands on the page's
 *       main region; every link is reached by Tab and shows a focus ring;
 *   O4  screen reader: axe's WCAG A and AA rules find nothing, the current
 *       page's link says so (aria-current), headings go h1 then h2;
 *   O5  contrast: every run of text is at least 4.5:1 on its background in
 *       the light and the dark theme; with forced colours on, the blank still
 *       has its border;
 *   O6  print: the navigation is gone and the text is black on white;
 *   O7  the sign-in page links to all three, and a link opens its page; "Back
 *       to MathMaster" goes to the app's own address;
 *   O8  signed in as a student, the footer of Home links to all three, each
 *       in a new tab; an address that is not one of the three is the app's.
 *
 *   node tests/browser/publicPagesJourneys.mjs [--shots=<dir>]
 *
 * It starts its own harness on port 5297 and stops it at the end. With
 * PUBLIC_PAGES_HARNESS_ORIGIN set, it uses that server instead. NOT RUN BY CI:
 * the lane ran it by hand (its lane page says so).
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';
import { OWNER_BLANK, DRAFT_NOTICE, PUBLIC_PAGE_WORDS } from '../../src/app/public/publicPageWords.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const AXE_PATH = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const PORT = 5297;
const ORIGIN = process.env.PUBLIC_PAGES_HARNESS_ORIGIN || `http://127.0.0.1:${PORT}`;
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const arg = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) || null;
const SHOTS = arg('shots');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

if (!process.env.PUBLIC_PAGES_HARNESS_ORIGIN) {
  const server = spawn('npx', ['vite', '--config', 'tests/browser/teacherWorkflow/publicPages.vite.config.mjs', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: repo, stdio: 'ignore', detached: true,
  });
  process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
  let up = false;
  for (let attempt = 0; attempt < 240 && !up; attempt += 1) {
    try { up = (await fetch(`${ORIGIN}/tests/browser/teacherWorkflow/index.html`)).ok; } catch { /* not up yet */ }
    if (!up) await wait(500);
  }
  if (!up) { console.error(`the harness did not start on ${ORIGIN}`); process.exit(1); }
}

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const VIEWPORTS = [['phone', { width: 390, height: 844 }], ['laptop', { width: 1366, height: 768 }]];
const PAGES = ['privacy', 'terms', 'contact'];
const STUDENT = '910001';
const failures = [];
let checks = 0;
const check = (name, ok, detail = '') => {
  checks += 1;
  if (!ok) failures.push(`${name}${detail ? `: ${detail}` : ''}`);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${!ok && detail ? `: ${detail}` : ''}`);
};

const localOnly = (context) => context.route('**/*', (route) => {
  const url = route.request().url();
  if (/^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
  return route.abort();
});

// Every text run under `root`, with its contrast against the first opaque background behind it.
const contrastOf = (rootSelector) => {
  const parse = (value) => {
    const m = /rgba?\(([^)]+)\)/.exec(value);
    if (!m) return null;
    const [r, g, b, a = '1'] = m[1].split(/[,/ ]+/).filter(Boolean);
    return { r: Number(r), g: Number(g), b: Number(b), a: Number(a) };
  };
  const lum = ({ r, g, b }) => {
    const c = [r, g, b].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const backgroundBehind = (node) => {
    for (let el = node; el; el = el.parentElement) {
      const bg = parse(getComputedStyle(el).backgroundColor);
      if (bg && bg.a >= 0.99) return bg;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const out = [];
  const walker = document.createTreeWalker(document.querySelector(rootSelector), NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.trim();
    const el = node.parentElement;
    if (!text || !el || el.getClientRects().length === 0) continue;
    if (el.closest('.mm-skip-link')) continue;
    const fg = parse(getComputedStyle(el).color);
    const bg = backgroundBehind(el);
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    out.push({ text: text.slice(0, 40), ratio: Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100 });
  }
  return out;
};

for (const [device, viewport] of VIEWPORTS) {
  const context = await newSchoolContext(browser, { viewport, colorScheme: 'light', reducedMotion: 'reduce', deviceScaleFactor: SHOTS ? 2 : 1 });
  await localOnly(context);
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('pageerror', (error) => consoleErrors.push(String(error)));

  for (const id of PAGES) {
    const name = `${device} ${viewport.width} /${id}`;
    const words = PUBLIC_PAGE_WORDS[id];
    await page.goto(`${ORIGIN}/${id}?reset=1&signedOut=1`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForSelector('.mm-public h1', { timeout: 90000 });
    await page.evaluate(() => document.fonts.ready);

    // O1
    check(`O1 ${name}: the page opens signed out, with no sign-in form`, await page.locator('.mm-login').count() === 0 && await page.locator('input').count() === 0);
    check(`O1 ${name}: the title names the page`, await page.title() === `${words.title} – MathMaster`, await page.title());
    check(`O1 ${name}: one h1, the page's name`, await page.locator('h1').count() === 1 && (await page.locator('h1').innerText()).trim() === words.title);
    const drawn = await page.$$eval('[data-sentence]', (nodes) => nodes.map((node) => [node.getAttribute('data-sentence'), node.textContent]));
    const expected = words.sections.flatMap((section) => section.items.map((item) => [item.id, item.text]));
    check(`O1 ${name}: every sentence of the draft is drawn, in order (${expected.length})`, JSON.stringify(drawn) === JSON.stringify(expected));
    check(`O1 ${name}: the draft notice shows`, (await page.locator('.mm-public__draft').innerText()).trim() === DRAFT_NOTICE);
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth || [...document.querySelectorAll('.mm-public *')].some((el) => el.getBoundingClientRect().right > window.innerWidth + 0.5));
    check(`O1 ${name}: nothing runs past the right edge`, !sideways);
    const reachable = await page.evaluate(async () => { window.scrollTo(0, document.documentElement.scrollHeight); await new Promise((r) => requestAnimationFrame(r)); const last = document.querySelector('.mm-public__footer a').getBoundingClientRect(); return last.bottom <= window.innerHeight + 1 && last.top >= 0; });
    check(`O1 ${name}: the page scrolls to its last link`, reachable);
    await page.evaluate(() => window.scrollTo(0, 0));

    // O2
    const body = await page.locator('.mm-public').innerText();
    if (id === 'contact') {
      const blanks = await page.$$eval('.mm-public__blank', (nodes) => nodes.map((node) => node.closest('[data-sentence]').textContent));
      check(`O2 ${name}: the business address and the contact method are blanks`, blanks.length === 2 && blanks[0] === `Business address: ${OWNER_BLANK}` && blanks[1] === `How to contact the company: ${OWNER_BLANK}`, JSON.stringify(blanks));
    }
    check(`O2 ${name}: no email address and no phone number`, !/[\w.+-]+@[\w-]+\.\w+/.test(body) && !/\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}/.test(body));

    // O3
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => ({ cls: document.activeElement.className, text: document.activeElement.textContent }));
    check(`O3 ${name}: the first Tab is the skip link`, /mm-skip-link/.test(first.cls), JSON.stringify(first));
    await page.keyboard.press('Enter');
    check(`O3 ${name}: the skip link lands on the main region`, await page.evaluate(() => document.activeElement === document.querySelector('main')));
    await page.goto(`${ORIGIN}/${id}?signedOut=1`, { waitUntil: 'load' });
    await page.waitForSelector('.mm-public h1');
    const linkCount = await page.locator('.mm-public a').count();
    const tabbed = [];
    for (let step = 0; step < linkCount + 2; step += 1) {
      await page.keyboard.press('Tab');
      const at = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        return { text: el.textContent.trim(), ring: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2, skip: el.classList.contains('mm-skip-link') };
      });
      if (at) tabbed.push(at);
    }
    const links = tabbed.filter((entry) => !entry.skip);
    check(`O3 ${name}: Tab reaches every link (${linkCount - 1} after the skip link)`, links.length === linkCount - 1, JSON.stringify(links.map((entry) => entry.text)));
    check(`O3 ${name}: each link shows a focus ring`, links.every((entry) => entry.ring), JSON.stringify(links.filter((entry) => !entry.ring)));

    // O4
    await page.addScriptTag({ path: AXE_PATH });
    const axe = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
      return result.violations.map((violation) => `${violation.id} (${violation.nodes.length})`);
    });
    check(`O4 ${name}: axe (WCAG 2.0 and 2.1, A and AA) finds nothing`, axe.length === 0, axe.join(', '));
    const current = await page.$$eval('.mm-public__nav a', (nodes) => nodes.map((node) => [node.textContent, node.getAttribute('aria-current')]));
    check(`O4 ${name}: the three links, the current one marked`, JSON.stringify(current) === JSON.stringify(PAGES.map((other) => [PUBLIC_PAGE_WORDS[other].title, other === id ? 'page' : null])), JSON.stringify(current));
    const headings = await page.$$eval('.mm-public h1, .mm-public h2, .mm-public h3, .mm-public h4', (nodes) => nodes.map((node) => node.tagName));
    check(`O4 ${name}: headings are one h1 then h2s`, headings[0] === 'H1' && headings.slice(1).every((tag) => tag === 'H2') && headings.length === words.sections.length + 1, headings.join(' '));
    check(`O4 ${name}: one main region and a named navigation`, await page.locator('main').count() === 1 && await page.locator('nav[aria-label="About MathMaster"]').count() === 1);

    // O5
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(`${ORIGIN}/${id}?signedOut=1`, { waitUntil: 'load' });
      await page.waitForSelector('.mm-public h1');
      const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
      const runs = await page.evaluate(contrastOf, '.mm-public');
      const low = runs.filter((run) => run.ratio < 4.5);
      check(`O5 ${name}: ${scheme} theme (data-theme=${theme}), every text run is 4.5:1 or more (lowest ${Math.min(...runs.map((run) => run.ratio))})`, theme === scheme && low.length === 0, JSON.stringify(low.slice(0, 4)));
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${id}-${viewport.width}-${scheme}.png`), fullPage: true });
    }
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' });
    const forced = await page.evaluate(() => {
      const blank = document.querySelector('.mm-public__blank');
      const draft = document.querySelector('.mm-public__draft');
      const edge = (el) => { const s = getComputedStyle(el); return s.borderTopStyle !== 'none' && parseFloat(s.borderTopWidth) >= 1; };
      return { blank: edge(blank), draft: edge(draft), active: matchMedia('(forced-colors: active)').matches };
    });
    check(`O5 ${name}: forced colours, the blank and the draft notice keep their borders`, forced.active && forced.blank && forced.draft, JSON.stringify(forced));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${id}-${viewport.width}-forced.png`), fullPage: true });
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'none' });

    // O6
    await page.emulateMedia({ media: 'print' });
    const print = await page.evaluate(() => {
      const shown = (selector) => { const el = document.querySelector(selector); return !!el && getComputedStyle(el).display !== 'none'; };
      const root = getComputedStyle(document.querySelector('.mm-public'));
      const paragraph = getComputedStyle(document.querySelector('.mm-public [data-sentence]'));
      return { nav: shown('.mm-public__nav'), footer: shown('.mm-public__footer'), skip: shown('.mm-public .mm-skip-link'), h1: shown('.mm-public h1'), background: root.backgroundColor, color: paragraph.color, sentences: document.querySelectorAll('.mm-public [data-sentence]').length };
    });
    check(`O6 ${name}: print keeps the words and drops the navigation, black on white`, !print.nav && !print.footer && !print.skip && print.h1 && print.background === 'rgb(255, 255, 255)' && print.color === 'rgb(0, 0, 0)' && print.sentences === expected.length, JSON.stringify(print));
    if (SHOTS) await page.pdf({ path: path.join(SHOTS, `${id}-${viewport.width}.pdf`) }).catch(() => {});
    await page.emulateMedia({ media: 'screen' });
  }

  // O7
  const name = `${device} ${viewport.width} sign-in`;
  await page.goto(`${ORIGIN}/?reset=1&signedOut=1`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForSelector('.mm-login__card', { timeout: 90000 });
  for (const role of ["I'm a student", "I'm a teacher"]) {
    await page.getByRole('button', { name: role }).click();
    const links = await page.$$eval('.mm-login__card nav[data-mm-public-links="sign-in"] a', (nodes) => nodes.map((node) => [node.textContent, node.getAttribute('href'), node.getAttribute('target')]));
    check(`O7 ${name} (${role}): Privacy, Terms and Contact follow the form`, JSON.stringify(links) === JSON.stringify([['Privacy', '/privacy', null], ['Terms', '/terms', null], ['Contact', '/contact', null]]), JSON.stringify(links));
  }
  const fits = await page.evaluate(() => { const nav = document.querySelector('nav[data-mm-public-links="sign-in"]').getBoundingClientRect(); const card = document.querySelector('.mm-login__card').getBoundingClientRect(); return nav.left >= card.left - 0.5 && nav.right <= card.right + 0.5 && document.documentElement.scrollWidth <= window.innerWidth; });
  check(`O7 ${name}: the links sit inside the sign-in card`, fits);
  await page.addScriptTag({ path: AXE_PATH });
  const signInAxe = await page.evaluate(async () => (await window.axe.run(document.querySelector('nav[data-mm-public-links="sign-in"]'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map((violation) => violation.id));
  check(`O7 ${name}: axe finds nothing in the links`, signInAxe.length === 0, signInAxe.join(', '));
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `sign-in-${viewport.width}.png`), fullPage: true });
  await page.getByRole('link', { name: 'Privacy', exact: true }).click();
  await page.waitForSelector('.mm-public h1');
  check(`O7 ${name}: the Privacy link opens the page`, new URL(page.url()).pathname === '/privacy' && (await page.locator('h1').innerText()).trim() === 'Privacy');
  await page.getByRole('link', { name: 'Back to MathMaster' }).click();
  // The harness signs its synthetic teacher in at a plain "/", so what is held
  // here is the address and that the public page is gone, not which screen follows.
  await page.waitForSelector('.mm-public', { state: 'detached', timeout: 90000 });
  check(`O7 ${name}: "Back to MathMaster" leaves the page for the app's own address`, new URL(page.url()).pathname === '/');

  // O8
  const student = `${device} ${viewport.width} student`;
  await page.goto(`${ORIGIN}/?reset=1&as=student&studentId=${STUDENT}`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForSelector('nav[data-mm-public-links="footer"]', { timeout: 90000 });
  const footer = await page.$$eval('nav[data-mm-public-links="footer"] a', (nodes) => nodes.map((node) => [node.textContent.trim(), node.getAttribute('href'), node.getAttribute('target'), node.getAttribute('aria-label')]));
  check(`O8 ${student}: the footer of Home links to all three, each in a new tab and saying so`, JSON.stringify(footer) === JSON.stringify(PAGES.map((id) => [PUBLIC_PAGE_WORDS[id].title, `/${id}`, '_blank', `${PUBLIC_PAGE_WORDS[id].title} (opens in a new tab)`])), JSON.stringify(footer));
  const stampAfter = await page.evaluate(() => document.querySelector('nav[data-mm-public-links="footer"]').nextElementSibling?.hasAttribute('data-mathmaster-build'));
  check(`O8 ${student}: the build stamp is still drawn, after the links`, stampAfter === true);
  const footerRuns = await page.evaluate(contrastOf, 'nav[data-mm-public-links="footer"]');
  check(`O8 ${student}: the footer links are 4.5:1 or more (lowest ${Math.min(...footerRuns.map((run) => run.ratio))})`, footerRuns.every((run) => run.ratio >= 4.5));
  const footerFits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check(`O8 ${student}: Home does not scroll sideways`, footerFits);
  if (SHOTS) await page.locator('nav[data-mm-public-links="footer"]').screenshot({ path: path.join(SHOTS, `footer-${viewport.width}.png`) });
  const [opened] = await Promise.all([context.waitForEvent('page'), page.locator('nav[data-mm-public-links="footer"] a', { hasText: 'Terms' }).click()]);
  await opened.waitForSelector('.mm-public h1', { timeout: 90000 });
  check(`O8 ${student}: a footer link opens its page beside the work, signed in`, new URL(opened.url()).pathname === '/terms' && (await opened.locator('h1').innerText()).trim() === 'Terms' && await page.locator('nav[data-mm-public-links="footer"]').count() === 1);
  await opened.close();
  await page.goto(`${ORIGIN}/privacy/more?as=student&studentId=${STUDENT}`, { waitUntil: 'load' });
  await page.waitForSelector('[data-authenticated-student-shell]', { timeout: 90000 });
  check(`O8 ${student}: an address that is not one of the three is the app's`, await page.locator('.mm-public').count() === 0);

  check(`${device} ${viewport.width}: no page error`, consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
  await context.close();
}

await browser.close();
console.log(`\n${checks} checks, ${checks - failures.length} passed, ${failures.length} failed.`);
if (failures.length) { for (const failure of failures) console.error(`FAILED: ${failure}`); process.exit(1); }
process.exit(0);
