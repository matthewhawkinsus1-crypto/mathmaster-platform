// Parent Contact → Failure notices (TeamsFailureNotices.jsx) and what it
// shows (teamsNoticeModel.js). The browser only offers: these pin that the
// screen sends what the teacher ticked and confirmed, that nothing is queued
// without the confirm's Send, and that the extension's bridge passes on only
// the protocol's fields. The journey is tests/browser/teamsFailureNotices.mjs.

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  defaultTicked, lastContactByStudent, noticeActions, noticeBatches, noticeConfirm, noticeRows, noticeStateWords, recentFailureContacts,
} from '../../src/platform/teacher/teamsNoticeModel.js';
import { createTeamsNoticeBridge, installTeamsNoticeBridge } from '../../src/platform/teacher/teamsNoticeBridge.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const NOW = Date.parse('2026-12-04T15:00:00Z');
const DAY = 86400000;
const prepared = {
  kind: 'failure',
  students: [
    { studentId: 'a', name: 'Ada', average: 64, sectionRef: 'S1', recentNoticeAtMs: null, sendable: true },
    { studentId: 'c', name: 'Cal', average: 52, sectionRef: 'S2', recentNoticeAtMs: NOW - DAY, sendable: true },
    { studentId: 'd', name: 'Dee', average: 69, sectionRef: 'S1', recentNoticeAtMs: null, sendable: false },
  ],
};

test('rows: last contact and the 7-day warning from Parent Contacts too; a student marked not sendable cannot be ticked', () => {
  const contacts = [
    { studentId: 'a', occurredAt: new Date(NOW - 3 * DAY).toISOString(), category: 'failingGrade', recordType: 'contact' },
    { studentId: 'a', occurredAt: new Date(NOW - 1 * DAY).toISOString(), category: 'other', recordType: 'followUpResolution' },
    { studentId: 'd', occurredAt: new Date(NOW - 9 * DAY).toISOString(), category: 'failingGrade', recordType: 'contact' },
  ];
  const rows = noticeRows({ prepared, contacts, nowMs: NOW });
  assert.equal(rows[0].recentNoticeAtMs, NOW - 3 * DAY, 'a hand-logged failure notice counts');
  assert.equal(rows[0].lastContactAtMs, NOW - 3 * DAY, 'a follow-up resolution is not a contact');
  assert.equal(rows[2].recentNoticeAtMs, null, 'older than 7 days');
  assert.deepEqual([...defaultTicked(rows)], ['a', 'c'], 'all ticked, except who cannot be sent to');
  assert.equal(noticeRows({ prepared: { ...prepared, kind: 'classWide' }, contacts, nowMs: NOW })[1].recentNoticeAtMs, null);
  assert.equal(lastContactByStudent(contacts).get('d').atMs, NOW - 9 * DAY);
  assert.equal(recentFailureContacts(contacts, NOW).size, 1);
});

test('the 7-day warning counts the failure notices logged by hand for the owner\'s first sends', () => {
  const byHand = { studentId: 'c', occurredAt: new Date(NOW - DAY).toISOString(), category: 'academics', outcome: 'Failure notice sent', method: 'email', source: 'teamsFailureNotice', recordType: 'contact' };
  assert.equal(recentFailureContacts([byHand], NOW).get('c'), NOW - DAY);
  assert.equal(recentFailureContacts([{ ...byHand, source: undefined }], NOW).get('c'), NOW - DAY, 'academics + "Failure notice" is enough');
  assert.equal(recentFailureContacts([{ ...byHand, source: undefined, outcome: 'Talked about tutoring' }], NOW).size, 0);
  const rows = noticeRows({ prepared, contacts: [byHand], nowMs: NOW });
  assert.equal(rows[1].recentNoticeAtMs, NOW - DAY);
});

test('Send again asks first when it could email a family twice: an unknown email, or an older one after a newer send', () => {
  const unknown = { id: 'j1', state: 'unknown', students: [{ studentId: 'a' }, { studentId: 'c' }] };
  const [, again] = noticeActions(unknown);
  assert.equal(again.action, 'requeue');
  assert.equal(again.confirm, 'If TEAMS already sent it, these 2 families get it twice.');
  const failed = { id: 'j1', state: 'failed', queuedAtMs: NOW, students: [{ studentId: 'a' }] };
  assert.equal(noticeActions(failed)[0].confirm, undefined, 'nothing newer: no question');
  const newer = { id: 'j2', state: 'sent', sentAtMs: NOW + 1000, recipients: ['a'] };
  assert.match(noticeActions(failed, [failed, newer])[0].confirm, /A newer message for this class already went to 1 of these families/);
  assert.match(noticeActions({ ...failed, state: 'cancelled' }, [newer])[0].confirm, /already went/);
  const source = executableSource(readFileSync('src/components/teacher/TeamsFailureNotices.jsx', 'utf8'));
  const offer = region(source, 'const offer = (job,', 'const askSwitch', 'offer');
  assert.match(offer, /if \(!warning\) \{ resolve\(job, action\); return; \}/);
  assert.match(offer, /run: \(\) => resolve\(job, action, true\)/, 'acknowledged only from the confirm');
  assert.match(source, /noticeActions\(job, jobs\)\.map\(\(entry\) => <button[^>]*onClick=\{\(\) => offer\(job, entry\)\}/);
});

test('the switch: shown only to the root administrator, turned only after a confirm that says there is no test mode', () => {
  const source = executableSource(readFileSync('src/components/teacher/TeamsFailureNotices.jsx', 'utf8'));
  assert.match(source, /\{prepared\?\.canSetSwitch && <div className="mm-notices__buttons" data-teams-notice-switch>/);
  assert.match(source, /onClick=\{\(\) => askSwitch\(mode === 'on' \? 'off' : 'on'\)\}/);
  assert.equal(source.match(/setTeamsNoticeSwitch\(/g)?.length, 1, 'one place turns it');
  const ask = region(source, 'const askSwitch = (next) =>', 'const setSwitch', 'askSwitch');
  assert.match(ask, /no test mode: every email sent goes to the real parents on file in TEAMS/);
  assert.match(ask, /run: \(\) => setSwitch\('on'\)/);
  // Sending is offered only when it is on (anything else is off).
  assert.match(source, /disabled=\{busy \|\| loading \|\| mode !== 'on' \|\|/);
  assert.doesNotMatch(source, /TEST MODE|Test mode: not sent/);
});

test('the bridge is the workspace\'s, not this screen\'s: leaving Failure notices mid-send loses nothing', () => {
  const source = executableSource(readFileSync('src/components/teacher/TeamsFailureNotices.jsx', 'utf8'));
  assert.doesNotMatch(source, /installTeamsNoticeBridge/);
  assert.match(source, /window\.addEventListener\(TEAMS_NOTICE_CHANGED_EVENT, changed\)/);
  const hook = readFileSync('src/app/teacher/useTeamsNoticeBridge.js', 'utf8');
  assert.match(hook, /undo = installTeamsNoticeBridge\(createTeamsNoticeBridge\(\{\s*onChange: \(\) => window\.dispatchEvent\(new Event\(TEAMS_NOTICE_CHANGED_EVENT\)\),/);
  // On every teacher screen: the workspace draws the bridges' holder in both of its returns (Administration's
  // loading screen and the workspace), and the holder calls the hook.
  const workspaceSource = readFileSync('src/app/teacher/TeacherWorkspace.jsx', 'utf8');
  assert.equal(workspaceSource.split('{connectorBridges}').length - 1, 2, 'drawn in both returns');
  assert.match(workspaceSource, /const connectorBridges = \(\s*<Suspense fallback=\{null\}>\s*<DistrictConnectorBridges /);
  assert.match(readFileSync('src/app/teacher/DistrictConnectorBridges.jsx', 'utf8'), /\n {2}useTeamsNoticeBridge\(\);\n/, 'on every teacher screen');
});

test('the confirm names the class and families, sends only ticked sendable students, and says what to expect', () => {
  const rows = noticeRows({ prepared, contacts: [], nowMs: NOW });
  const confirm = noticeConfirm({ rows, ticked: new Set(['a', 'c', 'd']), kind: 'failure', classLabel: 'Period 3' });
  assert.deepEqual(confirm.studentIds, ['a', 'c']);
  assert.equal(confirm.familyCount, 2);
  assert.equal(confirm.title, 'Send the failure notice for Period 3 to 2 families through TEAMS?');
  assert.ok(confirm.lines.includes('1 of them got a failure notice in the last 7 days.'));
  assert.ok(confirm.lines.includes('This class has 2 TEAMS sections, so TEAMS sends 2 emails.'));
  assert.equal(noticeConfirm({ rows, ticked: new Set(['a']), kind: 'classWide', classLabel: 'P3' }).lines[0], 'No grade is attached.');
});

test('each state has plain words and only the actions the server allows', () => {
  assert.match(noticeStateWords({ state: 'queued' }), /press Send queued emails/);
  assert.equal(noticeStateWords({ state: 'sent', recipients: ['a'] }), 'Sent to 1 family.');
  assert.deepEqual(noticeActions({ state: 'sending' }), [], 'never cancelled once sending');
  assert.deepEqual(noticeActions({ state: 'unknown' }).map((entry) => entry.action), ['markSent', 'requeue']);
  assert.deepEqual(noticeActions({ state: 'sent' }), []);
  assert.deepEqual(noticeBatches([{ id: 'j1', batchId: 'b', queuedAtMs: 1 }, { id: 'j2', batchId: 'b', queuedAtMs: 1 }, { id: 'j3', queuedAtMs: 2 }]).map((batch) => batch.jobs.length), [1, 2]);
});

test('nothing is queued except from the confirm\'s Send, with the confirm\'s own list and count', () => {
  const source = executableSource(readFileSync('src/components/teacher/TeamsFailureNotices.jsx', 'utf8'));
  assert.equal(source.match(/queueTeamsNotices\(/g)?.length, 1, 'one place queues');
  const send = region(source, 'const send = async () => {', 'const resolve = async', 'send');
  // The dialog's own snapshot, never the live selection (Codex review, #700).
  assert.match(send, /const shown = confirming;/);
  assert.match(send, /classId: shown\.classId, kind: shown\.kind, studentIds: shown\.studentIds, subject: shown\.subject, body: shown\.body, familyCount: shown\.familyCount,/);
  const dialog = region(source, '<Dialog role="alertdialog"', '</Dialog>', 'confirm dialog');
  assert.match(dialog, /onClick=\{send\}/, 'the dialog\'s Send is the only caller of send');
  assert.equal(source.match(/onClick=\{send\}/g)?.length, 1);
  assert.match(source, /onClick=\{\(\) => setConfirming\(\{ \.\.\.confirm, classId, kind, subject, body \}\)\}/, 'Send through TEAMS only opens the confirm, with what it shows');
  // A late answer for an earlier request is dropped.
  const load = region(source, 'const load = useCallback(async () => {', '}, [classId, kind, storeApi]);', 'load');
  assert.match(load, /if \(mine !== generation\.current\) return;\s*if \(result\.classId !== classId \|\| result\.kind !== kind\)/);
});

test('Parent Contact loads the screen in its own chunk', () => {
  const center = readFileSync('src/components/teacher/ParentContactCenter.jsx', 'utf8');
  assert.match(center, /const TeamsFailureNotices = lazy\(\(\) => import\('\.\/TeamsFailureNotices\.jsx'\)\);/);
  assert.doesNotMatch(center, /^import .*TeamsFailureNotices/m);
});

test('the bridge passes on only the protocol\'s fields, and refreshes the screen after each change', async () => {
  const sent = [];
  let changes = 0;
  const bridge = createTeamsNoticeBridge({ api: { teamsNoticeOutbox: async (payload) => { sent.push(payload); return { ok: true }; } }, onChange: () => { changes += 1; } });
  assert.equal(bridge.version, 1);
  await bridge.status();
  await bridge.report({ runnerId: 'ext-1', jobId: 'j', attemptId: 'a1', outcome: 'sent', extra: 'x', confirmation: { selectedAtSend: ['1500101', ''], sentTo: null, familyCount: 2, names: ['Ada'] } });
  assert.deepEqual(sent[1], {
    action: 'report', runnerId: 'ext-1', jobId: 'j', attemptId: 'a1', outcome: 'sent', reason: '',
    confirmation: { selectedAtSend: ['1500101'], sentTo: null, familyCount: 2, note: '', skipped: [], subject: '' },
  });
  // Skipped students go by district ID and a known reason only.
  await bridge.report({ runnerId: 'ext-1', jobId: 'j', attemptId: 'a1', outcome: 'sent', confirmation: { selectedAtSend: ['1'], skipped: [{ sis: '1500103', why: 'noParentEmail', name: 'Cal' }, { sis: '', why: 'x' }, { sis: '1500104', why: 'other' }], subject: 'From: T' } });
  assert.deepEqual(sent[2].confirmation.skipped, [{ sis: '1500103', why: 'noParentEmail' }, { sis: '1500104', why: 'notOnRoster' }]);
  assert.equal(sent[2].confirmation.subject, 'From: T');
  assert.equal(changes, 2, 'status changes nothing');
  const target = {};
  const undo = installTeamsNoticeBridge(bridge, target);
  assert.equal(target.mathmasterTeamsNotices, bridge);
  undo();
  assert.equal(target.mathmasterTeamsNotices, undefined);
});
