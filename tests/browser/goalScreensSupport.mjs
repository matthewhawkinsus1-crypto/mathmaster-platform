// What the goals screens' two browser checks share: the real screens served with goals on (goalScreens.vite.config.mjs),
// a page whose callables the check answers, what a printer would get, and how the screen fits.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

export const serveScreens = async (port) => {
  const server = await createServer({ configFile: path.join(root, 'tests/browser/goalScreens.vite.config.mjs'), root, logLevel: 'error', server: { host: '127.0.0.1', port, strictPort: true, hmr: false } });
  await server.listen();
  return { origin: `http://127.0.0.1:${port}`, close: () => server.close() };
};

export const checks = () => {
  const failed = [];
  const check = (ok, words) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${words}`); if (!ok) failed.push(words); };
  return { check, done: () => { console.log(failed.length ? `\n${failed.length} problem(s)` : '\nAll checks passed.'); return failed.length ? 1 : 0; } };
};

/** A page of the screens. `answer(name, { as, data })` answers a callable, or throws { code, message, details }. */
export const openScreens = async (browser, origin, answer, options = {}) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 2, ...options });
  const errors = [];
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return url.protocol === 'data:' || url.protocol === 'blob:' ? route.continue() : route.abort();
    if (!url.pathname.startsWith('/__goals/')) return route.continue();
    let body;
    try { body = { data: await answer(url.pathname.slice('/__goals/'.length), JSON.parse(route.request().postData())) }; } catch (error) {
      body = { error: { code: error.code || 'internal', message: error.message, details: error.details } };
    }
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) }).catch(() => {});
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  // The stand-in has no database, so My Progress's own cards cannot load beside the goal panel.
  page.on('console', (message) => { if (['error', 'warning'].includes(message.type()) && !/^Failed to load resource|^My Progress could not load:/.test(message.text())) errors.push(message.text().slice(0, 200)); });
  await page.goto(`${origin}/tests/browser/goalScreens.html`);
  await page.waitForFunction(() => window.__mmReady === true);
  if (options.colorScheme) await page.evaluate((theme) => { document.documentElement.dataset.theme = theme; }, options.colorScheme);
  return { page, errors, show: (person, props) => page.evaluate(([who, what]) => window.__mmShow(who, what), [person, props]), close: () => context.close() };
};

/** What the browser's own Print gives: the text on the paper, and the title a PDF would be saved under. */
export const printed = async (page, saveAs = null) => {
  const file = saveAs || path.join(os.tmpdir(), `goals-copy-${process.pid}.pdf`);
  writeFileSync(file, await page.pdf({ format: 'Letter', margin: { top: '0.5in', bottom: '0.5in', left: '0.5in', right: '0.5in' } }));
  const text = execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ').trim();
  const info = execFileSync('pdfinfo', [file], { encoding: 'utf8' });
  return { text, title: /^Title:\s*(.*)$/m.exec(info)?.[1]?.trim() || '', pages: Number(/^Pages:\s*(\d+)/m.exec(info)[1]) };
};

/** Sideways scroll, controls under 44 px, and text under 4.5 to 1, inside `selector`. */
export const fit = (page, selector) => page.evaluate((within) => {
  const inside = document.querySelector(within);
  const rgb = (value) => (value.match(/[\d.]+/g) || []).map(Number);
  const light = ([r, g, b]) => [r, g, b].map((part) => part / 255).map((part) => (part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4)).reduce((sum, part, index) => sum + part * [0.2126, 0.7152, 0.0722][index], 0);
  const behind = (node) => { for (let at = node; at; at = at.parentElement) { const color = rgb(getComputedStyle(at).backgroundColor); if (color.length === 3 || color[3] === 1) return color; } return [255, 255, 255]; };
  const dim = [];
  for (const node of inside.querySelectorAll('*')) {
    if (![...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim())) continue;
    const [a, b] = [light(rgb(getComputedStyle(node).color)), light(behind(node))].sort((x, y) => y - x);
    if ((a + 0.05) / (b + 0.05) < 4.5) dim.push(node.textContent.trim().slice(0, 40));
  }
  const small = [...inside.querySelectorAll('button, input, select, textarea')].map((node) => (node.type === 'radio' ? node.closest('label') : node))
    .filter((node) => { const box = node.getBoundingClientRect(); return box.height < 43.5 || box.width < 43.5; }).map((node) => (node.textContent || node.type).slice(0, 30));
  return { sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, small, dim };
}, selector);
