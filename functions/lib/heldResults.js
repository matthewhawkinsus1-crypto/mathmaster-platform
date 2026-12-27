/*
 * HELD QUIZ AND TEST RESULTS AND THE SKILL RECORD
 * (the owner's Q482, 24 December 2026: they wait until release, then count).
 *
 * A question is HELD while its own section keeps results until the teacher
 * releases them (activityPolicies.mjs, feedback 'teacherRelease': Quiz and
 * Test) and its lesson is not released. It is the question's section, never
 * the lesson's type: open Classwork beside a held Quiz is not held.
 *
 * With HELD_RESULTS_WAIT on (functions/shared/learningDesignSwitches.mjs), the
 * evidence record of an answer to a held question is written, whole and under
 * the same id, to
 *   grades/{studentId}/heldEvidenceEvents/{eventKey}
 * instead of evidenceEvents. Nothing that builds skills, goals or Path reads
 * it. The student's teacher may read it; the student may not (firestore.rules).
 * Skills are also built from the grade record, so the answer's entry there is
 * marked, and read for skills as it was before, for as long as the answer
 * waits (functions/shared/heldResults.mjs, which also says what is held).
 *
 * THE MOVE. countReleasedResults (gradingFunctions.js) runs when a lesson is
 * released or a question stops being held for any other reason, and moves what
 * waits for it to evidenceEvents. The record's creation there wakes the skill
 * trigger, as an ordinary answer's does.
 *   - Whether a record still waits is decided by the lesson as it is NOW, read
 *     in the transaction that moves it, never by the event: a late delivery of
 *     an old release moves nothing out of a lesson held again.
 *   - The writers read the lesson in their own transactions, so an answer that
 *     crosses with the release is either written to evidenceEvents, or is here
 *     before the release commits and is found by the move that follows it.
 *   - A record already in evidenceEvents is never replaced.
 *   - Stopped part-way, the next delivery goes on with what still waits.
 *
 * The move works with the switch off too, so switching off strands nothing.
 * Records written before the switch went on are not touched.
 */
const { runtimeQuestionsFromAssignment } = require("./assignmentRuntime");
const { assignmentFeedbackWasReleased } = require("./activityFeedback");

const EVIDENCE_EVENTS = "evidenceEvents";
const HELD_EVIDENCE_EVENTS = "heldEvidenceEvents";
// Records in one transaction: a read of the lesson, two reads and two writes each.
const MOVED_AT_ONCE = 50;

let heldModule = null;
const loadHeld = async () => {
  if (!heldModule) heldModule = await import("../shared/heldResults.mjs");
  return heldModule;
};

/** Are this question's results held? `question` is a runtime question: it names its section's role. */
async function questionIsHeld({ assignment, question }) {
  return Boolean(question) && !assignmentFeedbackWasReleased(assignment) && (await loadHeld()).waitsForRelease(question);
}

/** Does an answer to this question wait now? */
async function answerWaits({ assignment, question }) {
  const { heldResultsWaitOn } = await import("../shared/learningDesignSwitches.mjs");
  return heldResultsWaitOn() && await questionIsHeld({ assignment, question });
}

/** The collection one ordinary answer's evidence record is written to. */
async function evidenceCollectionFor({ assignment, question }) {
  return await answerWaits({ assignment, question }) ? HELD_EVIDENCE_EVENTS : EVIDENCE_EVENTS;
}

/** The grade record's entry for one ordinary answer. `previous` is the whole entry it replaces. */
async function gradeEntryFor({ assignment, question, questionIndex, record, previous }) {
  const held = await answerWaits({ assignment, question });
  if (!held && !record?.waitsForRelease) return record;
  return (await loadHeld()).entryForSkills({ held, question, questionIndex, record, previous });
}

/** Does this waiting record still wait? */
const recordStillWaits = ({ answerStillWaits }, assignment, record) => answerStillWaits(assignment, {
  questionId: String(record?.questionSnapshot?.questionId || ""), questionIndex: record?.source?.questionIndex,
});

/** Did this change to a lesson release it, or change which of its questions are held? */
async function resultsMayHaveBeenReleased(before, after) {
  if (assignmentFeedbackWasReleased(after)) return !assignmentFeedbackWasReleased(before);
  if (assignmentFeedbackWasReleased(before)) return false;
  const { questionIdAt, waitsForRelease } = await loadHeld();
  const heldIn = (assignment) => runtimeQuestionsFromAssignment(assignment)
    .map((question, index) => (waitsForRelease(question) ? `${index}:${questionIdAt(question, index)}` : null))
    .filter(Boolean);
  const heldAfter = new Set(heldIn(after));
  return heldIn(before).some((entry) => !heldAfter.has(entry));
}

/**
 * Records in the order they move: every student's first, then every student's
 * second. One student's records all change one skill document, so they are not
 * handed to its trigger all at once.
 */
function inTurns(refs) {
  const byStudent = new Map();
  refs.forEach((ref) => {
    const studentId = ref.parent.parent.id;
    if (!byStudent.has(studentId)) byStudent.set(studentId, []);
    byStudent.get(studentId).push(ref);
  });
  const rows = [...byStudent.values()];
  const longest = rows.reduce((most, row) => Math.max(most, row.length), 0);
  return Array.from({ length: longest }, (_, turn) => rows.map((row) => row[turn]).filter(Boolean));
}

/**
 * Move every record waiting for this lesson whose question is no longer held.
 * Returns { found, counted }. `stamp` is the district stamp (districtStamp.js);
 * `afterGroup` lets a test stop it part-way.
 */
async function countWaitingResults(db, assignmentId, { stamp, atOnce = MOVED_AT_ONCE, afterGroup = () => {} }) {
  const held = await loadHeld();
  // Every student's, whatever class they are in now (firestore.indexes.json holds the index).
  const found = await db.collectionGroup(HELD_EVIDENCE_EVENTS).where("source.assignmentId", "==", assignmentId).select().get();
  const assignmentRef = db.collection("assignments").doc(assignmentId);
  let counted = 0;
  for (const turn of inTurns(found.docs.map((entry) => entry.ref))) {
    for (let start = 0; start < turn.length; start += atOnce) {
      const group = turn.slice(start, start + atOnce);
      // eslint-disable-next-line no-await-in-loop
      counted += await db.runTransaction(async (transaction) => {
        const targets = group.map((ref) => ref.parent.parent.collection(EVIDENCE_EVENTS).doc(ref.id));
        const [assignmentSnapshot, ...snapshots] = await transaction.getAll(assignmentRef, ...group, ...targets);
        if (!assignmentSnapshot.exists) return 0;
        const assignment = assignmentSnapshot.data() || {};
        let moved = 0;
        group.forEach((ref, index) => {
          const waiting = snapshots[index];
          if (!waiting.exists || recordStillWaits(held, assignment, waiting.data())) return;
          if (!snapshots[group.length + index].exists) {
            transaction.create(targets[index], stamp(targets[index], waiting.data()));
            moved += 1;
          }
          transaction.delete(ref);
        });
        return moved;
      });
      afterGroup();
    }
  }
  return { found: found.size, counted };
}

module.exports = { EVIDENCE_EVENTS, HELD_EVIDENCE_EVENTS, countWaitingResults, evidenceCollectionFor, gradeEntryFor, questionIsHeld, resultsMayHaveBeenReleased };
