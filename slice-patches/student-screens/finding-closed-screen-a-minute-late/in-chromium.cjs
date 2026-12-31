const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const root = process.argv[2];
const fixed = process.argv[3] === 'fixed';
(async () => {
  const b = await chromium.launch(); const c = await b.newContext(); let blocked = 0;
  await c.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'local.test') { blocked += 1; return r.abort(); }
    if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<p>' });
    let body = fs.readFileSync(path.join(root, u.pathname), 'utf8');
    if (fixed && /maintenanceWatch\.js$/.test(u.pathname)) { const a = "    const next = ["; if (body.split(a).length !== 2) throw new Error('shape'); body = body.replace("    onView(viewOf(state));\n    if (askAt", "    const looked = now();\n    onView(viewOf(state));\n    if (askAt").replace(/const state = maintenanceStateOf\(known, now\(\)\);\n    if \(unanswered/, "const at = now();\n    const state = maintenanceStateOf(known, at);\n    if (unanswered").replace('    const looked = now();\n', '').replace(/state\.closesAtMs - now\(\), state\.closesAtMs - 15 \* 60 \* SECOND - now\(\), state\.reopensAtMs - now\(\)/, 'state.closesAtMs - at, state.closesAtMs - 15 * 60 * SECOND - at, state.reopensAtMs - at'); }
    return r.fulfill({ contentType: 'text/javascript', body }); });
  const p = await c.newPage(); await p.goto('http://local.test/');
  for (const took of [0, 1, 2, 3]) {
    const res = await p.evaluate(async (took) => {
      const { createMaintenanceWatch } = await import('/src/platform/maintenance/maintenanceWatch.js');
      const one = async () => { const t0 = Date.now(); const closes = t0 + 60 + Math.floor(Math.random() * 20); const ts = (ms) => ({ toMillis: () => ms }); let at = null; let w;
        const spin = (ms) => { const e = performance.now() + ms; while (performance.now() < e); };
        w = createMaintenanceWatch({ random: () => 0, onView: (v) => { if (v.show === 'closed' && at === null) at = Date.now() - closes; spin(0.6); },
          ask: async () => { const s = Date.now(); const phase = s >= closes ? 'closed' : 'last-call'; while (Date.now() < s + took); return { phase, serverNowMs: s, closesAtMs: closes, reopensAtMs: closes + 72e5, opensByItselfAtMs: closes + 432e5, kind: 'data', letIn: false }; } });
        w.flagChanged({ closed: true, kind: 'data', setAt: ts(t0 - 9e7), noticeFrom: ts(t0 - 9e7), closesAt: ts(closes), reopensAt: ts(closes + 72e5), confirmedAt: ts(t0 - 1000) });
        await new Promise((r) => setTimeout(r, 400)); w.stop(); return at; };
      let late = 0; const n = 100; for (let i = 0; i < n; i += 1) if (await one() === null) late += 1; return `${late} of ${n} not closed 0.3 s after the time`;
    }, took); console.log(`the answer took ${took} ms: ${res}`);
  }
  console.log('blocked', blocked); await b.close();
})();
