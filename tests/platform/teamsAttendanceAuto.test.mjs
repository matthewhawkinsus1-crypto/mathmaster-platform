// Reading TEAMS attendance by itself after the teacher posts it
// (extensions/teams-sync/lib/attendanceAuto.js): when it reads, and above all
// when it does not. All data here is synthetic.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

import { MAX_TRIES, afterRun, createAttendanceAuto, dayState, pendingSections, resultText, rosterOpened, skipSections, unlistedSections } from '../../extensions/teams-sync/lib/attendanceAuto.js';
import { TEAMS_LOCK, createTeamsLock, markReading } from '../../extensions/teams-sync/lib/teamsLock.js';
import { executableSource } from './helpers/sourceContract.mjs';

const DAY = '2026-12-02';
const REF = '15000/02';
const LINKS = { [REF]: 'Period 2', '15000/09': 'Period 7' };
const ROWS = [{ sectionRef: REF, posted: true }, { sectionRef: '15000/09', posted: false }, { sectionRef: '99999/01', posted: true }];
const file = (name) => readFileSync(new URL(`../../extensions/teams-sync/${name}`, import.meta.url), 'utf8');
const pending = (extra = {}) => pendingSections({ state: dayState(null, DAY), rows: ROWS, dateKey: DAY, todayKey: DAY, links: LINKS, ...extra });
const recorded = (ref = REF, result = {}) => ({ sectionRef: ref, label: LINKS[ref], status: 'recorded', result: { recorded: 2, failed: 0, kinds: { absentUnexcused: 1, tardy: 1 }, tardiesNew: 1, ...result } });

test('it reads a linked section the list shows posted, for today, once', () => {
  assert.deepEqual(pending(), [REF], 'not the unposted one, and not one that is not linked');
  const read = afterRun(dayState(null, DAY), [recorded()], 1);
  assert.deepEqual(pending({ state: read }), []);
  assert.deepEqual(pending({ dateKey: '2026-12-01' }), [], 'an earlier day is never read by itself');
  assert.deepEqual(pending({ dateKey: '' }), []);
  assert.deepEqual(pending({ rows: [...ROWS, ROWS[0]] }), [], 'a section listed twice is not chosen between');
  assert.deepEqual(dayState(read, '2026-12-03').read, {}, 'a new day starts with nothing read');
});

test('a roster the teacher opened is read again, so a correction posted later is picked up', () => {
  const read = afterRun(dayState(null, DAY), [recorded()], 1);
  assert.deepEqual(pending({ state: rosterOpened(read, REF) }), [REF]);
  assert.deepEqual(pending({ state: afterRun(rosterOpened(read, REF), [recorded()], 2) }), []);
  assert.deepEqual(rosterOpened(read, ''), read);
});

test('"Not now" holds until the teacher opens that roster; a section that keeps failing is left', () => {
  const skipped = skipSections(dayState(null, DAY), [REF]);
  assert.deepEqual(pending({ state: skipped }), []);
  assert.deepEqual(pending({ state: rosterOpened(skipped, REF) }), [REF]);
  let failing = dayState(null, DAY);
  for (let i = 0; i < MAX_TRIES; i += 1) { assert.deepEqual(pending({ state: failing }), [REF]); failing = afterRun(failing, [{ sectionRef: REF, status: 'failed' }], 1); }
  assert.deepEqual(pending({ state: failing }), []);
  assert.deepEqual(pending({ state: rosterOpened(failing, REF) }), [REF]);
  assert.deepEqual(pending({ state: afterRun(dayState(null, DAY), [recorded(REF, { failed: 1 })], 1) }), [REF], 'a mark that did not save is read again');
  let notOpen = dayState(null, DAY);
  for (let i = 0; i < 5; i += 1) notOpen = afterRun(notOpen, [{ sectionRef: REF, status: 'failed', notStarted: true }], 1);
  assert.deepEqual(pending({ state: notOpen }), [REF], 'MathMaster not open is not the section failing');
});

const ADA = '15041/02';
const WITH_ADA = { ...LINKS, [ADA]: 'ADA period' };
const unlisted = (extra = {}) => unlistedSections({ state: rosterOpened(dayState(null, DAY), ADA), rows: ROWS, dateKey: DAY, todayKey: DAY, links: WITH_ADA, ...extra });

test('an ADA period, not on the list after Post, is asked about once the teacher had its roster open', () => {
  assert.deepEqual(unlisted(), [ADA]);
  assert.deepEqual(unlisted({ state: dayState(null, DAY) }), [], 'never opened: nothing to read');
  assert.deepEqual(unlisted({ cancelled: true }), [], 'left with Cancel: nothing was posted');
  assert.deepEqual(unlisted({ all: true }), [], 'under View All the list itself says what is posted');
  assert.deepEqual(unlisted({ links: LINKS }), [], 'not linked');
  assert.deepEqual(unlisted({ rows: [...ROWS, { sectionRef: ADA, posted: false }] }), [], 'listed and not posted');
  for (const dateKey of ['', '2026-12-01']) assert.deepEqual(unlisted({ dateKey }), [], 'only today');
  assert.deepEqual(unlisted({ state: rosterOpened(dayState(null, '2026-12-01'), ADA) }), [], 'another day\'s state says nothing about today');
  assert.deepEqual(unlisted({ state: skipSections(rosterOpened(dayState(null, DAY), ADA), [ADA]) }), []);
  const opened = rosterOpened(dayState(null, DAY), ADA);
  for (const status of ['notTaken', 'notListed']) assert.deepEqual(unlisted({ state: afterRun(opened, [{ sectionRef: ADA, status }], 1) }), [], `${status}: not asked again until it is opened again`);
  assert.deepEqual(unlisted({ state: afterRun(opened, [recorded(ADA)], 1) }), []);
  const failed = afterRun(opened, [{ sectionRef: ADA, status: 'failed' }], 1);
  assert.deepEqual(unlisted({ state: failed }), [ADA]);
  assert.deepEqual(unlisted({ state: afterRun(failed, [{ sectionRef: ADA, status: 'failed' }], 1) }), [], `${MAX_TRIES} tries`);
  // A section the list shows is never this rule's to offer.
  assert.deepEqual(unlisted({ state: rosterOpened(dayState(null, DAY), REF) }), []);
});

/* ------------------------------------------------------------ the background */

const area = (initial = {}) => { const data = structuredClone(initial); return { data, get: async (key) => structuredClone(data[key]), set: async (key, value) => { data[key] = structuredClone(value); }, remove: async (key) => { delete data[key]; } }; };
const ON = { attendanceAuto: true, attendanceRecordedOnce: true, attendanceLinks: LINKS };
// Chrome's lock manager, as far as it is used: granted in order, freed when its callback ends.
const lockManager = () => {
  const held = new Set();
  return {
    held,
    request: async (name, { ifAvailable }, work) => {
      assert.equal(ifAvailable, true, 'nothing queues for TEAMS');
      if (held.has(name)) return work(null);
      held.add(name);
      try { return await work({ name }); } finally { held.delete(name); }
    },
    query: async () => ({ held: [...held].map((name) => ({ name })) }),
  };
};
const settle = () => new Promise((resolve) => { setImmediate(resolve); });
const background = ({ local = ON, run = null } = {}) => {
  const clock = { at: 1000000 };
  const session = area();
  const locks = lockManager();
  const store = area(local);
  const lock = createTeamsLock({ locks });
  const runs = [];
  const auto = createAttendanceAuto({
    local: store, session, lock, now: () => clock.at, today: () => DAY,
    run: async (args) => { runs.push(args); return run ? run(args) : { results: args.refs.map((ref) => recorded(ref)), classes: [{ label: 'Period 2', sections: [{ sectionRef: REF }] }] }; },
  });
  const list = { type: 'page', page: 'list', dateKey: DAY, rows: ROWS };
  return { auto, runs, session, store, clock, lock, locks, list, page: (extra = {}, tab = 7) => auto.handle({ ...list, ...extra }, tab), start: (extra = {}, tab = 7) => auto.handle({ ...list, type: 'start', ...extra }, tab) };
};

test('off unless the teacher turned it on AND one Record has worked', async () => {
  for (const local of [{}, { attendanceAuto: true }, { attendanceRecordedOnce: true }, { attendanceAuto: 'yes', attendanceRecordedOnce: true }]) {
    const b = background({ local: { attendanceLinks: LINKS, ...local } });
    assert.deepEqual([await b.page(), await b.start()], [{ action: 'none' }, { action: 'none' }]);
    assert.deepEqual(b.runs, []);
  }
});

test('the list offers, the countdown starts it, and the next page says what was recorded', async () => {
  const b = background();
  assert.deepEqual(await b.page(), { action: 'offer', refs: [REF], text: 'Period 2' });
  assert.deepEqual(b.runs, [], 'offering reads nothing');
  await b.start();
  assert.deepEqual(b.runs, [{ tabId: 7, refs: [REF], dateKey: DAY }]);
  const said = await b.page();
  assert.equal(said.action, 'notice');
  assert.match(said.text, /^Period 2: recorded 1 unexcused, 1 tardy\. 1 tardy is in the Discipline Tracker; undo one there/);
  assert.equal(said.bad, false);
  assert.deepEqual(await b.page(), { action: 'none' }, 'said once, and not read again');
  await settle();
  assert.equal(b.locks.held.size, 0, 'TEAMS is let go');
});

test('after Post on an ADA period it is offered and read; after Cancel it is not', async () => {
  const b = background({ local: { ...ON, attendanceLinks: WITH_ADA }, run: ({ refs }) => ({ results: refs.map((ref) => (ref === ADA ? { sectionRef: ADA, label: 'ADA period', status: 'notTaken' } : recorded(ref))), classes: [] }) });
  const rows = [{ sectionRef: REF, posted: false }];
  await b.page({ page: 'roster', sectionRef: ADA });
  assert.deepEqual(await b.page({ rows, cancelled: true }), { action: 'none' });
  assert.deepEqual(await b.start({ rows, cancelled: true }), { action: 'none' }, 'nor started by a message');
  assert.deepEqual(await b.page({ rows, all: true }), { action: 'none' }, 'nor when the list shows every section and not this one');
  assert.deepEqual(await b.page({ rows }), { action: 'offer', refs: [ADA], text: 'ADA period' });
  const said = await b.start({ rows });
  assert.deepEqual(b.runs, [{ tabId: 7, refs: [ADA], dateKey: DAY }]);
  assert.deepEqual([said.text, said.bad], ['ADA period: not posted in TEAMS yet, so nothing was read.', false]);
  await b.page({ rows });
  assert.deepEqual(await b.page({ rows }), { action: 'none' }, 'not asked again until its roster is opened again');
});

test('a start reads what the list shows posted, never what the message asks for', async () => {
  const b = background();
  assert.deepEqual(await b.start({ refs: ['15000/09'], rows: [{ sectionRef: '15000/09', posted: false }] }), { action: 'none' });
  assert.deepEqual(await b.start({ dateKey: '2026-12-01' }), { action: 'none' });
  assert.deepEqual(b.runs, []);
});

test('while it reads: its own roster is not the teacher\'s, another tab is left alone, and nothing starts twice', async () => {
  let finish;
  const b = background({ run: ({ refs }) => new Promise((resolve) => { finish = () => resolve({ results: refs.map((ref) => recorded(ref)), classes: [] }); }) });
  const first = b.start();
  const second = await b.start();
  assert.deepEqual(second, { action: 'none' }, 'two starts at once are one read');
  await new Promise((resolve) => { setImmediate(resolve); });
  assert.deepEqual(await b.page({ page: 'roster', sectionRef: REF }), { action: 'reading', text: 'Period 2' });
  assert.deepEqual(await b.page({}, 8), { action: 'none' });
  assert.deepEqual(await b.start(), { action: 'none' });
  finish();
  await first;
  assert.equal(b.runs.length, 1);
  assert.deepEqual(b.session.data.attendanceDay.dirty, {}, 'the reader\'s roster did not mark it to read again');
});

test('a page asking at any moment finds the read or its result, never neither', async () => {
  const b = background();
  const asked = [];
  // Asks at every store the background makes while it finishes.
  for (const name of ['set', 'remove']) {
    const real = b.session[name];
    b.session[name] = async (...args) => { await real(...args); if (b.session.data.attendanceReading || b.session.data.attendanceNotice) asked.push('known'); else if (b.runs.length) asked.push('neither'); };
  }
  await b.start();
  // The lock is let go last, with the result already there to find.
  assert.deepEqual([...new Set(asked)], ['known']);
  assert.equal(b.session.data.attendanceReading, undefined);
});

test('a read by hand holds its pages too, on or off, and is not taken for the teacher\'s own', async () => {
  for (const local of [ON, {}]) {
    const b = background({ local });
    await b.lock.take();
    await markReading({ session: b.session, tabId: 7, text: 'your classes' });
    assert.deepEqual(await b.page({ page: 'roster', sectionRef: REF }), { action: 'reading', text: 'your classes' });
    assert.equal(b.session.data.attendanceDay, undefined);
  }
  const panel = executableSource(file('panel.js'));
  assert.match(panel, /unmark = await markReading\(\{ session, tabId: teamsTab, text: 'your classes' \}\);/);
});

test('a read cut off part-way holds no page, and says whose roster is open', async () => {
  const b = background();
  const release = await b.lock.take();
  await markReading({ session: b.session, tabId: 7, text: 'Period 2' });
  assert.equal((await b.page({ page: 'roster', sectionRef: REF })).action, 'reading');
  release();
  await settle();
  assert.equal((await b.page({ page: 'roster', sectionRef: REF }, 8)).action, 'none', 'another tab\'s roster was not opened by it');
  const said = await b.page({ page: 'roster', sectionRef: REF });
  assert.deepEqual([said.action, said.bad], ['notice', true]);
  assert.match(said.text, /cut off, and it had opened this roster.*Press Cancel/);
  assert.equal(b.session.data.attendanceReading, undefined);
  assert.deepEqual(await b.page({ page: 'roster', sectionRef: REF }), { action: 'none' }, 'said once');
});

test('however long a read takes, its pages are held until it ends', async () => {
  const b = background();
  await b.lock.take();
  await markReading({ session: b.session, tabId: 7, text: 'your classes' });
  b.clock.at += 24 * 60 * 60 * 1000;
  assert.equal((await b.page({ page: 'roster', sectionRef: REF })).action, 'reading');
});

test('only the read that set the marker takes it away', async () => {
  const session = area();
  const first = await markReading({ session, tabId: 7, text: 'Period 2' });
  const second = await markReading({ session, tabId: 7, text: 'your classes' });
  await first();
  assert.equal(session.data.attendanceReading.text, 'your classes');
  await second();
  assert.equal(session.data.attendanceReading, undefined);
  // A Preview refused because a read is running has set no marker, so takes none away.
  const panel = executableSource(file('panel.js'));
  assert.match(panel, /let unmark = async \(\) => \{\};/);
  assert.match(panel, /\} finally \{\s*await unmark\(\);\s*setRunning\(false\);/, 'and before it lets TEAMS go');
  assert.doesNotMatch(panel, /remove\('attendanceReading'\)/);
});

test('a grade sync or a read by hand has TEAMS first; the lock is let go whatever happens', async () => {
  const b = background();
  const release = await b.lock.take();
  assert.match((await b.start()).text, /using TEAMS for something else/);
  assert.deepEqual([b.runs, b.locks.held.size], [[], 1], 'the other\'s lock is not taken or released');
  release();
  await settle();
  await b.start();
  assert.equal(b.runs.length, 1);
  const failing = background({ run: async () => { throw new Error('Open MathMaster in a tab first.'); } });
  const said = await failing.start();
  await settle();
  assert.deepEqual([said.bad, failing.locks.held.size, failing.session.data.attendanceReading], [true, 0, undefined]);
  assert.match(said.text, /Period 2: not read\. Open MathMaster in a tab first\./);
  assert.equal((await failing.page()).action, 'offer', 'offered again, with nothing left over to say: nothing was opened');
});

test('"Not now" from the page, and a roster the teacher opens, reach the day\'s state', async () => {
  const b = background();
  await b.auto.handle({ type: 'skip', refs: [REF] }, 7);
  assert.deepEqual(await b.page(), { action: 'none' });
  await b.page({ page: 'roster', sectionRef: REF });
  assert.equal((await b.page()).action, 'offer');
});

test('the banner says counts, never a student', () => {
  const text = resultText([recorded(REF, { unknownCodes: ['ABS'], notOnRoster: 2, failed: 1, tardiesOnForm: 1, marks: [{ districtId: '1500001' }] }), { sectionRef: '15000/09', label: 'Period 7', status: 'failed', error: 'TEAMS is signed out.' }]);
  assert.match(text, /code not known: ABS\. 2 in TEAMS not matched to this class\..*already on the district form.*1 not saved/);
  assert.match(text, /Period 7: not read\. TEAMS is signed out\./);
  assert.doesNotMatch(text, /1500001/);
});

/* ------------------------------------------------------------ the pages */

// The watcher itself, on a page with these parts: what it tells the extension that page is.
const watched = async ({ section = null, view = null, listTable = false, list = null, pathname = '/studattend/x.do' }) => {
  const sent = [];
  const cell = (innerText = '', innerHTML = innerText) => ({ innerText, innerHTML });
  const parts = {
    '#selectedSection': section === null ? null : { value: section },
    '#navCombo': view === null ? null : { value: view },
    '#table2BodyTable': listTable ? {} : null,
    '#selectedAttendanceDateResults': list ? { value: '12-02-2026' } : null,
    '#tableTable': list ? { rows: [{ cells: [] }, ...list.map(([ref, posted]) => ({ cells: Array.from({ length: 11 }, (_, i) => (i === 2 ? cell('', posted ? 'check-grey' : 'close-red') : cell(i === 5 ? ref.split('/')[0] : i === 6 ? ref.split('/')[1] : ''))) }))] } : null,
  };
  const context = {
    chrome: { runtime: { sendMessage: async (message) => { sent.push(message); return { action: 'none' }; } } },
    document: { readyState: 'complete', querySelector: (selector) => parts[selector] ?? null, getElementById: () => null, hidden: false, body: {} },
    location: { pathname }, setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
  };
  context.window = { addEventListener: () => {}, removeEventListener: () => {} };
  runInNewContext(file('attendanceWatch.js'), context);
  for (let i = 0; i < 4; i += 1) await settle();
  return JSON.parse(JSON.stringify(sent.at(-1)));
};

test('the watcher knows the open class by its section, as a list or as a seating chart', async () => {
  const list = { section: '15041^2027^1^S1^001^01^A^03', view: 'listView', listTable: true };
  const roster = { from: 'attendanceWatch', type: 'page', page: 'roster' };
  assert.deepEqual(await watched(list), { ...roster, sectionRef: '15041/01' }, 'the section, not the period');
  assert.deepEqual(await watched({ ...list, section: '15000^2027^1^S1^001^09^B^07', view: '4144', listTable: false }), { ...roster, sectionRef: '15000/09' });
  assert.deepEqual(await watched({ ...list, section: '15041^03' }), { ...roster, sectionRef: '' }, 'a value not shaped as TEAMS\'s names no class');
  assert.equal((await watched({ ...list, listTable: false })).page, 'other', 'a list still loading is not a chart');
  assert.equal((await watched({ view: '4144' })).page, 'other');
});

test('the watcher says whether every section is shown, and whether a roster was left with Cancel', async () => {
  const on = async (name) => { const { page, dateKey, rows, all, cancelled } = await watched({ list: [['15000/02', true], ['15000/09', false]], pathname: `/studattend/${name}.do` }); assert.deepEqual([page, dateKey, rows], ['list', DAY, [{ sectionRef: '15000/02', posted: true }, { sectionRef: '15000/09', posted: false }]]); return [all, cancelled]; };
  assert.deepEqual(await on('StudentAttendanceConfirmationOkAction'), [false, false], 'after Post');
  assert.deepEqual(await on('EntryPointSectionAttendanceSearchResultsAction'), [false, false]);
  assert.deepEqual(await on('SectionAttendanceSearchResultsViewAllAction'), [true, false]);
  assert.deepEqual(await on('ClassRosterListCancelAction'), [false, true]);
  assert.deepEqual(await on('ClassRosterSeatingChartCancelAction'), [false, true]);
});

test('the watcher presses nothing in TEAMS, reads no student, and runs only on its attendance pages', () => {
  const source = executableSource(file('attendanceWatch.js'));
  assert.doesNotMatch(source, /\.click\(|\.submit\(|dispatchEvent|\.checked|fetch\(|cells\[8\]|\.value\s*=[^=]|innerHTML\s*=[^=]/);
  const manifest = JSON.parse(file('manifest.json'));
  assert.deepEqual(manifest.content_scripts, [{ matches: ['https://desoto.teams.hosting/studattend/*'], js: ['attendanceWatch.js'], run_at: 'document_start' }]);
  assert.deepEqual(manifest.permissions, ['scripting', 'storage'], 'no permission was added for it');
});

test('it waits for quiet: the count restarts on the teacher\'s own clicks and keys, and never runs over unsaved work or a hidden tab', () => {
  const source = executableSource(file('attendanceWatch.js'));
  assert.match(source, /if \(event\.isTrusted && !box\?\.contains\(event\.target\)\) \{ left = IDLE_SECONDS;/);
  assert.match(source, /if \(document\.hidden \|\| unsaved\(\)\) \{ left = IDLE_SECONDS;/);
  assert.match(source, /const hold = \(event\) => \{ if \(event\.isTrusted\) \{ event\.preventDefault\(\); event\.stopImmediatePropagation\(\); \} \};/, 'only the teacher\'s own events wait');
  // Held first and let go on the answer: asking first left 15 ms in which a click reached Post (2026-11-30).
  assert.match(source, /holding\(true\);\s*const giveUp = setTimeout\(\(\) => holding\(false\), 3000\);\s*const early = ask\(\{ type: 'page', page: 'other' \}\)\.then\(\(answer\) => \{ clearTimeout\(giveUp\); if \(answer\.action !== 'reading'\) holding\(false\); \}\);/);
  assert.match(source, /if \(answer\.action !== 'reading'\) holding\(false\);/, 'and never left held');
});

test('the background listens only to the watcher, in the page itself, and needs the one TEAMS tab', () => {
  const source = executableSource(file('background.js'));
  assert.match(source, /if \(message\?\.from !== 'attendanceWatch' \|\| sender\.id !== chrome\.runtime\.id \|\| !sender\.tab\?\.id \|\| sender\.frameId !== 0\) return false;/);
  assert.match(source, /if \(await findTab\(TEAMS_URLS, 'DeSoto TEAMS'\) !== tabId\) throw/);
  const panel = executableSource(file('panel.js'));
  // Sending family emails (0.6.0, teamsEmailRunner.js) takes TEAMS first too.
  // Reading the report card (0.8.0, the long game) takes TEAMS first too,
  // before it opens TEAMS.
  assert.equal(panel.match(/await takeTeams\(\);/g).length, 5, 'a sync, a linking, a read by hand, sending emails and reading the report card each take TEAMS first');
  const reportCard = panel.slice(panel.indexOf('const readReportCards = async'), panel.indexOf('const linkSections = async'));
  assert.ok(reportCard.indexOf('await takeTeams();') > 0 && reportCard.indexOf('await takeTeams();') < reportCard.indexOf('adapter.readReportCard('), 'the report card read holds TEAMS before it reads');
  assert.match(panel, /box\.disabled = !attendanceRecordedOnce;/);
  assert.match(panel, /if \(!dryRun && results\.some\(\(line\) => line\.status === 'recorded' && !line\.result\?\.failed\)\) await chrome\.storage\.local\.set\(\{ attendanceRecordedOnce: true \}\);/);
});

test('the TEAMS lock: two asking in the same instant, one gets it', async () => {
  const locks = lockManager();
  for (let i = 0; i < 20; i += 1) {
    const taken = await Promise.all([createTeamsLock({ locks }).take(), createTeamsLock({ locks }).take()]);
    assert.equal(taken.filter(Boolean).length, 1);
    assert.equal(await createTeamsLock({ locks }).held(), true);
    taken.find(Boolean)();
    await settle();
    assert.equal(await createTeamsLock({ locks }).held(), false);
  }
  assert.equal(TEAMS_LOCK, 'mathmaster-teams');
  // The panel stops when it cannot have it, and lets it go when a run ends, however it ends.
  const panel = executableSource(file('panel.js'));
  assert.match(panel, /const takeTeams = async \(\) => \{ releaseTeams = await lock\.take\(\); if \(!releaseTeams\) throw new Error\(/);
  assert.match(panel, /const setRunning = \(value\) => \{[^}]*\}\);\s*if \(!value\) \{ releaseTeams\?\.\(\); releaseTeams = null; \}/);
  assert.equal(panel.match(/finally \{\s*(?:await unmark\(\);\s*)?setRunning\(false\);/g).length >= 3, true, 'a sync, a linking and a read each end by letting go');
  // No copy of the lock in storage, where taking it is two steps.
  for (const name of ['background.js', 'panel.js', 'lib/teamsLock.js', 'lib/attendanceAuto.js']) assert.doesNotMatch(executableSource(file(name)), /['"]teamsLock['"]/);
});
