/*
 * CONFERENCES AND LOOK BACKS ON A CYCLE GOAL: the records (functions/shared/goalConferring.mjs is the rule).
 *
 * studentGoalCheckIns, server only (firestore.rules denies every browser):
 *
 *   {goalId}__c{n}   the n-th conference on one goal, written for the class's teacher of record
 *   {goalId}__r      the student's look back on one goal
 *
 * Every read is one equality (goalId, or cycleId for a class), limited. Each record carries the student's id, so it
 * is deleted with the student's record like the rest of their goals (functions/lib/admin.js), and is stamped with
 * the district of the sign-in that wrote it. Reached only through the goal cycle callables
 * (functions/mathPathFunctions.js), each behind the studentGoals switch and the goal cycles switch, both off.
 */
const { districtStampFor } = require("./districtStamp");
const cycleStore = require("./goalCycleStore");

// A teacher confers on a goal a few times in a cycle. Past this many on one goal, another is refused.
const CONFERENCES_LIMIT = 20;
const CHECK_INS_OF_GOAL_LIMIT = CONFERENCES_LIMIT + 5;
const STUDENT_COLLECTION = "grades";

let modules = null;
const load = async () => {
  if (!modules) {
    const [conferring, cycles, kinds, goals] = await Promise.all([
      import("../shared/goalConferring.mjs"), import("../shared/goalCycles.mjs"), import("../shared/goalKinds.mjs"), import("../shared/studentGoals.mjs"),
    ]);
    modules = { conferring, cycles, kinds, goals };
  }
  return modules;
};
const refuse = (code, message) => Object.assign(new Error(message), { code });

/** One goal's conferences (oldest first) and look back: { conferences: [record], reflection: record|null }. */
async function checkInsOfGoal(db, goalId, transaction = null) {
  const { conferring, goals } = await load();
  const query = db.collection(goals.STUDENT_GOAL_CHECK_INS_COLLECTION).where("goalId", "==", goalId).limit(CHECK_INS_OF_GOAL_LIMIT);
  const snapshot = transaction ? await transaction.get(query) : await query.get();
  const records = snapshot.docs.map((doc) => doc.data() || {});
  return {
    conferences: records.filter((record) => record.type === conferring.CHECK_IN_TYPE.CONFERENCE).sort((a, b) => Number(a.number) - Number(b.number)),
    reflection: records.find((record) => record.type === conferring.CHECK_IN_TYPE.REFLECTION) || null,
  };
}

/**
 * The teacher of record confers with one student of the class on the student's running goal. Writes the conference
 * with the figure as it stands; "change the plan" also changes the goal's plan; "set a new goal" ends the goal with
 * its figure kept, so the student may set another in this cycle.
 */
async function conferOnGoal(db, deps, { auth, classId, studentId, teacherEmail, data, now }) {
  const { conferring, cycles, kinds, goals } = await load();
  if (!auth?.token) throw refuse("failed-precondition", "A conference is stamped with its teacher's own district: the sign-in is needed.");
  const stamp = await districtStampFor(auth);
  const id = String(studentId || "").trim();
  if (!id || id.length > 200 || id.includes("/")) throw refuse("invalid-argument", "Choose a student.");
  const student = await db.collection(STUDENT_COLLECTION).doc(id).get();
  if (!student.exists || (student.data() || {}).classId !== classId) throw refuse("not-found", "That student is not in this class.");
  const { open } = await cycleStore.openCycle(db, classId, now);
  if (!open) throw refuse("failed-precondition", "This class has no goal cycle running.");
  const settings = cycles.normalizeCycleSettings(open.cycle.settings);
  const validated = conferring.validateConference(data, { notesOn: settings.conferenceNotes === true });
  if (!validated.ok) throw refuse("invalid-argument", validated.message);
  const { conference } = validated;
  const running = (await cycleStore.goalsOfStudentInCycle(db, id, open.id)).find(({ goal }) => goal.status === goals.GOAL_STATUS.ACTIVE);
  if (!running) throw refuse("failed-precondition", "This student has no goal running in this cycle.");
  // The figure as it stands today, read before the transaction and written inside it.
  const figure = await require("./goalFigureStore").cycleGoalFigure(db, deps, { goal: running.goal, studentId: id, classId, to: now, now });

  const collection = db.collection(goals.STUDENT_GOAL_CHECK_INS_COLLECTION);
  return db.runTransaction(async (transaction) => {
    const fresh = (await transaction.get(running.ref)).data() || {};
    if (fresh.status !== goals.GOAL_STATUS.ACTIVE) throw refuse("failed-precondition", "This student has no goal running in this cycle.");
    const { conferences } = await checkInsOfGoal(db, running.id, transaction);
    if (conferences.length >= CONFERENCES_LIMIT) throw refuse("failed-precondition", `A goal holds at most ${CONFERENCES_LIMIT} conferences.`);
    const number = conferences.length ? Number(conferences[conferences.length - 1].number) + 1 : 1;
    const record = conferring.buildConferenceRecord({ goalId: running.id, goal: fresh, number, conference, figure, teacherEmail, now });
    const ref = collection.doc(conferring.conferenceId(running.id, number));
    transaction.create(ref, stamp(ref, record));
    if (conference.agreed === "changePlan") transaction.update(running.ref, { plan: conference.plan, updatedAt: now });
    if (conference.agreed === "newGoal") transaction.update(running.ref, { status: kinds.CYCLE_GOAL_ENDED, endedBy: "teacher", finalFigure: figure, updatedAt: now });
    return conferring.publicConference(record, { forTeacher: true });
  });
}

/**
 * The student looks back on one of their goals of their class's newest cycle: the one they name, else the newest the
 * look back is open for. One look back a goal; choosing again replaces it while that cycle is the class's newest.
 */
async function reflectOnGoal(db, { auth, studentId, classId, data, now }) {
  const { conferring, cycles, goals } = await load();
  if (!auth?.token) throw refuse("failed-precondition", "A look back is stamped with its student's own district: the sign-in is needed.");
  const stamp = await districtStampFor(auth);
  const { goalId = null, ...choices } = data && typeof data === "object" && !Array.isArray(data) ? data : {};
  const validated = conferring.validateReflection(data && typeof data === "object" ? choices : null);
  if (!validated.ok) throw refuse("invalid-argument", validated.message);
  const [newest] = await cycleStore.cyclesOfClass(db, classId);
  if (!newest) throw refuse("failed-precondition", "Your class has no goal cycle yet.");
  const cycleState = cycles.cycleState(newest.cycle, now);
  const mine = await cycleStore.goalsOfStudentInCycle(db, studentId, newest.id);
  const open = mine.filter(({ goal }) => conferring.reflectionOpen({ goal, cycleState }));
  const entry = goalId === null ? open[open.length - 1] : open.find(({ id }) => id === goalId);
  if (!entry) {
    throw refuse("failed-precondition", mine.length ? "You can look back on your goal when it ends." : "You have no goal in this cycle to look back on.");
  }
  const record = conferring.buildReflectionRecord({ goalId: entry.id, goal: entry.goal, reflection: validated.reflection, now });
  const ref = db.collection(goals.STUDENT_GOAL_CHECK_INS_COLLECTION).doc(conferring.reflectionId(entry.id));
  await ref.set(stamp(ref, record));
  return { goalId: entry.id, reflection: conferring.publicReflection(record) };
}

/**
 * Add to a student's view of their cycle (goalCycleStore.cycleForStudent) what was agreed at each conference on each
 * goal (never the teacher's note) and the look back: whether it is open, the student's own, and the choices.
 */
async function withStudentCheckIns(db, view) {
  const { conferring, goals } = await load();
  if (!view.cycle) return view;
  const add = async (goal) => {
    if (!goal) return goal;
    const { conferences, reflection } = await checkInsOfGoal(db, goal.id);
    const open = conferring.reflectionOpen({ goal: { status: goal.status || goals.GOAL_STATUS.ACTIVE }, cycleState: view.cycle.state });
    return {
      ...goal,
      conferences: conferences.map((record) => conferring.publicConference(record)),
      lookBack: { open, mine: reflection ? conferring.publicReflection(reflection) : null, choices: open ? conferring.reflectionChoices() : null },
    };
  };
  return { ...view, goal: await add(view.goal), earlier: await Promise.all(view.earlier.map(add)) };
}

module.exports = { checkInsOfGoal, conferOnGoal, reflectOnGoal, withStudentCheckIns, CONFERENCES_LIMIT };
