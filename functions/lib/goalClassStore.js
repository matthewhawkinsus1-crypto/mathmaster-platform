/*
 * A CLASS'S GOAL CYCLE AS ITS TEACHER SEES IT: every student of the class with their goals in one cycle, each
 * goal's figure, the conferences on it (the teacher's own notes included) and the student's look back.
 *
 * For the class's teacher of record only (functions/mathPathFunctions.js getClassGoalProgress, behind the
 * studentGoals switch and the goal cycles switch, both off). Reads only, except that a goal whose cycle has stopped
 * is ended once, as it is when its student looks (goalCycleStore.goalAsItStands). Each read is one equality,
 * limited; a class past a limit is refused or said to be incomplete, never cut silently.
 */
const cycleStore = require("./goalCycleStore");

const LIMITS = Object.freeze({ students: 100, goals: 500, checkIns: 3000 });

let modules = null;
const load = async () => {
  if (!modules) {
    const [conferring, goals, evidence, identity, membership] = await Promise.all([
      import("../shared/goalConferring.mjs"), import("../shared/studentGoals.mjs"),
      import("../shared/goalEvidence.mjs"), import("../shared/studentIdentity.mjs"), import("../shared/rosterMembership.mjs"),
    ]);
    modules = { conferring, goals, evidence, identity, membership };
  }
  return modules;
};
const refuse = (code, message) => Object.assign(new Error(message), { code });
const readUpTo = async (query, limit) => {
  const snapshot = await query.limit(limit + 1).get();
  return { docs: snapshot.docs.slice(0, limit), more: snapshot.size > limit };
};

/**
 * The rows of one cycle of a class: the cycle named, else the running one, else the last. Students are the class's
 * students today (not turned off, not combined into another account), by name; a goal of a student who has left the
 * class is not shown and is counted in `goalsOfStudentsNotInClass`.
 */
async function classProgress(db, deps, { classId, cycleId = null, now }) {
  const { conferring, goals, evidence, identity, membership } = await load();
  const { list, open } = await cycleStore.openCycle(db, classId, now);
  const shown = cycleId ? list.find(({ id }) => id === cycleId) : (open || list[0] || null);
  if (cycleId && !shown) throw refuse("not-found", "That goal cycle is not one of this class's.");

  const roster = await readUpTo(db.collection("grades").where(...membership.studentsOfClassFilter(classId))
    .select(...identity.STUDENT_IDENTITY_FIELDS, "profile.displayName", "profile.name", "profile.googleName", "status", "mergedInto"), LIMITS.students);
  if (roster.more) throw refuse("failed-precondition", `This class has more than ${LIMITS.students} student accounts, turned-off ones included, which is more than this page can show.`);
  const students = evidence.evidenceStudents(roster.docs.map((doc) => ({ id: doc.id, ...doc.data() })))
    .map((student) => ({ studentId: student.id, name: identity.studentNameForStorage({ ...student, studentId: student.id }) || null }))
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "en") || a.studentId.localeCompare(b.studentId));
  // What a conference may say, for the screen (or the helper) that records one: the server's own lists.
  const conferringChoices = {
    agreed: conferring.CONFERENCE_AGREED.map((value) => ({ value, label: conferring.CONFERENCE_AGREED_LABEL[value] })),
    planWhen: [...goals.PLAN_WHEN],
    planWill: [...goals.PLAN_WILL],
    noteMax: conferring.CONFERENCE_NOTE_MAX,
  };
  if (!shown) return { cycle: null, studentsInClass: students.length, students: [], goalsOfStudentsNotInClass: 0, incomplete: false, conferring: conferringChoices };

  const [goalDocs, checkInDocs] = await Promise.all([
    readUpTo(db.collection(goals.STUDENT_GOALS_COLLECTION).where("cycleId", "==", shown.id), LIMITS.goals),
    readUpTo(db.collection(goals.STUDENT_GOAL_CHECK_INS_COLLECTION).where("cycleId", "==", shown.id), LIMITS.checkIns),
  ]);
  const byStudent = new Map();
  for (const doc of goalDocs.docs) {
    const goal = doc.data() || {};
    byStudent.set(goal.studentId, [...(byStudent.get(goal.studentId) || []), { id: doc.id, ref: doc.ref, goal }]);
  }
  const checkIns = new Map();
  for (const doc of checkInDocs.docs) {
    const record = doc.data() || {};
    checkIns.set(record.goalId, [...(checkIns.get(record.goalId) || []), record]);
  }
  const inClass = new Set(students.map((student) => student.studentId));
  const shared = {};
  const rows = [];
  for (const student of students) {
    const entries = (byStudent.get(student.studentId) || []).sort((a, b) => Number(a.goal.startsAt) - Number(b.goal.startsAt));
    const standing = [];
    for (const entry of entries) {
      // One student after another: the class's work is read once (shared) and each goal ends at most once.
      // eslint-disable-next-line no-await-in-loop
      const goal = await cycleStore.goalAsItStands(db, deps, { entry, cycle: shown.cycle, studentId: student.studentId, classId, now, shared });
      const records = checkIns.get(entry.id) || [];
      const reflection = records.find((record) => record.type === conferring.CHECK_IN_TYPE.REFLECTION) || null;
      standing.push({
        ...goal,
        endedBy: entry.goal.endedBy || null,
        conferences: records.filter((record) => record.type === conferring.CHECK_IN_TYPE.CONFERENCE)
          .sort((a, b) => Number(a.number) - Number(b.number)).map((record) => conferring.publicConference(record, { forTeacher: true })),
        lookBack: reflection ? conferring.publicReflection(reflection) : null,
      });
    }
    rows.push({ ...student, goals: standing });
  }
  return {
    cycle: await cycleStore.teacherCycle(shown, now),
    studentsInClass: students.length,
    students: rows,
    goalsOfStudentsNotInClass: [...byStudent.keys()].filter((studentId) => !inClass.has(studentId)).length,
    incomplete: goalDocs.more || checkInDocs.more,
    conferring: conferringChoices,
  };
}

module.exports = { classProgress, LIMITS };
