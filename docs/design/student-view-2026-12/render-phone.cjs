// Renders ./phone/mockups/*.html at 360x740 and 430x932 into ./phone/, and a comparison picture per screen:
// today's phone screen | the first phone attempt (pictures/) | the phone design at both sizes. Local files only.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const DIR = __dirname;
const MOCK = path.join(DIR, 'phone', 'mockups');
const OUT = path.join(DIR, 'phone');
const BEFORE = { // phone screen → [today's screenshot, first attempt]
  'p01-home': ['home', '01-home'], 'p02-assignments': ['assignments', '02-assignments'], 'p03-assignment': ['assignment-result', '03-assignment'],
  'p04-work': ['work-question', '04-work'], 'p04b-work-tools': ['work-question', '04-work'], 'p05-work-fullscreen': [null, '05-work-fullscreen'],
  'p06-grades': ['grades', '06-grades'], 'p07-grade-detail': ['grades', '07-grade-detail'], 'p08-raise-my-grade': ['recovery-open', '08-recovery'],
  'p09-late-pass': ['latepass-use', '09-late-pass'], 'p10-report-card': ['grades-teams-latepass', '10-projected'], 'p11-more': ['rewards', null],
};
(async () => {
  const b = await chromium.launch();
  const only = process.argv[2];
  for (const f of fs.readdirSync(MOCK).filter((x) => x.endsWith('.html')).sort()) {
    const name = f.replace('.html', '');
    if (only && !only.split(',').includes(name)) continue;
    for (const [sz, w, h] of [['360', 360, 740], ['430', 430, 932]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const p = await ctx.newPage();
      await p.goto('file://' + path.join(MOCK, f));
      await p.screenshot({ path: path.join(OUT, `${name}-${sz}.png`) });
      await ctx.close();
    }
    const [today, first] = BEFORE[name] || [];
    const cols = [
      today && ['Today', `today/${today}-phone.png`],
      first && ['First phone attempt', `pictures/${first}-phone.png`],
      ['Phone design · 360 wide', `phone/${name}-360.png`],
      ['Phone design · 430 wide', `phone/${name}-430.png`],
    ].filter(Boolean);
    // A compare picture is rebuilt only when every source it shows is on disk (today's and the first attempt's renders are
    // not kept in the repository once a compare holds them), so a rerun never overwrites a good compare with broken images.
    const wanted = [today && `today/${today}-phone.png`, first && `pictures/${first}-phone.png`].filter(Boolean);
    if (wanted.some((rel) => !fs.existsSync(path.join(DIR, rel)))) { console.log('rendered', name, '(compare kept: its sources are not all on disk)'); continue; }
    const tmp = path.join(os.tmpdir(), `phone-compare-${name}.html`);
    fs.writeFileSync(tmp, `<html><body style="margin:0;background:#2b2f36;font:700 15px system-ui;color:#fff;display:flex;gap:14px;padding:12px;align-items:flex-start">${cols.map(([t, src]) => `<figure style="margin:0;width:300px"><figcaption style="margin-bottom:6px">${t}</figcaption><img src="file://${path.join(DIR, src)}" style="width:300px;border-radius:8px;display:block"></figure>`).join('')}</body></html>`);
    const ctx = await b.newContext({ viewport: { width: cols.length * 314 + 12, height: 700 }, deviceScaleFactor: 1.5 });
    const p = await ctx.newPage();
    await p.goto('file://' + tmp);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, `${name}-compare.png`), fullPage: true });
    await ctx.close();
    console.log('rendered', name);
  }
  await b.close();
})();
