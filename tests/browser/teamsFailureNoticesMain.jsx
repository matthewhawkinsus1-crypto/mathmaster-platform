// Parent Contact → Failure notices, mounted in the real Parent Contact
// Center with a stand-in for the TEAMS email callables (the queue's rules are
// the server's, tested in tests/platform/teamsNoticeOutbox.test.mjs). Driven
// by tests/browser/teamsFailureNotices.mjs.
//
//   ?theme=light|dark   <html data-theme>
//   ?mode=on|off        the switch (TEAMS notices' own) the stand-in answers with
//   ?admin=1            the root administrator: the switch can be turned here
//   ?slow=failure       the failure list answers 1.5 s late
//   window.__teamsNotices = { calls, advance(state) }  what the screen sent, and the
//                        extension's side: move the queued job on (claimed, sending, sent, unknown)
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import ParentContactCenter from '../../src/components/teacher/ParentContactCenter.jsx';

const params = new URLSearchParams(window.location.search);
document.documentElement.dataset.theme = params.get('theme') || 'light';
let MODE = params.get('mode') || 'on';
const NOW = Date.parse('2026-12-04T15:00:00Z');
const DAY = 86400000;

const STUDENTS = [
  { studentId: 'u-ada', name: 'Ada Lovelace', average: 64, sectionRef: '15001/03', recentNoticeAtMs: NOW - 2 * DAY },
  { studentId: 'u-cal', name: 'Calvin Reyes-Montgomery', average: 52, sectionRef: '15001/03', recentNoticeAtMs: null },
  { studentId: 'u-dee', name: 'Dee Nguyen', average: 69, sectionRef: '15001/03', recentNoticeAtMs: null },
  { studentId: 'u-fay', name: 'Fay Okafor', average: 41, sectionRef: '15001/03', recentNoticeAtMs: null },
];
const calls = [];
let jobs = [];
const api = {
  prepareTeamsNotices: async ({ classId, kind }) => {
    calls.push(['prepare', { classId, kind }]);
    // ?slow=failure: the failure list answers late, after a newer request.
    if (params.get('slow') === kind) await new Promise((resolve) => { setTimeout(resolve, 1500); });
    const students = (kind === 'classWide' ? [...STUDENTS, { studentId: 'u-ben', name: 'Ben Ortiz', average: 88, sectionRef: '15001/03' }] : STUDENTS)
      .map((student) => ({ ...student, readAt: '2026-12-04T14:10:00.000Z' }));
    return {
      classId, kind, linked: true, readAt: '2026-12-04T14:10:00.000Z', averagesRead: true, stale: false, failingBelow: 70, mode: MODE, canSetSwitch: params.get('admin') === '1',
      students, skipped: [{ studentId: 'u-eve', name: 'Eve Stone', why: 'noDistrictId' }],
      text: kind === 'failure'
        ? { subject: 'Algebra I: your child\'s grade is below 70', body: 'Dear Parent or Guardian,\n\nI am writing because your child\'s current grade in Algebra I is below 70, which is failing. Their grade is attached to this email.\n\nHere is how your child can raise it:\n- Make up missing work and any grade below 70 in MathMaster.\n- Come to tutoring. Ask me for the times.\n\nPlease talk with your child about their grade. Reply to this email with any questions.\n\nThank you,\nMr. Hawkins', saved: false }
        : { subject: 'Algebra I: a note for families', body: 'Dear Parents and Guardians,\n\n\n\nThank you,\nMr. Hawkins', saved: false },
      jobs,
    };
  },
  saveTeamsNoticeDefault: async (input) => { calls.push(['saveDefault', input]); return { ...input, saved: true }; },
  queueTeamsNotices: async (input) => {
    calls.push(['queue', input]);
    const batchId = `b${calls.length}`;
    jobs = [{ id: `j${calls.length}`, batchId, kind: input.kind, classId: input.classId, sectionRef: '15001/03', subject: input.subject, mode: MODE, state: 'queued', reason: null,
      queuedAtMs: NOW + calls.length * 1000, sentAtMs: null, recipients: [], notSentStudentIds: [], unexpectedCount: 0,
      students: STUDENTS.filter((student) => input.studentIds.includes(student.studentId)).map(({ studentId, name, average }) => ({ studentId, name, average })) }, ...jobs];
    return { mode: MODE, batchId, familyCount: input.familyCount, jobs: jobs.slice(0, 1) };
  },
  listTeamsNotices: async () => ({ jobs }),
  setTeamsNoticeSwitch: async ({ mode }) => { calls.push(['switch', { mode }]); MODE = mode; return { mode }; },
  resolveTeamsNotice: async ({ jobId, action, acknowledged }) => {
    calls.push(['resolve', { jobId, action, acknowledged }]);
    jobs = jobs.map((job) => (job.id !== jobId ? job : action === 'markSent'
      ? { ...job, state: 'sent', reason: 'Marked as sent by the teacher', recipients: job.students.map((s) => s.studentId) }
      : action === 'cancel' ? { ...job, state: 'cancelled', reason: 'Cancelled by the teacher' } : { ...job, state: 'queued', reason: null }));
    return jobs.find((job) => job.id === jobId);
  },
  teamsNoticeOutbox: async () => ({}),
};
window.__teamsNotices = {
  calls,
  advance: (state) => {
    jobs = jobs.map((job, index) => (index !== 0 ? job : {
      ...job, state,
      ...(state === 'sent' ? { recipients: job.students.map((s) => s.studentId), sentAtMs: NOW + 60000 } : {}),
      ...(state === 'unknown' ? { reason: 'The extension stopped after it began sending, so this email may or may not have gone. Check TEAMS.' } : {}),
    }));
  },
};

const classes = [{ classId: 'alg1-p3', period: 'Period 3', name: 'Algebra I' }, { classId: 'alg1-p5', period: 'Period 5', name: 'Algebra I' }];
const contacts = [
  { id: 'c1', studentId: 'u-cal', occurredAt: '2026-11-20T15:00:00.000Z', method: 'phone', category: 'academics', recordType: 'contact' },
  { id: 'c2', studentId: 'u-ada', occurredAt: new Date(NOW - 2 * DAY).toISOString(), method: 'email', category: 'failingGrade', recordType: 'contact' },
];

// The real Parent Contact Center; the journey opens Failure notices from its own button.
createRoot(document.getElementById('root')).render(
  <ParentContactCenter classes={classes} contacts={contacts} students={[]} nowValue={NOW} teamsNoticeApi={api}
    onRecordContact={async () => {}} onCompleteFollowUp={async () => {}} onExportContacts={async () => []} />,
);
