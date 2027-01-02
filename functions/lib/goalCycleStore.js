"use strict";

/*
 * A CLASS GOAL CYCLE: THE RECORDS (the rule is functions/shared/goalCycles.mjs).
 *
 * The only reader and writer of classGoalCycles; the rules refuse every browser (firestore.rules: a deny-all block).
 * Called by the goal cycle callables in mathPathFunctions.js, which have already checked both switches, that the
 * caller is the class's teacher of record (or, for a student's read, a student of the class) and that the district is
 * known. A cycle is stamped with the district of its teacher's sign-in at its first write.
 *
 * A cycle's id is `${classId}__${number}`, its number counting the class's cycles from 1: two starts at the same moment
 * ask for the same id and the second is refused by the create, so a class never has two cycles open.
 *
 * Bounded reads: a class's cycles by one equality on classId (Firestore's automatic single-field index), at most
 * CYCLES_LIMIT, sorted here.
 */

const { districtStampFor } = require("./districtStamp");

let rule = null;
const load = async () => {
  if (!rule) rule = await import("../shared/goalCycles.mjs");
  return rule;
};

// A class starts a handful of cycles a year; past this many the oldest are not listed.
const CYCLES_LIMIT = 60;

const refuse = (code, message) => Object.assign(new Error(message), { code });
const dayOf = (instant) => new Date(Number(instant) - 60 * 1000).toLocaleDateString("en-US", { timeZone: "America/Chicago", weekday: "long", month: "long", day: "numeric" });

/** The class's cycles, newest first: [{ id, ref, cycle }]. */
async function cyclesOfClass(db, classId, transaction = null) {
  const cycles = await load();
  const query = db.collection(cycles.GOAL_CYCLES_COLLECTION).where("classId", "==", classId).limit(CYCLES_LIMIT);
  const snapshot = transaction ? await transaction.get(query) : await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ref: doc.ref, cycle: doc.data() || {} }))
    .sort((a, b) => Number(b.cycle.number) - Number(a.cycle.number));
}

/** The class's cycle that has not ended at `now`, or null. */
async function openCycle(db, classId, now, transaction = null) {
  const cycles = await load();
  const list = await cyclesOfClass(db, classId, transaction);
  return { list, open: list.find(({ cycle }) => cycles.cycleState(cycle, now) !== cycles.GOAL_CYCLE_STATE.ENDED) || null };
}

/**
 * Start a cycle for a class. Its settings are the class's last cycle's (or the defaults) with `changes` applied, so a
 * teacher who changes nothing starts one in a single step. Refused while one is running.
 */
async function startCycle(db, { auth, classId, teacherEmail, changes = null, now }) {
  const cycles = await load();
  if (!auth?.token) throw refuse("failed-precondition", "A cycle is stamped with its teacher's own district: the sign-in is needed.");
  const stamp = await districtStampFor(auth);
  return db.runTransaction(async (transaction) => {
    const { list, open } = await openCycle(db, classId, now, transaction);
    if (open) throw refuse("failed-precondition", `This class already has a goal cycle running. Its last day is ${dayOf(open.cycle.endsAt)}.`);
    let settings = cycles.normalizeCycleSettings(list[0]?.cycle.settings);
    if (changes != null) {
      const applied = cycles.applyCycleSettingChanges(settings, changes);
      if (!applied.ok) throw refuse("invalid-argument", applied.message);
      settings = applied.settings;
    }
    const number = (Number(list[0]?.cycle.number) || 0) + 1;
    const record = cycles.buildCycleRecord({ classId, teacherEmail, number, settings, now });
    const ref = db.collection(cycles.GOAL_CYCLES_COLLECTION).doc(`${classId}__${number}`);
    transaction.create(ref, stamp(ref, record));
    return { id: ref.id, cycle: record };
  });
}

/** Change the running cycle's settings. A new length moves its last day, never into the past. */
async function changeCycle(db, { classId, changes, now }) {
  const cycles = await load();
  return db.runTransaction(async (transaction) => {
    const { open } = await openCycle(db, classId, now, transaction);
    if (!open) throw refuse("failed-precondition", "This class has no goal cycle running. Start one first.");
    const applied = cycles.applyCycleSettingChanges(open.cycle.settings, changes);
    if (!applied.ok) throw refuse("invalid-argument", applied.message);
    const update = { settings: applied.settings, updatedAt: now };
    if (applied.changed.includes("weeks")) {
      update.endsAt = cycles.cycleEndsAt(Number(open.cycle.startsAt), applied.settings.weeks);
      if (update.endsAt <= now) throw refuse("failed-precondition", "That length would end the cycle before today. Close the cycle instead.");
    }
    if (applied.changed.length) transaction.update(open.ref, update);
    return { id: open.id, cycle: { ...open.cycle, ...(applied.changed.length ? update : {}) }, changed: applied.changed };
  });
}

/** Close the running cycle now. Its goals stop where it stops; nothing is deleted. */
async function closeCycle(db, { classId, now }) {
  const cycles = await load();
  return db.runTransaction(async (transaction) => {
    const { open } = await openCycle(db, classId, now, transaction);
    if (!open) throw refuse("failed-precondition", "This class has no goal cycle running.");
    const update = { status: cycles.GOAL_CYCLE_STATUS.CLOSED, closedAt: now, updatedAt: now };
    transaction.update(open.ref, update);
    return { id: open.id, cycle: { ...open.cycle, ...update } };
  });
}

/** What the class's teacher is sent of one cycle: the record without its district stamp or its teacher's address. */
async function teacherCycle({ id, cycle }, now) {
  const cycles = await load();
  return {
    id,
    number: cycle.number,
    startsAt: cycle.startsAt,
    endsAt: cycle.endsAt,
    closedAt: cycle.closedAt || null,
    state: cycles.cycleState(cycle, now),
    settings: cycles.normalizeCycleSettings(cycle.settings),
  };
}

/** The class's cycles as its teacher sees them: the running one, the settings a start would use, and the past ones. */
async function cyclesForTeacher(db, { classId, now }) {
  const cycles = await load();
  const { list, open } = await openCycle(db, classId, now);
  const past = await Promise.all(list.filter((entry) => entry !== open).map((entry) => teacherCycle(entry, now)));
  return {
    cycle: open ? await teacherCycle(open, now) : null,
    nextSettings: cycles.normalizeCycleSettings(list[0]?.cycle.settings),
    settingsList: cycles.cycleSettingsList(),
    past,
  };
}

/* ---------------------------------------------------------------- a student's goal in a cycle ---------------- */

// A student sets one goal a cycle, or two where they changed it: this bounds the read of their goals.
const STUDENT_GOALS_LIMIT = 80;

let goalModules = null;
const loadGoals = async () => {
  if (!goalModules) {
    const [kinds, goals] = await Promise.all([import("../shared/goalKinds.mjs"), import("../shared/studentGoals.mjs")]);
    goalModules = { kinds, goals };
  }
  return goalModules;
};

/** The student's goals of one cycle, oldest first: [{ id, ref, goal }]. One equality on studentId. */
async function goalsOfStudentInCycle(db, studentId, cycleId, transaction = null) {
  const { goals } = await loadGoals();
  const query = db.collection(goals.STUDENT_GOALS_COLLECTION).where("studentId", "==", studentId).limit(STUDENT_GOALS_LIMIT);
  const snapshot = transaction ? await transaction.get(query) : await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ref: doc.ref, goal: doc.data() || {} }))
    .filter(({ goal }) => goal.cycleId === cycleId)
    .sort((a, b) => Number(a.goal.startsAt) - Number(b.goal.startsAt));
}

/**
 * How a goal stands when its cycle has stopped: its last figure (counted up to the stop) and its result. A figure
 * cut short by a bound is never ended as reached: it is "nothing to count", and says it was incomplete.
 */
async function endOfGoal(db, deps, { entry, studentId, classId, stopsAt, now, shared }) {
  const { kinds } = await loadGoals();
  const figures = require("./goalFigureStore");
  const figure = await figures.cycleGoalFigure(db, deps, { goal: entry.goal, studentId, classId, to: stopsAt, now, shared });
  if (entry.goal.kind === kinds.CYCLE_GOAL_KIND.SKILL) {
    const verdict = await figures.skillGoalVerdict(db, { goal: entry.goal, studentId, stopsAt });
    return { status: verdict.status, verdictWeek: verdict.verdictWeek, finalFigure: { ...figure, now: verdict.endStatus } };
  }
  const result = figure.incomplete ? kinds.CYCLE_GOAL_RESULT.NOTHING_TO_COUNT : kinds.cycleGoalResult({ kind: entry.goal.kind, aim: entry.goal.aim, figure });
  return { status: result, verdictWeek: null, finalFigure: figure };
}

/**
 * One goal as it stands now: running, with its figure read now; or, its cycle stopped, ended once and kept (the
 * result and the last figure are written the first time anyone looks after the stop, and never worked out again).
 */
async function goalAsItStands(db, deps, { entry, cycle, studentId, classId, now, shared = {} }) {
  const { kinds, goals } = await loadGoals();
  const cycles = await load();
  const figures = require("./goalFigureStore");
  if (entry.goal.status !== goals.GOAL_STATUS.ACTIVE) {
    return kinds.publicCycleGoal({ id: entry.id, goal: entry.goal, figure: entry.goal.finalFigure || null });
  }
  if (cycles.cycleState(cycle, now) !== cycles.GOAL_CYCLE_STATE.ENDED) {
    const figure = await figures.cycleGoalFigure(db, deps, { goal: entry.goal, studentId, classId, to: now, now, shared });
    return kinds.publicCycleGoal({ id: entry.id, goal: entry.goal, figure });
  }
  const end = await endOfGoal(db, deps, { entry, studentId, classId, stopsAt: cycles.cycleStopsAt(cycle), now, shared });
  const settled = await db.runTransaction(async (transaction) => {
    const fresh = await transaction.get(entry.ref);
    const stored = fresh.data() || {};
    if (stored.status !== goals.GOAL_STATUS.ACTIVE) return stored;
    const update = { ...end, updatedAt: now };
    transaction.update(entry.ref, update);
    return { ...stored, ...update };
  });
  return kinds.publicCycleGoal({ id: entry.id, goal: settled, figure: settled.finalFigure || null });
}

/** The skills a student may pick for a skill goal, by the earlier goals' own rule (studentGoals.mjs suggestGoals). */
async function skillChoices(db, { studentId, now }) {
  const { goals } = await loadGoals();
  const { profiles, facts } = await require("./studentGoalStore").readGoalFacts(db, studentId, { now });
  return { profiles, facts, suggestions: goals.suggestGoals({ profiles, facts }) };
}

/**
 * A student's class cycle as they see it: the cycle (the running one, else the last), their goal in it with its
 * figure, and, where they have none running and the cycle is open, what they may choose.
 */
async function cycleForStudent(db, deps, { studentId, classId, now }) {
  const cycles = await load();
  const { kinds, goals } = await loadGoals();
  const { list, open } = await openCycle(db, classId, now);
  const shown = open || list[0] || null;
  if (!shown) return { cycle: null, goal: null, earlier: [], choices: null };
  const mine = await goalsOfStudentInCycle(db, studentId, shown.id);
  const shared = {};
  const standing = [];
  for (const entry of mine) {
    // eslint-disable-next-line no-await-in-loop
    standing.push(await goalAsItStands(db, deps, { entry, cycle: shown.cycle, studentId, classId, now, shared }));
  }
  const running = standing.filter((goal) => goal.status === goals.GOAL_STATUS.ACTIVE).pop() || null;
  const latest = running || standing[standing.length - 1] || null;
  const settings = cycles.normalizeCycleSettings(shown.cycle.settings);
  // What may be chosen now: a first goal, a new one after a goal ended, or, where the teacher lets a student change
  // a goal alone, one replacement of the running goal in a cycle.
  const mayChangeAlone = settings.studentMayChangeAlone === true && !mine.some(({ goal }) => goal.endedBy === "student");
  let choices = null;
  if (open && (!running || mayChangeAlone)) {
    choices = { kinds: [...settings.kinds], aims: Object.fromEntries(settings.kinds.filter((kind) => kinds.GOAL_AIMS[kind]).map((kind) => [kind, [...kinds.GOAL_AIMS[kind]]])) };
    if (settings.kinds.includes(kinds.CYCLE_GOAL_KIND.SKILL)) {
      const { suggestions } = await skillChoices(db, { studentId, now });
      choices.skills = suggestions.skills;
      choices.keepMissing = suggestions.keepMissing;
    }
  }
  return {
    cycle: cycles.publicCycle({ id: shown.id, cycle: shown.cycle, now }),
    goal: latest,
    earlier: standing.filter((goal) => goal !== latest),
    choices,
  };
}

/**
 * Set a student's goal in their class's open cycle. One goal at a time: a second is refused while one runs, unless the
 * cycle's teacher lets a student change a goal alone, and then once a cycle (the first is ended, with its figure kept
 * as it stood). After a teacher has ended a goal with the student, a new one may be set. Stamped with the district of
 * the student's own sign-in at its first write.
 */
async function setCycleGoal(db, deps, { auth, studentId, classId, teacherEmails, data, now }) {
  const cycles = await load();
  const { kinds, goals } = await loadGoals();
  if (!auth?.token) throw refuse("failed-precondition", "A goal is stamped with its student's own district: the sign-in is needed.");
  const stamp = await districtStampFor(auth);
  const { open } = await openCycle(db, classId, now);
  if (!open) throw refuse("failed-precondition", "Your class is not setting goals right now. Your teacher starts it.");
  const settings = cycles.normalizeCycleSettings(open.cycle.settings);
  const validated = kinds.validateCycleGoalChoice(data, { kinds: settings.kinds });
  if (!validated.ok) throw refuse("invalid-argument", validated.message);
  const { choice } = validated;
  let start = null;
  if (choice.kind === kinds.CYCLE_GOAL_KIND.SKILL) {
    const { profiles, facts } = await skillChoices(db, { studentId, now });
    // The earlier goals' own check: a skill worked on lately, with a level, not yet Mastered; Mastered only where reachable.
    const problem = goals.goalChoiceProblem({ choice, profiles, facts });
    if (problem) throw refuse("invalid-argument", problem);
    start = { status: goals.skillStatus(profiles[choice.standard]), estimate: Math.round(Number(profiles[choice.standard]?.mastery?.estimate) || 0) };
  }
  // A goal being replaced keeps its figure as it stood: read before the transaction, written inside it.
  const before = (await goalsOfStudentInCycle(db, studentId, open.id)).find(({ goal }) => goal.status === goals.GOAL_STATUS.ACTIVE) || null;
  const lastFigure = before ? await require("./goalFigureStore").cycleGoalFigure(db, deps, { goal: before.goal, studentId, classId, to: now, now }) : null;

  const ref = db.collection(goals.STUDENT_GOALS_COLLECTION).doc();
  const record = kinds.buildCycleGoalRecord({ studentId, classId, cycleId: open.id, choice, start, now, endsAt: Number(open.cycle.endsAt), teacherEmails });
  await db.runTransaction(async (transaction) => {
    const cycleNow = (await transaction.get(open.ref)).data() || {};
    if (cycles.cycleState(cycleNow, now) === cycles.GOAL_CYCLE_STATE.ENDED) throw refuse("failed-precondition", "Your class's goal cycle has ended.");
    const mine = await goalsOfStudentInCycle(db, studentId, open.id, transaction);
    const running = mine.find(({ goal }) => goal.status === goals.GOAL_STATUS.ACTIVE);
    if (running) {
      const changedAlone = mine.some(({ goal }) => goal.endedBy === "student");
      if (!settings.studentMayChangeAlone || changedAlone) throw refuse("failed-precondition", "You already have a goal in this cycle. Talk with your teacher to change it.");
      transaction.update(running.ref, {
        status: kinds.CYCLE_GOAL_ENDED, endedBy: "student", updatedAt: now,
        finalFigure: before && before.id === running.id ? lastFigure : null,
      });
    }
    transaction.create(ref, stamp(ref, record));
  });
  return kinds.publicCycleGoal({ id: ref.id, goal: record });
}

module.exports = {
  cyclesOfClass, openCycle, startCycle, changeCycle, closeCycle, teacherCycle, cyclesForTeacher, CYCLES_LIMIT,
  goalsOfStudentInCycle, goalAsItStands, cycleForStudent, setCycleGoal, STUDENT_GOALS_LIMIT,
};
