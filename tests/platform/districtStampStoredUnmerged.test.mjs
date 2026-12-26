// A WRITE WITHOUT A MERGE HANDS THE STAMP THE RECORD IT ALREADY HOLDS
//
// The 4b survey of docs/plans/2026-12-11-callers-district-design.md (piece 4):
// a set without a merge replaces the whole stored record, and with stamping on
// it gives the record the caller's district. A writer that read that same
// record, whole, in the same transaction that writes it, hands it in
// (`{ stored: name }`), and the stamp refuses a record stored under another
// district (functions/shared/districtTenancy.mjs, stampDistrict). Every other
// stamped set without a merge is listed below, on purpose, with why.
//
// A snapshot read outside the transaction that writes, read with a field mask
// that may leave out the district, or replaced earlier in the same handler is
// NOT handed in: handed in, it would look checked (the lead, 2026-12-11).
//
// A KNOWN LIMIT, as for the merge writes (tests/platform/districtStampStored.test.mjs):
// this reads text. It sees that a write hands the stamp a name, not that the
// name holds the record written; each was read in its function when it was
// handed in.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/**
 * The stamped sets without a merge that hand in nothing, by file and the
 * reference written (whitespace collapsed); each entry counts writes of one kind:
 *   new    a new id every time: nothing can be stored there yet
 *   under  a record under another record, which the stamp leaves as it is; the
 *          question is the PARENT's district. `parentHeld` says whether the
 *          handler holds the parent: 'same-transaction', 'outside-transaction',
 *          'caller-only' (only a caller has it) or 'no'
 *   none   a district's record the writer holds no usable copy of, with `who`
 *          (as tests/platform/districtStampStored.test.mjs defines it: bulk,
 *          named, own, noCaller; the wider where two apply) and, where it read
 *          one, `why` it is not handed in
 * 'none' and 'under' are what enforcement must cover (the lead, 2026-12-11).
 */
const NOT_HELD_UNMERGED = Object.freeze({
  "functions/accountsFunctions.js :: archiveDoc.ref": [{ count: 1, kind: 'none', who: 'bulk', why: "read outside the transaction that writes" }],
  "functions/accountsFunctions.js :: auditRef": [{ count: 5, kind: 'new' }],
  "functions/accountsFunctions.js :: credentialRef": [{ count: 1, kind: 'none', who: 'named', why: "read outside the transaction that writes" }],
  "functions/accountsFunctions.js :: db.collection(authLib.JOIN_CODE_COLLECTION).doc(code)": [{ count: 1, kind: 'new' }],
  "functions/accountsFunctions.js :: mergeRef": [{ count: 1, kind: 'new' }],
  "functions/accountsFunctions.js :: mergeRef.collection(merge.ACCOUNT_MERGE_PARTS_COLLECTION).doc(String(index))": [{ count: 1, kind: 'new' }],
  "functions/accountsFunctions.js :: ref": [{ count: 1, kind: 'none', who: 'noCaller', why: "read outside the transaction that writes" }, { count: 1, kind: 'under', parent: "grades/{keepId}", parentHeld: 'same-transaction', why: "lookup of the read KEEP data can come back empty for a stored record (grouped by assignment); handed in it would look checked. Under the KEEP account." }],
  "functions/accountsFunctions.js :: rosterRef": [{ count: 1, kind: 'none', who: 'named', why: "read outside the transaction that writes" }],
  "functions/authoringFunctions.js :: auditRef": [{ count: 2, kind: 'new' }],
  "functions/authoringFunctions.js :: db.collection(\"assignmentDeletionLog\").doc(ref.id)": [{ count: 1, kind: 'none', who: 'named' }],
  "functions/authoringFunctions.js :: copyRef": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/authoringFunctions.js :: eventRef": [{ count: 5, kind: 'new' }],
  "functions/authoringFunctions.js :: historyRef": [{ count: 1, kind: 'new' }],
  "functions/authoringFunctions.js :: issueRef": [{ count: 2, kind: 'new' }],
  "functions/authoringFunctions.js :: releaseRef": [{ count: 1, kind: 'new' }],
  "functions/classroomFunctions.js :: db.doc(`oauthStates/${state}`)": [{ count: 1, kind: 'new' }],
  "functions/gradingFunctions.js :: auditRef": [{ count: 3, kind: 'new' }],
  "functions/gradingFunctions.js :: await studentOverrideEventRef(db, studentId, plan.eventId)": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/gradingFunctions.js :: db.collection(\"teamsSyncLedger\").doc(teamsSyncDocId(authority.classId, key))": [{ count: 1, kind: 'none', who: 'named' }],
  "functions/gradingFunctions.js :: db.collection(\"teamsSyncTargets\").doc(teamsSyncDocId(classId, target.key))": [{ count: 1, kind: 'none', who: 'bulk', why: "read outside the transaction that writes" }],
  // The two answer writers' evidence record: evidenceEvents, or heldEvidenceEvents beside it (functions/lib/heldResults.js).
  "functions/gradingFunctions.js :: evidenceRef": [{ count: 2, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/gradingFunctions.js :: gradeRef.collection(RESPONSE_INSPECTION_EVIDENCE_COLLECTION) .doc(String(built.gradingEvidenceDocumentId))": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/gradingFunctions.js :: gradeRef.collection(RESPONSE_INSPECTION_EVIDENCE_COLLECTION) .doc(String(finalization.gradingEvidenceDocumentId))": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/gradingFunctions.js :: gradeRef.collection(service.MISCONCEPTION_EVIDENCE_COLLECTION).doc(evidenceRecord.eventKey)": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/gradingFunctions.js :: grantRef": [{ count: 1, kind: 'new' }],
  "functions/gradingFunctions.js :: incidentRef": [{ count: 1, kind: 'new' }],
  "functions/gradingFunctions.js :: parentFollowUpRef": [{ count: 1, kind: 'new' }],
  "functions/gradingFunctions.js :: resolutionRef": [{ count: 1, kind: 'none', who: 'named' }],
  "functions/gradingFunctions.js :: teamsGradebookCopyDoc(classRef, classId, sectionRef)": [{ count: 1, kind: 'under', parent: "teamsSyncClasses/{classId}", parentHeld: 'caller-only' }],
  "functions/gradingFunctions.js :: teamsReportCardDoc(classRef, authority.classId, sectionRef)": [{ count: 1, kind: 'under', parent: "teamsSyncClasses/{classId}", parentHeld: 'outside-transaction' }],
  "functions/gradingFunctions.js :: teamsSyncMirrorDoc(classRef, classId, sectionRef)": [{ count: 1, kind: 'under', parent: "teamsSyncClasses/{classId}", parentHeld: 'caller-only' }],
  "functions/lib/assignmentKeyShadow.js :: keysRef": [{ count: 1, kind: 'none', who: 'noCaller', why: "field-masked read: transaction.getAll(keysRef, { fieldMask: VERSION_FIELDS }) omits district" }],
  "functions/lib/classRewardStore.js :: db.collection(LEDGER).doc(debitId)": [{ count: 1, kind: 'none', who: 'own' }],
  // A new queue entry per student, by batch or (with the checkpoint state, audit item 11) by transaction.
  "functions/lib/classroomPushQueue.js :: ref": [{ count: 2, kind: 'none', who: 'bulk' }],
  "functions/lib/classroomReconcileRuns.js :: db.collection(CLASSROOM_RECONCILE_RUNS).doc(reconcileRunDocumentId(assignmentId, teacherUid))": [{ count: 1, kind: 'none', who: 'named' }],
  "functions/lib/familyMessageOutbox.js :: db.collection(\"parentContactLogs\").doc(contactId)": [{ count: 1, kind: 'none', who: 'named' }],
  "functions/lib/retroactiveAccommodation.js :: eventRef": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction', why: "snapshot not in scope: `prior` is block-scoped inside `if (eventRef) { const prior = ... }`; handing it needs restructuring" }],
  "functions/lib/teamsNoticeOutbox.js :: SWITCH_PATH[0]": [{ count: 1, kind: 'none', who: 'noCaller' }],
  "functions/lib/teamsNoticeOutbox.js :: db.collection(\"parentContactLogs\").doc(id)": [{ count: 1, kind: 'none', who: 'bulk' }],
  "functions/liveChallengeFunctions.js :: db.collection(LIVE_CHALLENGE_INVITES).doc(player.studentId)": [{ count: 1, kind: 'none', who: 'bulk' }],
  "functions/liveChallengeFunctions.js :: db.collection(LIVE_CHALLENGE_MATCH_RESULTS).doc(roomRef.id)": [{ count: 1, kind: 'none', who: 'named' }],
  "functions/liveChallengeFunctions.js :: privateRef": [{ count: 1, kind: 'new' }],
  "functions/liveChallengeFunctions.js :: privateRef.collection(\"players\").doc(player.studentId)": [{ count: 1, kind: 'new' }],
  "functions/liveChallengeFunctions.js :: privateRef.collection(\"rounds\").doc(String(roundIndex))": [{ count: 1, kind: 'under', parent: "liveChallengePrivate/{roomId}", parentHeld: 'same-transaction' }],
  "functions/liveChallengeFunctions.js :: ref": [{ count: 1, kind: 'new' }, { count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'no' }],
  "functions/liveChallengeFunctions.js :: reportRef": [{ count: 1, kind: 'none', who: 'named' }],
  "functions/liveChallengeFunctions.js :: roomRef": [{ count: 1, kind: 'new' }],
  "functions/liveChallengeFunctions.js :: roomRef.collection(\"rounds\").doc(String(roundIndex))": [{ count: 1, kind: 'under', parent: "liveChallengeRooms/{roomId}", parentHeld: 'same-transaction' }],
  "functions/liveChallengeFunctions.js :: roomRef.collection(LIVE_CHALLENGE_HOST_ROUNDS).doc(String(roundIndex))": [{ count: 1, kind: 'under', parent: "liveChallengeRooms/{roomId}", parentHeld: 'same-transaction' }],
  "functions/liveChallengeFunctions.js :: roomRef.collection(engine.solutionReveal.SOLUTIONS_COLLECTION).doc(String(round))": [{ count: 1, kind: 'under', parent: "liveChallengeRooms/{roomId}", parentHeld: 'same-transaction' }],
  "functions/liveChallengeFunctions.js :: standingsProjectionRef(roomRef, engine.standings)": [{ count: 1, kind: 'under', parent: "liveChallengeRooms/{roomId}", parentHeld: 'outside-transaction' }],
  "functions/mathPathFunctions.js :: db.collection(COVERAGE_COLLECTION).doc(courseId)": [{ count: 1, kind: 'none', who: 'bulk' }],
  "functions/mathPathFunctions.js :: eventRef": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/mathPathFunctions.js :: evidenceRef": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'outside-transaction' }],
  "functions/mathPathFunctions.js :: interventionRef": [{ count: 1, kind: 'none', who: 'named' }],
  "functions/mathPathFunctions.js :: manifestRef": [{ count: 6, kind: 'none', who: 'noCaller', why: "read outside the transaction that writes; the second write in each of the three handlers is also stale" }],
  "functions/mathPathFunctions.js :: markerRefFor(submissionId)": [{ count: 1, kind: 'none', who: 'own' }],
  "functions/mathPathFunctions.js :: place": [{ count: 1, kind: 'none', who: 'bulk' }], // a bank or a secure Test question: neither is a district's
  "functions/mathPathFunctions.js :: proposedSessionRef": [{ count: 1, kind: 'new' }],
  "functions/rewardsFunctions.js :: announcementRef": [{ count: 1, kind: 'new' }],
  "functions/rewardsFunctions.js :: transactionRef": [{ count: 1, kind: 'new' }],
  "functions/shared/latePassStore.mjs :: db.collection(REWARD_GRANTS_COLLECTION).doc(restoredId)": [{ count: 1, kind: 'none', who: 'named' }],
  // Two: the use (spendLatePass) and the early end (finishLatePass, LP2); each a new history line under the grade record it read.
  "functions/shared/latePassStore.mjs :: gradeRef.collection(ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION).doc(overridePlan.eventId)": [{ count: 2, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/shared/rewardActionStore.mjs :: transactionRef": [{ count: 1, kind: 'new' }],
  "functions/shared/studentAssignmentOverrideStore.mjs :: eventRef(db, id, absorption.eventId)": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/shared/studentAssignmentOverrideStore.mjs :: eventRef(db, id, plan.eventId)": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'same-transaction' }],
  "functions/shared/studentAssignmentOverrideStore.mjs :: overrideRef(db, id, aid)": [{ count: 1, kind: 'none', who: 'bulk', why: "snapshot only inside plan() (privateSnaps is local to it, not returned in entries); handing it needs plan to return it" }],
  // The parent is teacherTeachingSettings/{email} for "all my classes": held the same way.
  "functions/shared/teachingSettingsStore.mjs :: lineRef": [{ count: 1, kind: 'under', parent: "classTeachingSettings/{classId}", parentHeld: 'same-transaction' }],
  "functions/testCycleFunctions.js :: db.collection(TEST_CYCLE_RECORDS).doc(normalized.recordId)": [{ count: 1, kind: 'none', who: 'bulk', why: "snapshot only in the caller (mutateTestCycleRecord); needs a parameter, and the id comes from normalized.recordId" }],
  "functions/testCycleFunctions.js :: db.collection(TEST_CYCLE_RETEST_PLANS).doc(current.recordId)": [{ count: 2, kind: 'none', who: 'bulk' }],
  "functions/testCycleFunctions.js :: eventRef": [{ count: 1, kind: 'under', parent: "grades/{studentId}", parentHeld: 'no' }],
  "functions/testCycleFunctions.js :: ref": [{ count: 5, kind: 'new' }],
  "functions/testCycleFunctions.js :: secureExamItems.itemRef(ref, questionInstanceId)": [{ count: 1, kind: 'under', parent: "examSessions/{sessionId}", parentHeld: 'same-transaction' }],
  "functions/testCycleFunctions.js :: secureExamItems.itemRef(sessionRef, questionInstanceId)": [{ count: 1, kind: 'new' }],
  "functions/testCycleFunctions.js :: write.ref": [{ count: 3, kind: 'under', parent: "examSessions/{sessionId}", parentHeld: 'same-transaction' }],
});

const files = () => {
  const found = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(c?js|mjs)$/.test(entry.name)) found.push(path.relative(repoRoot, full));
    }
  };
  walk(path.join(repoRoot, 'functions'));
  return found.filter((file) => file !== 'functions/lib/districtStamp.js').sort();
};

/** The text from `open` (just after an opening parenthesis) to its closing parenthesis. */
const closing = (code, open) => {
  let depth = 1;
  let index = open;
  while (depth > 0 && index < code.length) {
    const char = code[index];
    if (char === '"' || char === "'" || char === '`') {
      for (index += 1; index < code.length && code[index] !== char; index += 1) if (code[index] === '\\') index += 1;
    } else if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    index += 1;
  }
  return index;
};
/** The first argument of a call's text (up to the first comma at depth zero). */
const firstArgument = (args) => {
  let depth = 0;
  for (let index = 0; index < args.length; index += 1) {
    const char = args[index];
    if ('([{'.includes(char)) depth += 1;
    else if (')]}'.includes(char)) depth -= 1;
    else if (char === ',' && depth === 0) return args.slice(0, index);
  }
  return args;
};

/** A hand-in the scan reads: `{ stored: name }`, `{ stored: a.b }` or `{ stored: name[index] }`. */
const HANDS_STORED = /\{\s*stored:\s*[\w.$]+(?:\[[\w.$]+\])?\s*\}/;

/** Every stamped set without a merge in the backend: { file, ref, handsStored }. */
export const unmergedWrites = (sources = Object.fromEntries(files().map((file) => [file, executableSource(fs.readFileSync(path.join(repoRoot, file), 'utf8'))]))) => {
  const writes = [];
  for (const [file, code] of Object.entries(sources)) {
    for (const match of code.matchAll(/\.set\(|\bsetSharedSetting\(/g)) {
      const end = closing(code, match.index + match[0].length);
      const call = code.slice(match.index, end);
      if (!/\b(?:stamp|districtStamp|memberStamp)\s*\(/.test(call) || /merge:\s*true|mergeFields:/.test(call)) continue;
      const stampAt = call.search(/\b(?:stamp|districtStamp|memberStamp)\s*\(/);
      const ref = firstArgument(call.slice(call.indexOf('(', stampAt) + 1)).replace(/\s+/g, ' ').trim();
      writes.push({ file, ref, handsStored: HANDS_STORED.test(call) });
    }
  }
  return writes;
};

test('every stamped set without a merge hands in the stored record it read in the same transaction, or is listed here with why', () => {
  const writes = unmergedWrites();
  const notHeld = {};
  writes.filter((write) => !write.handsStored).forEach(({ file, ref }) => {
    const key = `${file} :: ${ref}`;
    notHeld[key] = (notHeld[key] || 0) + 1;
  });
  const listed = Object.fromEntries(Object.entries(NOT_HELD_UNMERGED).map(([key, entries]) => [key, entries.reduce((sum, entry) => sum + entry.count, 0)]));
  assert.deepEqual(notHeld, listed);
  const handing = writes.filter((write) => write.handsStored).length;
  console.log(`Stamped sets without a merge: ${writes.length}; handing in the stored record: ${handing}; listed: ${writes.length - handing}.`);
});

test('each listed write says what it is: a new id, a record under another (with its parent), or whose record it is', () => {
  const WHO = new Set(['own', 'bulk', 'named', 'noCaller']);
  const HELD = new Set(['same-transaction', 'outside-transaction', 'caller-only', 'no']);
  const wrong = Object.entries(NOT_HELD_UNMERGED).flatMap(([key, entries]) => entries.filter((entry) => !(
    Number.isInteger(entry.count) && entry.count > 0 && (
      (entry.kind === 'new' && !('who' in entry) && !('parent' in entry))
      || (entry.kind === 'under' && /^[A-Za-z]+\/\{[^}]+\}$/.test(entry.parent) && HELD.has(entry.parentHeld))
      || (entry.kind === 'none' && WHO.has(entry.who))
    ))).map(() => key));
  assert.deepEqual(wrong, []);
  const tally = {};
  Object.values(NOT_HELD_UNMERGED).flat().forEach((entry) => {
    const label = entry.kind === 'none' ? `none:${entry.who}` : entry.kind === 'under' ? `under:${entry.parentHeld}` : 'new';
    tally[label] = (tally[label] || 0) + entry.count;
  });
  console.log(`Listed, by kind: ${JSON.stringify(tally)}.`);
});

test('the scan reads a hand-in by name, path or index, sees through a comment, and leaves merges to their own test', () => {
  const sources = {
    'made-up.js': [
      'transaction.set(ref, stamp(ref, { a: 1 }));',
      'transaction.set(ref, stamp(ref, { a: 1 }, { stored: snap }));',
      'transaction.set(ref, stamp(ref, { a: 1 }, { stored: plan.keep }));',
      'transaction.set(refs[i], stamp(refs[i], { a: 1 }, { stored: snaps[i] }));',
      'transaction.set(ref, stamp(ref, { a: 1 }, { stored }));',
      'transaction.set(ref, stamp(ref, { a: 1 }), { merge: true });',
      executableSource('// transaction.set(ref, stamp(ref, { a: 1 }));\n'),
    ].join('\n'),
  };
  assert.deepEqual(unmergedWrites(sources), [
    { file: 'made-up.js', ref: 'ref', handsStored: false },
    { file: 'made-up.js', ref: 'ref', handsStored: true },
    { file: 'made-up.js', ref: 'ref', handsStored: true },
    { file: 'made-up.js', ref: 'refs[i]', handsStored: true },
    // The shorthand is not read: write `{ stored: stored }`.
    { file: 'made-up.js', ref: 'ref', handsStored: false },
  ]);
});
