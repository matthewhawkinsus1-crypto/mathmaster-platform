/*
 * WHAT A SCREEN MAY SAY FROM THE WAITING READS (./waitingReads.js), and the
 * one rule for a family follow-up that is still owed.
 *
 * `read` is what the screen holds of the server's answer:
 * { status: 'loading' | 'ready' | 'failed', events, eventsComplete, contacts,
 * contactsComplete }. The workspace's live lists are laid over it, record by
 * record, so what the teacher does on the screen (closes a review, records a
 * contact) shows at once; they add nothing to what may be claimed. "None" may
 * be said only when `complete`: the server answered and no list was cut.
 *
 * Pure: no React, no Firebase.
 */
import { TEACHER_ACTION_KIND, buildTeacherActionItems } from '../teacherActionCenter.js';

const list = (value) => (Array.isArray(value) ? value : []);
const merged = (...lists) => {
  const byId = new Map();
  lists.flat().forEach((row, index) => { if (row) byId.set(row.id || `#${index}`, row); });
  return [...byId.values()];
};

/*
 * How many questions wait, as the questions panel reports it
 * (supports/waitingQuestions.js), written again here: shared with that file,
 * it became one more file on every teacher's first load.
 * tests/platform/newTeacherViewWaiting.test.mjs holds the two to the same answers.
 */
export const WAITING = Object.freeze({ LOADING: 'loading', READY: 'ready', FAILED: 'failed' });
export const questionsReport = ({ count = null, shown = Infinity } = {}) => (
  count === null ? { status: WAITING.FAILED, count: null, more: false } : { status: WAITING.READY, count, more: count >= shown }
);

export const waitingSources = ({ read = null, liveEvents = [], liveContacts = [] } = {}) => {
  const status = ['ready', 'failed'].includes(read?.status) ? read.status : 'loading';
  const ready = status === 'ready';
  return {
    status,
    events: ready ? merged(list(read.events), list(liveEvents)) : [],
    contacts: ready ? merged(list(read.contacts), list(liveContacts)) : [],
    eventsComplete: ready && read.eventsComplete === true,
    complete: ready && read.eventsComplete === true && read.contactsComplete === true,
  };
};

/**
 * The family follow-ups still owed: the classic Action Center's own open
 * "Parent follow-up" items (one raised by a support event, one a confirmed
 * integrity incident needs, one that is a date on a Parent Contact record;
 * each closed by any link the Action Center accepts). Home's card, Families →
 * Contact and the student page all count with this, from the same reads.
 */
export const openFollowUps = ({ events = [], contacts = [], students = [], classes = [], classId = null } = {}) => (
  buildTeacherActionItems({ students: list(students), classes: list(classes), supportEvents: list(events), parentContacts: list(contacts) })
    .filter((item) => item.kind === TEACHER_ACTION_KIND.PARENT_FOLLOW_UP && item.status === 'open' && (!classId || item.classId === classId))
);

/*
 * A read that is only slow is not a read that failed (finding 11: after 12
 * seconds the screen said "could not be read. Reload"). While `status` is
 * 'loading' the screen says it is checking, and after the wait that it is
 * still loading; "could not be read" is said only of an actual error.
 */
export const WAITING_SLOW_MS = 12000;
export const waitingWord = (status, slow = false, checking = 'Checking…') => (
  status === 'loading' ? (slow ? 'Still loading…' : checking) : ''
);

/*
 * THE QUESTIONS PANEL'S REPORT, CONFIRMED (finding 9). The panel's live list
 * can answer first from the device's cache (src/firebase.js keeps one), and
 * said "none" from it. `confirmed` is the server's own count, asked once by
 * the screen ({ status, count }): until it answers the report is 'loading';
 * once it has, the live list is the newer of the two and is what is said.
 * A confirmation that failed is a failure only while the panel has nothing
 * newer than a cached list to offer.
 */
export const confirmedQuestions = (reported = null, confirmed = null) => {
  if (reported?.status === 'failed') return reported;
  if (confirmed?.status === 'ready') return reported?.status === 'ready' ? reported : { status: 'loading', count: null, more: false };
  return { status: confirmed?.status === 'failed' ? 'failed' : 'loading', count: null, more: false };
};
