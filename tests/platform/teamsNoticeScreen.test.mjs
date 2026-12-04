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

test('rows: last contact and the 7-day warning from Parent Contacts too; test-mode students cannot be ticked', () => {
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
    confirmation: { selectedAtSend: ['1500101'], sentTo: null, familyCount: 2, note: '' },
  });
  assert.equal(changes, 1, 'status changes nothing');
  const target = {};
  const undo = installTeamsNoticeBridge(bridge, target);
  assert.equal(target.mathmasterTeamsNotices, bridge);
  undo();
  assert.equal(target.mathmasterTeamsNotices, undefined);
});
