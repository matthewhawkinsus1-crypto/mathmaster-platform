// The TEAMS Sync extension's email loop (extensions/teams-sync/lib/teamsEmailRunner.js)
// against the server's own queue (functions/lib/teamsNoticeOutbox.js, through
// the same payloads window.mathmasterTeamsNotices passes) and a fake of
// TEAMS's Email Parents screen (helpers/fakeTeamsEmailParents.mjs). Nothing
// here reaches TEAMS. Plan: docs/plans/2026-12-04-teams-failure-notices.md.

import assert from 'node:assert/strict';
import test from 'node:test';
import { checkEmailScreen, runTeamsEmails } from '../../extensions/teams-sync/lib/teamsEmailRunner.js';
import { createUnmappedTeamsEmailAdapter, TEAMS_EMAIL_NOT_MAPPED } from '../../extensions/teams-sync/lib/teamsEmailAdapter.js';
import { createTeamsNoticeBridge } from '../../src/platform/teacher/teamsNoticeBridge.js';
import { createFakeEmailParents } from './helpers/fakeTeamsEmailParents.mjs';
import { at, contactsIn, INCLUSION, jobsIn, outbox, queue, SECTION, serverTimestamp, TEACHER } from './helpers/teamsNoticeWorld.mjs';

const RUNNER = 'ext-runner-email';

// MathMaster's side as the extension reaches it: the Parent Contact bridge,
// whose callable is the server's queue at a clock the test moves.
const mathmasterFor = (db, clock) => {
  const callable = async (payload) => {
    const nowMs = clock.now();
    const base = { db, teacherEmail: TEACHER, nowMs };
    if (payload.action === 'status') return outbox.teamsNoticeStatus(base);
    if (payload.action === 'claim') return outbox.claimNextTeamsNotice({ ...base, runnerId: payload.runnerId });
    if (payload.action === 'start') return outbox.startTeamsNotice({ ...base, jobId: payload.jobId, attemptId: payload.attemptId });
    if (payload.action === 'release') return outbox.releaseTeamsNotice({ ...base, jobId: payload.jobId, attemptId: payload.attemptId, reason: payload.reason });
    if (payload.action === 'report') return outbox.reportTeamsNotice({ ...base, ...payload, serverTimestamp });
    throw new Error(`unknown ${payload.action}`);
  };
  return createTeamsNoticeBridge({ api: { teamsNoticeOutbox: callable } });
};
const clockAt = (ms) => { let now = ms; return { now: () => now, tick: (by = 1000) => { now += by; } }; };

const SECTIONS = {
  [SECTION]: [{ sis: '1500101', failing: true }, { sis: '1500102', failing: false }, { sis: '1500103', failing: true }, { sis: '1500999', failing: true }],
  [INCLUSION]: [{ sis: '1500104', failing: true }],
};
const run = (db, teams, extra = {}) => runTeamsEmails({
  mathmaster: mathmasterFor(db, extra.clock || clockAt(at('09:05'))),
  teams,
  runnerId: RUNNER,
  confirmTest: extra.confirmTest || (async () => true),
  shouldStop: extra.shouldStop,
  log: extra.log || (() => {}),
});

test('live: each section\'s email goes to exactly the approved families, once, with grades attached; records written', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: 'live' });
  await queue(db);
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const lines = [];
  const result = await run(db, teams, { log: (line) => lines.push(line) });
  assert.equal(result.stopped, false);
  assert.deepEqual(result.counts, { sent: 2, failed: 0, unknown: 0, released: 0, notStarted: 0 });
  assert.equal(teams.sent.length, 2, 'one press of Send per section');
  const main = teams.sent.find((entry) => entry.sectionRef === SECTION);
  assert.deepEqual(main.to, ['1500101', '1500103'], 'TEAMS\'s own auto-selection of 1500999 was cleared');
  assert.equal(main.attachGrade, true);
  assert.equal(main.subject, 'Algebra I: your child\'s grade is below 70');
  assert.deepEqual(jobsIn(db).map((job) => job.state), ['sent', 'sent']);
  assert.deepEqual(contactsIn(db).map((c) => c.studentId).sort(), ['u-ada', 'u-cal', 'u-dee']);
  assert.ok(!lines.join('\n').match(/Lovelace|1500101|Dear Parent/), 'the log has no names, district IDs or message');
});

test('test mode: the teacher confirms each email; no confirmation gives it back unsent and ends the run', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world();
  await queue(db);
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const previews = [];
  const result = await run(db, teams, { confirmTest: async (preview) => { previews.push(preview); return false; } });
  assert.equal(teams.sent.length, 0);
  assert.equal(result.counts.released, 1, 'not offered again in the same run');
  assert.match(result.reason, /did not confirm/);
  assert.equal(previews[0].familyCount, 2);
  assert.equal(previews[0].attachGrade, true);
  assert.deepEqual(jobsIn(db).map((job) => job.state), ['queued', 'queued']);
  // Confirmed: both go, each after its own confirm.
  const yes = createFakeEmailParents({ sections: SECTIONS });
  let asked = 0;
  await run(db, yes, { confirmTest: async () => { asked += 1; return true; } });
  assert.equal(asked, 2);
  assert.equal(yes.sent.length, 2);
});

test('a student missing from TEAMS\'s list fails the job before anything is typed', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada', 'u-cal'], familyCount: 2 });
  const teams = createFakeEmailParents({ sections: { [SECTION]: [{ sis: '1500101', failing: true }] } });
  const result = await run(db, teams);
  assert.equal(result.counts.failed, 1);
  assert.equal(teams.sent.length, 0);
  assert.ok(!teams.steps.includes('message'), 'nothing typed');
  assert.match(jobsIn(db)[0].reason, /Not in TEAMS's list: 1500103/);
});

test('a tick TEAMS will not clear: refused before Send, nothing sent, no record', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS, stickySelected: ['1500999'] });
  const result = await run(db, teams);
  assert.equal(teams.sent.length, 0);
  assert.equal(result.counts.failed, 1);
  assert.match(jobsIn(db)[0].reason, /TEAMS also had 1 student selected that you did not choose/);
  assert.equal(contactsIn(db).length, 0);
});

test('a message TEAMS shortened is refused before Send', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS, bodyMax: 20 });
  await run(db, teams);
  assert.equal(teams.sent.length, 0);
  assert.match(jobsIn(db)[0].reason, /did not take the message exactly/);
});

test('no confirmation after Send: unknown, the run stops, and the job is never sent again by a second run', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: 'live' });
  await queue(db);
  const teams = createFakeEmailParents({ sections: SECTIONS, confirm: 'none' });
  const first = await run(db, teams);
  assert.equal(first.stopped, true);
  assert.equal(first.counts.unknown, 1);
  assert.equal(teams.sent.length, 1);
  // The next run sends the other section only; the unknown one waits for the teacher.
  const again = createFakeEmailParents({ sections: SECTIONS });
  await run(db, again, { clock: clockAt(at('09:30')) });
  assert.equal(again.sent.length, 1);
  assert.notEqual(again.sent[0].sectionRef, teams.sent[0].sectionRef);
  assert.equal(jobsIn(db).filter((job) => job.state === 'unknown').length, 1);
  assert.equal(contactsIn(db).filter((c) => c.noticeJobId === jobsIn(db).find((job) => job.state === 'unknown').id).length, 0);
});

test('the page dies after Send: unknown, not failed and not re-sent', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS, throwAfterSend: true });
  const result = await run(db, teams);
  assert.equal(result.counts.unknown, 1);
  assert.equal(jobsIn(db)[0].state, 'unknown');
});

test('MathMaster refuses start (switch turned off meanwhile): Send is never pressed', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const original = teams.setAttachGrade;
  teams.setAttachGrade = async (input) => { db.store.set('disciplineStatus/familyMessaging', { mode: 'off' }); return original(input); };
  const result = await run(db, teams);
  assert.equal(teams.sent.length, 0);
  assert.equal(result.counts.notStarted, 1);
  assert.match(result.reason, /switch is now off/);
});

test('a class-wide message goes without grades attached', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: 'live' });
  await queue(db, { kind: 'classWide', studentIds: ['u-ben'], familyCount: 1, subject: 'Test Friday', body: 'The unit test is Friday.' });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  await run(db, teams);
  assert.equal(teams.sent[0].attachGrade, false);
  assert.deepEqual(teams.sent[0].to, ['1500102']);
});

test('not mapped yet: the run stops before claiming anything, and says why', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const result = await run(db, createUnmappedTeamsEmailAdapter());
  assert.equal(result.stopped, true);
  assert.equal(result.reason, TEAMS_EMAIL_NOT_MAPPED);
  assert.equal(jobsIn(db)[0].state, 'queued', 'nothing was claimed');
});

test('off: the run stops at once', async () => {
  const { world } = await import('./helpers/teamsNoticeWorld.mjs');
  const db = world({ mode: null });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const result = await run(db, teams);
  assert.equal(result.stopped, true);
  assert.deepEqual(teams.steps, []);
});

test('the screen check: exact selection (leading zeros aside), text and attach-grade', () => {
  const job = { sectionRef: 'S', districtIds: ['1500101'], subject: 'S', body: 'B\nC', attachGrade: true };
  const screen = { sectionRef: 'S', students: [{ sis: '01500101', selected: true }, { sis: '2', selected: false }], subject: 'S', body: 'B\r\nC', attachGrade: true, canSend: true };
  assert.equal(checkEmailScreen(screen, job).ok, true);
  // TEAMS's editor folds runs of spaces and blank lines; a changed word is still refused.
  assert.equal(checkEmailScreen({ ...screen, body: 'B \n\n\n' }, { ...job, body: 'B' }).ok, true);
  assert.equal(checkEmailScreen({ ...screen, body: 'two words' }, { ...job, body: 'two  words' }).ok, true);
  assert.match(checkEmailScreen({ ...screen, body: 'B\nD' }, job).reason, /did not take the message exactly/);
  assert.match(checkEmailScreen({ ...screen, attachGrade: false }, job).reason, /attached grade/);
  assert.match(checkEmailScreen({ ...screen, sectionRef: 'X' }, job).reason, /section X/);
  assert.match(checkEmailScreen({ ...screen, students: [] }, job).reason, /did not select 1/);
  assert.match(checkEmailScreen({ ...screen, canSend: false }, job).reason, /Send is not available/);
});

test('the panel sends only on Send queued emails, under the TEAMS lock, through the mapped driver', async () => {
  const { readFileSync } = await import('node:fs');
  const panel = readFileSync('extensions/teams-sync/panel.js', 'utf8');
  const send = panel.slice(panel.indexOf("$('#emails-send').onclick"), panel.indexOf("$('#emails-stop').onclick"));
  assert.ok(send.indexOf('await takeTeams()') > 0 && send.indexOf('await takeTeams()') < send.indexOf('runTeamsEmails('), 'the lock first');
  assert.equal(panel.match(/runTeamsEmails\(/g).length, 1, 'one place runs it');
  assert.match(panel, /return createTeamsEmailDriver\(\{/);
  assert.ok(panel.indexOf("const tabId = await findTab(TEAMS_URLS, 'DeSoto TEAMS');") < panel.indexOf('openTab: openTeamsEmailTab'), 'the teacher\'s TEAMS tab is found before a second is opened');
  assert.equal(JSON.parse(readFileSync('extensions/teams-sync/manifest.json', 'utf8')).version, '0.6.0');
});
