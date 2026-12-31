const { createMaintenanceWatch } = await import(process.argv[2] + '/src/platform/maintenance/maintenanceWatch.js');
// The timer fires as the browser's does: `early` ms before the clock reads the time; the clock ticks during onView by `tick`.
const run = (early, tick) => {
  let t = 1_000_000; let q = null; let tickAt = null; const seen = [];
  const ts = (ms) => ({ toMillis: () => ms }); const closes = t + 12000;
  const rec = { closed: true, kind: 'data', setAt: ts(t - 9e7), noticeFrom: ts(t - 9e7), closesAt: ts(closes), reopensAt: ts(closes + 7200000), confirmedAt: ts(t - 1000) };
  const w = createMaintenanceWatch({
    ask: async () => ({ phase: t >= closes ? 'closed' : 'last-call', serverNowMs: t, closesAtMs: closes, reopensAtMs: closes + 7200000, opensByItselfAtMs: closes + 43200000, kind: 'data', letIn: false }),
    onView: (v) => { seen.push([v.show, t - closes]); if (t === closes - early && early) t += tick; },
    clock: () => t, random: () => 0.5, setTimer: (f, ms) => { q = { f, at: t + ms }; return q; }, clearTimer: () => { q = null; } });
  return (async () => {
    w.flagChanged(rec);
    for (let i = 0; i < 12; i += 1) { await new Promise((r) => setImmediate(r)); if (!q) break; const { f, at } = q; q = null; t = Math.max(t, at === closes ? closes - early : at); f(); await new Promise((r) => setImmediate(r)); if (seen.at(-1)[0] === 'closed') break; }
    return seen.at(-1);
  })();
};
console.log('on time            ', await run(0, 0));
console.log('1 ms early, no tick', await run(1, 0));
console.log('1 ms early, 1 ms in', await run(1, 1));
