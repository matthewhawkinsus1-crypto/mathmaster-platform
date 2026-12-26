/*
 * WHAT WAITS FOR THE TEACHER, READ WITH ITS OWN QUERIES (re-review of the
 * stack, findings 1, 3, 7, 9 and 10).
 *
 * The new view counted open integrity reviews and family follow-ups from the
 * workspace's live support history: the newest 750 events of every kind,
 * attendance marks among them, which is about a week. An older open review
 * or follow-up was in neither the count nor the rows, and a first snapshot
 * served from the device's cache was taken for the server's answer.
 *
 * These are the reads Home, To review and Families → Contact share:
 *
 *   events      the support events that open or close an integrity review or
 *               a family follow-up, newest first, WAITING_EVENTS_LIMIT at most
 *   contacts    the Parent Contact records that carry a follow-up date,
 *               latest date first, and the records that complete one
 *
 * THE LOG IS APPEND-ONLY: a review or a follow-up is closed by a LATER
 * record, never by a field on the first one, so "unresolved only" cannot be
 * asked of Firestore. The reads ask for the kinds that open or close, and
 * the server's own rules (integrityReviewHolds.mjs, teacherActionCenter.js)
 * decide what is still open. Each answer says whether it was cut at its
 * limit (`complete: false`): the screen then says "N+", never "none".
 *
 * EVERY READ IS ANSWERED BY THE SERVER (getDocsFromServer): a cached copy is
 * never an answer here, and with no connection the read fails and the screen
 * says so. Composite indexes: firestore.indexes.json (studentSupportEvents by
 * teacher, kind and createdAt; parentContactLogs by teacher and followUpDate,
 * and by teacher and recordType).
 *
 * Fetched with the new view's screens, in no first load.
 */
import { collection, getDocsFromServer, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { questionsReport } from './waitingModel.js';
import { QUESTION_STATUS, TEACHER_QUESTIONS_SHOWN, TEACHER_QUESTION_COLLECTION } from '../../supports/askTeacher.js';

// Named, not the whole module: a namespace import put all of Firestore in every first load.
const firestore = { collection, getDocsFromServer, limit, onSnapshot, orderBy, query, where };

export const WAITING_EVENT_KINDS = Object.freeze(['integrityReview', 'signalDismissed', 'resolved', 'academicIntegrityIncident', 'parentFollowUp']);
export const WAITING_EVENTS_LIMIT = 1000;
export const FOLLOW_UP_CONTACTS_LIMIT = 500;
export const FOLLOW_UP_RESOLUTIONS_LIMIT = 1000;

const SUPPORT_EVENTS = 'studentSupportEvents';
const PARENT_CONTACTS = 'parentContactLogs';
const rows = (snapshot) => snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));

/** `fs`: the Firestore functions (a test passes its own). Rejects when a read fails or there is no teacher. */
export const readWaiting = async ({ db, teacherEmail, fs = firestore } = {}) => {
  const email = String(teacherEmail ?? '').trim().toLowerCase();
  if (!db || !email) throw new Error('What is waiting needs a signed-in teacher.');
  const mine = (name) => [fs.collection(db, name), fs.where('authorizedTeacherEmails', 'array-contains', email)];
  const [events, dated, resolutions] = await Promise.all([
    fs.getDocsFromServer(fs.query(...mine(SUPPORT_EVENTS), fs.where('kind', 'in', [...WAITING_EVENT_KINDS]), fs.orderBy('createdAt', 'desc'), fs.limit(WAITING_EVENTS_LIMIT))),
    fs.getDocsFromServer(fs.query(...mine(PARENT_CONTACTS), fs.where('followUpDate', '>', ''), fs.orderBy('followUpDate', 'desc'), fs.limit(FOLLOW_UP_CONTACTS_LIMIT))),
    fs.getDocsFromServer(fs.query(...mine(PARENT_CONTACTS), fs.where('recordType', '==', 'followUpResolution'), fs.limit(FOLLOW_UP_RESOLUTIONS_LIMIT))),
  ]);
  const completed = new Set(rows(resolutions).map((row) => String(row.parentContactId ?? '').trim()));
  return {
    events: rows(events),
    eventsComplete: events.docs.length < WAITING_EVENTS_LIMIT,
    // As the Parent Contact screen works it out (parentContactStore.js resolveContactEvents).
    contacts: rows(dated).filter((row) => row.recordType !== 'followUpResolution').map((row) => ({ ...row, followUpCompleted: completed.has(row.id) })),
    contactsComplete: dated.docs.length < FOLLOW_UP_CONTACTS_LIMIT && resolutions.docs.length < FOLLOW_UP_RESOLUTIONS_LIMIT,
  };
};

/*
 * How many "Ask my teacher" questions the server holds for this teacher right
 * now. The query is the questions panel's own (supports/askTeacherStore.js
 * openTeacherQuestionsQuery), written again here from the same constants:
 * importing that store from a module fetched with the new view's screens
 * split it into a file of its own in every student's first load.
 * tests/platform/newTeacherViewWaiting.test.mjs holds the two to the same
 * clauses.
 */
const openQuestions = (fs, db, teacherEmail) => fs.query(
  fs.collection(db, TEACHER_QUESTION_COLLECTION),
  fs.where('teacherEmail', '==', teacherEmail),
  fs.where('status', '==', QUESTION_STATUS.OPEN),
  fs.limit(TEACHER_QUESTIONS_SHOWN),
);

export const readWaitingQuestionCount = async ({ db, teacherEmail, fs = firestore } = {}) => {
  if (!db || !teacherEmail) throw new Error('Questions need a signed-in teacher.');
  const answer = await fs.getDocsFromServer(openQuestions(fs, db, teacherEmail));
  return answer.docs.length;
};

/**
 * The same questions, counted live: Home draws the questions panel, and
 * fetches the classic Home's file that holds it, only once one waits. The
 * panel then listens to this same query, which Firestore shares between the
 * two. Returns the stop.
 */
export const watchWaitingQuestions = ({ db, teacherEmail, onReport, fs = firestore } = {}) => {
  if (!db || !teacherEmail) return () => {};
  return fs.onSnapshot(
    openQuestions(fs, db, teacherEmail),
    (snapshot) => onReport(questionsReport({ count: snapshot.docs.length, shown: TEACHER_QUESTIONS_SHOWN })),
    () => onReport(questionsReport()),
  );
};
