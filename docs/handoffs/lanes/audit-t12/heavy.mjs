// Memory and time of a screen, on the sealed rig, processor slowed. Each run is a fresh browser.
//   RUNS=3 CPU=4 LABEL=before node heavy.mjs [screen name regexp]     (through the rig's in.sh; ORIGIN = the school build)
// ready ms: action to the screen being there. heap: live JS after forced collection. pss: the page's own process (kB, /proc).
import fs from 'node:fs';
const { chromium } = await import(`${process.env.RIG}/engine.mjs`);
const { newSchoolContext } = await import(`${process.env.RIG_TREE}/tests/browser/teacherWorkflow/schoolClock.mjs`);
const RUNS = Number(process.env.RUNS || 3), CPU = Number(process.env.CPU || 4), O = process.env.ORIGIN || 'http://127.0.0.1:5420';
const only = new RegExp(process.argv[2] || '.'), P = '/tests/browser/teacherWorkflow/index.html';
const btn = (p, n) => p.getByRole('button', { name: n }).first();
const place = (p, n) => p.locator('nav, aside').getByRole('button', { name: new RegExp(`${n}$`) }).first();
const student = 'reset=1&questions=real&as=student&studentId=910002', teacher = 'reset=1&fullClass=1';
// [name, query, get there (untimed), the timed act, what proves it is there]
const SCREENS = [
  ['student-home', student, null, null, (p) => btn(p, 'Continue')],
  ['student-lesson', student, (p) => btn(p, 'Continue').waitFor(), (p) => btn(p, 'Continue').click(), (p) => p.getByLabel('Choose a question')],
  ['teacher-home', teacher, null, null, (p) => place(p, 'Classes')],
  ['teacher-grades', teacher, (p) => place(p, 'Grade Export').waitFor(), (p) => place(p, 'Grade Export').click(), (p) => btn(p, 'All classes')],
];
const pss = (pid) => { const t = fs.readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8'); return Number(/^Pss:\s+(\d+)/m.exec(t)[1]); };
for (const [name, query, before, act, ready] of SCREENS.filter((s) => only.test(s[0]))) {
  const rows = [];
  for (let n = 0; n < RUNS; n += 1) {
    const browser = await chromium.launch({ args: ['--no-sandbox'] });
    try {
      const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
      const page = await context.newPage(); page.setDefaultTimeout(60000);
      const errors = []; page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)));
      let bytes = 0; const cdp = await context.newCDPSession(page);
      await cdp.send('Performance.enable'); await cdp.send('Network.enable'); cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
      let t = Date.now(); await page.goto(`${O}${P}?${query}`);
      if (before) { await before(page); await page.waitForTimeout(1500); }
      if (act) { t = Date.now(); await act(page); }
      await ready(page).waitFor({ state: 'attached' }); const ms = Date.now() - t;
      await page.waitForTimeout(3000);
      await cdp.send('HeapProfiler.enable'); for (let i = 0; i < 3; i += 1) await cdp.send('HeapProfiler.collectGarbage');
      const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
      const { processInfo } = await (await browser.newBrowserCDPSession()).send('SystemInfo.getProcessInfo');
      const own = Math.max(...processInfo.filter((x) => x.type === 'renderer').map((x) => pss(x.id)));
      rows.push({ ms, heapMB: +(m.JSHeapUsedSize / 1048576).toFixed(1), pssMB: +(own / 1024).toFixed(0), nodes: m.Nodes, listeners: m.JSEventListeners, scriptMs: Math.round(m.ScriptDuration * 1000), loadedKB: Math.round(bytes / 1024), errors });
    } catch (e) { rows.push({ failed: e.message.split('\n')[0] }); } finally { await browser.close(); }
  }
  for (const r of rows) console.log(JSON.stringify({ label: process.env.LABEL || '', cpu: CPU, name, ...r }));
}
process.exit(0);
