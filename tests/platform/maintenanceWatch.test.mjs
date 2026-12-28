// WHEN THE NOTICE AND THE CLOSED SCREEN COME AND GO (src/platform/maintenance/maintenanceWatch.js;
// docs/plans/2026-12-28-maintenance-mode.md). A made-up server clock, a device clock that may be wrong, and made-up
// timers. The screen itself is in tests/browser/maintenanceNotice.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { ASK_AGAIN_MS, ASK_WHILE_CLOSED_MS, ASK_WITHIN_MS, createMaintenanceWatch } from '../../src/platform/maintenance/maintenanceWatch.js';
import { SHOW_MAINTENANCE } from '../../src/platform/maintenance/maintenanceSwitch.js';
import { maintenanceStateOf } from '../../functions/shared/maintenance.mjs';

const MIN = 60_000;
const HOUR = 60 * MIN;
const CLOSES = Date.parse('2027-01-14T04:30:00Z');
const REOPENS = CLOSES + 2 * HOUR;
const at = (ms) => ({ toMillis: () => ms });
const flagOf = (more = {}) => ({ closed: true, kind: 'release', setAt: at(CLOSES - 25 * HOUR), noticeFrom: at(CLOSES - 25 * HOUR), closesAt: at(CLOSES), reopensAt: at(REOPENS), confirmedAt: at(CLOSES - 5 * MIN), ...more });

/** A page: `startsAt` the server's time, `wrongBy` the device's error. `server.flag` is what the server believes. */
const page = ({ startsAt, wrongBy = 0, random = 0.5, letIn = false, sameServer = null, answerTakes = 0 }) => {
  let real = startsAt;
  const timers = new Map();
  let ids = 0;
  const seen = { views: [], asked: [], wakes: 0, told: 0 };
  const server = sameServer ?? { flag: null, down: false };
  const watch = createMaintenanceWatch({
    ask: async () => {
      seen.asked.push(real);
      if (seen.asked.length > 2000) return new Promise(() => {}); // a rush ends here, and the count says so
      if (server.down) {
        await new Promise((resolve) => { setImmediate(resolve); });
        throw new Error('unavailable');
      }
      const state = maintenanceStateOf(server.flag, real);
      const status = { ...state, serverNowMs: real, letIn: state.phase !== 'closed' || letIn };
      real += answerTakes;
      return status;
    },
    onView: (view) => { if (seen.views.at(-1)?.show !== view.show) seen.views.push({ ...view, at: real }); seen.last = view; seen.told += 1; },
    clock: () => real + wrongBy,
    random: () => random,
    setTimer: (work, ms) => { ids += 1; timers.set(ids, { work, at: real + ms }); return ids; },
    clearTimer: (id) => timers.delete(id),
  });
  const settle = async () => {
    for (let i = 0; i < 6; i += 1) await new Promise((resolve) => { setImmediate(resolve); });
  };
  const until = async (ms) => {
    await settle();
    for (;;) {
      const next = [...timers.entries()].sort((a, b) => a[1].at - b[1].at)[0];
      if (!next || next[1].at > ms) break;
      timers.delete(next[0]);
      real = Math.max(real, next[1].at);
      seen.wakes += 1;
      assert.ok(seen.wakes < 5000, 'the timers run away');
      next[1].work();
      await settle();
    }
    real = ms;
  };
  const record = async (data, { believed = data } = {}) => { server.flag = believed; watch.flagChanged(data); await settle(); };
  return { watch, server, seen, until, record, timers, show: () => seen.last.show };
};

test('nothing is asked, shown or timed while there is no closing', async () => {
  const it = page({ startsAt: CLOSES });
  await it.record(null);
  await it.record({ closed: true, kind: 'release', closesAt: 'tomorrow' });
  await it.until(CLOSES + 5 * HOUR);
  assert.equal(it.show(), 'nothing');
  assert.deepEqual([it.seen.asked.length, it.timers.size], [0, 0]);
});

test('asked just before the closing and answered just after: it closes at once, not at the next asking', async () => {
  const it = page({ startsAt: CLOSES - 40, answerTakes: 100, random: 0 });
  await it.record(flagOf());
  assert.equal(it.show(), 'closed');
  await it.until(CLOSES + 1000);
  assert.equal(it.show(), 'closed', 'and the server, asked again, says so too');
  // A server that says there is no closing at all is still believed over the record.
  const other = page({ startsAt: CLOSES - 40, answerTakes: 100, random: 0 });
  await other.record(flagOf(), { believed: null });
  assert.equal(other.show(), 'nothing');
});

test('the notice, the closed screen at the server\'s time, and gone once the server says open: with the device\'s clock right, slow and fast', async () => {
  for (const wrongBy of [0, -40 * MIN, 40 * MIN]) {
    const it = page({ startsAt: CLOSES - 3 * HOUR, wrongBy });
    await it.record(flagOf());
    assert.equal(it.show(), 'notice', `${wrongBy}`);
    await it.until(CLOSES - 1);
    assert.equal(it.show(), 'notice');
    assert.equal(it.seen.last.state.phase, 'last-call', 'the last 15 minutes, by the server');
    await it.until(CLOSES + 100);
    assert.equal(it.show(), 'closed', `closed at the server's time, device wrong by ${wrongBy}`);
    await it.until(REOPENS - 1);
    assert.equal(it.show(), 'closed');
    await it.until(REOPENS + ASK_WITHIN_MS.opening + 1000);
    assert.equal(it.show(), 'nothing');
    const gone = it.seen.views.at(-1).at;
    assert.ok(gone > REOPENS && it.seen.asked.includes(gone), 'only on the server\'s word');
    assert.equal(it.timers.size, 0, 'and it stops looking');
  }
});

test('a page opened while closed shows the closed screen at once; somebody let in sees a line instead', async () => {
  const it = page({ startsAt: CLOSES + HOUR });
  await it.record(flagOf());
  await it.until(CLOSES + HOUR + 1);
  assert.equal(it.show(), 'closed');
  assert.deepEqual(it.seen.asked, [CLOSES + HOUR], 'asked at once');
  const admin = page({ startsAt: CLOSES + HOUR, letIn: true });
  await admin.record(flagOf());
  await admin.until(CLOSES + HOUR + 1);
  assert.deepEqual(admin.seen.views.map(({ show }) => show), ['nothing', 'let-in'], 'never the closed screen first');
});

test('it fails open: no answer ever, or a server that is not closed, shows no closed screen', async () => {
  const silent = page({ startsAt: CLOSES - HOUR });
  silent.server.down = true;
  await silent.record(flagOf());
  await silent.until(CLOSES + 10 * MIN);
  assert.equal(silent.show(), 'nothing');
  assert.ok(silent.seen.asked.length > 2, 'it keeps asking');
  silent.server.down = false;
  await silent.until(CLOSES + 12 * MIN);
  assert.equal(silent.show(), 'closed', 'once it answers');
  // holdWhileClosed off on the server: it says open, whatever the record says.
  const off = page({ startsAt: CLOSES + MIN });
  await off.record(flagOf(), { believed: null });
  await off.until(CLOSES + 30 * MIN);
  assert.ok(off.seen.views.every(({ show }) => show === 'nothing'), 'never shown');
  assert.ok(off.seen.asked.length <= 1 + (29 * MIN) / ASK_AGAIN_MS, 'and not asked in a rush');
});

test('while closed, no answer keeps the screen; opened by hand it goes; an old record put back by a restore does not open it', async () => {
  const it = page({ startsAt: CLOSES + 10 * MIN });
  await it.record(flagOf({ kind: 'data' }));
  await it.until(CLOSES + 21 * MIN);
  const [ours, old] = [it.server.flag, flagOf({ kind: 'data', setAt: at(CLOSES - 900 * HOUR), noticeFrom: at(CLOSES - 900 * HOUR), closesAt: at(CLOSES - 800 * HOUR), reopensAt: at(CLOSES - 799 * HOUR), confirmedAt: at(CLOSES - 800 * HOUR) })];
  const asked = it.seen.asked.length;
  await it.record(old, { believed: ours });
  await it.until(CLOSES + 22 * MIN);
  assert.equal(it.show(), 'closed', 'an older closing is not believed');
  assert.equal(it.seen.asked.length, asked, 'nor even asked about');
  await it.record(null, { believed: ours });
  await it.until(CLOSES + 24 * MIN);
  assert.equal(it.show(), 'closed', 'the record is gone, but the server says closed');
  it.server.down = true;
  await it.until(CLOSES + 40 * MIN);
  assert.equal(it.show(), 'closed');
  Object.assign(it.server, { down: false, flag: null });
  await it.until(CLOSES + 41 * MIN);
  assert.equal(it.show(), 'nothing', 'opened by hand');
});

test('no answer is never asked again in a rush: before a closing, during it, and after it was opened by hand', async () => {
  const most = (minutes) => 2 + (minutes * MIN) / ASK_AGAIN_MS;
  for (const random of [0, 0.5]) {
    const announced = page({ startsAt: CLOSES - HOUR, random });
    announced.server.down = true;
    await announced.record(flagOf());
    await announced.until(CLOSES - 50 * MIN);
    assert.ok(announced.seen.asked.length <= most(10), `${announced.seen.asked.length} asks in 10 minutes, announced`);
    // Opened while closed, with a server that has never answered.
    const during = page({ startsAt: CLOSES + MIN, random });
    during.server.down = true;
    await during.record(flagOf());
    await during.until(CLOSES + 11 * MIN);
    assert.ok(during.seen.asked.length > 2 && during.seen.asked.length <= most(10), `${during.seen.asked.length} asks in 10 minutes, closed`);
    // The record is gone, and the server does not answer yet.
    const after = page({ startsAt: CLOSES + MIN, random });
    await after.record(flagOf({ kind: 'data' }));
    await after.until(CLOSES + 2 * MIN);
    after.server.down = true;
    after.seen.asked.length = 0;
    await after.record(null);
    await after.until(CLOSES + 12 * MIN);
    assert.ok(after.seen.asked.length > 2 && after.seen.asked.length <= most(10), `${after.seen.asked.length} asks in 10 minutes, record gone`);
  }
  // After a closing that nobody answered about, the next one is asked about as usual.
  const later = page({ startsAt: CLOSES - 5 * MIN });
  later.server.down = true;
  await later.record(flagOf());
  await later.until(CLOSES + 3 * HOUR);
  later.server.down = false;
  const again = CLOSES + 48 * HOUR;
  await later.record(flagOf({ setAt: at(CLOSES + 3 * HOUR), noticeFrom: at(CLOSES + 3 * HOUR), closesAt: at(again), reopensAt: at(again + HOUR), confirmedAt: at(again - MIN) }));
  await later.until(again + 5 * MIN);
  assert.equal(later.show(), 'closed');
});

test('a server that never answers again: the closed screen goes once the closing\'s own last moment has passed, not before', async () => {
  for (const [kind, last] of [['release', REOPENS], ['data', CLOSES + 12 * HOUR]]) {
    for (const recordGone of [false, true]) {
      const it = page({ startsAt: CLOSES + MIN });
      await it.record(flagOf({ kind }));
      await it.until(CLOSES + 10 * MIN);
      it.server.down = true;
      if (recordGone) await it.record(null);
      await it.until(last - 1);
      assert.equal(it.show(), 'closed', `${kind}, until its last moment`);
      await it.until(last + 6 * MIN);
      assert.equal(it.show(), 'nothing', `${kind}, record gone: ${recordGone}`);
    }
  }
  // Made longer while the server is silent: the record's later time counts.
  for (const letIn of [false, true]) {
    const longer = page({ startsAt: CLOSES + MIN, letIn });
    await longer.record(flagOf());
    await longer.until(CLOSES + 10 * MIN);
    longer.server.down = true;
    await longer.record(flagOf({ reopensAt: at(REOPENS + HOUR) }));
    await longer.until(REOPENS + 30 * MIN);
    assert.equal(longer.show(), letIn ? 'let-in' : 'closed');
    await longer.until(REOPENS + HOUR + 6 * MIN);
    assert.equal(longer.show(), 'nothing');
  }
});

test('work on records that runs late: still closed after the return time, and it says it is late', async () => {
  const it = page({ startsAt: CLOSES + MIN });
  await it.record(flagOf({ kind: 'data' }));
  await it.until(REOPENS - MIN);
  assert.equal(it.seen.last.state.overdue, false);
  await it.until(REOPENS + 5 * MIN);
  assert.deepEqual([it.show(), it.seen.last.state.overdue], ['closed', true]);
  await it.until(CLOSES + 12 * HOUR + 10 * MIN);
  assert.equal(it.show(), 'nothing', 'and opens by itself after 12 hours');
});

test('many pages do not arrive together, and an open page asks seldom while closed', async () => {
  const opened = [];
  for (const random of [0, 0.25, 0.5, 0.75, 0.999]) {
    const it = page({ startsAt: CLOSES - 10 * MIN, random });
    await it.record(flagOf());
    await it.until(REOPENS + 2 * MIN);
    opened.push(it.seen.asked.find((ms) => ms >= REOPENS) - REOPENS);
    const whileClosed = it.seen.asked.filter((ms) => ms > CLOSES + MIN && ms < REOPENS).length;
    assert.ok(whileClosed <= (2 * HOUR) / ASK_WHILE_CLOSED_MS, `${whileClosed} asks in 2 hours`);
  }
  assert.ok(new Set(opened).size >= 4 && Math.max(...opened) - Math.min(...opened) > ASK_WITHIN_MS.opening / 2, `asked at ${opened}`);
});

test('stopped (signed out), it never speaks again', async () => {
  const it = page({ startsAt: CLOSES - MIN });
  await it.record(flagOf());
  it.watch.stop();
  const { told } = it.seen;
  it.watch.look();
  await it.until(CLOSES + HOUR);
  assert.deepEqual([it.timers.size, it.seen.told], [0, told]);
});

test('it is off as shipped, and the build leaves it out: the screen is reached only inside the switch', () => {
  assert.equal(SHOW_MAINTENANCE, false);
  const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
  assert.match(read('vite.config.js'), /'globalThis\.__SHOW_MAINTENANCE__': JSON\.stringify\(SHOW_MAINTENANCE\)/);
  const app = read('src/App.jsx');
  assert.equal(app.match(/Closing\.jsx/g).length, 1);
  assert.match(app, /\nif \(globalThis\.__SHOW_MAINTENANCE__\) import\('\.\/app\/shell\/Closing\.jsx'\)\.catch\(\(\) => \{\}\);\n/);
});
