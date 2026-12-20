const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  for (const colorScheme of ['dark', 'light']) {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2, colorScheme, forcedColors: 'active' });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:5288/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002&studentView=new', { waitUntil: 'load' });
    await page.waitForSelector('svg.sv-icon', { timeout: 90000 });
    await page.click('[data-place="grades"]'); await page.waitForTimeout(2000);
    const names = await page.locator('main button').allInnerTexts();
    let found = null;
    for (const re of [/result|review|feedback|see work|details/i]) {
      const b = page.locator('main button').filter({ hasText: re }).first();
      if (await b.count()) { await b.click(); await page.waitForTimeout(2500); }
      found = await page.evaluate(() => document.querySelector('button.sv-up')?.outerHTML.slice(0, 120) || null);
    }
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
    const up = await page.evaluate(() => { const svg = document.querySelector('button.sv-up svg.sv-icon'); if (!svg) return null;
      const b = svg.closest('button'); return { stroke: getComputedStyle(svg.querySelector('path')).stroke, buttonColor: getComputedStyle(b).color, buttonBg: getComputedStyle(b).backgroundColor, box: b.getBoundingClientRect().toJSON() }; });
    console.log(colorScheme, 'grades buttons:', names.slice(0, 8).join(' | ').slice(0, 200));
    console.log(colorScheme, 'up:', JSON.stringify(up));
    if (up) await page.screenshot({ path: `${process.argv[2]}/shots-1b-forced/forced-${colorScheme}-up-laptop.png`, clip: { x: 0, y: 0, width: 900, height: 200 } });
    await context.close();
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
