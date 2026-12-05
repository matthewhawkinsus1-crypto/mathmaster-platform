// What Parent Contact → Failure notices shows, worked out from what the
// server answered (prepareTeamsNotices, listTeamsNotices) and the teacher's
// own Parent Contacts. Pure: the screen is TeamsFailureNotices.jsx, the
// rules are the server's (functions/shared/teamsNotices.mjs). Nothing here
// decides who can be sent to: the server checks every student again.
import { isFailureNoticeContact, teamsNoticeRequeueWarning, teamsSkippedWords } from '../../../functions/shared/teamsNotices.mjs';

export const RECENT_NOTICE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

const text = (value) => String(value ?? '').trim();
const time = (value) => (typeof value === 'number' ? value : Date.parse(value || '') || 0);

export const NOTICE_KIND_LABEL = Object.freeze({ failure: 'Failure notice (below 70)', classWide: 'Message to every family' });

/** Why a student is not on the list, in the teacher's words. */
export const SKIPPED_WORDS = Object.freeze({
  noDistrictId: 'no district ID in MathMaster',
  sharedDistrictId: 'another student has the same district ID',
  notInTeams: 'not on the TEAMS section',
  notRead: 'TEAMS has not been read for this class',
  severalTeamsRows: 'on two TEAMS sections',
  noAverage: 'TEAMS shows no average',
});

/** A job's state, as the teacher reads it. */
export const noticeStateWords = (job) => {
  const families = (count) => `${count} famil${count === 1 ? 'y' : 'ies'}`;
  switch (job?.state) {
    case 'queued': return 'Waiting for the extension. In Chrome, open MathMaster TEAMS Sync and press Send queued emails.';
    case 'claimed': return 'The extension is filling in TEAMS. Nothing is sent yet.';
    case 'sending': return 'Sending in TEAMS…';
    case 'sent': return `Sent to ${families((job.recipients || []).length)}.`;
    case 'failed': return 'Not sent.';
    case 'unknown': return 'Check TEAMS: it may have been sent.';
    case 'cancelled': return 'Cancelled. Nothing was sent.';
    default: return '';
  }
};

export const noticeStateTone = (state) => ({ sent: 'ok', failed: 'bad', unknown: 'warn', cancelled: 'muted' }[state] || 'busy');
export const isNoticeInFlight = (job) => ['queued', 'claimed', 'sending'].includes(job?.state);

/**
 * The buttons a job offers, in order. `confirm` is set when the action could
 * email a family twice: Send again on a job TEAMS may already have sent, or
 * on a failed or cancelled one after a newer email for the class went to the
 * same families. The screen asks first; the server refuses without it.
 * `classJobs`: the class's jobs as listed.
 */
export const noticeActions = (job, classJobs = []) => {
  if (['queued', 'claimed'].includes(job?.state)) return [{ action: 'cancel', label: 'Cancel' }];
  const sendAgain = () => {
    const warning = teamsNoticeRequeueWarning(job, classJobs);
    return { action: 'requeue', label: 'Send again', ...(warning ? { confirm: warning } : {}) };
  };
  if (job?.state === 'unknown') return [{ action: 'markSent', label: 'It was sent' }, sendAgain()];
  if (['failed', 'cancelled'].includes(job?.state)) return [sendAgain()];
  return [];
};

/** Chosen students TEAMS could not email, by name and why: "Ada (not on TEAMS's roster)". */
export const skippedStudentsLine = (job) => teamsSkippedWords(job?.skippedStudents || []);

/** The newest contact with each student's family, from Parent Contacts. */
export const lastContactByStudent = (contacts = []) => {
  const last = new Map();
  (contacts || []).forEach((contact) => {
    if (contact?.recordType && contact.recordType !== 'contact') return;
    const id = text(contact?.studentId);
    const at = time(contact?.occurredAt);
    if (!id || !at) return;
    const held = last.get(id);
    if (!held || at > held.atMs) last.set(id, { atMs: at, method: contact.method || '', category: contact.category || '' });
  });
  return last;
};

/**
 * Failure notices already logged in Parent Contacts within the window:
 * Map(studentId → atMs). The server's own test (isFailureNoticeContact), so
 * the hand-logged records of the owner's first sends count too (category
 * academics, outcome "Failure notice sent", source teamsFailureNotice).
 */
export const recentFailureContacts = (contacts = [], nowMs, days = RECENT_NOTICE_DAYS) => {
  const since = nowMs - days * DAY_MS;
  const recent = new Map();
  (contacts || []).forEach((contact) => {
    if (!isFailureNoticeContact(contact)) return;
    const at = time(contact.occurredAt);
    const id = text(contact.studentId);
    if (id && at >= since) recent.set(id, Math.max(recent.get(id) || 0, at));
  });
  return recent;
};

/**
 * The rows the screen draws: each listed student with their last contact and
 * a recent-notice warning (the server's, or a Parent Contacts record).
 */
export const noticeRows = ({ prepared, contacts = [], nowMs }) => {
  const last = lastContactByStudent(contacts);
  const recentLogged = recentFailureContacts(contacts, nowMs);
  return (prepared?.students || []).map((student) => {
    const recent = Math.max(Number(student.recentNoticeAtMs) || 0, recentLogged.get(student.studentId) || 0) || null;
    return {
      ...student,
      lastContactAtMs: last.get(student.studentId)?.atMs || null,
      recentNoticeAtMs: prepared?.kind === 'classWide' ? null : recent,
      sendable: student.sendable !== false,
    };
  });
};

/** Who is ticked by default: everyone listed (owner: all ticked). */
export const defaultTicked = (rows = []) => new Set(rows.filter((row) => row.sendable).map((row) => row.studentId));

/** What the confirm says, and what the server is told to expect. */
export const noticeConfirm = ({ rows = [], ticked = new Set(), kind = 'failure', classLabel = '' }) => {
  const chosen = rows.filter((row) => row.sendable && ticked.has(row.studentId));
  const count = chosen.length;
  const families = `${count} famil${count === 1 ? 'y' : 'ies'}`;
  const recent = chosen.filter((row) => row.recentNoticeAtMs).length;
  const sections = new Set(chosen.map((row) => row.sectionRef).filter(Boolean)).size;
  return {
    studentIds: chosen.map((row) => row.studentId),
    familyCount: count,
    title: kind === 'classWide'
      ? `Send this message for ${classLabel} to ${families} through TEAMS?`
      : `Send the failure notice for ${classLabel} to ${families} through TEAMS?`,
    lines: [
      kind === 'classWide' ? 'No grade is attached.' : 'TEAMS attaches each student\'s own grade to their family\'s email.',
      recent ? `${recent} of them got a failure notice in the last ${RECENT_NOTICE_DAYS} days.` : '',
      sections > 1 ? `This class has ${sections} TEAMS sections, so TEAMS sends ${sections} emails.` : '',
      'The MathMaster TEAMS Sync extension sends it from your TEAMS when you press Send queued emails there.',
    ].filter(Boolean),
  };
};

/** "Fri 12/4, 8:10 AM". */
export const shortDateTime = (value) => {
  const ms = time(value);
  if (!ms) return '';
  return new Date(ms).toLocaleString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};
export const shortDate = (value) => {
  const ms = time(value);
  if (!ms) return '';
  return new Date(ms).toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
};

/** The class's jobs grouped by press (one batch per press, one job per TEAMS section). */
export const noticeBatches = (jobs = []) => {
  const batches = new Map();
  (jobs || []).forEach((job) => {
    const key = job.batchId || job.id;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(job);
  });
  return [...batches.values()]
    .map((list) => ({ id: list[0].batchId || list[0].id, jobs: list, queuedAtMs: Math.max(...list.map((job) => job.queuedAtMs || 0)) }))
    .sort((left, right) => right.queuedAtMs - left.queuedAtMs);
};

/** Students the server listed but that are not on the class's MathMaster roster cannot happen; skipped ones are named. */
export const skippedLine = (skipped = []) => (skipped || [])
  .map((entry) => `${entry.name || 'A student'} (${SKIPPED_WORDS[entry.why] || entry.why})`)
  .join(', ');
