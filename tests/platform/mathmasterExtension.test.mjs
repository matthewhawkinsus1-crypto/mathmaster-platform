// The MathMaster Chrome extension (extensions/mathmaster): the TEAMS sync,
// by hand and on a timer, and the SchoolStatus family messages, in one.
//
// The owner's choices (2026-11-28): sync every 30 minutes from 6 am to 10 pm,
// in the background, with Chrome open on MathMaster and TEAMS; replace the
// TEAMS Sync extension after a live check. Pinned here: the timer's hours
// and times, when a run is skipped (never under the teacher's hands), that a
// timed run only applies what MathMaster published, and that the TEAMS code
// is the very code the live-checked extension runs until that one is retired.

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import {
  TEAMS_TIMER, describeRun, nextSyncAt, runTimedTeamsSync, skipReason, whyNotTeams, withinSyncHours,
} from '../../extensions/mathmaster/lib/teams/schedule.js';

const read = (file) => readFileSync(file, 'utf8');
const at = (iso) => Date.parse(iso);

test('it syncs from 6 am to 10 pm Central, across daylight saving', () => {
  // November: Central Standard Time, UTC-6.
  assert.equal(withinSyncHours(at('2026-11-30T11:59:00Z')), false, '5:59 am');
  assert.equal(withinSyncHours(at('2026-11-30T12:00:00Z')), true, '6:00 am');
  assert.equal(withinSyncHours(at('2026-12-01T03:59:00Z')), true, '9:59 pm');
  assert.equal(withinSyncHours(at('2026-12-01T04:00:00Z')), false, '10:00 pm');
  // July: Central Daylight Time, UTC-5.
  assert.equal(withinSyncHours(at('2026-07-15T10:59:00Z')), false, '5:59 am CDT');
  assert.equal(withinSyncHours(at('2026-07-15T11:00:00Z')), true, '6:00 am CDT');
  assert.equal(withinSyncHours(at('2026-07-16T02:59:00Z')), true, '9:59 pm CDT');
  assert.equal(withinSyncHours(at('2026-07-16T03:00:00Z')), false, '10:00 pm CDT');
});

test('runs fall five minutes after each of MathMaster\'s publishes, every 30 minutes', () => {
  assert.equal(TEAMS_TIMER.periodMinutes, 30);
  assert.equal(nextSyncAt(at('2026-11-30T12:00:00Z')), at('2026-11-30T12:05:00Z'));
  assert.equal(nextSyncAt(at('2026-11-30T12:05:00Z')), at('2026-11-30T12:35:00Z'), 'strictly after');
  assert.equal(nextSyncAt(at('2026-11-30T12:31:00Z')), at('2026-11-30T12:35:00Z'));
  assert.equal(nextSyncAt(at('2026-11-30T12:36:00Z')), at('2026-11-30T13:05:00Z'));
});

test('a timed run is skipped when the timer is off, out of hours, or something else is using TEAMS', () => {
  const noon = at('2026-11-30T18:00:00Z');
  assert.equal(skipReason({ enabled: false, nowMs: noon }), 'Automatic sync is off.');
  assert.equal(skipReason({ enabled: true, nowMs: at('2026-11-30T05:00:00Z') }), 'Outside 6 am–10 pm.');
  assert.equal(skipReason({ enabled: true, nowMs: noon, busy: true }), 'Another sync or attendance read is still running.');
  assert.equal(skipReason({ enabled: true, nowMs: noon, busy: false }), null);
});

// What teamsTabState reads: the grading steps' and the attendance steps' names for the page.
const pageState = (grading, attendance = {}) => ({ grading: { page: grading }, attendance: { page: 'other', unsaved: false, ...attendance } });

test('a run nobody is watching leaves TEAMS alone unless what is there can be left', () => {
  for (const page of ['sections', 'gradebook', 'assignments']) assert.equal(whyNotTeams({ state: pageState(page) }), null, page);
  assert.match(whyNotTeams({ state: pageState('gradebook'), inUse: true }), /You were using the TEAMS tab/);
  assert.match(whyNotTeams({ state: pageState('signin') }), /signed out/);
  assert.match(whyNotTeams({ state: pageState('other', { page: 'signin' }) }), /signed out/);
  assert.match(whyNotTeams({ state: pageState('other', { page: 'roster', unsaved: false }) }), /class roster is open/);
  assert.match(whyNotTeams({ state: pageState('other', { page: 'roster', unsaved: true }) }), /class roster is open/);
  // Grades typed and not saved, with another tab in front.
  for (const page of ['sections', 'gradebook', 'assignments']) assert.match(whyNotTeams({ state: pageState(page, { unsaved: true }) }), /unsaved changes/, page);
  assert.match(whyNotTeams({ state: { grading: { page: 'assignments', importOpen: true }, attendance: { page: 'other', unsaved: false } } }), /import is open/);
  assert.match(whyNotTeams({ state: pageState('other', { page: 'list', unsaved: false }) }), /not on "Enter Classroom Grading"/);
  // Not known to be safe is not safe.
  for (const state of [null, undefined, {}, { grading: { page: 'gradebook' } }, { grading: { page: 'gradebook' }, attendance: { waiting: true } }, { grading: {}, attendance: { page: 'other', unsaved: false } }]) {
    assert.match(whyNotTeams({ state }), /still loading/, JSON.stringify(state));
  }
  assert.match(whyNotTeams({ state: pageState('gradebook', { unsaved: undefined }) }), /unsaved changes/, 'unknown is not "saved"');
});

// MathMaster's bridge as seen from any teacher screen: no publish.
const bridgeFor = (classes, stepStatus = 'done') => {
  const calls = [];
  return {
    calls,
    bridge: {
      listClasses: async () => classes,
      step: async (payload) => { calls.push(payload); return { status: stepStatus, ops: [], summary: { verified: 3 } }; },
    },
  };
};
const fakeTeams = (readSection = async () => ({ columns: [], students: [] })) => ({ readSection });

test('a timed run applies what MathMaster published, class by class, and never publishes', async () => {
  const { bridge, calls } = bridgeFor([
    { classId: 'c1', label: 'Algebra I 1st', sections: [{ sectionRef: '15001/01' }], targetCount: 8 },
    { classId: 'c2', label: 'Algebra I 5th', sections: [{ sectionRef: '15001/05' }, { sectionRef: '15001/55' }], targetCount: 0 },
    { classId: 'c3', label: 'Not linked', sections: [], targetCount: 8 },
  ]);
  const lines = [];
  const run = await runTimedTeamsSync({ bridge, teams: fakeTeams(), runnerId: 'ext-0123456789abcdef01234567', log: (line) => lines.push(line) });
  assert.equal(run.status, 'ran');
  assert.deepEqual(run.results.map((result) => [result.classId, result.status]), [['c1', 'done'], ['c2', 'noGrades']], 'an unlinked class is not touched');
  assert.deepEqual(calls.map((call) => [call.classId, call.runnerId]), [['c1', 'ext-0123456789abcdef01234567']]);
  assert.ok(!('publish' in bridge));
  assert.ok(lines.every((line) => line.startsWith('Algebra I 1st: ')), 'each line names its class');
});

test('a timed run tells MathMaster nobody is watching, so a removal waits for Run now', async () => {
  const classes = [{ classId: 'c1', label: 'Algebra I 1st', sections: [{ sectionRef: '15001/01' }], targetCount: 8 }];
  const timed = bridgeFor(classes);
  await runTimedTeamsSync({ bridge: timed.bridge, teams: fakeTeams(), runnerId: 'ext-0123456789abcdef01234567', unattended: true });
  assert.ok(timed.calls.length && timed.calls.every((call) => call.unattended === true));
  const byHand = bridgeFor(classes);
  await runTimedTeamsSync({ bridge: byHand.bridge, teams: fakeTeams(), runnerId: 'ext-0123456789abcdef01234567' });
  assert.ok(byHand.calls.length && byHand.calls.every((call) => !('unattended' in call)));
  const background = executableSource(read('extensions/mathmaster/background.js'));
  assert.match(region(background, 'runTimedTeamsSync({', '});', 'the run'), /unattended: trigger === 'timer',/, 'the timer only, not Run now');
});

test('before each class the run asks whether it may go on, and stops there if not', async () => {
  const classes = ['c1', 'c2', 'c3'].map((classId) => ({ classId, label: classId, sections: [{ sectionRef: `${classId}/01` }], targetCount: 2 }));
  const { bridge, calls } = bridgeFor(classes);
  const answers = [null, 'You were using the TEAMS tab, so it was left alone.'];
  let asked = 0;
  const lines = [];
  const run = await runTimedTeamsSync({
    bridge, teams: fakeTeams(), runnerId: 'ext-0123456789abcdef01234567', log: (line) => lines.push(line),
    mayContinue: async () => { asked += 1; return answers[asked - 1]; },
  });
  assert.equal(asked, 2);
  assert.deepEqual(calls.map((call) => call.classId), ['c1'], 'the class after the teacher came back is not touched');
  assert.match(run.stopped, /using the TEAMS tab/);
  assert.match(describeRun({ at: at('2026-11-30T18:05:00Z'), ...run }), /1 of 1 class synced, 0 changes made; then stopped\. You were using the TEAMS tab/);
  assert.ok(lines.some((line) => /^Stopped before c2\./.test(line)));
});

test('nothing linked, or TEAMS signed out: the run says so and stops', async () => {
  const none = await runTimedTeamsSync({ bridge: bridgeFor([]).bridge, teams: fakeTeams(), runnerId: 'ext-0123456789abcdef01234567' });
  assert.deepEqual(none, { status: 'nothingLinked', results: [] });
  const { bridge, calls } = bridgeFor([
    { classId: 'c1', label: 'One', sections: [{ sectionRef: '1/01' }], targetCount: 2 },
    { classId: 'c2', label: 'Two', sections: [{ sectionRef: '1/02' }], targetCount: 2 },
  ]);
  const run = await runTimedTeamsSync({
    bridge,
    teams: fakeTeams(async () => { throw new Error('TEAMS is signed out. Sign in to TEAMS in that tab and run the sync again.'); }),
    runnerId: 'ext-0123456789abcdef01234567',
  });
  assert.deepEqual(run.results.map((result) => [result.classId, result.status]), [['c1', 'stopped']], 'the second class is not tried');
  assert.match(run.results[0].reason, /signed out/);
  assert.equal(calls.length, 0);
});

test('the page says in one line what the last automatic run did', () => {
  const when = at('2026-11-30T18:05:00Z');
  assert.equal(describeRun(null), 'No automatic sync has run yet.');
  assert.match(describeRun({ at: when, skipped: 'You were using the TEAMS tab, so it was left alone. The next sync will try again.' }), /: skipped\. You were using the TEAMS tab/);
  const said = describeRun({ at: when, results: [{ status: 'done', applied: 4 }, { status: 'done', applied: 0 }, { status: 'stopped' }] });
  assert.match(said, /2 of 3 classes synced, 4 changes made; 1 needs a look\.$/);
  // A class synced for chosen lessons only is never called in step with TEAMS.
  assert.doesNotMatch(said, /in step|matches/);
  assert.match(describeRun({ at: when, results: [{ status: 'needsMatching' }, { status: 'done', applied: 1 }] }), /1 of 2 classes synced, 1 change made; 1 needs "Match lessons to assignments already in TEAMS" in Grade Export first\.$/);
});

test('until the separate extensions are retired, the code here is their live-checked code, byte for byte', () => {
  const same = (copy, original) => assert.equal(read(`extensions/mathmaster/${copy}`), read(`extensions/${original}`), copy);
  for (const file of ['teamsPage.js', 'teamsAdapter.js', 'readback.js', 'runner.js', 'attendanceAuto.js', 'attendanceReader.js', 'teamsAttendancePage.js', 'teamsLock.js']) {
    same(`lib/teams/${file}`, `teams-sync/lib/${file}`);
  }
  same('attendanceWatch.js', 'teams-sync/attendanceWatch.js');
  for (const file of ['runner.js', 'schoolStatusAdapter.js', 'schoolStatusPage.js']) same(`lib/schoolstatus/${file}`, `schoolstatus-messages/lib/${file}`);
});

test('one extension, four sites, an alarm', () => {
  const manifest = JSON.parse(read('extensions/mathmaster/manifest.json'));
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions.sort(), ['alarms', 'scripting', 'storage']);
  assert.deepEqual(manifest.host_permissions, [
    'https://mathmaster-aleks.web.app/*', 'https://app.mathmasterlearning.org/*', 'https://desoto.teams.hosting/*', 'https://secure.schoolstatus.com/*',
  ]);
  assert.deepEqual(manifest.background, { service_worker: 'background.js', type: 'module' });
  // Attendance: the pages that hold the teacher's clicks while a roster is open, as TEAMS Sync has them.
  assert.deepEqual(manifest.content_scripts, JSON.parse(read('extensions/teams-sync/manifest.json')).content_scripts);
});

/* ------------------------------------------------ one thing at a time */

// Chrome's Web Locks, as the extension uses them: one holder per name, `ifAvailable`.
const fakeLocks = () => {
  const held = new Map();
  return {
    request: async (name, options, work) => {
      assert.equal(options.ifAvailable, true, 'never waits: a click that comes later would move TEAMS under somebody');
      if (held.has(name)) return work(null);
      held.set(name, true);
      try { return await work({ name }); } finally { held.delete(name); }
    },
    query: async () => ({ held: [...held.keys()].map((name) => ({ name })) }),
  };
};

test('two that ask for TEAMS together: exactly one gets it (Codex, #644)', async () => {
  const { teamsBusy, withTeamsLock } = await import('../../extensions/mathmaster/lib/lock.js');
  const { createTeamsLock } = await import('../../extensions/mathmaster/lib/teams/teamsLock.js');
  const locks = fakeLocks();
  // Two parts of the extension: the background and the page, each with its own.
  const background = createTeamsLock({ locks });
  const page = createTeamsLock({ locks });
  for (let round = 0; round < 25; round += 1) {
    let inside = 0;
    let most = 0;
    const work = async () => { inside += 1; most = Math.max(most, inside); await new Promise((resolve) => { setImmediate(resolve); }); inside -= 1; return 'ran'; };
    // eslint-disable-next-line no-await-in-loop
    const outcomes = await Promise.all([withTeamsLock(work, background), withTeamsLock(work, page)]);
    assert.equal(most, 1);
    assert.deepEqual(outcomes.map((outcome) => outcome.value || 'turned away').sort(), ['ran', 'turned away']);
  }
  assert.equal(await teamsBusy(page), false, 'let go after');
  // Let go when the work fails, too, and the failure is the caller's to see.
  await assert.rejects(withTeamsLock(async () => { throw new Error('TEAMS is signed out.'); }, page), /signed out/);
  assert.equal(await teamsBusy(background), false);
  await withTeamsLock(async () => { assert.equal(await teamsBusy(page), true, 'seen from the other part'); }, background);
});

test('on the page, everything that moves the TEAMS tab holds TEAMS: a sync, linking sections, attendance', () => {
  const panel = executableSource(read('extensions/mathmaster/panel.js'));
  assert.match(region(panel, 'const usingTeams = async (work) => {', '\n};', 'holding TEAMS'), /await withTeamsLock\(work\);[\s\S]*if \(outcome\.locked\) throw new Error\(/);
  const syncClass = region(panel, 'const syncClass = async (entry, card, dryRun) => {', 'const readReportCards', 'a class by hand');
  const reportCard = region(panel, 'const readReportCards = async (entry, card) => {', 'const linkSections', 'the report card');
  const link = region(panel, 'const linkSections = async (entry, card) => {', 'const loadClasses', 'linking');
  const attendance = region(panel, 'const runAttendance = async (dryRun) => {', 'const localToday', 'attendance');
  for (const [name, source, uses] of [['sync', syncClass, /readSection|runTeamsSync/], ['link', link, /listSections/], ['attendance', attendance, /readDay/], ['report card', reportCard, /adapter\.readReportCard\(/]]) {
    const start = source.indexOf('await usingTeams(');
    assert.ok(start > 0 && source.search(uses) > start, `${name}: nothing touches TEAMS before it is held`);
  }
  // No other way into the TEAMS tab.
  assert.equal((panel.match(/\bteams\(\)/g) || []).length, 3, 'the adapter is made in the sync, in linking and in reading the report card, and nowhere else');
  assert.equal((panel.match(/runInTeams\(/g) || []).length, 1);
  assert.equal((panel.match(/runInTeamsAttendance\(/g) || []).length, 1);
  assert.match(region(panel, 'const readDay = async', 'const runAttendance', 'one read'), /finally \{\s*await unmark\(\);\s*\}/, 'its marker goes before TEAMS does');
  assert.match(region(panel, 'const publishIfGradeExportIsOpen = async', 'const syncClass', 'publish'), /if \(!\/Open Grade Export\/\.test\(error\.message\)\) throw error;/, 'only "Grade Export is not open" is passed over');
  assert.doesNotMatch(panel, /dueOnOrAfter|innerHTML/);
});

/* ------------------------------------------------ the real background.js */

let loaded = 0;
/** Runs background.js as Chrome does, against stand-ins. `teams` answers the page steps' `where`. */
const openBackground = async ({ auto = false, now = '2026-12-01T18:05:00Z', teams = pageState('gradebook'), tabActive = false, focused = true, tabs = {}, lockedBy = null, classes = [], bridgeHangs = false } = {}) => {
  const local = new Map([['teamsSyncAuto', auto], ['teamsSyncRunnerId', 'ext-0123456789abcdef01234567']]);
  const seen = { steps: [], bridge: [], logged: () => local.get('teamsSyncLog') || [], run: () => local.get('teamsSyncLastRun') };
  const listeners = {};
  const on = (name) => ({ addListener: (listener) => { listeners[name] = listener; } });
  const area = (map) => ({
    get: async (key) => (map.has(key) ? { [key]: map.get(key) } : {}),
    set: async (values) => Object.entries(values).forEach(([key, value]) => map.set(key, value)),
    remove: async (key) => { map.delete(key); },
  });
  const locks = fakeLocks();
  const alarms = new Map();
  const before = { chrome: globalThis.chrome, navigator: Object.getOwnPropertyDescriptor(globalThis, 'navigator'), now: Date.now };
  globalThis.chrome = {
    action: { onClicked: on('clicked') },
    alarms: { get: async (name) => alarms.get(name), create: async (name, info) => { alarms.set(name, { name, scheduledTime: info.when }); }, onAlarm: on('alarm') },
    runtime: { id: 'mm-extension', getURL: (path) => `chrome-extension://mm-extension/${path}`, onInstalled: on('installed'), onStartup: on('startup'), onMessage: on('message') },
    storage: { local: area(local), session: area(new Map()) },
    tabs: { query: async ({ url }) => (String(url).includes('desoto') ? (tabs.teams ?? [{ id: 2 }]) : (tabs.mathmaster ?? [{ id: 1 }])), get: async () => ({ active: tabActive, windowId: 9 }) },
    windows: { get: async () => ({ focused }) },
    scripting: {
      executeScript: async ({ target, args }) => {
        if (target.tabId === 1) { seen.bridge.push(args[0]); if (bridgeHangs) return new Promise(() => {}); return [{ result: { value: args[0] === 'listClasses' ? classes : { status: 'done' } } }]; }
        const which = seen.steps.filter((step) => step === 'where').length % 2 === 0 ? 'grading' : 'attendance';
        seen.steps.push(args[0]);
        const state = typeof teams === 'function' ? teams(seen) : teams;
        if (state === 'navigating') throw new Error('Frame was removed.');
        return [{ result: { value: state[which] } }];
      },
    },
  };
  Object.defineProperty(globalThis, 'navigator', { value: { locks }, configurable: true });
  Date.now = () => at(now);
  loaded += 1;
  await import(`../../extensions/mathmaster/background.js?loaded=${loaded}`);
  const settle = async () => { for (let i = 0; i < 40; i += 1) await new Promise((resolve) => { setImmediate(resolve); }); };
  if (lockedBy) locks.request('mathmaster-teams', { ifAvailable: true }, () => new Promise(() => {}));
  return {
    seen,
    settle,
    alarm: async (name = 'mathmaster-teams-sync') => { listeners.alarm({ name }); await settle(); },
    message: (message, sender) => new Promise((resolve) => {
      const kept = listeners.message(message, sender, (answer) => resolve({ answer }));
      if (kept !== true) resolve({ refused: true });
    }),
    stored: local,
    close: () => {
      globalThis.chrome = before.chrome;
      if (before.navigator) Object.defineProperty(globalThis, 'navigator', before.navigator); else delete globalThis.navigator;
      Date.now = before.now;
    },
  };
};
const withBackground = async (options, work) => {
  const background = await openBackground(options);
  try { await work(background); } finally { background.close(); }
};

test('the alarm does nothing at all until the teacher turns the timer on', () => withBackground({ auto: false }, async ({ alarm, seen }) => {
  await alarm();
  assert.deepEqual([seen.steps, seen.bridge, seen.run()], [[], [], undefined]);
}));

test('a timed run over each thing the teacher may have left in TEAMS: it looks, says why, and moves nothing', async () => {
  const cases = [
    [{ teams: pageState('other', { page: 'roster', unsaved: true }) }, /class roster is open/],
    [{ teams: pageState('gradebook', { unsaved: true }) }, /unsaved changes/],
    [{ teams: pageState('other', { page: 'list', unsaved: false }) }, /not on "Enter Classroom Grading"/],
    [{ teams: pageState('signin', { page: 'signin' }) }, /signed out/],
    [{ teams: 'navigating' }, /still loading/],
    [{ tabActive: true }, /You were using the TEAMS tab/],
    [{ tabs: { teams: [] } }, /Open DeSoto TEAMS in a tab first/],
    [{ tabs: { teams: [{ id: 2 }, { id: 3 }] } }, /Close all but one DeSoto TEAMS tab/],
    [{ tabs: { mathmaster: [] } }, /Open MathMaster in a tab first/],
    [{ lockedBy: 'attendance' }, /Another sync or attendance read is still running/],
    [{ now: '2026-12-01T05:05:00Z' }, /Outside 6 am–10 pm/],
  ];
  for (const [options, says] of cases) {
    // eslint-disable-next-line no-await-in-loop
    await withBackground({ auto: true, ...options }, async ({ alarm, seen }) => {
      await alarm();
      assert.match(seen.run()?.skipped || '', says);
      assert.ok(seen.steps.every((step) => step === 'where'), `only looked: ${seen.steps}`);
      assert.deepEqual(seen.bridge, [], 'and asked MathMaster nothing');
    });
  }
});

test('with TEAMS left on Enter Classroom Grading the timed run goes ahead, and another alarm is not it', async () => {
  await withBackground({ auto: true }, async ({ alarm, seen }) => {
    await alarm('something-else');
    assert.equal(seen.run(), undefined);
    await alarm();
    assert.deepEqual([seen.run().trigger, seen.run().status], ['timer', 'nothingLinked']);
    assert.deepEqual(seen.bridge, ['listClasses'], 'a timed run never publishes');
  });
  // The TEAMS tab in front, but in a window behind another one: not being used.
  await withBackground({ auto: true, tabActive: true, focused: false }, async ({ alarm, seen }) => {
    await alarm();
    assert.equal(seen.run().status, 'nothingLinked');
  });
});

test('the teacher opens a roster after the run has begun: the next class is left alone', () => withBackground({
  auto: true,
  classes: [{ classId: 'c1', label: 'One', sections: [{ sectionRef: '1/01' }], targetCount: 0 }, { classId: 'c2', label: 'Two', sections: [{ sectionRef: '1/02' }], targetCount: 0 }],
  // Looked at once to start and once before each class: the third look finds the roster.
  teams: (seen) => (seen.steps.filter((step) => step === 'where').length > 4 ? pageState('other', { page: 'roster', unsaved: true }) : pageState('gradebook')),
}, async ({ alarm, seen }) => {
  await alarm();
  assert.deepEqual(seen.run().results.map((result) => result.classId), ['c1']);
  assert.match(seen.run().stopped, /class roster is open/);
}));

test('Run now is the teacher\'s own: any hour, with the timer off, answered at once', () => withBackground({ auto: false, now: '2026-12-01T05:05:00Z', tabActive: true }, async ({ message, settle, seen }) => {
  assert.deepEqual(await message({ type: 'teamsSync.runNow' }, { id: 'mm-extension', url: 'chrome-extension://mm-extension/panel.html' }), { answer: { started: true } });
  await settle();
  assert.deepEqual([seen.run().trigger, seen.run().status], ['now', 'nothingLinked']);
}));

test('Run now answers before the run is over, and says so when something else is using TEAMS', async () => {
  const page = { id: 'mm-extension', url: 'chrome-extension://mm-extension/panel.html' };
  // A run of several classes: Chrome ends a background that is still answering after five minutes.
  await withBackground({ bridgeHangs: true }, async ({ message, settle, seen }) => {
    const answered = await Promise.race([message({ type: 'teamsSync.runNow' }, page), settle().then(() => 'no answer')]);
    assert.deepEqual(answered, { answer: { started: true } });
    await settle();
    assert.deepEqual(seen.bridge, ['listClasses'], 'still running');
  });
  await withBackground({ lockedBy: 'attendance' }, async ({ message, settle, seen }) => {
    await message({ type: 'teamsSync.runNow' }, page);
    await settle();
    assert.match(seen.run()?.skipped || '', /Another sync or attendance read is still running/);
    assert.deepEqual([seen.steps, seen.bridge], [[], []]);
  });
});

test('only the extension\'s own page turns the timer on or starts a run; a web page or another extension cannot', async () => {
  const page = { id: 'mm-extension', url: 'chrome-extension://mm-extension/panel.html' };
  const others = [
    { id: 'another-extension', url: 'chrome-extension://another-extension/panel.html' },
    { id: 'another-extension', url: page.url },
    { id: 'mm-extension', url: 'https://desoto.teams.hosting/studattend/x', tab: { id: 2 }, frameId: 0 },
    { id: 'mm-extension' },
  ];
  await withBackground({}, async ({ message, stored, settle, seen }) => {
    for (const sender of others) {
      for (const type of ['teamsSync.setAuto', 'teamsSync.runNow', 'teamsSync.nextAt', 'toString', 'constructor', undefined]) {
        // eslint-disable-next-line no-await-in-loop
        assert.deepEqual(await message({ type, enabled: true }, sender), { refused: true }, `${type} from ${sender.url}`);
      }
    }
    for (const type of ['toString', 'constructor', undefined]) assert.deepEqual(await message({ type }, page), { refused: true });
    await settle();
    assert.equal(stored.get('teamsSyncAuto'), false);
    assert.deepEqual([seen.steps, seen.bridge], [[], []]);
    const on = await message({ type: 'teamsSync.setAuto', enabled: true }, page);
    assert.equal(on.answer.enabled, true);
    assert.equal(on.answer.nextAt, at('2026-12-01T18:35:00Z'));
    assert.equal(stored.get('teamsSyncAuto'), true);
    // Only true turns it on.
    await message({ type: 'teamsSync.setAuto', enabled: 'yes' }, page);
    assert.equal(stored.get('teamsSyncAuto'), false);
  });
});

test('attendance messages come only from TEAMS\'s own pages in this extension, and are off until the teacher turns them on', () => withBackground({}, async ({ message, seen }) => {
  const watch = { from: 'attendanceWatch', type: 'page', page: 'list', dateKey: '2026-12-01', rows: [{ sectionRef: '1/01', posted: true }] };
  assert.deepEqual(await message(watch, { id: 'mm-extension', tab: { id: 2 }, frameId: 0 }), { answer: { action: 'none' } });
  for (const sender of [{ id: 'another', tab: { id: 2 }, frameId: 0 }, { id: 'mm-extension', frameId: 0 }, { id: 'mm-extension', tab: { id: 2 }, frameId: 3 }]) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await message(watch, sender), { refused: true });
  }
  assert.deepEqual([seen.steps, seen.bridge], [[], []]);
}));

test('SchoolStatus here says why it cannot reach MathMaster, as the separate extension does (#660)', () => {
  const statusOf = (file) => region(executableSource(read(file)), 'const showStatus = (status) => {', '\n};', file).replace(/ssRunning/g, 'running').replace(/setSsRunning/g, 'setRunning').replace(/\s+/g, ' ');
  const here = statusOf('extensions/mathmaster/panel.js');
  assert.match(here, /status\?\.testDistrictIds/);
  assert.doesNotMatch(here, /status\.(testDistrictIds|queued >)/, 'nothing is read of a status that is not there');
  assert.match(executableSource(read('extensions/mathmaster/panel.js')), /error\.navigating \? 'MathMaster is still loading\. Wait a moment, then press Refresh\.' : error\.message/);
});
