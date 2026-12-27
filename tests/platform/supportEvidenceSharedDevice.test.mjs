// ONE CHROMEBOOK, TWO STUDENTS, NO RELOAD BETWEEN THEM: EACH HAS THEIR OWN
// SUPPORT RECORDS (src/App.jsx, useEngagementLedger.js).
//
// App stays mounted from the first sign-in to the end of the page
// (app/shell/AppShell.jsx), so what it remembers outlives a sign-out. Its memory
// of the support records already sent did not say whose they were. A profile
// from before versioning has no revision id to tell two students apart, so the
// second student to open the same assignment had none of their opening records
// sent, and their report said nothing was provided.
//
// Node cannot import App.jsx, so these run App's own statements, taken from the
// file, with stand-ins for React's hooks. The same thing in a real browser under
// the real rules: tests/browser/realRules/sharedDeviceSupportRecords.mjs.
// Synthetic identities only.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { launchSupportRecords, studentMayRecordSupport, usedRecordKey } from '../../src/platform/supportEvidence/studentSupportTelemetry.js';
import { epochMinuteOf, isEngagedNow } from '../../functions/shared/supportEvidenceModel.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
/** From the first line that starts a piece of code to the end of the line that closes it, both of which must be there. */
const piece = (source, from, to) => {
  const start = source.indexOf(from);
  assert.ok(start >= 0, `not found: ${from}`);
  const end = source.indexOf(to, start);
  assert.ok(end > start, `not found after it: ${to}`);
  return source.slice(start, source.indexOf('\n', end));
};

/** React's useRef and useEffect for one mounted component: what they keep lasts from one draw to the next. */
const mounted = () => {
  const kept = [];
  let at = 0;
  let due = [];
  return {
    useRef: (first) => { const slot = at; at += 1; kept[slot] ||= { current: first }; return kept[slot]; },
    useEffect: (run, deps) => {
      const slot = at; at += 1;
      const before = kept[slot];
      if (before && deps.every((entry, index) => Object.is(entry, before.deps[index]))) return;
      due.push(() => { before?.stop?.(); kept[slot] = { deps, stop: run() }; });
    },
    draw: (component) => { at = 0; const drawn = component(); due.splice(0).forEach((run) => run()); return drawn; },
  };
};

const recorderSource = piece(read('src/App.jsx'), 'const supportEvidenceSeenRef = useRef(', '}, [isStudentAssignment, activeAssignmentId, activeAssignmentData, isPracticeMode');

/** App, as far as the support records go, on one page: `show(user, assignmentId)` draws it, `used(...)` presses a tool. */
const openPage = ({ refuse = () => false } = {}) => {
  const page = mounted();
  const sent = [];
  let recordNow = null;
  const names = ['useRef', 'useEffect', 'db', 'user', 'activeAssignmentId', 'activeAssignmentData', 'isStudentAssignment', 'isPracticeMode', 'activeQuestions',
    'studentRequiredFor', 'hasPracticePassFor', 'resolveQuestionActivityRole', 'launchSupportRecords', 'studentMayRecordSupport', 'usedRecordKey', 'saveStudentSupportEvidence'];
  const component = new Function(...names, `${recorderSource}\nreturn recordStudentSupportEvidence;`);
  const question = { type: 'multipleChoice' };
  const assignments = {};
  return {
    sent,
    show: (user, assignmentId = null) => {
      const assignment = assignmentId ? (assignments[assignmentId] ||= { id: assignmentId, questions: [question] }) : null;
      recordNow = page.draw(() => component(
        page.useRef, page.useEffect, {}, user, assignmentId, assignment, Boolean(user && assignment), false, assignment ? [question] : [],
        () => ({ indices: [0], status: 'none' }), () => false, () => 'classwork', launchSupportRecords, studentMayRecordSupport, usedRecordKey,
        async ({ event, deterministic }) => { sent.push({ ...event, deterministic }); return refuse(event) ? { refused: true } : { recorded: true }; },
      ));
    },
    used: (supportId) => recordNow({ supportId, eventType: 'used', questionIndex: 0 }),
  };
};

const student = (id, profile) => ({ id, role: 'student', classId: 'class-a', assignedTeacherEmail: 'teacher.a@example.test', profile });
// A profile from before versioning: no revision id.
const EARLIER = { accommodations: ['high-contrast', 'graph-paper', 'text-to-speech'] };
const ONE = student('S_ONE', EARLIER);
const TWO = student('S_TWO', EARLIER);
const NO_SUPPORTS = student('S_NONE', { accommodations: [] });
const openings = (page, id) => page.sent.filter((record) => record.studentId === id && record.deterministic).map((record) => record.supportId).sort();
const settled = () => new Promise((resolve) => { setImmediate(resolve); });

test('the second student to open the assignment has their opening records sent, as the first had', () => {
  const page = openPage();
  page.show(ONE, 'A1');
  assert.deepEqual(openings(page, 'S_ONE'), ['graph-paper', 'high-contrast']);
  page.show(null);
  page.show(TWO);
  page.show(TWO, 'A1');
  assert.deepEqual(openings(page, 'S_TWO'), ['graph-paper', 'high-contrast']);
});

test('so has a student who opens it after one who has no supports at all', () => {
  const page = openPage();
  page.show(NO_SUPPORTS, 'A1');
  assert.equal(page.sent.length, 0);
  page.show(null);
  page.show(TWO, 'A1');
  assert.deepEqual(openings(page, 'S_TWO'), ['graph-paper', 'high-contrast']);
});

test('a support both students use on the same question in the same minute is recorded for each', () => {
  const page = openPage();
  page.show(ONE, 'A1');
  page.used('text-to-speech');
  page.show(null);
  page.show(TWO, 'A1');
  page.used('text-to-speech');
  page.used('text-to-speech');
  assert.deepEqual(page.sent.filter((record) => record.eventType === 'used').map((record) => record.studentId), ['S_ONE', 'S_TWO']);
});

test('one student opening it again, or signing back in, sends nothing twice', () => {
  const page = openPage();
  page.show(ONE, 'A1');
  page.show(ONE);
  page.show(ONE, 'A1');
  page.show(null);
  page.show(TWO, 'A1');
  page.show(null);
  page.show(ONE, 'A1');
  assert.deepEqual(openings(page, 'S_ONE'), ['graph-paper', 'high-contrast']);
  assert.deepEqual(openings(page, 'S_TWO'), ['graph-paper', 'high-contrast']);
});

test('one student\'s refused record is asked again for them, and not for the other', async () => {
  let refusing = true;
  const page = openPage({ refuse: (event) => refusing && event.studentId === 'S_ONE' && event.supportId === 'graph-paper' });
  page.show(ONE, 'A1');
  page.show(null);
  page.show(TWO, 'A1');
  await settled();
  refusing = false;
  page.show(null);
  page.show(ONE, 'A1');
  assert.deepEqual(openings(page, 'S_ONE'), ['graph-paper', 'graph-paper', 'high-contrast']);
  assert.deepEqual(openings(page, 'S_TWO'), ['graph-paper', 'high-contrast']);
});

test('the minute the Chromebook changes hands counts for both students, once each', () => {
  const source = read('src/platform/supportEvidence/useEngagementLedger.js');
  const body = piece(source, 'export default function useEngagementLedger(', '\n}\n').replace('export default ', '');
  const page = mounted();
  const minutes = [];
  let tick = null;
  const nowMs = Date.UTC(2026, 11, 7, 15, 0, 10);
  const useLedger = new Function('useRef', 'useEffect', 'epochMinuteOf', 'isEngagedNow', 'recordEngagementMinute', 'ENGAGEMENT_LEDGER_TICK_MS', 'Date', 'window', `${body}\n}\nreturn useEngagementLedger;`)(
    page.useRef, page.useEffect, epochMinuteOf, isEngagedNow, async ({ studentId, assignmentId }) => { minutes.push(`${studentId} ${assignmentId}`); }, 5000,
    { now: () => nowMs }, { setInterval: (run) => { tick = run; return 1; }, clearInterval: () => { tick = null; } },
  );
  const db = {};
  const lastInteractionRef = { current: nowMs };
  const show = (studentId) => page.draw(() => useLedger({ db, enabled: Boolean(studentId), studentId, assignmentId: 'A1', creditEligible: true, lastInteractionRef }));
  show('S_ONE'); tick();
  show(null);
  assert.equal(tick, null);
  show('S_TWO'); tick();
  assert.deepEqual(minutes, ['S_ONE A1', 'S_TWO A1']);
});
