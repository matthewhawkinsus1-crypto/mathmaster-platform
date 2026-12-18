// THE TEACHER'S RESTROOM PASS STRIP, mounted as the connector bridges mount it once the server says a class has the
// pass on (build step 4), over a stand-in teacher screen, with a stand-in server shared with a student's card: the
// client restroomPassClient.js would be. Driven by tests/browser/restroomPassTeacher.mjs.
//
//   ?scenario=quiet|out|line|emergency|backClaimed   what is open when the page opens
//   &view=classic|new                                 the teacher's view (on a phone the new view has a bottom rail)
//   &student=1                                        also draw the student S1's card beside it (one server)
//   &marks=lastYear                                   one mark confirmed for last school year (T4: "Still applies?")
//   &mode=closing                                     R-CLOSE: the server answers no class on (the district's switch
//                                                     off), and the class is followed only to mark back who is out
//   &settings=off                                     T1: no class on, but Algebra I may be turned on (the quiet strip);
//                                                     Geometry's school does not have the pass
//   &rules=changed                                    the district stopped allowing a weekly limit after the answer
//                                                     was given: the server refuses one, in its own words
//   &skew=5                                           T3: the device's clock is 5 minutes slow; the server's answer
//                                                     says its own time (at), and the time out follows the server's
//
// window.__calls lists the callables made; window.__open() the open passes; window.__studentAsks(sid) asks for a
// student as their own card would.
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import '../../src/App.css';
import '../../src/components/teacher/next/teacherNext.css';
import RestroomPassStrip from '../../src/components/teacher/restroomPass/RestroomPassStrip.jsx';
import RestroomPassCard from '../../src/components/student/restroomPass/RestroomPassCard.jsx';
import { classPolicyProblems } from '../../functions/shared/restroomPass.mjs';

const params = new URLSearchParams(window.location.search);
const scenario = params.get('scenario') || 'quiet';
if (params.get('view') === 'new') document.documentElement.dataset.teacherView = 'new';
// The server's time: the device's, unless the device's clock is set slow (&skew).
const SKEW_MS = Number(params.get('skew') || 0) * 60_000;
const minutes = (offset) => new Date(Date.now() + SKEW_MS + offset * 60_000).toISOString();

const settingsMode = params.get('settings') === 'off';
const CLASSES = [{ id: 'C1', name: 'Algebra I', period: 'Period 2' }, ...(settingsMode ? [{ id: 'C2', name: 'Geometry', period: 'Period 4' }] : [])];
const STUDENTS = [
  { id: 'S1', classId: 'C1', firstName: 'Ada', lastName: 'Lovelace' },
  { id: 'S2', classId: 'C1', firstName: 'Ben', lastName: 'Okafor' },
  { id: 'S3', classId: 'C1', firstName: 'Cy', lastName: 'Young' },
  { id: 'S4', classId: 'C1', firstName: 'Dee', lastName: 'Park' },
];
const SEEDS = {
  quiet: [],
  out: [{ id: 'r1', studentId: 'S1', status: 'out', kind: 'regular', approvedAt: minutes(-4) }],
  line: [
    { id: 'r1', studentId: 'S1', status: 'out', kind: 'regular', approvedAt: minutes(-3) },
    { id: 'r2', studentId: 'S2', status: 'waiting', kind: 'regular' },
    { id: 'r3', studentId: 'S3', status: 'waiting', kind: 'regular' },
  ],
  emergency: [{ id: 'r1', studentId: 'S4', status: 'out', kind: 'emergency', approvedAt: minutes(-1) }],
  backClaimed: [
    { id: 'r1', studentId: 'S1', status: 'backClaimed', kind: 'regular', approvedAt: minutes(-6) },
    { id: 'r2', studentId: 'S2', status: 'waiting', kind: 'regular' },
  ],
};

// The stand-in server: one class, max one out at once, numbers-only line.
let sequence = 0;
const requests = new Map((SEEDS[scenario] || []).map((entry) => [entry.id, { ...entry, classId: 'C1', open: true, sequence: (sequence += 1) }]));
// A mark from last school year (T4): its row asks "Still applies?" until the teacher confirms it for this one.
const SCHOOL_YEAR = '2026-07-01';
const marks = new Map(params.get('marks') === 'lastYear' ? [['S3', { id: 'C1__S3', classId: 'C1', studentId: 'S3', confirmedForYear: '2025-07-01' }]] : []);
const listeners = { open: new Set(), marks: new Set(), ticket: new Set(), board: new Set() };
window.__calls = [];
const openList = () => [...requests.values()].filter((entry) => entry.open);
const board = () => ({ waiting: openList().filter((entry) => entry.status === 'waiting').sort((a, b) => a.sequence - b.sequence).map((entry) => `t-${entry.id}`), outCount: openList().filter((entry) => entry.status === 'out' || entry.status === 'backClaimed').length });
const ticketOf = (studentId) => {
  const entry = openList().find((candidate) => candidate.studentId === studentId);
  return entry ? { status: entry.status, lineToken: `t-${entry.id}`, goAt: entry.approvedAt ?? null } : null;
};
const emit = () => {
  listeners.open.forEach((send) => send(openList().map((entry) => ({ ...entry }))));
  listeners.marks.forEach((send) => send([...marks.values()]));
  listeners.board.forEach((send) => send(board()));
  listeners.ticket.forEach(({ studentId, send }) => send(ticketOf(studentId)));
};
const refuse = (message, details = {}) => { throw Object.assign(new Error(message), { code: 'functions/failed-precondition', details }); };
const outCount = () => openList().filter((entry) => entry.status === 'out' || entry.status === 'backClaimed').length;
const close = (entry, status = 'back') => { entry.open = false; entry.status = status; };

// The class settings as the server holds them, and its answer (T1 to T4): the district's rules and each class's state.
const DISTRICT = { schoolsOn: ['sch-000000000001'] };
const SERVER_DISTRICT = params.get('rules') === 'changed' ? { ...DISTRICT, weeklyLimitAllowed: false } : DISTRICT;
const ALLOWED = {
  weeklyLimitAllowed: true, passTiersAllowed: false,
  bounds: { weeklyLimit: [1, 10], maxOutAtOnce: [1, 5], reminderMinutes: [3, 10], longAbsenceMinutes: [8, 20] },
  noPassStartMinutes: 5, noPassEndMinutes: 5, noPassPeriods: ['Period 5'],
};
const DEFAULTS = { enabled: false, weeklyLimit: null, maxOutAtOnce: 1, reminderMinutes: 5, longAbsenceMinutes: 10, nudgeWaiting: false, passTiers: false, today: null };
const policies = new Map([['C1', { ...DEFAULTS, enabled: !settingsMode, weeklyLimit: 2 }], ...(settingsMode ? [['C2', DEFAULTS]] : [])]);
const answerNow = () => {
  const classStates = [...policies.entries()].map(([classId, policy]) => {
    const mayTurnOn = classId === 'C1';
    return { classId, enabled: mayTurnOn && policy.enabled, mayTurnOn, why: mayTurnOn ? null : 'The restroom pass is not on for this school.', policy: { ...policy } };
  });
  const classes = classStates.filter((state) => state.enabled).map((state) => state.classId);
  return { on: classes.length > 0, classes, classStates, allowed: ALLOWED, at: minutes(0), ...(classes.length ? { schoolYear: SCHOOL_YEAR } : {}) };
};
window.__policies = () => Object.fromEntries(policies);

const teacher = {
  state: async () => { window.__calls.push('restroomPassState:teacher'); return answerNow(); },
  saveClassPolicy: async (classId, policy) => {
    window.__calls.push(`saveRestroomPassClassPolicy:${classId}`);
    // The server's own check, against the district's rules as they are now.
    const problems = classPolicyProblems(policy, SERVER_DISTRICT);
    if (problems.length) throw Object.assign(new Error(problems.join(' ')), { code: 'functions/invalid-argument' });
    policies.set(classId, { ...DEFAULTS, ...policy });
    return { classId, policy };
  },
  decide: async ({ action, requestId, studentId, approveOverMax = false, countToLimit = false }) => {
    window.__calls.push(`decideRestroomPass:${action}${approveOverMax ? ':overMax' : ''}${countToLimit ? ':counted' : ''}`);
    const entry = requests.get(requestId);
    if (action === 'approve') {
      if (!entry || entry.status !== 'waiting') refuse('That student is not waiting.');
      if (outCount() >= 1 && !approveOverMax) refuse(`${outCount()} already out. Approve anyway?`, { restroomPassOverMax: outCount() });
      Object.assign(entry, { status: 'out', approvedAt: new Date().toISOString() });
    } else if (action === 'notNow') Object.assign(entry, { status: 'notNow' });
    else if (action === 'back' || action === 'clear') close(entry);
    else if (action === 'notBackYet') Object.assign(entry, { status: 'out' });
    else if (action === 'clearAndApproveNext') {
      close(entry);
      const next = openList().filter((candidate) => candidate.status === 'waiting').sort((a, b) => a.sequence - b.sequence)[0];
      if (next) Object.assign(next, { status: 'out', approvedAt: new Date().toISOString() });
    } else if (action === 'givePass') {
      if (openList().some((candidate) => candidate.studentId === studentId)) refuse('That student already has a pass open.');
      const id = `g${(sequence += 1)}`;
      requests.set(id, { id, classId: 'C1', studentId, status: 'out', kind: 'teacherGiven', open: true, sequence, approvedAt: new Date().toISOString() });
    }
    emit();
    return { action };
  },
  setStudentStatus: async ({ studentId, action }) => {
    window.__calls.push(`setRestroomPassStudentStatus:${action}`);
    if (action === 'unmark') marks.delete(studentId);
    else marks.set(studentId, { id: `C1__${studentId}`, classId: 'C1', studentId, confirmedForYear: SCHOOL_YEAR });
    emit();
    return { action };
  },
  classHistory: async () => {
    window.__calls.push('listClassRestroomPasses');
    return { passes: [
      { studentName: 'Ada Lovelace', date: '2027-01-11', period: 'Period 2', start: minutes(-60), end: minutes(-56), minutes: 4, kind: 'regular' },
      { studentName: 'Dee Park', date: '2027-01-08', period: 'Period 2', start: minutes(-4000), end: minutes(-3998), minutes: 2, kind: 'emergency' },
    ] };
  },
  callerDistrict: async () => 'district-a',
  watchOpenRequests: (classId, district, send) => { listeners.open.add(send); send(openList().map((entry) => ({ ...entry }))); return () => listeners.open.delete(send); },
  watchMarks: (classId, district, send) => { listeners.marks.add(send); send([...marks.values()]); return () => listeners.marks.delete(send); },
};

const studentAsks = (studentId, kind = 'regular') => {
  const id = `s${(sequence += 1)}`;
  const status = kind === 'emergency' ? 'out' : 'waiting';
  requests.set(id, { id, classId: 'C1', studentId, status, kind, open: true, sequence, ...(status === 'out' ? { approvedAt: new Date().toISOString() } : {}) });
  emit();
  return id;
};
window.__studentAsks = studentAsks;
window.__open = () => openList().map((entry) => ({ ...entry }));
const studentClient = {
  state: async () => {
    window.__calls.push('restroomPassState:student');
    const ticket = ticketOf('S1');
    const mine = openList().find((entry) => entry.studentId === 'S1');
    return { on: true, window: 'open', opensAt: minutes(-10), closesAt: minutes(40), endsAt: minutes(60), noPassStartMinutes: 0, noPassEndMinutes: 0, nextWeekStarts: '2027-01-18', waiting: board().waiting.length, classId: 'C1', at: minutes(0), ...(ticket ? { ticket, requestId: mine.id } : {}) };
  },
  request: async ({ kind }) => { window.__calls.push(`requestRestroomPass:${kind}`); const id = studentAsks('S1', kind); return { requestId: id, ticket: ticketOf('S1') }; },
  leave: async (requestId) => { window.__calls.push('leaveRestroomPassLine'); close(requests.get(requestId), 'left'); emit(); return {}; },
  back: async (requestId) => { window.__calls.push('markRestroomPassBack'); Object.assign(requests.get(requestId), { status: 'backClaimed' }); emit(); return {}; },
  history: async () => ({ passes: [] }),
  watchTicket: (requestId, send) => { const entry = { studentId: 'S1', send }; listeners.ticket.add(entry); send(ticketOf('S1')); return () => listeners.ticket.delete(entry); },
  watchBoard: (classId, send) => { listeners.board.add(send); send(board()); return () => listeners.board.delete(send); },
};

function Page() {
  const withStudent = params.get('student') === '1';
  return (
    <div style={{ fontFamily: '"Segoe UI", sans-serif', background: 'var(--mm-surface-sunken, #f8f9fa)', minHeight: '100vh', padding: 20 }}>
      {params.get('mode') === 'closing'
        ? <RestroomPassStrip client={teacher} answer={{ on: false, classes: [] }} district="district-a" closingClasses={['C1']} classes={CLASSES} students={STUDENTS} />
        : <RestroomPassStrip client={teacher} answer={answerNow()} district="district-a" classes={CLASSES} students={STUDENTS} />}
      <div style={{ display: 'grid', gridTemplateColumns: withStudent ? 'repeat(auto-fit, minmax(320px, 1fr))' : '1fr', gap: 20 }}>
        <section aria-label="A teacher screen" style={{ background: 'var(--mm-surface, #fff)', borderRadius: 14, padding: 20, minHeight: 300 }}>
          <h1 style={{ marginTop: 0, fontSize: 'calc(24 * var(--mm-px))' }}>Algebra I · Period 2</h1>
          <p>Today's lesson: solving two-step equations. The restroom pass strip stays out of the way of the lesson.</p>
        </section>
        {withStudent && (
          <section aria-label="Ada's screen" style={{ maxWidth: 520 }}>
            <RestroomPassCard client={studentClient} />
          </section>
        )}
      </div>
      {params.get('view') === 'new' && <nav aria-label="Teacher navigation" className="tn-rail" style={{ minHeight: 60 }}><span style={{ padding: 16 }}>Navigation</span></nav>}
    </div>
  );
}
createRoot(document.getElementById('root')).render(<Page />);
