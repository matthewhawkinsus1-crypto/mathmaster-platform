// Before any page of the app is opened: both layers must refuse real Firebase hosts. Exits 1 if either lets one through.
import { createRequire } from 'node:module';
import { guard, REQUEST_LOG } from './block.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URLS = ['https://identitytoolkit.googleapis.com/v1/projects', 'https://firestore.googleapis.com/v1/projects/none', 'https://us-central1-none.cloudfunctions.net/none', 'https://securetoken.googleapis.com/v1/token', 'https://firebasestorage.googleapis.com/v0/b', 'https://apis.google.com/js/api.js', 'https://www.google.com/images/cleardot.gif'];
const empty = process.env.RIG_EMPTY || `${process.env.RIG_ORIGIN || 'http://127.0.0.1:5300'}/favicon.svg`;
const browser = await chromium.launch({ args: ['--no-sandbox'] }); let through = 0;
for (const layer of ['browser block', 'network namespace alone']) {
  const context = await browser.newContext({ serviceWorkers: 'block' }); if (layer === 'browser block') await guard(context);
  const page = await context.newPage(); await page.goto(empty);
  if (!await page.evaluate(() => navigator.onLine)) { through += 1; console.log(`${layer}: THE BROWSER THINKS IT IS OFFLINE: nothing that waits for "back online" will run`); }
  for (const url of URLS) { const got = await page.evaluate((u) => fetch(u, { mode: 'no-cors' }).then(() => 'REACHED', (e) => `refused (${e.message})`), url); if (got === 'REACHED') through += 1; console.log(`${layer}: ${got}  ${url}`); }
  await context.close();
}
console.log('request log:', REQUEST_LOG); await browser.close(); if (through) console.log('PROOF FAILED: do not open the app'); process.exit(through ? 1 : 0);
