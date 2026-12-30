// The TEAMS Sync extension's email loop (extensions/teams-sync/lib/teamsEmailRunner.js)
// against the server's own queue (functions/lib/teamsNoticeOutbox.js, through
// the same payloads window.mathmasterTeamsNotices passes) and a fake of
// TEAMS's Email Parents screen (helpers/fakeTeamsEmailParents.mjs). Nothing
// here reaches TEAMS. Plan: docs/plans/2026-12-04-teams-failure-notices.md.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  checkEmailScreen, createMemoryPending, emailReach, isRefusal, replayConfirmedSends, runTeamsEmails,
} from '../../extensions/teams-sync/lib/teamsEmailRunner.js';
import { createStoragePending, PENDING_MAX_AGE_MS } from '../../extensions/teams-sync/lib/teamsEmailPending.js';
import { createUnmappedTeamsEmailAdapter, TEAMS_EMAIL_NOT_MAPPED } from '../../extensions/teams-sync/lib/teamsEmailAdapter.js';
import { createTeamsNoticeBridge } from '../../src/platform/teacher/teamsNoticeBridge.js';
import { createFakeEmailParents } from './helpers/fakeTeamsEmailParents.mjs';
import { at, contactsIn, INCLUSION, jobsIn, outbox, queue, SECTION, serverTimestamp, TEACHER, world } from './helpers/teamsNoticeWorld.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const RUNNER = 'ext-runner-email';

// MathMaster's side as the extension reaches it: the workspace's bridge,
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
// The MathMaster tab gone (the teacher closed it, or the network dropped): no code, so the runner retries.
const gone = () => new Error('Open MathMaster in a tab, signed in as you, and leave it open while emails send.');
// The first `failures` sent reports fail as a lost connection would.
const flakySent = (mathmaster, failures) => {
  let left = failures;
  const calls = [];
  return {
    calls,
    api: {
      ...mathmaster,
      report: async (input) => {
        calls.push(input.outcome);
        if (input.outcome === 'sent' && left > 0) { left -= 1; throw gone(); }
        return mathmaster.report(input);
      },
    },
  };
};

const SECTIONS = {
  [SECTION]: [{ sis: '1500101', failing: true }, { sis: '1500102', failing: false }, { sis: '1500103', failing: true }, { sis: '1500999', failing: true }],
  [INCLUSION]: [{ sis: '1500104', failing: true }],
};
const noWait = async () => {};
const run = (db, teams, extra = {}) => runTeamsEmails({
  mathmaster: extra.mathmaster || mathmasterFor(db, extra.clock || clockAt(at('09:05'))),
  teams,
  runnerId: RUNNER,
  shouldStop: extra.shouldStop,
  log: extra.log || (() => {}),
  pending: extra.pending,
  wait: noWait,
});

test('on: each section\'s email goes to exactly the approved families, once, with grades attached; records written', async () => {
  const db = world();
  await queue(db);
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const lines = [];
  const result = await run(db, teams, { log: (line) => lines.push(line) });
  assert.equal(result.stopped, false);
  // `unrecorded`: added in 0.6.1, confirmed sends MathMaster has not taken yet.
  assert.deepEqual(result.counts, { sent: 2, failed: 0, unknown: 0, released: 0, notStarted: 0, unrecorded: 0 });
  assert.equal(teams.sent.length, 2, 'one press of Send per section');
  const main = teams.sent.find((entry) => entry.sectionRef === SECTION);
  assert.deepEqual(main.to, ['1500101', '1500103'], 'TEAMS\'s own auto-selection of 1500999 was cleared');
  assert.equal(main.attachGrade, true);
  assert.equal(main.subject, 'Algebra I: your child\'s grade is below 70');
  assert.deepEqual(jobsIn(db).map((job) => job.state), ['sent', 'sent']);
  assert.deepEqual(contactsIn(db).map((c) => c.studentId).sort(), ['u-ada', 'u-cal', 'u-dee']);
  assert.ok(lines.some((line) => line.includes('TEAMS said "Email was sent!"')), 'the log says plainly what TEAMS said');
  assert.ok(!lines.join('\n').match(/Lovelace|1500\d{3}|Dear Parent/), 'the log has no names, district IDs or message');
});

test('a chosen student TEAMS cannot email is skipped: the rest are sent to, records only for them, the skipped named with why', async () => {
  const db = world();
  await queue(db);
  // Cal has no parent email in TEAMS; Dee dropped the class (the owner's real sends showed both).
  const teams = createFakeEmailParents({ sections: {
    [SECTION]: [{ sis: '1500101', failing: true }, { sis: '1500103', failing: true, email: false }],
    [INCLUSION]: [{ sis: '1500104', failing: true, dropped: true }],
  } });
  const lines = [];
  const result = await run(db, teams, { log: (line) => lines.push(line) });
  assert.equal(teams.sent.length, 1, 'the inclusion section has nobody TEAMS can email: not sent');
  assert.deepEqual(teams.sent[0].to, ['1500101']);
  assert.equal(result.counts.sent, 1);
  assert.equal(result.counts.failed, 1);
  assert.deepEqual(contactsIn(db).map((c) => c.studentId), ['u-ada'], 'a Parent Contact only for the student actually emailed');
  const main = jobsIn(db).find((job) => job.sectionRef === SECTION);
  assert.equal(main.state, 'sent');
  assert.equal(main.reason, 'Not sent to 1 student: Cal Reyes (no parent email in TEAMS). Call that family.');
  const inclusion = jobsIn(db).find((job) => job.sectionRef === INCLUSION);
  assert.equal(inclusion.state, 'failed');
  assert.match(inclusion.reason, /Dee Nguyen \(not on TEAMS's roster\)\. Call that family\.$/);
  assert.ok(!lines.join('\n').match(/Reyes|Nguyen|1500\d{3}/), 'names and district IDs go to MathMaster, never the log');
  assert.ok(lines.some((line) => /TEAMS cannot email 1 chosen student .*sending to the other 1/.test(line)));
});

test('a student missing from TEAMS\'s list entirely is skipped as not on its roster', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada', 'u-cal'], familyCount: 2 });
  const teams = createFakeEmailParents({ sections: { [SECTION]: [{ sis: '1500101', failing: true }] } });
  await run(db, teams);
  assert.deepEqual(teams.sent[0].to, ['1500101']);
  assert.match(jobsIn(db)[0].reason, /Cal Reyes \(not on TEAMS's roster\)/);
});

test('a tick TEAMS will not clear: refused before Send, nothing sent, no record', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS, stickySelected: ['1500999'] });
  const result = await run(db, teams);
  assert.equal(teams.sent.length, 0);
  assert.equal(result.counts.failed, 1);
  assert.match(jobsIn(db)[0].reason, /TEAMS also had 1 student selected that you did not choose/);
  assert.equal(contactsIn(db).length, 0);
});

test('a message TEAMS shortened is refused before Send', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS, bodyMax: 20 });
  await run(db, teams);
  assert.equal(teams.sent.length, 0);
  assert.match(jobsIn(db)[0].reason, /did not take the message exactly/);
});

test('the screen is read back once more right before start: a change after the first check is not sent', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const read = teams.readScreen;
  let reads = 0;
  teams.readScreen = async () => {
    reads += 1;
    const screen = await read();
    // The third read is the last one, right before start: TEAMS ticked a student meanwhile.
    if (reads === 3) screen.students.find((student) => student.sis === '1500999').selected = true;
    return screen;
  };
  const result = await run(db, teams);
  assert.equal(reads, 3);
  assert.equal(teams.sent.length, 0);
  assert.equal(result.counts.failed, 1);
  assert.equal(jobsIn(db)[0].state, 'failed', 'failed before start: the server takes failed only from claimed');
});

test('no subject in MathMaster: TEAMS\'s own subject is kept, and recorded in Parent Contacts', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1, subject: '' });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  await run(db, teams);
  assert.equal(teams.sent[0].subject, `From: Hawkins, M Course:${SECTION} - ALGEBRA I`, 'TEAMS\'s default subject, untouched');
  const [contact] = contactsIn(db);
  assert.equal(contact.emailSubject, `From: Hawkins, M Course:${SECTION} - ALGEBRA I`);
});

test('no confirmation after Send: unknown, the run stops, and the job is never sent again by a second run', async () => {
  const db = world();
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
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS, throwAfterSend: true });
  const result = await run(db, teams);
  assert.equal(result.counts.unknown, 1);
  assert.equal(jobsIn(db)[0].state, 'unknown');
});

test('TEAMS said "Email was sent!" and the report is lost twice: retried, recorded, Send pressed once', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const flaky = flakySent(mathmasterFor(db, clockAt(at('09:05'))), 2);
  const pending = createMemoryPending();
  const result = await run(db, teams, { mathmaster: flaky.api, pending });
  assert.deepEqual(flaky.calls, ['sent', 'sent', 'sent']);
  assert.equal(teams.sent.length, 1);
  assert.equal(result.counts.sent, 1);
  assert.equal(result.counts.unknown, 0, 'never unknown after TEAMS confirmed it');
  assert.equal(jobsIn(db)[0].state, 'sent');
  assert.deepEqual(contactsIn(db).map((c) => c.studentId), ['u-ada']);
  assert.deepEqual(await pending.list(), [], 'nothing left waiting');
});

test('TEAMS said "Email was sent!" but MathMaster is gone: saved, never unknown; the next run records it first, dated at Send', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const flaky = flakySent(mathmasterFor(db, clockAt(at('09:05'))), 99);
  const pending = createMemoryPending();
  const lines = [];
  const first = await run(db, teams, { mathmaster: flaky.api, pending, log: (line) => lines.push(line) });
  assert.equal(flaky.calls.length, 5, 'retried with backoff');
  assert.equal(first.stopped, true);
  assert.equal(first.counts.sent, 1);
  assert.equal(first.counts.unrecorded, 1);
  assert.equal(first.counts.unknown, 0);
  assert.ok(!flaky.calls.includes('unknown'), 'a confirmed send is never reported unknown');
  const [saved] = await pending.list();
  assert.deepEqual(saved.selectedAtSend, ['1500101']);
  assert.ok(lines.some((line) => /saved in this browser/.test(line)));
  // An hour later (the sending lease long gone, so the job shows "Check TEAMS"), MathMaster is back.
  const later = clockAt(at('10:05'));
  assert.equal((await outbox.listTeamsNotices({ db, teacherEmail: TEACHER, nowMs: later.now() }))[0].state, 'unknown');
  const again = createFakeEmailParents({ sections: SECTIONS });
  const second = await run(db, again, { clock: later, pending });
  assert.equal(again.sent.length, 0, 'nothing is sent again');
  assert.equal(second.stopped, false);
  const [job] = jobsIn(db);
  assert.equal(job.state, 'sent');
  const [contact] = contactsIn(db);
  assert.equal(contact.studentId, 'u-ada');
  assert.equal(contact.occurredAt, new Date(at('09:05')).toISOString(), 'dated when Send was pressed');
  assert.deepEqual(await pending.list(), []);
});

test('a saved send MathMaster refuses (the teacher already pressed It was sent) is dropped, with a plain note', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const pending = createMemoryPending();
  await run(db, teams, { mathmaster: flakySent(mathmasterFor(db, clockAt(at('09:05'))), 99).api, pending });
  const [job] = jobsIn(db);
  await outbox.resolveTeamsNotice({ db, teacherEmail: TEACHER, jobId: job.id, action: 'markSent', nowMs: at('10:00'), serverTimestamp });
  const lines = [];
  const counts = await replayConfirmedSends({ mathmaster: mathmasterFor(db, clockAt(at('10:05'))), pending, log: (line) => lines.push(line), wait: noWait });
  assert.deepEqual(counts, { recorded: 0, refused: 1, waiting: 0 });
  assert.deepEqual(await pending.list(), []);
  assert.match(lines[0], /would not record it/);
  assert.equal(contactsIn(db).length, 1, 'It was sent wrote the record once');
});

test('a refusal is told from a lost connection by the server\'s code', () => {
  assert.equal(isRefusal(Object.assign(new Error('x'), { code: 'failed-precondition' })), true);
  assert.equal(isRefusal(Object.assign(new Error('x'), { code: 'functions/failed-precondition' })), true);
  assert.equal(isRefusal(Object.assign(new Error('x'), { code: 'functions/unavailable' })), false);
  assert.equal(isRefusal(Object.assign(new Error('x'), { code: 'functions/internal' })), false);
  assert.equal(isRefusal(gone()), false);
});

test('the saved sends live in chrome.storage.local, one per email, and old ones drop out', async () => {
  const area = new Map();
  let now = 1000;
  const store = createStoragePending({ get: async (key) => area.get(key), set: async (key, value) => { area.set(key, structuredClone(value)); } }, { now: () => now });
  await store.save({ jobId: 'j1', confirmedAtMs: 1000, selectedAtSend: ['1500101'] });
  await store.save({ jobId: 'j2', confirmedAtMs: 1000, selectedAtSend: ['1500103'] });
  assert.deepEqual((await store.list()).map((entry) => entry.jobId), ['j1', 'j2']);
  await store.remove('j1');
  assert.deepEqual(Object.keys(area.get('teamsEmailConfirmed')), ['j2']);
  now = 1000 + PENDING_MAX_AGE_MS + 1;
  assert.deepEqual(await store.list(), []);
});

test('MathMaster refuses start (switch turned off meanwhile): Send is never pressed', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const original = teams.setAttachGrade;
  teams.setAttachGrade = async (input) => { db.store.set('disciplineStatus/teamsNotices', { mode: 'off' }); return original(input); };
  const result = await run(db, teams);
  assert.equal(teams.sent.length, 0);
  assert.equal(result.counts.notStarted, 1);
  assert.match(result.reason, /turned off/);
});

test('a class-wide message goes with No Report', async () => {
  const db = world();
  await queue(db, { kind: 'classWide', studentIds: ['u-ben'], familyCount: 1, subject: 'Test Friday', body: 'The unit test is Friday.' });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  await run(db, teams);
  assert.equal(teams.sent[0].attachGrade, false);
  assert.deepEqual(teams.sent[0].to, ['1500102']);
});

test('a class-wide message TEAMS would send with another report (the elementary one) is refused', async () => {
  const db = world();
  await queue(db, { kind: 'classWide', studentIds: ['u-ben'], familyCount: 1, subject: 'Test Friday', body: 'The unit test is Friday.' });
  const teams = createFakeEmailParents({ sections: SECTIONS, report: 'Individual Progress Report (Elementary)' });
  await run(db, teams);
  assert.equal(teams.sent.length, 0);
  assert.match(jobsIn(db)[0].reason, /would attach a report to a class-wide message/);
});

test('not mapped yet: the run stops before claiming anything, and says why', async () => {
  const db = world();
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const result = await run(db, createUnmappedTeamsEmailAdapter());
  assert.equal(result.stopped, true);
  assert.equal(result.reason, TEAMS_EMAIL_NOT_MAPPED);
  assert.equal(jobsIn(db)[0].state, 'queued', 'nothing was claimed');
});

test('off (no switch document, as in production; SchoolStatus live does not count): the run stops at once', async () => {
  const db = world({ mode: null, schoolStatus: { mode: 'live' } });
  const teams = createFakeEmailParents({ sections: SECTIONS });
  const result = await run(db, teams);
  assert.equal(result.stopped, true);
  assert.match(result.reason, /turned off/);
  assert.deepEqual(teams.steps, []);
});

test('the screen check: exact selection (leading zeros aside), words compared without whitespace, report, parents, Copy Teacher', () => {
  const job = { sectionRef: 'S', districtIds: ['1500101'], subject: 'S', body: 'B\nC', attachGrade: true };
  const screen = { sectionRef: 'S', students: [{ sis: '01500101', selected: true }, { sis: '2', selected: false }], subject: 'S', body: 'B\r\nC', attachGrade: true, report: 'Individual Progress Report (Secondary)', canSend: true };
  assert.equal(checkEmailScreen(screen, job).ok, true);
  // CKEditor 4 writes "<br />\n" and a newline between paragraphs: a line break read back as a blank line is the same message.
  const letter = 'Dear Parent,\n\nYour child is below 70.\nCome to tutoring.\n\nThank you,\nMr. Hawkins';
  assert.equal(checkEmailScreen({ ...screen, body: 'Dear Parent,\n\nYour child is below 70.\n\nCome to tutoring.\n\n\n\nThank you,\n\nMr. Hawkins' }, { ...job, body: letter }).ok, true);
  assert.equal(checkEmailScreen({ ...screen, body: 'B \n\n\n' }, { ...job, body: 'B' }).ok, true);
  assert.equal(checkEmailScreen({ ...screen, body: 'two  words' }, { ...job, body: 'two  words' }).ok, true);
  assert.match(checkEmailScreen({ ...screen, body: 'B\nD' }, job).reason, /did not take the message exactly/);
  assert.match(checkEmailScreen({ ...screen, body: 'BC' }, job).reason, /did not take the message exactly/, 'words run together are a change');
  assert.match(checkEmailScreen({ ...screen, attachGrade: false }, job).reason, /attached grade/);
  assert.match(checkEmailScreen({ ...screen, sectionRef: 'X' }, job).reason, /section X/);
  assert.match(checkEmailScreen({ ...screen, students: [] }, job).reason, /did not select 1/);
  assert.match(checkEmailScreen({ ...screen, canSend: false }, job).reason, /Send is not available/);
  // A parent list that differs, or Copy Teacher, is its own reason (not "Send is not available").
  assert.match(checkEmailScreen({ ...screen, parentsMatch: false }, job).reason, /parents TEAMS lists on Submit Email are not the ones selected/);
  assert.match(checkEmailScreen({ ...screen, copyTeacherOk: false }, job).reason, /Copy Teacher/);
  // A class-wide message: "No Report" only.
  const classWide = { ...job, attachGrade: false };
  assert.equal(checkEmailScreen({ ...screen, attachGrade: false, report: 'No Report' }, classWide).ok, true);
  assert.match(checkEmailScreen({ ...screen, attachGrade: false, report: 'Individual Progress Report (Elementary)' }, classWide).reason, /would attach a report/);
  assert.match(checkEmailScreen({ ...screen, attachGrade: false, report: undefined }, classWide).reason, /would attach a report/);
  // No subject in MathMaster: TEAMS's own must be there, and is what the check returns.
  assert.equal(checkEmailScreen({ ...screen, subject: 'From: Hawkins  Course:15001/03' }, { ...job, subject: '' }).subject, 'From: Hawkins Course:15001/03');
  assert.match(checkEmailScreen({ ...screen, subject: ' ' }, { ...job, subject: '' }).reason, /subject is empty/);
});

test('who TEAMS can email: listed students; dropped ones are not on the roster; no email row is no parent email', () => {
  const screen = { students: [{ sis: '1500101', listed: true }, { sis: '1500103', listed: false, why: 'noParentEmail' }, { sis: '1500104', listed: false, why: 'notOnRoster' }] };
  assert.deepEqual(emailReach(screen, ['01500101', '1500103', '1500104', '1500105']), {
    reachable: ['01500101'],
    skipped: [{ sis: '1500103', why: 'noParentEmail' }, { sis: '1500104', why: 'notOnRoster' }, { sis: '1500105', why: 'notOnRoster' }],
  });
});

test('the panel sends only on Send queued emails, under the TEAMS lock, through the mapped driver, with saved sends replayed', () => {
  const panel = readFileSync('extensions/teams-sync/panel.js', 'utf8');
  const send = panel.slice(panel.indexOf("$('#emails-send').onclick"), panel.indexOf("$('#emails-stop').onclick"));
  assert.ok(send.indexOf('await takeTeams()') > 0 && send.indexOf('await takeTeams()') < send.indexOf('runTeamsEmails('), 'the lock first');
  assert.equal(panel.match(/runTeamsEmails\(/g).length, 1, 'one place runs it');
  assert.match(send, /pending: emailPending/, 'confirmed sends are kept until MathMaster records them');
  assert.match(panel, /const emailPending = createStoragePending\(storageArea\(chrome\.storage\.local\)\);/);
  const status = panel.slice(panel.indexOf('const showEmailStatus = async'), panel.indexOf("$('#emails-send').onclick"));
  assert.match(status, /await replayConfirmedSends\(\{ mathmaster, pending: emailPending, log, tries: 2 \}\)/, 'replayed when the page opens');
  assert.match(panel, /return createTeamsEmailDriver\(\{/);
  assert.ok(panel.indexOf("const tabId = await findTab(TEAMS_URLS, 'DeSoto TEAMS');") < panel.indexOf('openTab: openTeamsEmailTab'), 'the teacher\'s TEAMS tab is found before a second is opened');
  assert.doesNotMatch(panel, /confirmTest|TEST MODE/, 'no test mode: TEAMS has no test recipients');
  assert.doesNotMatch(readFileSync('extensions/teams-sync/panel.html', 'utf8'), /Keep Parent Contact open|TEST EMAIL/);
  // 0.6.1: behaviour changed (review of #701); the slow-TEAMS wait of 0.5.4 is kept.
  // Later versions (0.7.0: TEAMS's Extra Credit Only; 0.8.0: the report card) keep both, so the
  // version is held to at least 0.6.1, not pinned to it.
  const version = JSON.parse(readFileSync('extensions/teams-sync/manifest.json', 'utf8')).version.split('.').map(Number);
  assert.ok(version[0] > 0 || version[1] > 6 || (version[1] === 6 && version[2] >= 1), `0.6.1 or later, not ${version.join('.')}`);
});
