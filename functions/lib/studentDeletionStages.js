"use strict";

/*
 * THE STAGES OF A PERMANENT STUDENT DELETION, IN ORDER (the lead's decision of
 * 2026-12-12: a deletion that stops at any stage is finished by running it again).
 *
 * permanentlyDeleteStudent (functions/accountsFunctions.js) calls deletionStage(name)
 * at the start of each stage. In production that only checks the name. The
 * student-deletion suite (tests/integration/studentDeletion) uses the two stand-ins
 * below: it fails a first run just before each stage in turn, runs the deletion again,
 * and holds the result to every check a deletion that ran once is held to; and it
 * checks that a run passes through exactly these stages, in this order, so this list
 * cannot drift from the code.
 */

const PERMANENT_DELETION_STAGES = Object.freeze([
  "mark",
  // After the mark, never before (pilot report design, section 16): a week written between the two would put
  // the student's id back in the pilot's rolling record for good.
  "pilotMembers",
  "classPoints",
  "liveChallengeAchievements",
  "liveChallengeTargets",
  "liveChallengeFootprint",
  "signInAccounts",
  "assignments",
  "ownWork",
  "sharedRecords",
  "perStudentDocuments",
  "perStudentQueries",
  "keptRecords",
  "audit",
  "identityRecords",
  "rosterRow",
]);

let failBefore = null;
let seen = null;

/** The start of a stage. Throws only when a test has asked this stage to fail. */
function deletionStage(name) {
  if (!PERMANENT_DELETION_STAGES.includes(name)) throw new Error(`"${name}" is not a stage of a permanent deletion.`);
  if (seen) seen.push(name);
  if (failBefore === name) throw new Error(`made to fail: just before the deletion stage "${name}"`);
}

/** TESTS ONLY: the next runs fail just before stage `name`, until the returned function is called. */
function standInStageFailureForTest(name) {
  if (!PERMANENT_DELETION_STAGES.includes(name)) throw new Error(`"${name}" is not a stage of a permanent deletion.`);
  failBefore = name;
  return () => { failBefore = null; };
}

/** TESTS ONLY: record the stages runs pass through; the returned function stops recording and gives them. */
function recordStagesForTest() {
  seen = [];
  return () => {
    const passed = seen;
    seen = null;
    return passed;
  };
}

module.exports = { PERMANENT_DELETION_STAGES, deletionStage, standInStageFailureForTest, recordStagesForTest };
