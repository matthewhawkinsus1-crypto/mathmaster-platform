import {
  addDoc,
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  SUPPORT_EVENT_STAGE,
  supportEventSignalKey,
} from './studentSupportSignals.js';
import { acceptStudentName } from '../studentName.js';

import { markSupportEventsRead, noteSupportEventsReadFailed, noteSupportEventsReadStarted } from './supportEventsStatus.js';

export const STUDENT_SUPPORT_COLLECTION = 'studentSupportEvents';
export const STUDENT_SESSION_SUMMARY_COLLECTION = 'studentSessionSummaries';
// The live list is the newest this many events of every kind.
export const SUPPORT_EVENTS_LIMIT = 750;

const clean = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value : []);
const safeObject = (value) => (
  value && typeof value === 'object' && !Array.isArray(value) ? value : {}
);

const compactEvidence = (value = {}) => Object.fromEntries(
  Object.entries(safeObject(value))
    .filter(([, entry]) => entry !== undefined)
    .slice(0, 40)
    .map(([key, entry]) => {
      if (Array.isArray(entry)) return [key, entry.slice(0, 30)];
      if (entry && typeof entry === 'object') {
        return [key, Object.fromEntries(Object.entries(entry).slice(0, 20))];
      }
      if (typeof entry === 'string') return [key, entry.slice(0, 500)];
      return [key, entry];
    }),
);

/**
 * Append-only support record. A signal is never edited into a fact later:
 * confirmation, dismissal, parent contact and resolution are new events that
 * point back to the earlier record. That preserves the difference between
 * "MathMaster suggested" and "teacher observed".
 */
export const recordStudentSupportEvent = async ({
  db,
  teacherEmail,
  event = {},
} = {}) => {
  const email = clean(teacherEmail).toLowerCase();
  if (!db) throw new Error('Student support logging needs Firestore.');
  if (!email) throw new Error('A signed-in teacher email is required to log student support.');

  const kind = clean(event.kind);
  const studentId = clean(event.studentId);
  if (!kind || !studentId) throw new Error('Student support events need a kind and student.');

  const nowIso = new Date().toISOString();
  const dayKey = nowIso.slice(0, 10);
  const signalKey = clean(event.signalKey) || supportEventSignalKey({
    kind,
    studentId,
    classId: event.classId,
    assignmentId: event.assignmentId,
    sessionKey: event.sessionKey,
    dayKey: event.dayKey || dayKey,
  });

  const payload = {
    schemaVersion: 1,
    kind,
    stage: clean(event.stage) || SUPPORT_EVENT_STAGE.TEACHER_CONFIRMED,
    studentId,
    // A real name or null — never the id, never a placeholder. Every reader
    // resolves a null name by studentId against the roster at display time,
    // so a name corrected later shows on old records too.
    studentName: acceptStudentName(event.studentName, { studentId }) || null,
    classId: clean(event.classId) || null,
    classPeriod: clean(event.classPeriod) || null,
    originClassId: clean(event.classId) || null,
    originTeacherEmail: email,
    assignmentId: clean(event.assignmentId) || null,
    assignmentTitle: clean(event.assignmentTitle).slice(0, 180) || null,
    sessionKey: clean(event.sessionKey) || null,
    signalKey,
    summary: clean(event.summary).slice(0, 800),
    note: clean(event.note).slice(0, 1200),
    source: clean(event.source) || 'teacher',
    confidence: clean(event.confidence) || null,
    // Attendance queries and extension reconciliation must not depend on the
    // newest-750 teacher feed. Both attendance builders put this key at the
    // top level so the class/date composite index can cover the full window.
    dateKey: clean(event.dateKey || event.evidence?.dateKey) || null,
    evidence: compactEvidence(event.evidence),
    relatedEventId: clean(event.relatedEventId) || null,
    createdByEmail: email,
    authorizedTeacherEmails: [...new Set([
      email,
      ...list(event.authorizedTeacherEmails).map((value) => clean(value).toLowerCase()).filter(Boolean),
    ])].slice(0, 12),
    createdAt: nowIso,
    createdAtServer: serverTimestamp(),
  };

  const ref = await addDoc(collection(db, STUDENT_SUPPORT_COLLECTION), payload);
  return { id: ref.id, ...payload };
};

/*
 * EVERY EVENT THAT OPENS OR CLOSES AN INTEGRITY REVIEW, of any age, for the
 * new view's To review (review of the stack, finding 3). The live list below
 * is the newest SUPPORT_EVENTS_LIMIT events of every kind, attendance marks
 * among them, so an older open review can fall out of it while TEAMS still
 * holds that grade. This asks for the review kinds only (the server's own
 * list, integrityReviewHolds.mjs INTEGRITY_REVIEW_EVENT_KINDS), with no
 * limit. One read; the caller says so when it cannot be made.
 */
export const INTEGRITY_REVIEW_KINDS = Object.freeze(['integrityReview', 'signalDismissed', 'resolved', 'academicIntegrityIncident']);
export const loadIntegrityReviewEvents = async ({ db, teacherEmail } = {}) => {
  const email = clean(teacherEmail).toLowerCase();
  if (!db || !email) throw new Error('The integrity reviews need a signed-in teacher.');
  const snapshot = await getDocs(query(
    collection(db, STUDENT_SUPPORT_COLLECTION),
    where('authorizedTeacherEmails', 'array-contains', email),
    where('kind', 'in', [...INTEGRITY_REVIEW_KINDS]),
  ));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
};

export const subscribeStudentSupportEvents = ({
  db,
  teacherEmail,
  onChange,
  onError = null,
} = {}) => {
  const email = clean(teacherEmail).toLowerCase();
  if (!db || !email || typeof onChange !== 'function') return () => {};

  const q = query(
    collection(db, STUDENT_SUPPORT_COLLECTION),
    where('authorizedTeacherEmails', 'array-contains', email),
    orderBy('createdAt', 'desc'),
    limit(SUPPORT_EVENTS_LIMIT),
  );

  // Whether the list ever arrived: a screen that counts what waits tells "read, and empty"
  // from "not read" and "could not be read" (./supportEventsStatus.js).
  // Nothing is delivered on a failure, as always: the list a screen holds stays.
  let arrived = false;
  noteSupportEventsReadStarted();
  return onSnapshot(
    q,
    (snapshot) => {
      const events = snapshot.docs
        .map((entry) => ({ id: entry.id, ...entry.data() }))
        .sort((a, b) => (
          Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '')
          || String(b.id).localeCompare(String(a.id))
        ));
      arrived = true;
      onChange(markSupportEventsRead(events, { complete: snapshot.size < SUPPORT_EVENTS_LIMIT }));
    },
    (error) => {
      // A list already shown stays. One that never arrived is noted as failed for the
      // screens that ask; the list itself is left alone.
      if (!arrived) noteSupportEventsReadFailed();
      if (typeof onError === 'function') onError(error);
    },
  );
};

/**
 * Attendance History cannot be "whatever fits in the newest 750 support
 * events across a teacher's whole roster" — with multiple daily classes that
 * window can be a few days, which would make an older class day look as if
 * nothing was ever recorded. This queries `studentSupportEvents` directly for
 * one class and one instructional date (both `liveAttendance` and
 * `attendanceHistory` kinds land in the same collection — see
 * src/platform/attendance/attendanceHistory.js), using the top-level
 * `dateKey` both event builders write specifically so this query does not
 * need to reach into a nested field. See firestore.indexes.json for the
 * matching composite index.
 */
export const subscribeAttendanceForClassDate = ({
  db,
  teacherEmail,
  classId,
  dateKey,
  onChange,
  onError = null,
} = {}) => {
  const email = clean(teacherEmail).toLowerCase();
  const scopedClassId = clean(classId);
  const scopedDateKey = clean(dateKey);
  if (!db || !email || !scopedClassId || !scopedDateKey || typeof onChange !== 'function') return () => {};

  const q = query(
    collection(db, STUDENT_SUPPORT_COLLECTION),
    where('authorizedTeacherEmails', 'array-contains', email),
    where('classId', '==', scopedClassId),
    where('dateKey', '==', scopedDateKey),
  );

  return onSnapshot(
    q,
    (snapshot) => onChange(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }))),
    (error) => {
      if (typeof onError === 'function') onError(error);
    },
  );
};

/**
 * A one-shot version of the above, for a screen that fetches on selection
 * change rather than holding a live subscription open per class/date pair.
 */
export const fetchAttendanceForClassDate = async ({ db, teacherEmail, classId, dateKey } = {}) => {
  const email = clean(teacherEmail).toLowerCase();
  const scopedClassId = clean(classId);
  const scopedDateKey = clean(dateKey);
  if (!db || !email || !scopedClassId || !scopedDateKey) return [];

  const snapshot = await getDocs(query(
    collection(db, STUDENT_SUPPORT_COLLECTION),
    where('authorizedTeacherEmails', 'array-contains', email),
    where('classId', '==', scopedClassId),
    where('dateKey', '==', scopedDateKey),
  ));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
};

/** Fetch the complete attendance evidence for an assignment window. */
export const fetchAttendanceForClassDateRange = async ({
  db, teacherEmail, classId, fromDateKey, toDateKey,
} = {}) => {
  const email = clean(teacherEmail).toLowerCase();
  const scopedClassId = clean(classId);
  const from = clean(fromDateKey);
  const to = clean(toDateKey);
  if (!db || !email || !scopedClassId || !from || !to || from > to) return [];

  const snapshot = await getDocs(query(
    collection(db, STUDENT_SUPPORT_COLLECTION),
    where('authorizedTeacherEmails', 'array-contains', email),
    where('classId', '==', scopedClassId),
    where('dateKey', '>=', from),
    where('dateKey', '<=', to),
    orderBy('dateKey', 'asc'),
  ));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
};

export const subscribeStudentSessionSummaries = ({
  db,
  teacherEmail,
  classIds = [],
  onChange,
  onError = null,
} = {}) => {
  const email = clean(teacherEmail).toLowerCase();
  if (!db || !email || typeof onChange !== 'function') return () => {};

  const normalizedClassIds = [...new Set(
    list(classIds).map((value) => clean(value)).filter(Boolean),
  )];

  const sortSummaries = (summaries) => [...summaries].sort((a, b) => (
    Number(b.endedAt || 0) - Number(a.endedAt || 0)
    || String(b.id).localeCompare(String(a.id))
  ));

  if (!normalizedClassIds.length) {
    const q = query(
      collection(db, STUDENT_SESSION_SUMMARY_COLLECTION),
      where('authorizedTeacherEmails', 'array-contains', email),
      orderBy('endedAt', 'desc'),
      limit(1000),
    );
    return onSnapshot(
      q,
      (snapshot) => onChange(sortSummaries(
        snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
      )),
      (error) => {
        if (typeof onError === 'function') onError(error);
      },
    );
  }

  // One bounded listener per class is cheaper and more useful than letting a
  // busy teacher's newest 1,000 sessions crowd every older class out of the
  // dashboard. Each class keeps enough history for multi-day productivity
  // review while remaining bounded.
  const byClass = new Map();
  const emit = () => {
    const merged = new Map();
    [...byClass.values()].flat().forEach((summary) => merged.set(summary.id, summary));
    onChange(sortSummaries([...merged.values()]));
  };

  const unsubs = normalizedClassIds.map((classId) => {
    const q = query(
      collection(db, STUDENT_SESSION_SUMMARY_COLLECTION),
      where('authorizedTeacherEmails', 'array-contains', email),
      where('classId', '==', classId),
      orderBy('endedAt', 'desc'),
      limit(1000),
    );
    return onSnapshot(
      q,
      (snapshot) => {
        byClass.set(classId, snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })));
        emit();
      },
      (error) => {
        if (typeof onError === 'function') onError(error);
      },
    );
  });

  return () => unsubs.forEach((unsubscribe) => unsubscribe());
};

export const fetchStudentSupportHistory = async ({
  db,
  teacherEmail,
  studentId,
  supportLimit = 200,
  sessionLimit = 120,
} = {}) => {
  const email = clean(teacherEmail).toLowerCase();
  const student = clean(studentId);
  if (!db || !email || !student) return { events: [], summaries: [] };

  const [eventSnapshot, sessionSnapshot] = await Promise.all([
    getDocs(query(
      collection(db, STUDENT_SUPPORT_COLLECTION),
      where('authorizedTeacherEmails', 'array-contains', email),
      where('studentId', '==', student),
      orderBy('createdAt', 'desc'),
      limit(Math.max(1, Math.min(500, Number(supportLimit) || 200))),
    )),
    getDocs(query(
      collection(db, STUDENT_SESSION_SUMMARY_COLLECTION),
      where('authorizedTeacherEmails', 'array-contains', email),
      where('studentId', '==', student),
      orderBy('endedAt', 'desc'),
      limit(Math.max(1, Math.min(365, Number(sessionLimit) || 120))),
    )),
  ]);

  return {
    events: eventSnapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
    summaries: sessionSnapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
  };
};

export const supportEventsForClass = (events = [], classId = null, classPeriod = null) => (
  list(events).filter((event) => {
    if (classId) return event.classId === classId;
    if (classPeriod) return event.classPeriod === classPeriod;
    return true;
  })
);

export const supportEventsForStudent = (events = [], studentId = null) => (
  list(events).filter((event) => !studentId || event.studentId === studentId)
);
