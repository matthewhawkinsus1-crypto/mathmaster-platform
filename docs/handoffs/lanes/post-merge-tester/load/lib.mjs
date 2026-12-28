// Shared by the loading walk: a browser on the emulator app, sign-ins, pictures, and a look at the records.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';

export const APP = 'http://127.0.0.1:8090/';
export const OUT = process.env.WALK_OUT;
const co = process.env.WALK_CO;
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9199';
const require = createRequire(path.join(co, 'functions/package.json'));
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');
initializeApp({ projectId: 'demo-walk' });
export const db = getFirestore();
export const auth = getAuth();
export const doc = async (p) => (await db.doc(p).get()).data();
export const all = async (c) => (await db.collection(c).get()).docs.map((d) => ({ id: d.id, ...d.data() }));

export async function open(width = 1366, height = 768) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width, height } });
  context.setDefaultTimeout(20000);
  await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort());
  const page = await context.newPage();
  page.log = [];
  page.on('pageerror', (e) => page.log.push(`page error: ${String(e).slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) page.log.push(m.text().slice(0, 240)); });
  page.on('dialog', (d) => { page.log.push(`dialog: ${d.message().slice(0, 200)}`); d.accept(); });
  await page.goto(APP, { waitUntil: 'networkidle', timeout: 180000 });
  return { browser, context, page };
}
export async function teacher(email = 'root@walk.example.com') {
  const s = await open();
  const { page } = s;
  await page.getByRole('button', { name: /I'm a teacher/ }).click();
  await page.getByRole('button', { name: /email and password/i }).click();
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill('walk-only-password');
  await page.locator('input[type="password"]').press('Enter');
  await page.getByText(/Instructor Dashboard/).waitFor({ timeout: 90000 });
  await page.waitForTimeout(5000);
  return s;
}
export const nav = async (page, name) => { await page.locator('button', { hasText: new RegExp(`^\\W*${name}$`) }).first().click(); await page.waitForTimeout(3500); };
export const text = async (page, max = 4000) => (await page.locator('body').innerText()).replace(/\n{2,}/g, '\n').slice(0, max);
export const shot = async (page, name) => { fs.mkdirSync(OUT, { recursive: true }); await page.screenshot({ path: path.join(OUT, `${name}.png`) }); };
/** The buttons and fields on screen, to drive the next step by. */
export const controls = async (page) => page.evaluate(() => [...document.querySelectorAll('button,input,select,textarea,a[href]')]
  .filter((el) => el.offsetParent !== null)
  .map((el) => `${el.tagName.toLowerCase()}${el.type && el.tagName === 'INPUT' ? `:${el.type}` : ''} "${(el.getAttribute('aria-label') || el.innerText || el.placeholder || el.closest('label')?.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60)}"${el.disabled ? ' (disabled)' : ''}`)
  .join('\n'));
/** Every document under these collections, and which of them carry no district. */
export const districtCheck = async (collections) => Object.fromEntries(await Promise.all(collections.map(async (c) => { const docs = await all(c); return [c, `${docs.length}, without district: ${docs.filter((d) => !d.district).map((d) => d.id).join(' ') || 'none'}`]; })));
