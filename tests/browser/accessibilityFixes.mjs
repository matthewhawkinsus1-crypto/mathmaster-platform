/*
 * THE ACCESSIBILITY FIXES, EACH HELD BY A BROWSER CASE
 * (docs/handoffs/lanes/accessibility-fixes.md).
 *
 *   TEACHER_HARNESS_ORIGIN=… AUDIT_ORIGIN=… node tests/browser/accessibilityFixes.mjs [--only=F4,F5]
 *
 * It runs every file in accessibilityFixes/cases/. A file exports a list of
 * { id, wcag, says, run(kit) }, and `run` answers [passed, what was read].
 * Without the two origins it starts its own servers (accessibility/servers.mjs).
 * Synthetic data only. Exit 1 when a case fails, cannot run, or none was found.
 */
import { readdir } from 'node:fs/promises';
import { startServers, stopServers } from './accessibility/servers.mjs';
import { createKit } from './accessibilityFixes/kit.mjs';

const only = new Set((process.argv.find((entry) => entry.startsWith('--only='))?.slice(7) || '').split(',').filter(Boolean));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const files = (await readdir(new URL('./accessibilityFixes/cases/', import.meta.url))).filter((file) => file.endsWith('.mjs')).sort();
const cases = (await Promise.all(files.map(async (file) => (await import(`./accessibilityFixes/cases/${file}`)).default))).flat()
  .filter((entry) => !only.size || only.has(entry.id));
if (!cases.length) { console.error('No case to run.'); process.exit(1); }

const origins = await startServers();
const browser = await chromium.launch(process.env.PLAYWRIGHT_MODULE ? {} : { executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' });
const kit = createKit({ browser, origins });
const failed = [];
const queue = [...cases];
const worker = async () => {
  for (let entry = queue.shift(); entry; entry = queue.shift()) {
    const [passed, read] = await entry.run(kit).catch((error) => [false, `could not run: ${String(error.message).split('\n')[0]}`]);
    if (!passed) failed.push(entry.id);
    console.log(`${passed ? 'PASS' : 'FAIL'} ${entry.id} (WCAG ${entry.wcag}) ${entry.says}: ${read}`);
  }
};
await Promise.all([worker(), worker(), worker()]);
await browser.close();
stopServers();
console.log(`${cases.length - failed.length} of ${cases.length} pass.`);
process.exit(failed.length ? 1 : 0);
