// Builds the static student-view mock-ups (decision 75) as self-contained HTML files in ./mockups.
// Design pictures only: nothing here is imported by the app or part of any build. Every name and number is invented.
// Run: node docs/design/student-view-2026-12/build-mockups.cjs   then   node docs/design/student-view-2026-12/render-mockups.cjs
const fs = require('node:fs');
const path = require('node:path');

const OUT = path.join(__dirname, 'mockups');
fs.mkdirSync(OUT, { recursive: true });

// ---------- shared look (tokens follow src/theme/tokens.css names; contrast checked in the design doc) ----------
const CSS = `
:root{
  --bg:#f3f5f8; --surface:#fff; --sunken:#f7f8fa; --border:#d5dae1; --divider:#e7eaee;
  --text:#1b1f24; --strong:#0f1419; --muted:#50575f;
  --primary:#1a5fc8; --primary-text:#14509f; --primary-soft:#e8f0fc; --on-primary:#fff; --focus:#0b57d0;
  --ok:#0d652d; --ok-bg:#e6f4ea; --warn:#7a4100; --warn-bg:#fff1d6; --bad:#a50e0e; --bad-bg:#fdecea;
  --pass:#5b21b6; --pass-bg:#f1eafe; --rec:#0b5463; --rec-bg:#dff3f6; --neutral:#3c4248; --neutral-bg:#eceff2;
  --control-border:#868f99; --rail:84px; --top:56px;
}
*{box-sizing:border-box}
html,body{margin:0;background:var(--bg);color:var(--text);font:14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
button{font:inherit;color:inherit}
h1,h2,h3{margin:0;color:var(--strong)}
h1{font-size:18px} h2{font-size:15px} h3{font-size:14px}
.app{display:grid;grid-template-columns:var(--rail) 1fr;min-height:100vh}
.rail{position:sticky;top:0;height:100vh;background:var(--surface);border-right:1px solid var(--border);display:flex;flex-direction:column;align-items:center;padding:10px 0;gap:4px}
.mark{width:36px;height:36px;border-radius:9px;background:var(--primary);color:#fff;font-weight:900;display:grid;place-items:center;margin-bottom:8px}
.nav{width:72px;min-height:56px;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:var(--muted);font-size:11.5px;font-weight:800;text-decoration:none;position:relative;border:0;background:none}
.nav svg{width:22px;height:22px}
.nav[aria-current]{background:var(--primary-soft);color:var(--primary-text)}
.nav .badge{position:absolute;top:5px;right:10px;background:var(--bad);color:#fff;border-radius:9px;font-size:10.5px;padding:0 5px;line-height:16px}
.rail .spacer{flex:1}
.col{display:flex;flex-direction:column;min-width:0}
.top{position:sticky;top:0;z-index:5;height:var(--top);background:var(--surface);border-bottom:1px solid var(--border);display:flex;align-items:center;gap:12px;padding:0 16px 0 12px}
.up{display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 12px 0 8px;border-radius:9px;border:1px solid var(--control-border);background:var(--surface);font-weight:800;color:var(--primary-text);white-space:nowrap}
.up.place{border-color:transparent;padding-left:4px;color:var(--strong);font-size:18px}
.up svg{width:18px;height:18px}
.crumbs{display:flex;gap:6px;align-items:center;color:var(--muted);font-weight:600;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.crumbs b{color:var(--strong)}
.top .grow{flex:1}
.pill{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border-radius:16px;background:var(--sunken);border:1px solid var(--border);font-weight:700;font-size:13px;white-space:nowrap}
.pill.live{background:var(--warn-bg);border-color:#e8c27a;color:var(--warn)}
.saved{color:var(--ok);font-weight:700;font-size:13px;white-space:nowrap}
.iconbtn{width:40px;height:40px;border-radius:9px;border:1px solid var(--control-border);background:var(--surface);display:grid;place-items:center}
.iconbtn svg{width:20px;height:20px}
.me{width:36px;height:36px;border-radius:50%;background:#1f3b63;color:#fff;font-weight:800;display:grid;place-items:center;font-size:13px}
main{padding:16px 24px 32px;min-width:0}
.grid{display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}
.card{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px 16px}
.card h2{margin-bottom:8px}
.eyebrow{font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:38px;padding:0 14px;border-radius:9px;border:1px solid var(--control-border);background:var(--surface);font-weight:800;color:var(--primary-text);white-space:nowrap;text-decoration:none}
.btn.primary{background:var(--primary);border-color:var(--primary);color:var(--on-primary)}
.btn.sm{height:32px;padding:0 10px;font-size:13px}
.btn.pass{background:var(--pass);border-color:var(--pass);color:#fff}
.chip{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:11px;font-size:12px;font-weight:800;white-space:nowrap}
.c-todo{background:var(--neutral-bg);color:var(--neutral)}
.c-prog{background:var(--primary-soft);color:var(--primary-text)}
.c-soon{background:var(--warn-bg);color:var(--warn)}
.c-late,.c-miss{background:var(--bad-bg);color:var(--bad)}
.c-pass{background:var(--pass-bg);color:var(--pass)}
.c-ok{background:var(--ok-bg);color:var(--ok)}
.c-rec{background:var(--rec-bg);color:var(--rec)}
.c-closed{background:var(--neutral-bg);color:var(--neutral)}
.muted{color:var(--muted)} .small{font-size:12.5px} .b{font-weight:800}
.big{font-size:34px;font-weight:900;color:var(--strong);line-height:1.05}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--border);margin:-2px 0 12px}
.tab{height:38px;padding:0 12px;border:0;background:none;font-weight:800;color:var(--muted);box-shadow:none}
.tab[aria-selected=true]{color:var(--primary-text);box-shadow:inset 0 -3px 0 var(--primary)}
.tab .n{font-weight:700;color:var(--muted);margin-left:4px}
table{border-collapse:collapse;width:100%}
th{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);text-align:left;font-weight:800;padding:6px 10px;border-bottom:1px solid var(--border);white-space:nowrap;background:var(--surface);position:sticky;top:0}
td{padding:0 10px;height:44px;border-bottom:1px solid var(--divider);vertical-align:middle}
tr.sel td{background:var(--primary-soft)}
td.t{font-weight:700;color:var(--strong);max-width:340px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
td.muted{white-space:nowrap}
.dense th,.dense td{padding-left:7px;padding-right:7px}
.dense td.t{max-width:280px}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}
.sec{display:inline-block;min-width:40px;text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
.sec.none{color:var(--muted);font-weight:500}
.grade{font-weight:900;font-variant-numeric:tabular-nums;color:var(--strong)}
.row-actions{text-align:right;white-space:nowrap}
.split{display:grid;grid-template-columns:minmax(0,1fr) var(--aside,340px);gap:16px;align-items:start}
.meter{height:8px;border-radius:4px;background:var(--divider);overflow:hidden}
.meter i{display:block;height:100%;background:var(--primary)}
.kv{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:baseline}
.src{display:inline-flex;gap:4px;align-items:center;font-size:11.5px;font-weight:800;color:var(--muted);border:1px solid var(--border);border-radius:6px;padding:0 6px;height:20px}
.list{display:flex;flex-direction:column}
.li{display:flex;align-items:center;gap:10px;min-height:48px;border-bottom:1px solid var(--divider);padding:6px 0}
.li:last-child{border-bottom:0}
.li .grow{flex:1;min-width:0}
.li .ttl{font-weight:700;color:var(--strong);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.focusring{outline:3px solid var(--focus);outline-offset:2px}
.annot{display:none;position:fixed;right:10px;bottom:10px;background:#fffbe6;border:1px dashed #b08900;color:#5c4700;border-radius:8px;padding:6px 10px;font-size:12px;max-width:300px;z-index:20}
.lap{} .ph{display:none}
.bottombar{display:none}
.workbar{display:none}
@media (max-width:760px){
  :root{--top:52px}
  .app{grid-template-columns:1fr}
  .rail{display:none}
  .top{padding:0 8px;gap:8px}
  .top .wide{display:none}
  .tabs{flex-wrap:nowrap;overflow-x:auto;white-space:nowrap}
  .tab{flex:0 0 auto}
  .up.place{font-size:17px}
  .crumbs{display:none}
  main{padding:12px 12px 88px}
  .split{grid-template-columns:minmax(0,1fr)}
  .grid{grid-template-columns:minmax(0,1fr)}
  .lap{display:none!important} .ph{display:block}
  .bottombar{display:flex;position:fixed;left:0;right:0;bottom:0;height:64px;background:var(--surface);border-top:1px solid var(--border);justify-content:space-around;align-items:center;z-index:6}
  .bottombar .nav{width:66px}
  .annot{display:none}
  .workbar{position:fixed;left:0;right:0;bottom:0;display:flex!important;gap:8px;padding:10px 12px;background:var(--surface);border-top:1px solid var(--border);z-index:6}
  .workbar .btn{height:44px}
  .qgrid aside{display:none!important}
  .qstrip .tabs,.qstrip .qnums{display:none!important}
  .qstrip{flex-wrap:nowrap!important}
  .big{font-size:30px}
  .qgrid{grid-template-columns:1fr!important}
  main{overflow-x:hidden}
}
`;

// ---------- icons (simple inline SVG, no external hosts) ----------
const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  work: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  grades: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  path: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H14a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h5.5"/></svg>',
  rewards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1"/></svg>',
  tests: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 3h6l1 3H8z"/><rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 12l2 2 4-4"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  exitfull: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
};

const NAV = [
  ['home', 'Home', I.home], ['work', 'Assignments', I.work], ['grades', 'Grades', I.grades],
  ['path', 'My Path', I.path], ['rewards', 'Rewards', I.rewards], ['tests', 'Tests', I.tests],
];
const PHONE_NAV = [['home', 'Home', I.home], ['work', 'Assignments', I.work], ['grades', 'Grades', I.grades], ['path', 'My Path', I.path], ['more', 'More', I.more]];

const navItem = (id, label, icon, active, badge) =>
  `<a class="nav" href="#"${id === active ? ' aria-current="page"' : ''}>${icon}<span>${label}</span>${badge ? `<span class="badge" aria-label="${badge} need attention">${badge}</span>` : ''}</a>`;

/**
 * The one shell every screen uses. `up` is the single "back / up a level" slot: always the first thing in the top bar,
 * always at the same place. On a top-level place it shows the place name (no arrow); one level down it shows "← {parent}".
 */
function page({ file, title, active, up, crumbs = [], body, live = true, fullscreen = false, note = '', extraHead = '', work = false }) {
  const upHtml = up
    ? `<button class="up" aria-label="Up to ${up}">${I.back}<span>${up}</span></button>`
    : `<h1 class="up place">${title}</h1>`;
  const crumbHtml = crumbs.length ? `<nav class="crumbs wide" aria-label="You are here">${crumbs.map((c, i) => (i === crumbs.length - 1 ? `<b>${c}</b>` : `<span>${c}</span><span aria-hidden="true">›</span>`)).join('')}</nav>` : '';
  const right = `
    ${live ? '<span class="pill live" role="status"><span aria-hidden="true">●</span><span class="wide">Warm-Up open ·</span> <b>8:42</b> <span class="wide">left</span></span>' : ''}
    <span class="saved wide" role="status">✓ Saved</span>
    <span class="pill wide" title="Class Points">★ 240</span>
    <button class="iconbtn wide" aria-label="Full screen">${I.full}</button>
    <button class="me" aria-label="Riley Moreno, Algebra I Period 2. Account and Log out">RM</button>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} — student view mock-up</title><style>${CSS}</style>${extraHead}</head><body>
${fullscreen ? body : `<div class="app">
<nav class="rail" aria-label="Student places"><div class="mark" aria-hidden="true">M</div>
${NAV.map(([id, label, icon]) => navItem(id, label, icon, active, id === 'work' ? 2 : id === 'grades' ? 1 : 0)).join('')}
<div class="spacer"></div></nav>
<div class="col"><header class="top">${upHtml}${crumbHtml}<div class="grow"></div>${right}</header>
<main id="main">${body}</main></div></div>
${work ? '' : `<nav class="bottombar" aria-label="Student places">${PHONE_NAV.map(([id, label, icon]) => navItem(id, label, icon, active, id === 'work' ? 2 : id === 'grades' ? 1 : 0)).join('')}</nav>`}`}
${work ? WORKBAR : ''}
${note ? `<div class="annot">${note}</div>` : ''}
</body></html>`;
  fs.writeFileSync(path.join(OUT, `${file}.html`), html);
}

const WORKBAR = `<div class="workbar ph" role="toolbar" aria-label="Question actions"><button class="btn" aria-label="Tools: undo, scratchpad, calculator, hint, start over">Tools ▾</button><button class="btn">💡 Hint</button><button class="btn primary" style="flex:1">Submit · 1 of 3 tries</button></div>`;
// ---------- the invented student's data ----------
const S = {
  title: (t) => `<span>${t}</span>`,
};
const chip = (cls, icon, text) => `<span class="chip ${cls}"><span aria-hidden="true">${icon}</span>${text}</span>`;
const ST = {
  todo: chip('c-todo', '○', 'To do'),
  prog: chip('c-prog', '▸', 'In progress'),
  soon: (t) => chip('c-soon', '◷', `Due ${t}`),
  late: (t) => chip('c-late', '!', `Late · open until ${t}`),
  pass: (t) => chip('c-pass', '⏰', `Late Pass · ${t} left`),
  graded: chip('c-ok', '✓', 'Graded'),
  rec: chip('c-rec', '↻', 'Recovery ready'),
  recLocked: chip('c-rec', '🔒', 'Recovery 3/8'),
  missing: chip('c-miss', '✕', 'Missing'),
  closed: chip('c-closed', '—', 'Closed'),
  upcoming: (t) => chip('c-todo', '▷', `Opens ${t}`),
  test: (t) => chip('c-prog', '◆', t),
};

// Assignment list rows: [title, due, status, progress, grade, action]
const WORK = [
  ['Solving Two-Step Equations — Lesson 4', 'Today 3:00 PM', ST.soon('today 3:00 PM'), '3 of 8', '38%', 'Continue'],
  ['Slope from Two Points — Lesson 6', 'Was Dec 8', ST.pass('18 h'), '2 of 9', '22%', 'Continue'],
  ['Systems by Substitution — Lesson 2', 'Was Dec 11', ST.late('Fri Dec 18'), '0 of 7', '—', 'Start'],
  ['Unit 3 Review: Linear Functions', 'Was Dec 10', ST.rec, 'Exit ticket', '64%', 'Open Recovery'],
  ['Unit 3 Test — Corrections', 'Dec 16', ST.test('Corrections · 1 of 3'), '1 of 3', '—', 'Continue'],
  ['Graphing Linear Inequalities — Lesson 7', 'Thu Dec 17', ST.todo, '0 of 9', '—', 'Start'],
  ['Intercepts and Zeros — Lesson 8', 'Fri Dec 18', ST.todo, '0 of 8', '—', 'Start'],
  ['Weekly Math Path', 'Sun 11:59 PM', chip('c-prog', '▸', '2 of 4 sessions'), '2 of 4', '—', 'Open'],
  ['Rate of Change — Lesson 9', 'Mon Dec 21', ST.upcoming('Fri 8:00 AM'), '—', '—', ''],
  ['Arithmetic Sequences — Lesson 3', 'Was Dec 4', ST.closed, '6 of 8', '61%', 'Use a Late Pass'],
  ['Scatter Plots — Lesson 1', 'Was Dec 2', ST.missing, '0 of 6', '0%', 'Use a Late Pass'],
];

const MORE_TODO = [
  ['Factoring Basics — Lesson 10', 'Tue Dec 22', ST.todo, '0 of 8', '—', 'Start'],
  ['Exponent Rules — Lesson 11', 'Wed Dec 23', ST.todo, '0 of 7', '—', 'Start'],
  ['Practice Test: Unit 4', 'Thu Dec 24', ST.todo, '0 of 20', '—', 'Start'],
];
// Grades rows: [title, due, warm, class, practice, exit, grade, status]
const GRADES = [
  ['Solving Two-Step Equations — Lesson 4', 'Dec 14', '100', '50', '—', 'opens', '38%', ST.prog],
  ['Slope from Two Points — Lesson 6', 'Dec 8', '80', '40', '0', 'closed', '22%', ST.pass('18 h')],
  ['Unit 3 Review: Linear Functions', 'Dec 10', '90', '75', '70', '40', '64%', ST.rec],
  ['Function Notation — Lesson 5', 'Dec 9', '100', '85', '80', '90', '86%', ST.graded],
  ['Intercepts and Zeros — Lesson 8', 'Dec 7', '60', '80', '75', '65', '72%', ST.recLocked],
  ['Writing Equations of Lines', 'Dec 4', '100', '95', '90', '95', '94%', ST.graded],
  ['Arithmetic Sequences — Lesson 3', 'Dec 4', '70', '60', '50', '70', '61%', chip('c-closed', '—', 'Closed')],
  ['Scatter Plots — Lesson 1', 'Dec 2', '—', '—', '—', '—', '0%', ST.missing],
  ['Domain and Range', 'Dec 1', '100', '100', '✓ Pass', '100', '100%', ST.graded],
  ['Literal Equations', 'Nov 30', '80', '90', '90', '85', '88%', ST.graded],
  ['Unit 3 Test', 'Dec 9', '', '', '', '', '68%', chip('c-prog', '◆', 'Retest Dec 16')],
  ['Solving Inequalities', 'Nov 25', '100', '90', '85', '80', '87%', ST.graded],
];

const sec = (v) => (v === '—' || v === '' ? `<span class="sec none">${v || ''}</span>` : v === 'opens' ? '<span class="sec none" title="Opens 2:35 PM">opens</span>' : v === 'closed' ? '<span class="sec none">closed</span>' : `<span class="sec">${v}</span>`);

// ---------- 1. HOME ----------
page({
  file: '01-home', title: 'Home', active: 'home',
  note: 'Home: everything one click away. Top-left of the bar is the one "up a level" place; on Home it shows the place name.',
  body: `
<div class="split" style="--aside:360px">
  <div class="grid">
    <section class="card" style="border-color:#e8c27a;background:#fffaf0" aria-labelledby="next">
      <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
        <div style="flex:1;min-width:240px">
          <div class="eyebrow" style="color:var(--warn)">Do this next</div>
          <h2 id="next" style="font-size:18px;margin:2px 0">Warm-Up is open: Graphing Linear Inequalities</h2>
          <div class="muted">Closes at 9:20 AM · <b style="color:var(--warn)">8:42 left</b> · 3 questions</div>
        </div>
        <button class="btn primary" style="height:44px;padding:0 22px">Start Warm-Up</button>
      </div>
    </section>
    <section class="card" aria-labelledby="todo">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px"><h2 id="todo" style="margin:0">To do this week</h2><span class="muted small lap">6 assignments</span><div class="grow" style="flex:1"></div><a class="btn sm lap" href="#">All assignments →</a></div>
      <table class="lap" aria-describedby="todo">
        <thead><tr><th>Assignment</th><th>Status</th><th>Done</th><th class="num">Grade so far</th><th></th></tr></thead>
        <tbody>${WORK.slice(0, 7).map((w) => `<tr><td class="t">${w[0]}</td><td>${w[2]}</td><td class="muted">${w[3]}</td><td class="num grade">${w[4]}</td><td class="row-actions"><button class="btn sm${w[5] === 'Continue' ? ' primary' : ''}">${w[5]}</button></td></tr>`).join('')}</tbody>
      </table>
      <div class="ph list">${WORK.slice(0, 5).map((w) => `<div class="li"><div class="grow"><div class="ttl">${w[0]}</div><div style="margin-top:3px">${w[2]}</div></div><button class="btn sm${w[5] === 'Continue' ? ' primary' : ''}">${w[5] === 'Open Recovery' ? 'Recovery' : w[5]}</button></div>`).join('')}<a class="btn sm" href="#" style="margin-top:8px">All 11 assignments →</a></div>
    </section>
  </div>
  <div class="grid">
    <section class="card" aria-labelledby="g">
      <div style="display:flex;align-items:baseline;gap:8px"><h2 id="g">My grade</h2><span class="muted small">Algebra I · 2nd marking period</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:6px 0 10px">
        <div><div class="big">81%</div><div class="small muted">MathMaster</div></div>
        <div><div class="big" style="color:var(--muted)">76</div><div class="small muted">Projected · <span class="src">TEAMS</span></div></div>
      </div>
      <a class="btn sm" href="#">See all grades →</a>
    </section>
    <section class="card" aria-labelledby="raise">
      <h2 id="raise">Ways to raise my grade</h2>
      <div class="list">
        <div class="li">${chip('c-pass', '⏰', 'Late Pass')}<div class="grow"><div class="ttl">Slope from Two Points is open</div><div class="small muted">18 h left · finish by Tue 8:00 PM</div></div></div>
        <div class="li">${chip('c-rec', '↻', 'Recovery')}<div class="grow"><div class="ttl">2 Recoveries open</div><div class="small muted">Can only raise your score</div></div></div>
        <div class="li">${chip('c-miss', '✕', 'Missing')}<div class="grow"><div class="ttl">1 missing assignment</div><div class="small muted">Counts as 0 until it is done</div></div></div>
      </div>
      <a class="btn sm" href="#" style="margin-top:6px">Open in Grades →</a>
    </section>
    <section class="card lap" aria-labelledby="p">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><h2 id="p">My Math Path this week</h2><span class="small muted">1 day left</span></div>
      <div class="meter" style="margin:8px 0 4px"><i style="width:50%"></i></div>
      <div class="small"><b>2 of 4</b> sessions · grade so far 50 / 100</div>
    </section>
  </div>
</div>`,
});

// ---------- 2. ASSIGNMENTS ----------
page({
  file: '02-assignments', title: 'Assignments', active: 'work',
  note: '44-px rows: 11 to-do assignments fit on a 1366×768 screen. Grades live in Grades; this list is "what can I work on".',
  body: `
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px">
  <div class="tabs" role="tablist" style="margin:0;border:0;flex:1">
    <button class="tab" role="tab" aria-selected="true">To do<span class="n">11</span></button>
    <button class="tab" role="tab" aria-selected="false">Upcoming<span class="n">1</span></button>
    <button class="tab" role="tab" aria-selected="false">Can reopen<span class="n">2</span></button>
    <button class="tab" role="tab" aria-selected="false">Done<span class="n">14</span></button>
  </div>
  <label class="pill lap" style="width:260px;color:var(--muted)">${I.search.replace('<svg', '<svg width="16" height="16"')}<span>Search assignments</span></label>
  <span class="pill lap">2nd marking period ▾</span>
</div>
<section class="card lap" style="padding:0 0 4px">
  <table>
    <thead><tr><th style="padding-left:16px">Assignment</th><th>Due</th><th>Status</th><th>Done</th><th class="num">Grade so far</th><th></th></tr></thead>
    <tbody>${[...WORK.slice(0, 8), ...MORE_TODO].map((w, i) => `<tr${i === 0 ? ' class="sel"' : ''}><td class="t" style="padding-left:16px">${w[0]}</td><td class="muted">${w[1]}</td><td>${w[2]}</td><td class="muted">${w[3]}</td><td class="num grade">${w[4]}</td><td class="row-actions">${w[5] ? `<button class="btn sm${i === 0 ? ' primary' : ''}${w[5] === 'Use a Late Pass' ? ' pass' : ''}">${w[5]}</button>` : ''} <button class="btn sm" aria-label="Open ${w[0]}">›</button></td></tr>`).join('')}</tbody>
  </table>
</section>
<div class="ph">
  <div class="pill" style="width:100%;margin-bottom:10px;color:var(--muted)">${I.search.replace('<svg', '<svg width="16" height="16"')} Search · 2nd marking period</div>
  <section class="card" style="padding:4px 12px"><div class="list">${WORK.slice(0, 9).map((w) => `<div class="li"><div class="grow"><div class="ttl">${w[0]}</div><div style="margin-top:3px;display:flex;gap:6px;align-items:center">${w[2]}<span class="small muted">${w[4] !== '—' ? w[4] : ''}</span></div></div><span aria-hidden="true" style="font-size:20px;color:var(--muted)">›</span></div>`).join('')}</div></section>
</div>`,
});

// ---------- 3. ONE ASSIGNMENT, OPENED TO ITS SECTIONS ----------
const SECTIONS = [
  ['Warm-Up', 'Done', chip('c-ok', '✓', 'Done'), '3 of 3', '100%', '15%', 'Review'],
  ['Classwork', 'In progress', ST.prog, '2 of 4', '50%', '35%', 'Continue'],
  ['Practice', 'Open', ST.todo, '0 of 6', '—', '35%', 'Start'],
  ['Exit ticket', 'Opens 2:35 PM', chip('c-todo', '🔒', 'Opens 2:35 PM'), '0 of 3', '—', '15%', ''],
];
page({
  file: '03-assignment', title: 'Solving Two-Step Equations — Lesson 4', active: 'work', up: 'Assignments',
  crumbs: ['Assignments', 'Solving Two-Step Equations — Lesson 4'],
  note: 'One page per assignment, reached from Home, Assignments or Grades. Its sections, grades and second chances in one place.',
  body: `
<div class="split">
  <div class="grid">
    <section class="card">
      <div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">
        <div style="flex:1;min-width:240px"><h1 style="font-size:20px">Solving Two-Step Equations — Lesson 4</h1>
        <div class="muted" style="margin-top:2px">Due <b>today 3:00 PM</b> · late work accepted until Fri Dec 18, 11:59 PM · 2nd marking period</div>
        <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${ST.soon('today 3:00 PM')}${ST.prog}</div></div>
        <button class="btn primary" style="height:44px;padding:0 20px">Continue Classwork Q3</button>
      </div>
    </section>
    <section class="card" style="padding:4px 0 4px">
      <div class="tabs" role="tablist" style="padding:0 12px;margin:0 0 4px"><button class="tab" role="tab" aria-selected="true">Sections</button><button class="tab" role="tab" aria-selected="false">My answers</button><button class="tab" role="tab" aria-selected="false">What changed<span class="n">1</span></button></div>
      <table class="lap">
        <thead><tr><th style="padding-left:16px">Section</th><th>Status</th><th>Answered</th><th class="num">Score</th><th class="num">Counts</th><th></th></tr></thead>
        <tbody>${SECTIONS.map((s, i) => `<tr${i === 1 ? ' class="sel"' : ''}><td class="t" style="padding-left:16px">${s[0]}</td><td>${s[2]}</td><td class="muted">${s[3]}</td><td class="num grade">${s[4]}</td><td class="num muted">${s[5]}</td><td class="row-actions">${s[6] ? `<button class="btn sm${s[6] === 'Continue' ? ' primary' : ''}">${s[6]}</button>` : '<span class="small muted">Your teacher opens it in class</span>'}</td></tr>`).join('')}</tbody>
      </table>
      <div class="ph list" style="padding:0 12px">${SECTIONS.map((s) => `<div class="li"><div class="grow"><div class="ttl">${s[0]} <span class="muted" style="font-weight:500">· counts ${s[5]}</span></div><div style="margin-top:3px;display:flex;gap:6px;align-items:center">${s[2]}<span class="small muted">${s[3]}</span></div></div><span class="grade">${s[4]}</span></div>`).join('')}</div>
    </section>
    <section class="card lap" style="display:flex;gap:16px;align-items:center">
      <div class="eyebrow">Tools</div><button class="btn sm">Export PDF</button><button class="btn sm">Practice this skill</button><button class="btn sm">Ask my teacher</button>
    </section>
  </div>
  <aside class="grid">
    <section class="card"><div class="eyebrow">Grade so far</div><div class="big" style="margin:4px 0">38%</div>
      <div class="small muted">Counts what you have answered. Unfinished sections count when the assignment closes.</div>
      <div class="kv small" style="margin-top:10px"><span>Google Classroom shows</span><b>38% · not final</b></div>
      <a class="btn sm" href="#" style="margin-top:10px">See it in Grades →</a></section>
    <section class="card"><h2>Second chances</h2><div class="small">When the Warm-Up or exit ticket closes, your teacher may open a <b>Recovery</b>: a second try with new questions. It shows here, and it can only raise your score.</div></section>
  </aside>
</div>`,
});

// ---------- 4. WORKING A QUESTION (normal) ----------
const questionBody = (fs) => `
<div style="display:grid;grid-template-columns:${fs ? '300px minmax(0,1fr) 200px' : '280px minmax(0,1fr) 190px'};gap:14px;align-items:start;${fs ? 'padding:14px 18px' : ''}" class="qgrid">
  <section class="card" aria-labelledby="task"><div class="eyebrow">Your task</div><h2 id="task" style="font-size:16px;margin:4px 0 8px">Solve for x. Show each step.</h2>
    <div style="font-size:26px;font-family:'Times New Roman',serif;text-align:center;padding:14px 0;background:var(--sunken);border-radius:8px">4x + 7 = 31</div>
    <div class="small muted" style="margin-top:10px">Put the same move on both sides. Each step you take is saved.</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn sm">📖 Vocabulary</button><button class="btn sm">🔊 Read aloud</button></div></section>
  <section class="card" style="min-height:${fs ? 560 : 470}px" aria-label="Work area">
    <div style="display:flex;justify-content:space-between;align-items:center"><div class="eyebrow">Step 2 of 3</div><span class="small muted">Step 1: subtracted 7 from both sides ✓</span></div>
    <div style="font-size:30px;font-family:'Times New Roman',serif;text-align:center;margin:26px 0 10px">4x = 24</div>
    <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn">+ Add</button><button class="btn">− Subtract</button><button class="btn">× Multiply</button><button class="btn focusring">÷ Divide</button></div>
    <div style="margin:22px auto 0;max-width:420px;border:2px solid var(--primary);border-radius:10px;padding:16px;text-align:center;font-size:26px;font-family:'Times New Roman',serif">÷ 4 &nbsp;&nbsp;|&nbsp;&nbsp; ÷ 4</div>
    <div class="small muted" style="text-align:center;margin-top:8px">Place ÷ 4 on the left side, then the right side.</div>
  </section>
  <aside class="grid" style="gap:8px" aria-label="Question tools">
    <button class="btn primary" style="height:44px">Submit · 1 of 3 tries</button>
    <button class="btn">↶ Undo</button><button class="btn">✎ Scratchpad</button><button class="btn">▦ Calculator</button><button class="btn">💡 Hint</button><button class="btn">⟲ Start over</button>
  </aside>
</div>`;
const qStrip = `<div class="card qstrip" style="padding:8px 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px"><span class="ph b">Classwork · Question 3 of 4</span>
  <div class="tabs" role="tablist" style="margin:0;border:0">${['Warm-Up ✓', 'Classwork 2/4', 'Practice', 'Exit ticket 🔒'].map((t, i) => `<button class="tab" role="tab" aria-selected="${i === 1}">${t}</button>`).join('')}</div>
  <div style="flex:1"></div>
  <span class="qnums" style="display:inline-flex;gap:6px;align-items:center"><span class="muted small">Question</span>${[1, 2, 3, 4].map((n) => `<button class="btn sm" style="width:36px;padding:0;${n === 3 ? 'background:var(--primary);color:#fff;border-color:var(--primary)' : ''}" aria-label="Question ${n}${n < 3 ? ', done' : ''}${n === 3 ? ', current' : ''}">${n < 3 ? '✓' : n}</button>`).join('')}</span>
  <button class="btn sm">‹ Prev</button><button class="btn sm">Next ›</button></div>`;
page({
  file: '04-work', title: 'Classwork · Question 3', active: 'work', up: 'Lesson 4',
  crumbs: ['Assignments', 'Solving Two-Step Equations — Lesson 4', 'Classwork Q3'],
  note: 'Working a question uses the full width: task | work | tools. Up a level stays top-left. ⛶ (top right) or F11 goes full screen.',
  work: true,
  body: qStrip + questionBody(false),
});

// ---------- 5. WORKING A QUESTION (full screen) ----------
page({
  file: '05-work-fullscreen', title: 'Classwork · Question 3 (full screen)', active: 'work', fullscreen: true, work: true,
  note: 'Full screen (browser Fullscreen API): the rail and browser bars go; a 48-px strip keeps Up, the question number, the timer, and Exit. Esc also exits.',
  body: `
<header class="top" style="height:48px">
  <button class="up" aria-label="Up to Lesson 4 (leaves full screen)">${I.back}<span>Lesson 4</span></button>
  <span class="crumbs"><b>Classwork · Question 3 of 4</b></span>
  <div class="grow"></div>
  <span class="pill live" role="status"><span aria-hidden="true">●</span> Warm-Up open · <b>8:42</b> left</span>
  <span class="saved">✓ Saved</span>
  <button class="btn sm">‹ Prev</button><button class="btn sm">Next ›</button>
  <button class="btn sm" aria-label="Exit full screen (Esc)">${I.exitfull.replace('<svg', '<svg width="16" height="16"')} Exit full screen</button>
</header>
<style>@media (max-width:760px){.qgrid{grid-template-columns:1fr!important;padding:10px!important}.top .pill.live{display:none}.top .crumbs{font-size:13px}.top .btn.sm{display:none}.top .btn.sm[aria-label^=Exit]{display:inline-flex}}</style>
${questionBody(true)}`,
});

// ---------- 6. GRADES OVERVIEW ----------
const gradesTable = (selected = -1, compact = false) => compact ? `
<table class="lap dense">
  <thead><tr><th style="padding-left:16px">Assignment</th><th class="num">Grade</th><th>Status</th></tr></thead>
  <tbody>${GRADES.map((g, i) => `<tr${i === selected ? ' class="sel"' : ''}><td class="t" style="padding-left:16px">${g[0]}</td><td class="num grade">${g[6]}</td><td>${g[7]}</td></tr>`).join('')}</tbody>
</table>` : `
<table class="lap dense">
  <thead><tr><th style="padding-left:16px">Assignment</th><th class="num">Warm-Up</th><th class="num">Classwork</th><th class="num">Practice</th><th class="num">Exit tkt</th><th class="num">Grade</th><th>Status</th></tr></thead>
  <tbody>${GRADES.map((g, i) => `<tr${i === selected ? ' class="sel"' : ''}><td class="t" style="padding-left:16px">${g[0]}</td><td class="num">${sec(g[2])}</td><td class="num">${sec(g[3])}</td><td class="num">${sec(g[4])}</td><td class="num">${sec(g[5])}</td><td class="num grade">${g[6]}</td><td>${g[7]}</td></tr>`).join('')}</tbody>
</table>`;
const gradesPhone = `<div class="ph small muted" style="padding:4px 0 2px">W Warm-Up · C Classwork · P Practice · E Exit ticket</div><div class="ph list">${GRADES.slice(0, 7).map((g) => `<div class="li"><div class="grow"><div class="ttl">${g[0]}</div><div class="small muted" style="margin:2px 0">W ${g[2] || '–'} · C ${g[3] || '–'} · P ${g[4] || '–'} · E ${g[5] || '–'}</div>${g[7]}</div><span class="grade" style="font-size:16px">${g[6]}</span></div>`).join('')}</div>`;
const summaryAside = `
<aside class="grid">
  <section class="card" aria-labelledby="sum"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 id="sum">Algebra I · 2nd marking period</h2></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px">
      <div><div class="big" style="font-size:28px">81%</div><div class="small muted">MathMaster</div></div>
      <div><div class="big" style="font-size:28px">78</div><div class="small muted">Report card <span class="src">TEAMS</span></div></div>
      <div><div class="big" style="font-size:28px;color:var(--muted)">76</div><div class="small muted">Projected <span class="src">TEAMS</span></div></div>
    </div>
    <div class="small muted" style="margin-top:6px">TEAMS checked Sun Dec 13, 9:00 PM · 11 graded · 1 missing</div>
    <a class="btn sm" href="#" style="margin-top:8px">How these are figured →</a></section>
  <section class="card" aria-labelledby="raise"><h2 id="raise">Raise my grade <span class="muted small">5</span></h2>
    <div class="list">
      <div class="li"><div class="grow"><div class="ttl">Slope from Two Points</div><div class="small b" style="color:var(--pass)">⏰ Late Pass open · 18 h left</div></div><button class="btn sm primary">Continue</button></div>
      <div class="li"><div class="grow"><div class="ttl">Unit 3 Review · Exit ticket</div><div class="small b" style="color:var(--rec)">↻ Recovery ready · up to +6</div></div><button class="btn sm">Start</button></div>
      <div class="li"><div class="grow"><div class="ttl">Intercepts · Warm-Up</div><div class="small b" style="color:var(--rec)">🔒 Recovery · 3 of 8 to unlock</div></div><button class="btn sm">Practice</button></div>
      <div class="li"><div class="grow"><div class="ttl">Scatter Plots</div><div class="small b" style="color:var(--bad)">✕ Missing · a pass can reopen it</div></div><button class="btn sm pass">Use pass</button></div>
    </div><a class="btn sm" href="#" style="margin-top:4px">See all 5 →</a></section>
</aside>`;
page({
  file: '06-grades', title: 'Grades', active: 'grades',
  note: 'Every grade with its section scores, 12 to a screen. Right: the three numbers (MathMaster, report card, projected, each with its source) and every way to raise them.',
  body: `
<div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="true">All<span class="n">22</span></button><button class="tab" role="tab" aria-selected="false">Raise my grade<span class="n">5</span></button><button class="tab" role="tab" aria-selected="false">Missing<span class="n">1</span></button><button class="tab" role="tab" aria-selected="false">Report card (TEAMS)</button><button class="tab" role="tab" aria-selected="false">Late Passes<span class="n">2</span></button><button class="tab lap" role="tab" aria-selected="false">Past marking periods</button></div>
<div class="split" style="--aside:310px">
  <div class="grid"><section class="card" style="padding:0 0 4px">${gradesTable()}<div class="ph" style="padding:6px 12px">${gradesPhone}</div></section></div>
  ${summaryAside}
</div>
<style>@media (max-width:760px){.tabs{overflow-x:auto;white-space:nowrap}.split aside{order:-1}.split aside section:nth-child(2) .li:nth-child(n+3){display:none}}</style>`,
});

// ---------- 7. ONE ASSIGNMENT'S GRADE, WITH ITS SECTIONS ----------
page({
  file: '07-grade-detail', title: 'Grade: Unit 3 Review', active: 'grades', up: 'Grades',
  crumbs: ['Grades', 'Unit 3 Review: Linear Functions'],
  note: 'Clicking a grade opens this panel beside the list (laptop) or as its own page (phone). Same Up place.',
  body: `
<div class="split" style="--aside:520px">
  <section class="card lap" style="padding:0 0 4px">${gradesTable(2, true)}</section>
  <aside class="grid">
    <section class="card" aria-labelledby="gd">
      <div class="eyebrow">Recorded grade · closed Dec 10</div>
      <h1 id="gd" style="font-size:18px;margin:2px 0 6px">Unit 3 Review: Linear Functions</h1>
      <div style="display:flex;align-items:baseline;gap:10px"><span class="big">64%</span>${ST.rec}</div>
      <table style="margin-top:10px">
        <thead><tr><th>Section</th><th class="num">Score</th><th class="num">Counts</th><th class="num">Answered</th></tr></thead>
        <tbody>
          <tr><td class="b">Warm-Up</td><td class="num grade">90%</td><td class="num muted">15%</td><td class="num muted">3 of 3</td></tr>
          <tr><td class="b">Classwork</td><td class="num grade">75%</td><td class="num muted">35%</td><td class="num muted">4 of 4</td></tr>
          <tr><td class="b">Practice</td><td class="num grade">70%</td><td class="num muted">35%</td><td class="num muted">6 of 6</td></tr>
          <tr><td class="b">Exit ticket</td><td class="num grade">40%</td><td class="num muted">15%</td><td class="num muted">3 of 3</td></tr>
        </tbody>
      </table>
      <div class="card" style="margin-top:12px;background:var(--rec-bg);border-color:#9fd2db">
        <div class="b" style="color:var(--rec)">↻ Exit ticket Recovery is ready</div>
        <div class="small" style="margin:4px 0 8px">Fresh questions on the same skills. Open until Sat Dec 19, 11:59 PM. It can only raise your score: up to <b>+6</b> on this assignment.</div>
        <button class="btn primary sm">Start Recovery</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn sm">My answers and solutions</button><button class="btn sm">Open the assignment</button><button class="btn sm">Try again (no credit)</button></div>
      <div class="small muted" style="margin-top:10px">In TEAMS: <b>64</b> (Daily) · sent Dec 11. Google Classroom shows 64% (final).</div>
    </section>
  </aside>
</div>`,
});

// ---------- 8. RECOVERY ----------
page({
  file: '08-recovery', title: 'Recovery', active: 'grades', up: 'Grades',
  crumbs: ['Grades', 'Raise my grade', 'Recovery'],
  note: 'Recovery is a filter of Grades ("Raise my grade"), not a separate place. Each one is a row with its meter, deadline and one button.',
  body: `
<div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="false">All</button><button class="tab" role="tab" aria-selected="true">Raise my grade<span class="n">5</span></button><button class="tab" role="tab" aria-selected="false">Missing<span class="n">1</span></button><button class="tab lap" role="tab" aria-selected="false">Report card (TEAMS)</button><button class="tab lap" role="tab" aria-selected="false">Late Passes<span class="n">2</span></button></div>
<div class="split">
  <div class="grid">
    <section class="card" style="padding:4px 0">
      <div style="padding:8px 16px 4px"><h2>Recovery: a second try with new questions</h2><div class="small muted">A Recovery can only raise your score.</div></div>
      <table class="lap">
        <thead><tr><th style="padding-left:16px">Assignment · section</th><th>State</th><th style="width:180px">To unlock</th><th>Open until</th><th class="num">Could add</th><th></th></tr></thead>
        <tbody>
          <tr class="sel"><td class="t" style="padding-left:16px">Unit 3 Review · Exit ticket</td><td>${chip('c-rec', '↻', 'Ready')}</td><td class="small">Unlocked</td><td class="muted">Sat Dec 19</td><td class="num b">up to +6</td><td class="row-actions"><button class="btn sm primary">Start</button></td></tr>
          <tr><td class="t" style="padding-left:16px">Intercepts and Zeros · Warm-Up</td><td>${chip('c-todo', '🔒', 'Locked')}</td><td><div class="meter"><i style="width:37%"></i></div><div class="small muted">3 of 8 practice right</div></td><td class="muted">Fri Dec 18</td><td class="num b">up to +4</td><td class="row-actions"><button class="btn sm">Practice</button></td></tr>
          <tr><td class="t" style="padding-left:16px">Function Notation · Exit ticket</td><td>${chip('c-prog', '▸', 'In progress')}</td><td class="small">2 of 4 saved</td><td class="muted">Thu Dec 17</td><td class="num b">up to +2</td><td class="row-actions"><button class="btn sm">Continue</button></td></tr>
          <tr><td class="t" style="padding-left:16px">Literal Equations · Warm-Up</td><td>${chip('c-ok', '✓', 'Complete')}</td><td class="small">80% → 95%</td><td class="muted">—</td><td class="num muted">+2 added</td><td></td></tr>
        </tbody>
      </table>
      <div class="ph list" style="padding:0 12px">
        <div class="li"><div class="grow"><div class="ttl">Unit 3 Review · Exit ticket</div><div style="margin-top:3px">${chip('c-rec', '↻', 'Ready')} <span class="small muted">until Sat · up to +6</span></div></div><button class="btn sm primary">Start</button></div>
        <div class="li"><div class="grow"><div class="ttl">Intercepts · Warm-Up</div><div class="meter" style="margin:6px 0 2px"><i style="width:37%"></i></div><div class="small muted">🔒 3 of 8 practice right to unlock</div></div><button class="btn sm">Practice</button></div>
        <div class="li"><div class="grow"><div class="ttl">Function Notation · Exit ticket</div><div style="margin-top:3px">${chip('c-prog', '▸', 'In progress')} <span class="small muted">2 of 4 saved</span></div></div><button class="btn sm">Continue</button></div>
      </div>
    </section>
    <section class="card lap" style="padding:4px 0">
      <h2 style="padding:8px 16px 4px">Other ways</h2>
      <table><tbody>
        <tr><td class="t" style="padding-left:16px">Slope from Two Points — Lesson 6</td><td>${ST.pass('18 h')}</td><td class="small muted">Reopened with a Late Pass</td><td class="row-actions"><button class="btn sm primary">Continue</button></td></tr>
        <tr><td class="t" style="padding-left:16px">Scatter Plots — Lesson 1</td><td>${ST.missing}</td><td class="small muted">A Late Pass can reopen it</td><td class="row-actions"><button class="btn sm pass">Use a Late Pass</button></td></tr>
        <tr><td class="t" style="padding-left:16px">Unit 3 Test</td><td>${chip('c-prog', '◆', 'Retest')}</td><td class="small muted">Corrections 1 of 3, then the retest Dec 16</td><td class="row-actions"><button class="btn sm">Continue</button></td></tr>
      </tbody></table>
    </section>
  </div>
  <aside class="grid lap">
    <section class="card"><h2>Unit 3 Review · Exit ticket Recovery</h2>
      <div class="kv small" style="margin:6px 0 10px"><span>Original</span><b>40%</b><span>Recovery</span><b>—</b><span>Counts</span><b>the higher one</b></div>
      <div class="small">5 fresh questions on the same skills. Save each answer, then submit. You can stop and come back.</div>
      <button class="btn primary" style="margin-top:10px;width:100%">Start Recovery</button></section>
  </aside>
</div>`,
});

// ---------- 9. LATE PASS ----------
page({
  file: '09-late-pass', title: 'Late Passes', active: 'grades', up: 'Grades',
  crumbs: ['Grades', 'Late Passes'],
  note: 'What is open on a Late Pass, how long is left, what a pass could reopen, and the confirm step, in one place.',
  extraHead: '<style>.scrim{position:fixed;inset:0;background:rgba(15,20,25,.45);z-index:10;display:grid;place-items:center;padding:16px}.dlg{background:#fff;border-radius:14px;max-width:520px;width:100%;padding:20px 22px;box-shadow:0 12px 40px rgba(0,0,0,.25)}</style>',
  body: `
<div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="false">All</button><button class="tab" role="tab" aria-selected="false">Raise my grade<span class="n">5</span></button><button class="tab lap" role="tab" aria-selected="false">Missing<span class="n">1</span></button><button class="tab lap" role="tab" aria-selected="false">Report card (TEAMS)</button><button class="tab" role="tab" aria-selected="true">Late Passes<span class="n">2</span></button></div>
<div class="split">
  <div class="grid">
    <section class="card"><div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><div><div class="big">2</div><div class="small muted">Late Passes left</div></div><div class="small" style="flex:1;min-width:220px">A Late Pass reopens closed Classwork and Practice for 24 hours. Finish in time and it counts as on time. <b>They end Tue Dec 22.</b></div></div></section>
    <section class="card" style="padding:4px 0"><h2 style="padding:8px 16px 4px">Open on a Late Pass now</h2>
      <div class="list" style="padding:0 16px"><div class="li">${ST.pass('18 h')}<div class="grow"><div class="ttl">Slope from Two Points — Lesson 6</div><div class="small muted">Finish by Tue 8:00 PM · Classwork 2 of 4, Practice 0 of 5</div></div><button class="btn sm primary">Continue</button></div></div></section>
    <section class="card" style="padding:4px 0"><h2 style="padding:8px 16px 4px">Closed work a pass can reopen</h2>
      <div class="list" style="padding:0 16px">
        <div class="li">${ST.missing}<div class="grow"><div class="ttl">Scatter Plots — Lesson 1</div><div class="small muted">Was due Dec 2 · could add up to +5 to your average</div></div><button class="btn sm pass">Use a Late Pass</button></div>
        <div class="li">${ST.closed}<div class="grow"><div class="ttl">Arithmetic Sequences — Lesson 3</div><div class="small muted">Was due Dec 4 · 61% now</div></div><button class="btn sm pass">Use a Late Pass</button></div>
      </div>
      <details style="padding:6px 16px 10px"><summary class="small b" style="color:var(--primary-text)">Why isn't my assignment here?</summary></details></section>
  </div>
  <aside class="grid lap"><section class="card"><h2>Where Late Passes come from</h2><div class="small">From your teacher. Each one can be used once. If you look at the solutions for closed work, or practice on it, a pass can no longer reopen it.</div></section></aside>
</div>
<div class="scrim" role="presentation"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dt">
  <h2 id="dt" style="font-size:18px">Reopen Scatter Plots — Lesson 1 until Tue 8:00 PM?</h2>
  <p style="margin:8px 0"><b>Uses 1 Late Pass.</b> You will have 1 left.</p>
  <ul style="margin:0 0 10px;padding-left:20px"><li>Classwork and Practice open. The Warm-Up and exit ticket stay closed.</li><li>Finish by Tue 8:00 PM and it counts as on time.</li><li>What you already did is kept. Your grade can only go up.</li></ul>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pass focusring" style="height:44px">Use my Late Pass</button><button class="btn" style="height:44px">Not now</button></div>
</div></div>`,
});

// ---------- 10. PROJECTED GRADE ----------
page({
  file: '10-projected', title: 'Report card grade', active: 'grades', up: 'Grades',
  crumbs: ['Grades', 'Report card (TEAMS)'],
  note: 'Each number says where it comes from. "TEAMS" becomes "Skyward" for a district on Skyward; the layout does not change.',
  body: `
<div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="false">All</button><button class="tab" role="tab" aria-selected="false">Raise my grade<span class="n">5</span></button><button class="tab lap" role="tab" aria-selected="false">Missing<span class="n">1</span></button><button class="tab" role="tab" aria-selected="true">Report card (TEAMS)</button><button class="tab lap" role="tab" aria-selected="false">Late Passes<span class="n">2</span></button></div>
<div class="split" style="--aside:380px">
  <div class="grid">
    <section class="card"><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">
      <div><div class="eyebrow">Report card average</div><div class="big">78</div><div class="small"><span class="src">From TEAMS</span> checked Sun 9:00 PM</div></div>
      <div><div class="eyebrow">Projected</div><div class="big" style="color:var(--muted)">76</div><div class="small"><span class="src">Estimate</span> not your grade</div></div>
      <div><div class="eyebrow">Best you can still reach</div><div class="big" style="color:var(--ok)">84</div><div class="small">if you finish every open step</div></div></div>
      <p class="small muted" style="margin:10px 0 0">Projected counts missing work as 0 and adds MathMaster grades that are not in TEAMS yet. Changes your teacher makes in TEAMS can make it different. <a href="#" style="color:var(--primary-text)">Check again</a></p></section>
    <section class="card" style="padding:4px 0"><div style="display:flex;align-items:center;gap:8px;padding:8px 16px 4px"><h2 style="margin:0">In TEAMS</h2><span class="muted small">biggest effect first</span><div style="flex:1"></div><span class="pill lap">All TEAMS grades · 8 ▾</span></div>
      <table class="lap"><thead><tr><th style="padding-left:16px">Grade</th><th>Type</th><th class="num">Score</th><th>Status</th><th class="num">Effect</th><th></th></tr></thead><tbody>
        <tr><td class="t" style="padding-left:16px">Scatter Plots — Lesson 1</td><td class="muted">Daily</td><td class="num grade">—</td><td>${ST.missing}</td><td class="num b" style="color:var(--bad)">−5</td><td class="row-actions"><button class="btn sm pass">Use a Late Pass</button></td></tr>
        <tr><td class="t" style="padding-left:16px">Unit 3 Test</td><td class="muted">Test</td><td class="num grade">68</td><td>${chip('c-prog', '◆', 'Retest Dec 16')}</td><td class="num b" style="color:var(--bad)">−4</td><td class="row-actions"><button class="btn sm">Open</button></td></tr>
        <tr><td class="t" style="padding-left:16px">Unit 3 Review: Linear Functions</td><td class="muted">Daily</td><td class="num grade">64</td><td>${ST.rec}</td><td class="num b" style="color:var(--bad)">−2</td><td class="row-actions"><button class="btn sm">Start Recovery</button></td></tr>
        <tr><td class="t" style="padding-left:16px">Arithmetic Sequences — Lesson 3</td><td class="muted">Daily</td><td class="num grade">61</td><td>${chip('c-closed', '—', 'Closed')}</td><td class="num b" style="color:var(--bad)">−2</td><td class="row-actions"><button class="btn sm pass">Use a Late Pass</button></td></tr>
        <tr><td class="t" style="padding-left:16px">Solving Two-Step Equations — Lesson 4</td><td class="muted">Daily</td><td class="num grade">—</td><td>${chip('c-todo', '○', 'Not in TEAMS yet')}</td><td class="num muted">—</td><td class="row-actions"><button class="btn sm">Open</button></td></tr>
      </tbody></table>
      <div class="ph list" style="padding:0 12px">
        <div class="li"><div class="grow"><div class="ttl">Scatter Plots</div><div style="margin-top:3px">${ST.missing} <b class="small" style="color:var(--bad)">−5</b></div></div><button class="btn sm pass">Use pass</button></div>
        <div class="li"><div class="grow"><div class="ttl">Unit 3 Test · 68</div><div style="margin-top:3px">${chip('c-prog', '◆', 'Retest Dec 16')} <b class="small" style="color:var(--bad)">−4</b></div></div><button class="btn sm">Open</button></div>
        <div class="li"><div class="grow"><div class="ttl">Unit 3 Review · 64</div><div style="margin-top:3px">${ST.rec} <b class="small" style="color:var(--bad)">−2</b></div></div><button class="btn sm">Start</button></div>
      </div></section>
  </div>
  <aside class="grid lap">
    <section class="card"><h2>What if I earn…</h2><div class="small muted" style="margin-bottom:8px">Pretend scores. Nothing is saved or sent.</div>
      <div class="kv small"><span>Scatter Plots</span><b>90</b><span>Unit 3 Test retest</span><b>80</b></div>
      <div style="margin-top:10px" class="small">Pretend average: <b style="font-size:18px">83</b></div>
      <button class="btn sm" style="margin-top:8px">Clear</button></section>
    <section class="card"><h2>Lock it in</h2><div class="small">2 MathMaster grades are ready to send to TEAMS when your teacher sends grades.</div></section>
  </aside>
</div>`,
});

console.log('wrote', fs.readdirSync(OUT).length, 'mock-ups to', OUT);
