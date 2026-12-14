// The PHONE design (decision 75, owner's answer of 14 Dec: "make mobile have its own redesign").
// Phone-first static mock-ups with invented data, written to ./phone/mockups. Not loaded by the app; not part of any build.
// Run: node docs/design/student-view-2026-12/build-phone.cjs   then   node docs/design/student-view-2026-12/render-phone.cjs
const fs = require('node:fs');
const path = require('node:path');

const OUT = path.join(__dirname, 'phone', 'mockups');
fs.mkdirSync(OUT, { recursive: true });

const CSS = `
:root{
  --bg:#f3f5f8; --surface:#fff; --sunken:#f7f8fa; --border:#d5dae1; --divider:#e7eaee; --control-border:#868f99;
  --text:#1b1f24; --strong:#0f1419; --muted:#50575f;
  --primary:#1a5fc8; --primary-text:#14509f; --primary-soft:#e8f0fc; --focus:#0b57d0;
  --ok:#0d652d; --ok-bg:#e6f4ea; --warn:#7a4100; --warn-bg:#fff1d6; --bad:#a50e0e; --bad-bg:#fdecea;
  --pass:#5b21b6; --pass-bg:#f1eafe; --rec:#0b5463; --rec-bg:#dff3f6; --neutral:#3c4248; --neutral-bg:#eceff2;
}
*{box-sizing:border-box}
html,body{margin:0;background:var(--bg);color:var(--text);font:16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;-webkit-text-size-adjust:100%}
button{font:inherit;color:inherit}
h1,h2,h3{margin:0;color:var(--strong)}
.top{position:sticky;top:0;z-index:5;height:56px;background:var(--surface);border-bottom:1px solid var(--border);display:flex;align-items:center;gap:8px;padding:0 8px}
.up{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 12px 0 6px;border-radius:10px;border:1px solid var(--control-border);background:var(--surface);font-weight:800;color:var(--primary-text);white-space:nowrap;max-width:46vw;overflow:hidden;text-overflow:ellipsis}
.up.place{border-color:transparent;padding-left:6px;color:var(--strong);font-size:20px}
.up svg{width:20px;height:20px;flex:0 0 auto}
.top .mid{flex:1;min-width:0;font-weight:800;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.top .grow{flex:1}
.timer{display:inline-flex;align-items:center;gap:5px;height:36px;padding:0 10px;border-radius:18px;background:var(--warn-bg);border:1px solid #e8c27a;color:var(--warn);font-weight:800;font-size:15px;white-space:nowrap}
.me{width:44px;height:44px;border-radius:50%;background:#1f3b63;color:#fff;font-weight:800;display:grid;place-items:center;font-size:14px;border:0}
main{padding:12px 12px 150px}
main.nobar{padding-bottom:96px}
.card{background:var(--surface);border:1px solid var(--border);border-radius:14px}
.pad{padding:14px}
.sec-h{display:flex;align-items:baseline;justify-content:space-between;margin:18px 4px 8px}
.sec-h h2{font-size:17px}
.sec-h a{color:var(--primary-text);font-weight:800;text-decoration:none;min-height:44px;display:inline-flex;align-items:center}
.row{display:flex;align-items:center;gap:10px;min-height:60px;padding:10px 14px;border-bottom:1px solid var(--divider);text-decoration:none;color:inherit}
.row:last-child{border-bottom:0}
.row .grow{flex:1;min-width:0}
.ttl{font-weight:750;color:var(--strong);line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sub{font-size:14px;color:var(--muted);margin-top:3px}
.chev{color:var(--muted);font-size:22px;flex:0 0 auto}
.grade{font-weight:900;font-variant-numeric:tabular-nums;color:var(--strong);font-size:18px;white-space:nowrap}
.chip{display:inline-flex;align-items:center;gap:4px;min-height:26px;padding:0 9px;border-radius:13px;font-size:13.5px;font-weight:800;white-space:nowrap;margin-top:5px}
.c-todo,.c-closed{background:var(--neutral-bg);color:var(--neutral)}
.c-prog{background:var(--primary-soft);color:var(--primary-text)}
.c-soon{background:var(--warn-bg);color:var(--warn)}
.c-late,.c-miss{background:var(--bad-bg);color:var(--bad)}
.c-pass{background:var(--pass-bg);color:var(--pass)}
.c-ok{background:var(--ok-bg);color:var(--ok)}
.c-rec{background:var(--rec-bg);color:var(--rec)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 16px;border-radius:12px;border:1px solid var(--control-border);background:var(--surface);font-weight:800;color:var(--primary-text);white-space:nowrap;text-decoration:none}
.btn.primary{background:var(--primary);border-color:var(--primary);color:#fff}
.btn.pass{background:var(--pass);border-color:var(--pass);color:#fff}
.btn.block{width:100%;min-height:52px;font-size:17px}
.big{font-size:30px;font-weight:900;color:var(--strong);line-height:1.05;font-variant-numeric:tabular-nums}
.lbl{font-size:13.5px;color:var(--muted);font-weight:600}
.src{display:inline-flex;align-items:center;font-size:12.5px;font-weight:800;color:var(--muted);border:1px solid var(--border);border-radius:6px;padding:0 5px;min-height:20px}
.seg{display:grid;gap:4px;background:var(--neutral-bg);border-radius:12px;padding:4px;margin-bottom:10px}
.seg button{min-height:58px;border:0;border-radius:9px;background:none;font-weight:800;color:var(--neutral);font-size:14.5px;line-height:1.15;padding:2px 4px}
.seg button[aria-selected=true]{background:var(--surface);color:var(--primary-text);box-shadow:0 1px 2px rgba(0,0,0,.15)}
.seg .n{display:block;font-weight:700;font-size:13px;color:var(--muted)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}
.fchip{min-height:44px;padding:0 14px;border-radius:22px;border:1px solid var(--control-border);background:var(--surface);font-weight:800;color:var(--neutral);font-size:15px}
.fchip[aria-pressed=true]{background:var(--primary-soft);border-color:var(--primary);color:var(--primary-text)}
.meter{height:8px;border-radius:4px;background:var(--divider);overflow:hidden;margin-top:7px}
.meter i{display:block;height:100%;background:var(--primary)}
.bottombar{position:fixed;left:0;right:0;bottom:0;height:64px;background:var(--surface);border-top:1px solid var(--border);display:flex;justify-content:space-around;align-items:center;z-index:6}
.nav{flex:1;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:var(--muted);font-size:12px;font-weight:800;text-decoration:none;position:relative;border-radius:10px;margin:0 2px}
.nav svg{width:24px;height:24px}
.nav[aria-current]{color:var(--primary-text);background:var(--primary-soft)}
.nav .badge{position:absolute;top:4px;left:calc(50% + 6px);background:var(--bad);color:#fff;border-radius:9px;font-size:11px;padding:0 5px;line-height:17px}
.dock{position:fixed;left:0;right:0;bottom:64px;padding:8px 12px;background:linear-gradient(to top,var(--bg) 70%,rgba(243,245,248,0));z-index:5}
.dock.solo{bottom:0;background:var(--surface);border-top:1px solid var(--border);display:flex;gap:8px;align-items:center}
.dock .live{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid #e8c27a;border-radius:14px;padding:8px 8px 8px 14px;box-shadow:0 2px 10px rgba(0,0,0,.08)}
.scrim{position:fixed;inset:0;background:rgba(15,20,25,.45);z-index:10}
.sheet{position:fixed;left:0;right:0;bottom:0;background:var(--surface);border-radius:18px 18px 0 0;z-index:11;padding:8px 16px 20px;box-shadow:0 -8px 30px rgba(0,0,0,.2)}
.handle{width:40px;height:5px;border-radius:3px;background:var(--border);margin:2px auto 10px}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.tile{min-height:72px;border-radius:12px;border:1px solid var(--control-border);background:var(--surface);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:800;color:var(--primary-text);font-size:13px;text-align:center;padding:4px}
.tile span{font-size:22px}
.focusring{outline:3px solid var(--focus);outline-offset:2px}
.secgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.secgrid div{background:var(--sunken);border:1px solid var(--divider);border-radius:10px;padding:8px 10px}
.secgrid b{display:block;font-size:20px;font-variant-numeric:tabular-nums;color:var(--strong)}
.secgrid small{font-size:13px;color:var(--muted)}
.muted{color:var(--muted)} .small{font-size:14px} .b{font-weight:800}
`;

const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  work: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  grades: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  path: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H14a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h5.5"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true" width="20" height="20"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
};
const NAV = [['home', 'Home', I.home, 0], ['work', 'Assignments', I.work, 2], ['grades', 'Grades', I.grades, 1], ['path', 'My Path', I.path, 0], ['more', 'More', I.more, 0]];
const chip = (cls, icon, text) => `<span class="chip ${cls}"><span aria-hidden="true">${icon}</span>${text}</span>`;
const timer = '<span class="timer" role="status" aria-label="Warm-Up open, 8 minutes 42 seconds left"><span aria-hidden="true">●</span>8:42</span>';
const me = '<button class="me" aria-label="Account: Riley Moreno, Algebra I Period 2">RM</button>';

/** One frame. `up` = the single "up a level" place (top-left); on a top-level place it shows the place name. */
function page({ file, title, active, up, mid = '', body, nav = true, dock = '', sheet = '', topRight }) {
  const upHtml = up ? `<button class="up" aria-label="Up to ${up}">${I.back}<span>${up}</span></button>` : `<h1 class="up place">${title}</h1>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} — phone mock-up</title><style>${CSS}</style></head><body>
<header class="top">${upHtml}${mid ? `<div class="mid">${mid}</div>` : '<div class="grow"></div>'}${topRight ?? `${timer}${me}`}</header>
<main id="main" class="${nav ? '' : 'nobar'}">${body}</main>
${dock}
${nav ? `<nav class="bottombar" aria-label="Student places">${NAV.map(([id, label, icon, badge]) => `<a class="nav" href="#"${id === active ? ' aria-current="page"' : ''}>${icon}<span>${label}</span>${badge ? `<span class="badge" aria-label="${badge} need attention">${badge}</span>` : ''}</a>`).join('')}</nav>` : ''}
${sheet}
</body></html>`;
  fs.writeFileSync(path.join(OUT, `${file}.html`), html);
}

const ST = {
  soon: chip('c-soon', '◷', 'Due today 3:00 PM'),
  pass: chip('c-pass', '⏰', 'Late Pass · 18 h left'),
  late: chip('c-late', '!', 'Late · open until Fri'),
  rec: chip('c-rec', '↻', 'Recovery ready'),
  test: chip('c-prog', '◆', 'Corrections · 1 of 3'),
  todo: chip('c-todo', '○', 'To do'),
  prog: chip('c-prog', '▸', 'In progress'),
  graded: chip('c-ok', '✓', 'Graded'),
  missing: chip('c-miss', '✕', 'Missing'),
  closed: chip('c-closed', '—', 'Closed'),
};
const liveDock = `<div class="dock"><div class="live"><div style="flex:1;min-width:0"><div class="b" style="color:var(--warn)">Warm-Up open · 8:42 left</div><div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Graphing Linear Inequalities</div></div><button class="btn primary">Start</button></div></div>`;

// ---------- P01 HOME: a glance, then one tap to anything ----------
page({
  file: 'p01-home', title: 'Home', active: 'home', dock: liveDock,
  body: `
<div class="card" style="display:flex;align-items:stretch">
  <a href="#" style="flex:1;padding:12px 14px;text-decoration:none;color:inherit" aria-label="My grade: MathMaster 81 percent, projected 76 from TEAMS. Open Grades"><div class="lbl">My grade · Algebra I ›</div><div style="display:flex;gap:14px;align-items:baseline;margin-top:2px;flex-wrap:wrap"><span class="big">81%</span><span><span class="big" style="font-size:24px;color:var(--muted)">76</span> <span class="lbl">Projected</span> <span class="src">TEAMS</span></span></div></a>
  <button class="btn" style="border:0;border-left:1px solid var(--divider);border-radius:0 14px 14px 0;flex-direction:column;gap:0;padding:0 12px;font-size:13px" aria-label="Hide grade"><span style="font-size:20px" aria-hidden="true">🙈</span>Hide</button></div>
<div class="sec-h"><h2>Due next</h2><a href="#">All 11 ›</a></div>
<div class="card">
  <a class="row" href="#"><div class="grow"><div class="ttl">Solving Two-Step Equations — Lesson 4</div>${ST.soon}</div><span class="grade">38%</span><span class="chev">›</span></a>
  <a class="row" href="#"><div class="grow"><div class="ttl">Slope from Two Points — Lesson 6</div>${ST.pass}</div><span class="grade">22%</span><span class="chev">›</span></a>
  <a class="row" href="#"><div class="grow"><div class="ttl">Systems by Substitution — Lesson 2</div>${ST.late}</div><span class="chev">›</span></a>
  <a class="row" href="#"><div class="grow"><div class="ttl">Graphing Linear Inequalities — Lesson 7</div>${chip('c-todo', '○', 'Due Thu')}</div><span class="chev">›</span></a>
</div>
<div class="card" style="margin-top:12px">
  <a class="row" href="#"><div class="grow"><div class="ttl">Raise my grade · 5 ways</div><div class="sub">2 Recoveries open · 1 missing</div></div><span class="chev">›</span></a>
  <a class="row" href="#"><div class="grow"><div class="ttl">My Math Path this week</div><div class="meter" aria-hidden="true"><i style="width:50%"></i></div><div class="sub">2 of 4 sessions · 1 day left</div></div><span class="chev">›</span></a>
</div>`,
});

// ---------- P02 ASSIGNMENTS ----------
const seg = (items, sel) => `<div class="seg" role="tablist" style="grid-template-columns:repeat(${items.length},1fr)">${items.map(([l, n], i) => `<button role="tab" aria-selected="${i === sel}">${l}${n !== '' ? `<span class="n">${n}</span>` : ''}</button>`).join('')}</div>`;
page({
  file: 'p02-assignments', title: 'Assignments', active: 'work',
  topRight: `<button class="btn" style="border:0;padding:0 10px" aria-label="Search assignments">${I.search}</button>${timer}`,
  body: `${seg([['To do', 11], ['Upcoming', 1], ['Can reopen', 2], ['Done', 14]], 0)}
<div class="lbl" style="margin:0 4px 8px">2nd marking period · newest due first</div>
<div class="card">
${[
  ['Solving Two-Step Equations — Lesson 4', ST.soon, '38%'],
  ['Slope from Two Points — Lesson 6', ST.pass, '22%'],
  ['Systems by Substitution — Lesson 2', ST.late, ''],
  ['Unit 3 Review: Linear Functions', ST.rec, '64%'],
  ['Unit 3 Test — Corrections', ST.test, ''],
  ['Graphing Linear Inequalities — Lesson 7', chip('c-todo', '○', 'Due Thu Dec 17'), ''],
  ['Intercepts and Zeros — Lesson 8', chip('c-todo', '○', 'Due Fri Dec 18'), ''],
  ['Weekly Math Path', chip('c-prog', '▸', '2 of 4 sessions'), ''],
].map(([t, c, g]) => `<a class="row" href="#"><div class="grow"><div class="ttl">${t}</div>${c}</div>${g ? `<span class="grade">${g}</span>` : ''}<span class="chev">›</span></a>`).join('')}
</div>`,
});

// ---------- P03 ONE ASSIGNMENT ----------
page({
  file: 'p03-assignment', title: 'Lesson 4', active: 'work', up: 'Assignments',
  dock: '<div class="dock"><button class="btn primary block">Continue Classwork · Q3</button></div>',
  body: `
<div style="padding:2px 4px 10px"><h2 style="font-size:20px;line-height:1.2">Solving Two-Step Equations — Lesson 4</h2>
<div class="sub" style="font-size:15px">Due <b>today 3:00 PM</b> · late work accepted until Fri Dec 18</div>
<div style="display:flex;gap:6px;flex-wrap:wrap">${ST.soon}${ST.prog}</div></div>
<a class="card pad" href="#" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit"><div style="flex:1"><div class="lbl">Grade so far</div><div class="big">38%</div><div class="small muted">Google Classroom shows 38% · not final</div></div><span class="small b" style="color:var(--primary-text)">See it in Grades ›</span></a>
<div class="sec-h"><h2>Sections</h2></div>
<div class="card">
  <a class="row" href="#"><div class="grow"><div class="ttl">Warm-Up</div>${chip('c-ok', '✓', 'Done · 3 of 3')}<div class="sub">Counts 15%</div></div><span class="grade">100%</span><span class="chev">›</span></a>
  <a class="row" href="#" style="background:var(--primary-soft)"><div class="grow"><div class="ttl">Classwork</div>${chip('c-prog', '▸', 'In progress · 2 of 4')}<div class="sub">Counts 35%</div></div><span class="grade">50%</span><span class="chev">›</span></a>
  <a class="row" href="#"><div class="grow"><div class="ttl">Practice</div>${chip('c-todo', '○', 'To do · 0 of 6')}<div class="sub">Counts 35%</div></div><span class="chev">›</span></a>
  <div class="row"><div class="grow"><div class="ttl">Exit ticket</div>${chip('c-todo', '🔒', 'Opens 2:35 PM')}<div class="sub">Your teacher opens it in class · counts 15%</div></div></div>
</div>
<div class="card" style="margin-top:12px">
  <a class="row" href="#"><div class="grow"><div class="ttl">My answers and solutions</div></div><span class="chev">›</span></a>
  <a class="row" href="#"><div class="grow"><div class="ttl">What changed <span class="muted">· 1</span></div></div><span class="chev">›</span></a>
  <a class="row" href="#"><div class="grow"><div class="ttl">Second chances</div><div class="sub">A Recovery shows here if your teacher opens one.</div></div></a>
  <a class="row" href="#"><div class="grow"><div class="ttl">More: Export PDF · Practice this skill · Ask my teacher</div></div><span class="chev">›</span></a>
</div>`,
});

// ---------- P04 WORKING A QUESTION ----------
const workDock = (extra = '') => `<div class="dock solo" role="toolbar" aria-label="Question actions">
  <button class="btn${extra === 'tools' ? ' focusring' : ''}" aria-label="Tools: undo, scratchpad, calculator, hint and more" aria-expanded="${extra === 'tools'}">Tools</button>
  <button class="btn" aria-label="Previous question" style="padding:0 14px">‹</button><button class="btn" aria-label="Next question" style="padding:0 14px">›</button>
  <button class="btn primary" style="flex:1;padding:0 8px">Submit · 1 of 3</button></div>`;
const workBody = `
<details class="card" style="padding:10px 14px"><summary class="b" style="min-height:28px;list-style:none;display:flex;justify-content:space-between"><span>Your task: Solve for x. Show each step.</span><span class="muted" aria-hidden="true">▾</span></summary></details>
<div class="card pad" style="margin-top:10px;text-align:center" aria-label="Work area">
  <div class="lbl" style="text-align:left"><b>Classwork</b> · Step 2 of 3 · Step 1 ✓ subtracted 7 from both sides</div>
  <div style="font-size:22px;font-family:'Times New Roman',serif;color:var(--muted);margin-top:10px">4x + 7 = 31</div>
  <div style="font-size:34px;font-family:'Times New Roman',serif;margin:6px 0 14px">4x = 24</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn">+ Add</button><button class="btn">− Subtract</button><button class="btn">× Multiply</button><button class="btn focusring">÷ Divide</button></div>
  <div style="margin-top:14px;border:2px solid var(--primary);border-radius:12px;padding:14px;font-size:28px;font-family:'Times New Roman',serif">÷ 4 &nbsp;|&nbsp; ÷ 4</div>
  <div class="small muted" style="margin-top:8px">Place ÷ 4 on the left side, then the right side.</div>
</div>`;
const qMid = '<button class="btn" style="border:0;padding:0 4px;min-height:44px;color:var(--strong)" aria-label="Classwork, question 3 of 4. Change section or question">Q3 of 4 ▾</button>';
page({ file: 'p04-work', title: 'Classwork question 3', active: 'work', up: 'Lesson 4', mid: qMid, nav: false, dock: workDock(), body: workBody, topRight: timer });

// ---------- P04b TOOLS IN A BOTTOM SHEET ----------
page({
  file: 'p04b-work-tools', title: 'Classwork question 3 — tools', active: 'work', up: 'Lesson 4', mid: qMid, nav: false, dock: workDock('tools'), body: workBody, topRight: timer,
  sheet: `<div class="scrim"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="tt"><div class="handle"></div>
  <h2 id="tt" style="font-size:17px;margin-bottom:10px">Tools</h2>
  <div class="tiles"><button class="tile"><span>↶</span>Undo</button><button class="tile"><span>✎</span>Scratchpad</button><button class="tile"><span>▦</span>Calculator</button><button class="tile"><span>💡</span>Hint</button>
  <button class="tile"><span>📓</span>Notes</button><button class="tile"><span>🔊</span>Read aloud</button><button class="tile"><span>📖</span>Vocabulary</button><button class="tile"><span>⟲</span>Start over</button></div>
  <button class="btn" style="width:100%;margin-top:12px">⛶ Full screen</button>
  <button class="btn" style="width:100%;margin-top:8px;border:0">Close</button></div>`,
});

// ---------- P05 FULL SCREEN (focus) ----------
page({
  file: 'p05-work-fullscreen', title: 'Classwork question 3 — full screen', active: 'work', up: 'Lesson 4', nav: false, dock: workDock(), topRight: `${timer}<button class="btn" style="padding:0 10px" aria-label="Exit full screen">Exit</button>`,
  mid: '<span>Q3 of 4</span>',
  body: workBody.replace('<details class="card"', '<details class="card" style="display:none"') + '<p class="small muted" style="margin:10px 4px">Full screen hides the task line; tap ‹ Lesson 4 or Exit to leave. On an iPhone the browser keeps its own bars.</p>',
});

// ---------- P06 GRADES ----------
const gStrip = `<div class="card" style="display:flex;align-items:stretch;margin-bottom:10px">
  <a href="#" style="flex:1;display:grid;grid-template-columns:auto auto auto;justify-content:space-between;gap:6px;padding:10px 12px;text-decoration:none;color:inherit" aria-label="MathMaster 81 percent, report card 78 from TEAMS, projected 76 from TEAMS. How these are figured">
    <span><span class="big" style="font-size:26px">81%</span><br><span class="lbl">MathMaster</span></span>
    <span><span class="big" style="font-size:22px">78</span><br><span class="lbl">Report card</span><br><span class="src">TEAMS</span></span>
    <span><span class="big" style="font-size:22px;color:var(--muted)">76</span><br><span class="lbl">Projected</span><br><span class="src">TEAMS</span></span></a>
  <button class="btn" style="border:0;border-left:1px solid var(--divider);border-radius:0 14px 14px 0;flex-direction:column;gap:0;padding:0 10px;font-size:13px" aria-label="Hide grade"><span style="font-size:20px" aria-hidden="true">🙈</span>Hide</button></div>`;
const GR = [
  ['Solving Two-Step Equations — Lesson 4', '38%', ST.prog],
  ['Slope from Two Points — Lesson 6', '22%', ST.pass],
  ['Unit 3 Review: Linear Functions', '64%', ST.rec],
  ['Function Notation — Lesson 5', '86%', ST.graded],
  ['Intercepts and Zeros — Lesson 8', '72%', chip('c-rec', '🔒', 'Recovery 3 of 8')],
  ['Writing Equations of Lines', '94%', ST.graded],
  ['Arithmetic Sequences — Lesson 3', '61%', ST.closed],
  ['Scatter Plots — Lesson 1', '0%', ST.missing],
];
const gRow = ([t, g, c], open) => open ? `
<div style="background:var(--primary-soft);border-bottom:1px solid var(--divider)">
  <button class="row" aria-expanded="true" style="width:100%;border:0;background:none;text-align:left;border-bottom:0"><div class="grow"><div class="ttl">${t}</div>${c}</div><span class="grade">${g}</span><span class="chev" aria-hidden="true">⌃</span></button>
  <div style="padding:0 14px 14px">
    <div class="small muted">Recorded grade · closed Dec 10</div>
    <div class="secgrid"><div><small>Warm-Up</small><b>90%</b><small>3 of 3 · counts 15%</small></div><div><small>Classwork</small><b>75%</b><small>4 of 4 · counts 35%</small></div><div><small>Practice</small><b>70%</b><small>6 of 6 · counts 35%</small></div><div style="border-color:#9fd2db"><small>Exit ticket</small><b>40%</b><small>3 of 3 · counts 15%</small></div></div>
    <div class="card pad" style="margin-top:10px;background:var(--rec-bg);border-color:#9fd2db"><div class="b" style="color:var(--rec)">↻ Exit ticket Recovery is ready</div><div class="small" style="margin:4px 0 10px">New questions on the same skills. Open until Sat Dec 19. It can only raise your score: up to +6.</div><button class="btn primary" style="width:100%">Start Recovery</button></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><button class="btn">My answers</button><button class="btn">Open assignment</button></div>
    <div class="small muted" style="margin-top:8px">In TEAMS: 64 (Daily). Google Classroom shows 64% (final). <a href="#" style="color:var(--primary-text)">Try again (no credit)</a></div>
  </div></div>` : `<button class="row" aria-expanded="false" style="width:100%;border-left:0;border-right:0;border-top:0;background:none;text-align:left"><div class="grow"><div class="ttl">${t}</div>${c}</div><span class="grade">${g}</span><span class="chev" aria-hidden="true">⌄</span></button>`;
const gradesSeg = (sel) => seg([['All', 22], ['Raise my grade', 5], ['Report card', 'TEAMS']], sel);
page({
  file: 'p06-grades', title: 'Grades', active: 'grades',
  body: `${gStrip}${gradesSeg(0)}<div style="display:flex;justify-content:space-between;align-items:center;margin:0 2px 8px"><span class="small muted">Tap a grade to see its sections.</span><button class="fchip" aria-pressed="false">✕ Missing 1</button></div>
<div class="card">${GR.map((r) => gRow(r, false)).join('')}<a class="row" href="#"><div class="grow"><div class="ttl" style="color:var(--primary-text)">Past marking periods</div></div><span class="chev">›</span></a></div>`,
});

// ---------- P07 ONE GRADE, REVEALED IN PLACE ----------
page({
  file: 'p07-grade-detail', title: 'Grades', active: 'grades',
  body: `${gradesSeg(0)}<div class="card">${GR.slice(0, 4).map((r, i) => gRow(r, i === 2)).join('')}</div>`,
});

// ---------- P08 RAISE MY GRADE (Recovery, Late Passes, missing, retest) ----------
const raiseBody = `${gradesSeg(1)}
<div class="sec-h" style="margin-top:6px"><h2>Open now</h2></div>
<div class="card"><div class="row"><div class="grow"><div class="ttl">Slope from Two Points — Lesson 6</div>${ST.pass}<div class="sub">Finish by Tue 8:00 PM</div></div><button class="btn primary">Continue</button></div></div>
<div class="sec-h"><h2>Recovery</h2><span class="small muted">can only raise your score</span></div>
<div class="card">
  <div class="row"><div class="grow"><div class="ttl">Unit 3 Review · Exit ticket</div>${ST.rec}<div class="sub">Until Sat · up to +6</div></div><button class="btn primary">Start</button></div>
  <div class="row"><div class="grow"><div class="ttl">Intercepts · Warm-Up</div><div class="meter" aria-hidden="true"><i style="width:37%"></i></div><div class="sub">🔒 3 of 8 practice right to unlock · up to +4</div></div><button class="btn">Practice</button></div>
  <div class="row"><div class="grow"><div class="ttl">Function Notation · Exit ticket</div>${chip('c-prog', '▸', 'In progress · 2 of 4 saved')}</div><button class="btn">Continue</button></div>
</div>
<div class="sec-h"><h2>Late Passes · 2 left</h2><span class="small muted">end Tue Dec 22</span></div>
<div class="card">
  <div class="row"><div class="grow"><div class="ttl">Scatter Plots — Lesson 1</div>${ST.missing}<div class="sub">Could add about +5</div></div><button class="btn pass">Use pass</button></div>
  <div class="row"><div class="grow"><div class="ttl">Arithmetic Sequences — Lesson 3</div>${ST.closed}<div class="sub">61% now</div></div><button class="btn pass">Use pass</button></div>
  <a class="row" href="#"><div class="grow"><div class="ttl" style="color:var(--primary-text)">Why isn't my assignment here?</div></div><span class="chev">›</span></a>
</div>
<div class="sec-h"><h2>Retest</h2></div>
<div class="card"><div class="row"><div class="grow"><div class="ttl">Unit 3 Test</div>${chip('c-prog', '◆', 'Corrections 1 of 3')}<div class="sub">Retest opens Dec 16</div></div><button class="btn">Continue</button></div></div>`;
page({ file: 'p08-raise-my-grade', title: 'Grades', active: 'grades', body: raiseBody });

// ---------- P09 LATE PASS: confirm in a bottom sheet ----------
page({
  file: 'p09-late-pass', title: 'Grades', active: 'grades', body: raiseBody,
  sheet: `<div class="scrim"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="lp"><div class="handle"></div>
  <h2 id="lp" style="font-size:19px;line-height:1.25">Reopen Scatter Plots — Lesson 1 until Tue 8:00 PM?</h2>
  <p style="margin:8px 0"><b>Uses 1 Late Pass.</b> You will have 1 left.</p>
  <ul style="margin:0 0 14px;padding-left:20px;font-size:15px"><li>Classwork and Practice open. The Warm-Up and exit ticket stay closed.</li><li>Finish by Tue 8:00 PM and it counts as on time.</li><li>What you already did is kept. Your grade can only go up.</li></ul>
  <button class="btn pass block focusring">Use my Late Pass</button><button class="btn block" style="margin-top:8px">Not now</button></div>`,
});

// ---------- P10 REPORT CARD (TEAMS) and the projected grade ----------
page({
  file: 'p10-report-card', title: 'Grades', active: 'grades',
  body: `${gradesSeg(2)}
<div class="card pad"><div class="lbl">Report card average</div><div class="big" style="font-size:40px">78</div><div class="small"><span class="src">From TEAMS</span> checked Sun 9:00 PM · <a href="#" style="color:var(--primary-text)">Check again</a></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">
  <div style="background:var(--sunken);border-radius:10px;padding:10px"><div class="lbl">Projected</div><div class="big" style="font-size:26px;color:var(--muted)">76</div><span class="src">Estimate</span> <span class="small muted">not your grade</span></div>
  <div style="background:var(--ok-bg);border-radius:10px;padding:10px"><div class="lbl" style="color:var(--ok)">Best you can still reach</div><div class="big" style="font-size:26px;color:var(--ok)">84</div><span class="small" style="color:var(--ok)">if you finish every open step</span></div></div>
<p class="small muted" style="margin:10px 0 0">Projected counts missing work as 0 and adds MathMaster grades that are not in TEAMS yet. Changes your teacher makes in TEAMS can make it different.</p></div>
<div class="card" style="margin-top:12px"><a class="row" href="#"><div class="grow"><div class="ttl">What if I earn…</div><div class="sub">Try pretend scores. Nothing is saved.</div></div><span class="chev">›</span></a><a class="row" href="#"><div class="grow"><div class="ttl">Lock it in</div><div class="sub">2 grades ready to send to TEAMS</div></div><span class="chev">›</span></a></div>
<div class="sec-h"><h2>In TEAMS</h2><span class="small muted">biggest effect first</span></div>
<div class="card">
  <div class="row"><div class="grow"><div class="ttl">Scatter Plots — Lesson 1</div>${ST.missing}<div class="sub">Daily · about −5 on your average</div></div><button class="btn pass">Use pass</button></div>
  <div class="row"><div class="grow"><div class="ttl">Unit 3 Test · 68</div>${chip('c-prog', '◆', 'Retest Dec 16')}<div class="sub">Test · about −4</div></div><button class="btn">Open</button></div>
  <div class="row"><div class="grow"><div class="ttl">Unit 3 Review · 64</div>${ST.rec}<div class="sub">Daily · about −2</div></div><button class="btn">Start</button></div>
</div>`,
});

// ---------- P11 MORE ----------
page({
  file: 'p11-more', title: 'Home', active: 'more', dock: '',
  body: `<div class="card" style="opacity:.35"><div class="row"><div class="grow"><div class="ttl">Due next</div></div></div></div>`,
  sheet: `<div class="scrim" style="bottom:64px"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="mo" style="bottom:64px"><div class="handle"></div>
  <h2 id="mo" style="font-size:17px">More</h2>
  <div class="card" style="margin-top:10px">
    <a class="row" href="#"><div class="grow"><div class="ttl">🎁 Rewards</div><div class="sub">★ 240 Class Points · 1 Practice Pass</div></div><span class="chev">›</span></a>
    <a class="row" href="#"><div class="grow"><div class="ttl">📋 Tests</div><div class="sub">Course tests · college &amp; career practice</div></div><span class="chev">›</span></a>
  </div>
  <div class="card" style="margin-top:10px">
    <div class="row"><div class="grow"><div class="ttl">Riley Moreno</div><div class="sub">Algebra I · Period 2 · ✓ All work saved</div></div></div>
    <a class="row" href="#"><div class="grow"><div class="ttl" style="color:var(--bad)">Log out</div></div></a>
  </div><div class="small muted" style="text-align:center;margin-top:8px">Build 1a2b3c4</div></div>`,
});

console.log('wrote', fs.readdirSync(OUT).length, 'phone mock-ups to', OUT);
