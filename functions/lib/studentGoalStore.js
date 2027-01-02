"use strict";

/*
 * STUDENT GOALS: THE RECORDS (the goal-setting design, 5.1 and 5.4; the rule is functions/shared/studentGoals.mjs).
 *
 * The only writer of studentGoals and studentGoalWords, and the only reader of the words (goalEvidenceStore.js, the
 * teacher's report, reads studentGoals too); the rules refuse every browser
 * (firestore.rules: three deny-all blocks). Called by the studentGoals callables in mathPathFunctions.js,
 * which check the switch, the student and that the district is KNOWN before anything here runs, and by
 * combineStudentAccounts (accountsFunctions.js) inside its own transaction (goalsAtMerge).
 *
 * Bounded reads (the design, 5.4): one mastery profile; at most GOAL_RULES.recentEventLimit of the student's
 * evidence events from the last GOAL_RULES.recentWeeks weeks (a range on `occurredAt` of one student's
 * subcollection: Firestore's automatic single-field index); the mastery history; and the student's own goals
 * (one equality, limited). Every write is stamped with its district by the caller's stamp, at its first write.
 *
 * A student's own words live in studentGoalWords/{goalId}, with `expireAt` (the goal's end) for the
 * time-to-live policy. Every write that ends or settles a goal deletes them in the same transaction, so a
 * goal that is read never shows words past its end; the policy deletes them even if it is never read.
 */

const mathPath = require("./mathPath");
const { districtStampFor } = require("./districtStamp");

let modules = null;
const load = async () => {
  if (!modules) {
    const [goals, scoring, history] = await Promise.all([
      import("../shared/studentGoals.mjs"),
      import("../shared/masteryScoring.mjs"),
      import("../shared/masteryHistory.mjs"),
    ]);
    modules = { goals, scoring, history };
  }
  return modules;
};

const WEEK = 7 * 24 * 60 * 60 * 1000;
// A student has at most one running goal per class; this bounds the read of their running goals.
const RUNNING_GOALS_LIMIT = 10;

/** A student's evidence events since `since`, newest first, at most `limit`, as the goals read them. */
async function readGoalEvents(db, studentId, { since, limit }) {
  const { goals, scoring } = await load();
  const snapshot = await db.collection("grades").doc(studentId).collection("evidenceEvents")
    .where("occurredAt", ">=", since).orderBy("occurredAt", "desc").limit(limit).get();
  return snapshot.docs.map((entry) => {
    const event = entry.data() || {};
    const { codes } = scoring.masteryEventFacts(event, mathPath, { eventId: entry.id });
    return goals.goalEventFacts({ codes, event });
  });
}

const readProfiles = async (db, studentId) => {
  const snapshot = await db.collection("studentMasteryProfiles").doc(studentId).get();
  return (snapshot.exists && snapshot.data()?.profiles) || {};
};
const readHistory = async (db, studentId) => {
  const { history: masteryHistory } = await load();
  const snapshot = await db.collection(masteryHistory.MASTERY_HISTORY_COLLECTION).doc(studentId).get();
  return snapshot.exists ? snapshot.data() : null;
};

/** One student's mastery profile, mastery history and recent evidence, as the suggestions and a new goal read them. */
async function readGoalFacts(db, studentId, { now }) {
  const { goals } = await load();
  const [profiles, history, facts] = await Promise.all([
    readProfiles(db, studentId),
    readHistory(db, studentId),
    readGoalEvents(db, studentId, { since: now - goals.GOAL_RULES.recentWeeks * WEEK, limit: goals.GOAL_RULES.recentEventLimit }),
  ]);
  return { profiles, history, facts };
}

/**
 * The student's RUNNING goals (status active), by equalities only: never lost behind other goals however many there
 * are (the audit's defect C). [{ id, ref, goal }]
 */
async function runningGoals(db, studentId, transaction = null, { cycleGoals = false } = {}) {
  const { goals } = await load();
  const query = db.collection(goals.STUDENT_GOALS_COLLECTION)
    .where("studentId", "==", studentId).where("status", "==", goals.GOAL_STATUS.ACTIVE).limit(RUNNING_GOALS_LIMIT);
  const snapshot = transaction ? await transaction.get(query) : await query.get();
  // A goal set in a class goal cycle (it carries `cycleId`; goalCycleStore.js) is its cycle's to read and to end, by
  // its own kind's rule: only a merge, which ends every running goal, asks for them. None exists while the goal
  // cycles switch is off, so this leaves every answer as it was.
  return snapshot.docs.map((doc) => ({ id: doc.id, ref: doc.ref, goal: doc.data() || {} }))
    .filter(({ goal }) => cycleGoals || !goal.cycleId);
}

/** The student's newest goals, newest first, at most `limit` (firestore.indexes.json: studentId, startsAt desc). */
async function newestGoals(db, studentId, limit) {
  const { goals } = await load();
  const snapshot = await db.collection(goals.STUDENT_GOALS_COLLECTION)
    .where("studentId", "==", studentId).orderBy("startsAt", "desc").limit(limit).get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ref: doc.ref, goal: doc.data() || {} }))
    .filter(({ goal }) => !goal.cycleId);
}

/**
 * Settle every goal of the list whose end has passed and which still says active: its verdict from the
 * history, and its words deleted, in the transaction given. Returns the list with the settled goals.
 */
function settleEnded(transaction, list, { history, now, goals, db }) {
  return list.map((entry) => {
    if (entry.goal.status !== goals.GOAL_STATUS.ACTIVE || now < Number(entry.goal.endsAt)) return entry;
    const verdict = goals.goalVerdict({ goal: entry.goal, history });
    const settled = { status: verdict.status, verdictWeek: verdict.verdictWeek, updatedAt: now };
    transaction.update(entry.ref, settled);
    if (entry.goal.hasOwnWords) transaction.delete(db.collection(goals.STUDENT_GOAL_WORDS_COLLECTION).doc(entry.id));
    return { ...entry, goal: { ...entry.goal, ...settled } };
  });
}

/** The suggestions for a student, and whether they already have a goal running in this class. */
async function suggestGoals(db, { studentId, classId, now }) {
  const { goals } = await load();
  const { profiles, facts } = await readGoalFacts(db, studentId, { now });
  const list = await runningGoals(db, studentId);
  const running = list.some(({ goal }) => goal.classId === (classId || null) && !goals.goalHasEnded(goal, now));
  return { ...goals.suggestGoals({ profiles, facts }), hasActiveGoal: running };
}

/**
 * Set a goal. One running goal per class: a goal still running refuses; one whose end has passed is
 * settled in the same transaction. The goal and its words are stamped at their first write with the district of
 * the CALLER's sign-in (`auth`: the audit's defect A; without it the stamp would fall back to the platform's current
 * district). Throws { code, message } (code 'invalid-argument' or 'failed-precondition') for the caller to refuse with.
 */
async function setGoal(db, { auth, studentId, classId, teacherEmails, data, ownWordsAllowed, now, Timestamp }) {
  const { goals } = await load();
  if (!auth?.token) throw Object.assign(new Error("A goal is stamped with its student's own district: the sign-in is needed."), { code: "failed-precondition" });
  const stamp = await districtStampFor(auth);
  const validated = goals.validateGoalInput(data, { ownWordsAllowed });
  if (!validated.ok) throw Object.assign(new Error(validated.message), { code: "invalid-argument" });
  const { choice } = validated;
  const { profiles, facts, history } = await readGoalFacts(db, studentId, { now });
  const problem = goals.goalChoiceProblem({ choice, profiles, facts });
  if (problem) throw Object.assign(new Error(problem), { code: "invalid-argument" });

  const goalRef = db.collection(goals.STUDENT_GOALS_COLLECTION).doc();
  const wordsRef = db.collection(goals.STUDENT_GOAL_WORDS_COLLECTION).doc(goalRef.id);
  const record = goals.buildGoalRecord({ studentId, classId, choice, profiles, now, teacherEmails });
  await db.runTransaction(async (transaction) => {
    const list = settleEnded(transaction, await runningGoals(db, studentId, transaction), { history, now, goals, db });
    const running = list.find(({ goal }) => goal.classId === record.classId && !goals.goalHasEnded(goal, now));
    if (running) {
      throw Object.assign(new Error(`You already have a goal in this class until ${new Date(Number(running.goal.endsAt)).toISOString().slice(0, 10)}.`), { code: "failed-precondition" });
    }
    transaction.create(goalRef, stamp(goalRef, record));
    if (choice.ownWords) {
      const words = goals.buildGoalWordsRecord({ goalId: goalRef.id, goal: record, text: choice.ownWords });
      transaction.create(wordsRef, stamp(wordsRef, { ...words, expireAt: Timestamp.fromMillis(words.expireAt) }));
    }
  });
  return goals.publicGoal({ id: goalRef.id, goal: record, ownWords: choice.ownWords || null });
}

/**
 * The student's goals: the running one in this class with its progress read now (the skill's level by the one rule,
 * and this week's tries on it), and the ended ones with their verdicts. Reads only what is needed (the audit's item
 * 4): the running goals; the profile and this week's evidence only when a goal is running in this class; the history
 * and a transaction only when a running goal's end has passed (it is settled: its verdict written and its words
 * deleted); and the newest past goals.
 */
async function goalsFor(db, { studentId, classId, now }) {
  const { goals } = await load();
  const running = await runningGoals(db, studentId);
  if (running.some(({ goal }) => goals.goalHasEnded(goal, now))) {
    const history = await readHistory(db, studentId);
    await db.runTransaction(async (transaction) => settleEnded(transaction, await runningGoals(db, studentId, transaction), { history, now, goals, db }));
  }
  const runningEntry = running.find(({ goal }) => goal.classId === (classId || null) && !goals.goalHasEnded(goal, now)) || null;
  let active = null;
  if (runningEntry) {
    const weekStart = goals.weekStartInstant(goals.currentWeekKey(now));
    const [profiles, facts] = await Promise.all([
      readProfiles(db, studentId),
      readGoalEvents(db, studentId, { since: weekStart, limit: goals.GOAL_RULES.weekEventLimit }),
    ]);
    let ownWords = null;
    if (runningEntry.goal.hasOwnWords) {
      const words = await db.collection(goals.STUDENT_GOAL_WORDS_COLLECTION).doc(runningEntry.id).get();
      if (words.exists && !words.data()?.hidden) ownWords = String(words.data()?.text || "");
    }
    active = goals.publicGoal({
      id: runningEntry.id,
      goal: runningEntry.goal,
      current: { status: goals.skillStatus(profiles[runningEntry.goal.standard]) },
      week: goals.goalWeekFacts({ facts, standard: runningEntry.goal.standard, since: weekStart }),
      ownWords,
    });
  }
  // Read after any settling, so a goal settled just now is listed with its verdict.
  const past = (await newestGoals(db, studentId, goals.GOAL_RULES.pastGoalsLimit + RUNNING_GOALS_LIMIT))
    .filter((entry) => entry.goal.status !== goals.GOAL_STATUS.ACTIVE)
    .slice(0, goals.GOAL_RULES.pastGoalsLimit)
    .map(({ id, goal }) => goals.publicGoal({ id, goal }));
  return { active, past };
}


// The retired account's words still held at a merge: one per running goal (words go when a goal ends), so a few.
const MERGE_WORDS_LIMIT = 50;

/**
 * A merge (combineStudentAccounts, slice S1b; the integrator's ruling Q2): the retired account's goals STAY with it and
 * are never re-keyed to the kept account. In the merge's own transaction, a goal still running is ended as switched,
 * and every studentGoalWords document of the retired id is deleted. Reads only (call it before the transaction's first
 * write); returns the counts and `apply()`, which makes the writes. Nothing is read or written for an account with no
 * goals beyond two empty queries. The merge's snapshot does not hold goals or words, so undoing a merge leaves the
 * words deleted and the goals ended. A retired account holding MERGE_WORDS_LIMIT words or more is refused: the
 * merge must leave none.
 */
async function goalsAtMerge(db, transaction, { retireId, now }) {
  const { goals } = await load();
  const running = await runningGoals(db, retireId, transaction, { cycleGoals: true });
  const words = await transaction.get(db.collection(goals.STUDENT_GOAL_WORDS_COLLECTION)
    .where("studentId", "==", retireId).limit(MERGE_WORDS_LIMIT));
  if (words.size >= MERGE_WORDS_LIMIT) {
    throw Object.assign(new Error("The retired account holds more goal words than one merge step deletes."), { code: "failed-precondition" });
  }
  return {
    goalsSwitched: running.length,
    goalWordsDeleted: words.size,
    writeCount: running.length + words.size,
    apply: () => {
      running.forEach(({ ref }) => transaction.update(ref, { status: goals.GOAL_STATUS.SWITCHED, verdictWeek: null, updatedAt: now }));
      words.docs.forEach((doc) => transaction.delete(doc.ref));
    },
  };
}

/**
 * The merge's dry run (combineStudentAccounts; the owner's condition on Q76): how many studentGoalWords documents the
 * retired id holds, read with the same bound as goalsAtMerge, so the screen can say they will be deleted. One query,
 * whatever the switch (the merge deletes words whatever the switch); `tooMany` when the merge would refuse.
 */
async function goalWordsAtMerge(db, retireId) {
  const { goals } = await load();
  const snapshot = await db.collection(goals.STUDENT_GOAL_WORDS_COLLECTION)
    .where("studentId", "==", retireId).select().limit(MERGE_WORDS_LIMIT).get();
  return { count: snapshot.size, tooMany: snapshot.size >= MERGE_WORDS_LIMIT };
}

module.exports = { readGoalFacts, suggestGoals, setGoal, goalsFor, goalsAtMerge, goalWordsAtMerge, MERGE_WORDS_LIMIT };
