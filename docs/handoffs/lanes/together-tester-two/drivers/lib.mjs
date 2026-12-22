// Shared by the walks. TREE=<assembled checkout>, ORIGIN=<served demo school>, SHOTS=<folder>, REAL_CLOCK=1 for today's date.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TREE = path.resolve(process.env.TREE);
const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:5400';
export const SHOTS = path.resolve(process.env.SHOTS || 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
const { newSchoolContext } = await import(pathToFileURL(path.join(TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs')).href);
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs').catch(() => import('playwright'));
export const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const BASE = 'fullClass=1&demo=1&questions=systems';
export const treeFile = (file) => fs.readFileSync(path.join(TREE, file), 'utf8');

/** One Chromebook: the teacher and the students of one school share it, as tabs. */
export const school = async (options = {}) => {
  const make = process.env.REAL_CLOCK ? (b, o) => b.newContext(o) : newSchoolContext;
  const context = await make(browser, { viewport: { width: 1366, height: 768 }, hasTouch: false, ...(process.env.STATE ? { storageState: process.env.STATE } : {}), ...options });
  await context.route('**/*', (route) => (/^(https?:\/\/127\.0\.0\.1|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
  return context;
};
export const errors = [];
export const tab = async (context, query, at = '/tests/browser/teacherWorkflow/index.html') => {
  const page = await context.newPage();
  page.on('pageerror', (error) => { errors.push(`page error: ${error.message}`); console.log('  !! page error:', error.message.slice(0, 200)); });
  page.on('console', (message) => { if (message.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(message.text())) { errors.push(message.text()); console.log('  !! console:', message.text().slice(0, 200)); } });
  await page.goto(`${ORIGIN}${at}?${query}`, { waitUntil: 'load' });
  await page.waitForTimeout(1800);
  if (process.env.WAIT !== 'no') await page.waitForFunction(() => document.body.innerText.length > 400, null, { timeout: 30000 }).catch(() => console.log('  !! the page never filled'));
  await page.waitForTimeout(700);
  return page;
};
export const teacher = (context, { reset = true, extra = '' } = {}) => tab(context, `${reset ? 'reset=1&' : ''}${BASE}${extra}`);
export const student = (context, id, { view = 'new', extra = '', at } = {}) => tab(context, `${BASE}&as=student&studentId=${id}${view === 'new' ? '&studentView=new' : '&classic=1'}${extra}`, at);
let count = 0;
export const shot = async (page, name) => { count += 1; const file = path.join(SHOTS, `${String(count).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: file }); return file; };
export const words = async (page, selector = 'body') => (await page.locator(selector).first().innerText()).replace(/\s+/g, ' ');
export const settle = (page, ms = 900) => page.waitForTimeout(ms);
/** Every control on the page a person can see, for finding one's way. */
export const controls = (page, within = 'body') => page.locator(within).first().evaluate((root) => [...root.querySelectorAll('button, a[href], input, select, textarea, [role="button"], [role="tab"], [role="menuitem"]')].filter((el) => el.checkVisibility()).map((el) => `${el.tagName.toLowerCase()}:${(el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || el.name || '').replace(/\s+/g, ' ').trim().slice(0, 60)}`));
let bad = 0;
export const check = (ok, label, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? `: ${detail}` : ''}`); if (!ok) bad += 1; };
export const done = async () => { await browser.close(); console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0); };
/** Which control has the keyboard, and whether it is on the screen and not under something. */
export const focused = (page) => page.evaluate(() => { const el = document.activeElement; if (!el || el === document.body) return null; const b = el.getBoundingClientRect(); const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { name: (el.getAttribute('aria-label') || el.innerText || el.value || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 60), tag: el.tagName.toLowerCase(), y: Math.round(b.top), bottom: Math.round(b.bottom), seen: Boolean(top && (el.contains(top) || top.contains(el))), attrs: [...el.attributes].filter((a) => a.name.startsWith('data-')).map((a) => `${a.name}=${a.value}`.slice(0, 50)) }; });
export const press = (page, name, options = {}) => page.getByRole('button', { name, ...options }).first().click({ timeout: 10000 });
export const newTeacher = async (page) => { await press(page, 'Try the new teacher view'); await settle(page, 1500); };
export const rail = (page, name) => page.getByRole('button', { name, exact: true }).first().click({ timeout: 10000 });
