"use strict";

/*
 * THE TEACHER'S GOAL EVIDENCE REPORT: THE READS (the rule is functions/shared/goalEvidence.mjs).
 *
 * Reads only: nothing here writes, and a goal's result is worked out, never saved (getMyGoal saves it when the student
 * opens their goals). Called by getGoalEvidenceReport (mathPathFunctions.js) after it has checked the switch, that the
 * caller is the class's teacher of record, and that the district is known. studentGoalWords is never read.
 *
 * Every read is one class or one student, bounded (GOAL_EVIDENCE_LIMITS; one more is asked for, to tell "at the limit"
 * from "past it"). Each query is one equality (or array-contains) on one field: Firestore's automatic single-field
 * index, so firestore.indexes.json needs none.
 */

let modules = null;
const load = async () => {
  if (!modules) {
    const [evidence, goals, history, identity, membership] = await Promise.all([
      import("../shared/goalEvidence.mjs"),
      import("../shared/studentGoals.mjs"),
      import("../shared/masteryHistory.mjs"),
      import("../shared/studentIdentity.mjs"),
      import("../shared/rosterMembership.mjs"),
    ]);
    modules = { evidence, goals, history, identity, membership };
  }
  return modules;
};

/** A query's records, at most `limit`, and whether there were more. */
async function readUpTo(query, limit) {
  const { docs } = await query.limit(limit + 1).get();
  return { records: docs.slice(0, limit).map((doc) => ({ ...doc.data(), id: doc.id })), more: docs.length > limit };
}

/** One record per student, by student id: `{ [studentId]: pick(data) }`. */
async function readByStudent(db, collection, studentIds, pick) {
  if (!studentIds.length) return {};
  const snapshots = await db.getAll(...studentIds.map((id) => db.collection(collection).doc(id)));
  return Object.fromEntries(snapshots.map((snapshot) => [snapshot.id, snapshot.exists ? pick(snapshot.data() || {}) : null]));
}

/**
 * The class's assignments as the report counts them. An assignment comes back whole (its skills sit inside its
 * questions, 87 KB on average), so they are read as a stream and only the counts are kept.
 */
async function readAssignments(db, classId, { limit, evidence }) {
  const query = db.collection("assignments").where("assignedClassIds", "array-contains", classId)
    .select("title", "sections", "releaseAt", "releaseDate", "createdAt", "unpublished").limit(limit + 1);
  const kept = [];
  let read = 0;
  for await (const doc of query.stream()) {
    read += 1;
    const entry = read <= limit ? evidence.assignmentEvidence({ id: doc.id, assignment: doc.data() || {} }) : null;
    if (entry) kept.push(entry);
  }
  return { records: kept, more: read > limit };
}

/** The report for one class. Throws { code: 'failed-precondition' } for a class with too many students. */
async function goalEvidenceFor(db, { classId, teacherEmail, dates, now }) {
  const { evidence, goals: rule, history, identity, membership } = await load();
  const limits = evidence.GOAL_EVIDENCE_LIMITS;
  const roster = await readUpTo(db.collection("grades").where(...membership.studentsOfClassFilter(classId))
    .select(...identity.STUDENT_IDENTITY_FIELDS, "profile.displayName", "profile.name", "profile.googleName", "sisStudentId", "status", "mergedInto"), limits.students);
  if (roster.more) {
    throw Object.assign(new Error(`This class has more than ${limits.students} student accounts, turned-off ones included, which is more than this page can show.`), { code: "failed-precondition" });
  }
  const students = evidence.evidenceStudents(roster.records);

  const classGoals = await readUpTo(db.collection(rule.STUDENT_GOALS_COLLECTION).where("classId", "==", classId), limits.goals);
  if (classGoals.more) return evidence.buildGoalEvidence({ now, dates, students, tooMany: { goals: true } });
  // A goal set in a class goal cycle (`cycleId`) is shown by its cycle's own page, by its own kind's rule. None
  // exists while the goal cycles switch is off.
  const goals = evidence.evidenceGoals({ goals: classGoals.records.filter((goal) => !goal.cycleId), students, dates });
  if (!goals.length) return evidence.buildGoalEvidence({ now, dates, students });

  const needed = evidence.evidenceRecordsNeeded({ goals, now });
  const [profiles, histories, recommendations, assignments] = await Promise.all([
    readByStudent(db, "studentMasteryProfiles", needed.profiles, (data) => data.profiles || {}),
    readByStudent(db, history.MASTERY_HISTORY_COLLECTION, needed.histories, (data) => data),
    readUpTo(db.collection(evidence.STUDENT_PATH_INTERVENTION_AUDIT_COLLECTION).where("classId", "==", classId), limits.recommendations),
    readAssignments(db, classId, { limit: limits.assignments, evidence }),
  ]);
  return evidence.buildGoalEvidence({
    now, dates, students, goals, profiles, histories, teacherEmail,
    assignments: assignments.records,
    recommendations: recommendations.records,
    tooMany: { recommendations: recommendations.more, assignments: assignments.more },
  });
}

module.exports = { goalEvidenceFor };
