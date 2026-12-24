// What a teacher sees with no connection at all: one contact is saved and never answered. The page is then loaded again.
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { createServer } = await import(pathToFileURL(path.join(process.env.RIG_TREE, 'node_modules/vite/dist/node/index.js')).href);
const server = await createServer((await import('./vite.config.mjs')).default); await server.listen();
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const { SHOTS, STAGE = '' } = process.env; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 })).newPage();
const asked = new Set(); page.on('requestfailed', (request) => asked.add(new URL(request.url()).host)); page.on('pageerror', (error) => console.log('page error', error.message));
await page.goto('http://127.0.0.1:5377/'); const save = page.getByRole('button', { name: 'Save contact' }); await save.waitFor(); await page.waitForTimeout(3000);
const history = async () => (await page.locator('details').allInnerTexts()).map((words) => words.replace(/\s+/g, ' '));
const holds = () => page.evaluate(() => [...document.querySelectorAll('form textarea')].map((box) => box.value));
console.log('before:', JSON.stringify(await history()));
await page.locator('form select').first().selectOption('s-1'); await page.locator('form textarea').first().fill('Called at noon.'); await page.locator('form textarea').last().fill('Left a message.');
await save.click();
for (const wait of [300, 1200, 8500]) { await page.waitForTimeout(wait); console.log(`${wait} ms more: history ${JSON.stringify(await history())}; form ${JSON.stringify(await holds())}; answered ${await page.evaluate(() => Boolean(window.answered || window.refused))}; notices ${JSON.stringify(await page.locator('form [role=alert], form [role=status]').allInnerTexts())}`); }
for (const [width, height] of [[1366, 768], [390, 844]]) { await page.setViewportSize({ width, height }); await page.locator('details').first().evaluate((e) => { e.open = true; }); await page.waitForTimeout(300); await (width === 390 ? page.locator('details').first() : save).scrollIntoViewIfNeeded(); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `really-offline-${width}-${STAGE}.png`) }); }
await page.reload(); await save.waitFor(); await page.waitForTimeout(4000); console.log('the page loaded again, still offline:', JSON.stringify(await history()));
console.log('hosts asked and refused:', [...asked].join(', ') || 'none'); await browser.close(); await server.close(); process.exit(0);
