// Asks the browser itself which fonts it draws, and stops the job if one is not CI's (the list is the shared rig's, ci-job.mjs at d0076d4e5).
import fs from 'node:fs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const CI = { 'system-ui': 'DejaVu Sans', 'sans-serif': 'Liberation Sans', '"Segoe UI", sans-serif': 'Liberation Sans', '"Segoe UI", system-ui, sans-serif': 'DejaVu Sans', 'Inter, ui-sans-serif, system-ui, sans-serif': 'DejaVu Sans', serif: 'Liberation Serif', monospace: 'DejaVu Sans Mono' };
const browser = await chromium.launch(); const page = await browser.newPage(); const cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('CSS.enable'); const drawn = {};
for (const family of Object.keys(CI)) { await page.setContent(`<p style='font-family:${family}'>Solve 2x + 5 = 17</p>`); const { root } = await cdp.send('DOM.getDocument'); const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: 'p' }); drawn[family] = (await cdp.send('CSS.getPlatformFontsForNode', { nodeId })).fonts.map((f) => f.familyName).join(' + '); }
await browser.close(); fs.appendFileSync(process.argv[2], `${JSON.stringify(drawn)}\n`);
const wrong = Object.keys(CI).filter((f) => CI[f] && CI[f] !== drawn[f]); if (wrong.length) { console.log('REFUSED: not CI\'s fonts', wrong); process.exit(97); }
