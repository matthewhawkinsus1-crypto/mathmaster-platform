// Renders ./mockups/*.html to ./pictures/*.png at 1366x768 and a phone (390x844), and a side-by-side "today | proposal"
// picture where a screenshot of today exists. Uses the pre-installed Playwright; reads only local files.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const DIR = __dirname;
const MOCK = path.join(DIR, 'mockups');
const PICS = path.join(DIR, 'pictures');
fs.mkdirSync(PICS, { recursive: true });
// proposal → today's screenshot it replaces. A compare is rebuilt only when that screenshot is on disk; once a compare
// holds it the screenshot is not kept in the repository, so a rerun keeps the committed compare.
const TODAY = {
  '01-home': 'home', '02-assignments': 'assignments', '03-assignment': 'assignment-result', '04-work': 'work-question',
  '05-work-fullscreen': 'work-view', '06-grades': 'grades', '07-grade-detail': 'grades', '08-recovery': 'recovery-open',
  '09-late-pass': 'latepass-use', '10-projected': 'grades-teams-latepass',
};
(async () => {
  const b = await chromium.launch();
  const only = process.argv[2];
  for (const f of fs.readdirSync(MOCK).filter((x) => x.endsWith('.html')).sort()) {
    const name = f.replace('.html', '');
    if (only && !only.split(',').includes(name)) continue;
    for (const [sz, viewport, opts] of [['1366', { width: 1366, height: 768 }, {}], ['phone', { width: 390, height: 844 }, { isMobile: true, hasTouch: true }]]) {
      const ctx = await b.newContext({ viewport, deviceScaleFactor: 2, ...opts });
      const p = await ctx.newPage();
      await p.goto('file://' + path.join(MOCK, f));
      await p.screenshot({ path: path.join(PICS, `${name}-${sz}.png`) });
      await ctx.close();
    }
    const today = TODAY[name];
    if (today && fs.existsSync(path.join(DIR, 'today', `${today}-1366.png`))) {
      const ctx = await b.newContext({ viewport: { width: 1400, height: 470 }, deviceScaleFactor: 2 });
      const p = await ctx.newPage();
      const img = (rel) => 'file://' + path.join(DIR, rel);
      const tmp = path.join(require('node:os').tmpdir(), `compare-${name}.html`);
      fs.writeFileSync(tmp, `<html><body style="margin:0;background:#2b2f36;font:700 15px system-ui;color:#fff;display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px">
        <figure style="margin:0"><figcaption style="margin-bottom:6px">Today</figcaption><img src="${img(`today/${today}-1366.png`)}" style="width:100%;border-radius:6px"></figure>
        <figure style="margin:0"><figcaption style="margin-bottom:6px">Proposal</figcaption><img src="${img(`pictures/${name}-1366.png`)}" style="width:100%;border-radius:6px"></figure></body></html>`);
      await p.goto('file://' + tmp);
      await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(PICS, `${name}-today-vs-proposal.png`), fullPage: true });
      await ctx.close();
    }
    console.log('rendered', name);
  }
  await b.close();
})();
