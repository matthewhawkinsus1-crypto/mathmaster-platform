// Scratch: the frame's icons (<svg className="sv-icon">) under emulated forced colours, light and dark themes.
// For each icon: its computed stroke, the colour behind it, their contrast, and whether the picture of its box
// has pixels that differ from the background behind it. Also the same with forced colours off, for reference.
const { chromium } = require('playwright');
const fs = require('fs');
const S = process.argv[2];
const out = `${S}/shots-1b-forced`;
fs.mkdirSync(out, { recursive: true });
const sizes = [['laptop', 1366, 768, false], ['phone360', 360, 740, true]];
const themes = [['forced-dark', 'active', 'dark'], ['forced-light', 'active', 'light'], ['plain', 'none', 'light']];
(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const [name, width, height, mobile] of sizes) for (const [theme, forcedColors, colorScheme] of themes) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile, colorScheme, forcedColors });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('http://127.0.0.1:5288/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002&studentView=new', { waitUntil: 'load' });
    await page.waitForSelector('[data-authenticated-student-shell]', { timeout: 90000 });
    await page.waitForSelector('svg.sv-icon', { timeout: 30000 });
    await page.waitForTimeout(2000);
    const icons = await page.evaluate(() => {
      const rgb = (v) => (v.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const behind = (el) => { for (let n = el; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; const v = rgb(c); if (v.length >= 3 && (v.length < 4 || v[3] > 0)) return c; } return 'rgb(255, 255, 255)'; };
      return [...document.querySelectorAll('svg.sv-icon')].map((svg) => {
        const path = svg.querySelector('path, circle, rect, polyline, line');
        const stroke = getComputedStyle(path || svg).stroke; const bg = behind(svg.parentElement);
        const a = lum(rgb(stroke)), b = lum(rgb(bg)); const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const r = svg.getBoundingClientRect(); const owner = svg.closest('[data-place], button, a');
        return { owner: owner?.getAttribute('data-place') || owner?.textContent.trim().slice(0, 20), current: owner?.getAttribute('aria-current') || '', stroke, bg, ratio: Math.round(ratio * 100) / 100, box: { x: r.x, y: r.y, width: r.width, height: r.height } };
      });
    });
    const forced = await page.evaluate(() => matchMedia('(forced-colors: active)').matches);
    const shot = `${out}/${theme}-${name}.png`;
    await page.screenshot({ path: shot });
    // Pixels in each icon's box that differ from the box's corner pixel (the background).
    for (const icon of icons) {
      if (!icon.box.width) { icon.inkPixels = 0; continue; }
      const buf = await page.screenshot({ clip: icon.box, scale: 'css' });
      icon.inkPixels = await page.evaluate(async (b64) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data; const bg = [d[0], d[1], d[2]]; let n = 0;
        for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 60) n += 1;
        return n;
      }, buf.toString('base64'));
    }
    report.push({ size: name, theme, forcedColorsMatches: forced, errors, icons });
    console.log(name, theme, 'forced:', forced, errors.length ? 'ERRORS ' + errors.join(' | ').slice(0, 200) : '');
    for (const i of icons) console.log('  ', i.owner + (i.current ? '*' : ''), i.stroke, 'on', i.bg, 'ratio', i.ratio, 'ink px', i.inkPixels);
    await context.close();
  }
  fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
