import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '../../firebase.js';
import { teacherHistory } from './teacherHistory.js';

// Evidence events are written only by the Admin SDK (see firestore.rules,
// grades/{studentId}/evidenceEvents). This module only reads them.

const boundedMax = (maxEvents) => Math.max(1, Math.min(1000, Number(maxEvents) || 300));

const newestEventsIn = async (name, studentId, maxEvents) => {
  const eventQuery = query(
    collection(db, 'grades', String(studentId), name),
    orderBy('occurredAt', 'desc'),
    limit(boundedMax(maxEvents)),
  );
  const snapshot = await getDocs(eventQuery);
  return snapshot.docs.map((eventDoc) => ({
    ...eventDoc.data(),
    eventKey: eventDoc.data()?.eventKey || eventDoc.id,
  }));
};

export const fetchStudentEvidenceEvents = async (studentId, { maxEvents = 300 } = {}) => {
  if (!studentId) return [];
  return newestEventsIn('evidenceEvents', studentId, maxEvents);
};

/**
 * The same history for the student's TEACHER, with the Quiz and Test answers
 * that still wait for the release (functions/lib/heldResults.js). The rules
 * refuse those to the student, so a student's page never asks here. The waiting
 * ones are read first: one released meanwhile is found in both places and
 * shown once, never missed (teacherHistory.js).
 */
export const fetchEvidenceEventsForTeacher = async (studentId, { maxEvents = 300 } = {}) => {
  if (!globalThis.__HELD_RESULTS_WAIT__) return fetchStudentEvidenceEvents(studentId, { maxEvents });
  if (!studentId) return [];
  const waiting = await newestEventsIn('heldEvidenceEvents', studentId, maxEvents);
  const counted = await fetchStudentEvidenceEvents(studentId, { maxEvents });
  return teacherHistory({ waiting, counted, maxEvents: boundedMax(maxEvents) });
};
