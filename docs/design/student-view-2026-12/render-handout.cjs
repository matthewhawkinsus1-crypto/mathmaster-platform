// Renders teacher-preview.html to teacher-preview.pdf (three Letter pages). Local files only; the pre-installed Playwright.
const path = require('node:path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1200 } });
  await p.goto('file://' + path.join(__dirname, 'teacher-preview.html'));
  await p.waitForLoadState('load');
  await p.pdf({ path: path.join(__dirname, 'teacher-preview.pdf'), format: 'Letter', printBackground: true, margin: { top: '0.4in', bottom: '0.4in', left: '0.3in', right: '0.3in' } });
  await b.close();
})();
