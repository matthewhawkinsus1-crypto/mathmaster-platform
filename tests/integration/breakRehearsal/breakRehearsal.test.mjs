// THE FRESH-START BREAK PLAN, REHEARSED END TO END, IN THE EMULATORS ONLY
// (docs/plans/2026-12-12-fresh-start-break-plan.md, steps C to G and the
// January steps; what each step showed: the FINDINGS this prints at the end,
// and docs/plans/2026-12-13-break-rehearsal-findings.md).
//
// Steps A and B (the managed export and its restore) are Google's console and
// are not rehearsed here.
//
// Every step the owner will run over the break is run here once, in the
// plan's order, through the REAL tool or function, each dry run before its
// real run:
//   C/D  the student purge, kept records too: first as the batch case (the
//        rule's batch inside the purge's library, scripts/lib/studentPurge.mjs,
//        one student failing, then --resume); then, on the fall seeded again,
//        through the plan's own tool, scripts/purge-students.mjs: its plan, a
//        run killed outright part-way, the same command again, --resume;
//   F    the district's record, stamping and the four creation-stamp
//        triggers, the backfill one collection at a time from the tool's
//        printed plan, the readiness report;
//   G    the sign-in claim and the request's district, a made-up class that
//        signs in (PIN, and a Google account's stand-in), is assigned work,
//        answers and is graded, a pass of the scheduled jobs, then the jobs
//        per district;
//   January: the two-district rules, the claim required, a second made-up
//        district that sees nothing of the first.
// After each step the plan's own "Check" line is asserted as written; where a
// check cannot be made as written, the test pins what CAN be seen and the
// finding is listed (FINDINGS, printed at the end). Where the plan names a way
// back, it is run once and the state is shown to return.
//
// Switches are turned on ONLY inside this process, through their test hook
// (standInDistrictTenancyForTest), and in the tools through their
// emulator-only variables, which they refuse anywhere but the emulators with a
// demo- project. The browser's own switch, BROWSER_CARRIES_DISTRICT
// (src/platform/district/browserCarriesDistrict.js), is on in this process
// only, as the build would define it, and every browser here is wired as
// src/firebase.js wires one (carryCallerDistrict). Nothing shipped is changed. No clock is faked: "a day" is
// records dated a day back.
//
//   npm run test:break-rehearsal:emulator
//
// Made-up people on reserved domains. Nothing here can reach a real project.

import './breakRehearsalEnv.mjs';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';

import { onIdTokenChanged, signInWithCustomToken, signInWithEmailAndPassword } from 'firebase/auth';
import {
  collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, query, setDoc, where,
} from 'firebase/firestore';

import {
  adminAuth, answerGoogle, browser, db, fns, googleCallsSince, refusalOf, repo, shutdown, signedIn,
} from '../callableBoundaries/callableHost.mjs';
import { BACKFILL_REPORT_FILE, EMULATOR_STAMPING_VARIABLE } from '../../../scripts/lib/districtBackfill.mjs';
import { CLAIMS_REPORT_FILE, EMULATOR_CLAIMS_VARIABLE } from '../../../scripts/lib/districtClaimsBackfill.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, JOB_WALKED_COLLECTIONS, jobWalksReadiness, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import { BROWSER_CARRIES_DISTRICT, carryCallerDistrict } from '../../../src/platform/district/browserCarriesDistrict.js';
import { saveTeacherTopicStyle } from '../../../src/platform/classroom/teacherTopicStyle.js';
import { teacherClassControlsQuery } from '../../../src/platform/teacher/teacherClassControls.js';
import { studentClassAssignmentsQuery } from '../../../src/platform/assignments/studentAssignmentScope.js';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import { buildResponseCheckpointPayload } from '../../../functions/shared/responseCheckpointSchema.mjs';
import { buildWorkspaceDraftPatch, mergeWorkspaceDraftDocumentReport } from '../../../functions/shared/workspaceDraftSchema.mjs';
import { freezeWeeklyPathGoalProposal } from '../../../functions/shared/weeklyPathSlotAuthority.mjs';
import { buildLiveStatus } from '../../../src/livePresence.js';
import { helpRequestFields } from '../../../src/platform/supports/helpRequest.js';
import { buildTeacherQuestion } from '../../../src/platform/supports/askTeacher.js';
import { buildDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import {
  keptRecordsConfirmation, runStudentPurge, STUDENT_PURGE_DRY_RUN_FILE, STUDENT_PURGE_JOURNAL_FILE, STUDENT_PURGE_PLAN_FILE, STUDENT_PURGE_RECEIPT_FILE,
} from '../../../scripts/lib/studentPurge.mjs';
import {
  ALL_STUDENTS, CLASSES, fallWorld, SEED_CLASS, SEED_TEACHER, TEACHER, TEACHER_CONTENT, TEACHER_UID, tracesIn,
} from './breakRehearsalFall.mjs';
import {
  classRecord, classroomMapping, closeShapes, credentialRecord, pathBankRecord, fieldsResponse, publishedAssignment, questionsOf, rosterRow, shapeOf,
  studentDirectoryRecord, teacherRecord, typedFieldQuestion, typedQuestion,
} from './realShapes.mjs';

const requireFunctions = createRequire(path.join(repo, 'functions/package.json'));
const { permanentlyDeleteStudents } = requireFunctions('./lib/studentDeletionBatch.js');
const { withEachDistrict } = requireFunctions('./lib/districtRequest.js');
const { ROOT_ADMIN_EMAIL } = requireFunctions('./shared/rolePolicyIdentity.cjs');

const PROJECT = process.env.GCLOUD_PROJECT;
const FIRESTORE = process.env.FIRESTORE_EMULATOR_HOST;
const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST;
assert.match(String(PROJECT), /^demo-/, 'a demo- project only');
assert.ok(FIRESTORE && AUTH, 'the Firestore and Auth emulators only');

// The browser carries its district: on in this process only, as the build defines the constant from the switch.
globalThis.__BROWSER_CARRIES_DISTRICT__ = true;

/** The district production has today. */
const A = CURRENT_DISTRICT_ID;

/* ---- helpers ------------------------------------------------------------ */

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'break-rehearsal-'));
let outCount = 0;
const newOut = (name) => path.join(work, `${name}-${outCount += 1}`);

/** A tool run as an operator types it. `env` adds the emulator-only switch variables. */
const tool = (script, args, env = {}) => spawnSync(process.execPath, [script, ...args], {
  cwd: repo, encoding: 'utf8', env: { ...process.env, ...env },
});

const data = async (docPath) => (await db.doc(docPath).get()).data() ?? null;
const TOP_LEVEL = (docPath) => docPath.split('/').length === 2;

/** Every document the project holds, as { path: data }. */
const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = snapshot.data();
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  for (const collection of await db.listCollections()) await walk(collection);
  return found;
};
/** The plan's "teacher content": top-level records of those collections. */
const teacherContent = (all) => Object.fromEntries(Object.entries(all)
  .filter(([docPath]) => TOP_LEVEL(docPath) && TEACHER_CONTENT.some((prefix) => docPath.startsWith(prefix))));
/** What differs between two { path: data }, as { added, removed, changed }. */
const differences = (before, after) => ({
  added: Object.keys(after).filter((docPath) => !Object.hasOwn(before, docPath)).sort(),
  removed: Object.keys(before).filter((docPath) => !Object.hasOwn(after, docPath)).sort(),
  changed: Object.keys(after).filter((docPath) => Object.hasOwn(before, docPath) && JSON.stringify(after[docPath]) !== JSON.stringify(before[docPath])).sort(),
});

const PASSWORD = 'emulator-only-password';
const wired = new WeakSet();
/** The Firestore client of a browser, on the emulator, under the rules loaded; wired once as src/firebase.js wires it. */
const firestoreOf = (client) => {
  const firestore = getFirestore(client.app);
  const [host, port] = FIRESTORE.split(':');
  connectFirestoreEmulator(firestore, host, Number(port));
  if (!wired.has(firestore)) {
    carryCallerDistrict(firestore, client.auth, onIdTokenChanged, where);
    wired.add(firestore);
  }
  return firestore;
};
/** The teacher's topic style saved, as the Classroom screen saves it (the shipped function), a click after the token is read. */
const browserSavesTopicStyle = async (client, style) => {
  const firestore = firestoreOf(client);
  await firestore.callerDistrictReady();
  return saveTeacherTopicStyle(firestore, TEACHER_UID, style);
};
/** An assignment the workspace publishes from the browser, as src/app/teacher/workspaceAssignmentActions.js writes it: it waits for the token, then the record. */
const browserWritesAssignment = async (client, id, assignment) => {
  const firestore = firestoreOf(client);
  if (globalThis.__BROWSER_CARRIES_DISTRICT__) await firestore.callerDistrictReady();
  return setDoc(doc(firestore, 'assignments', id), globalThis.__BROWSER_CARRIES_DISTRICT__ ? firestore.withCallerDistrict(assignment) : assignment);
};
/**
 * A call to the sign-in service that the Auth emulator's closed idle connection can fail (it closes them quickly):
 * that transport failure, and only it, is tried again, up to three times.
 */
const throughSignInService = async (work) => {
  for (let tries = 1; ; tries += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      return await work();
    } catch (error) {
      if (error?.code !== 'auth/network-request-failed' || tries === 3) throw error;
    }
  }
};
/** A browser that signs in to an account that exists, and asks for its role as the app does. */
const signInAgain = async (label, email) => {
  const client = browser(label);
  const credential = await throughSignInService(() => signInWithEmailAndPassword(client.auth, email, PASSWORD));
  await client.call('resolveSignedInRole', {});
  await throughSignInService(() => credential.user.getIdToken(true));
  return { ...client, uid: credential.user.uid, user: credential.user, claims: (await throughSignInService(() => credential.user.getIdTokenResult())).claims };
};

/** The switches in force in this process, through the only door that exists for that: the test hook. */
let restoreSwitches = () => {};
const switches = (set) => { restoreSwitches(); restoreSwitches = standInDistrictTenancyForTest(set); };

/**
 * WHAT THE PLAN SAYS AND THE REHEARSAL FOUND OTHERWISE. Each finding: the plan's step, what it says, what
 * happened. Printed at the end, and the reason this suite exists: the green run matters less.
 */
const findings = [];
const finding = (gap, step, says, found) => { findings.push({ gap, step, says, found }); };
const ledger = [];
const saw = (step, observed) => { ledger.push({ step, observed }); };

const S = {}; // what one step hands the next

after(async () => {
  restoreSwitches();
  console.log(`\nBREAK REHEARSAL LEDGER\n${ledger.map((entry) => `- ${entry.step}: ${JSON.stringify(entry.observed)}`).join('\n')}`);
  console.log(`\nFINDINGS (${findings.length})\n${findings.map((entry) => `${entry.gap} [${entry.step}] The plan: ${entry.says}\n   Found: ${entry.found}`).join('\n')}`);
  fs.rmSync(work, { recursive: true, force: true });
  await shutdown();
});

/* ---- the fall ------------------------------------------------------------ */

/** The fall, seeded afresh: every record and account of fallWorld(), plus `extra` records, the deployed rules loaded. */
const seedFall = async (extra = {}) => {
  assert.equal((await fetch(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' })).status, 200);
  const fall = { ...(await fallWorld()), ...extra };
  const entries = Object.entries(fall);
  for (let start = 0; start < entries.length; start += 400) {
    const batch = db.batch();
    entries.slice(start, start + 400).forEach(([docPath, record]) => batch.set(db.doc(docPath), record));
    // eslint-disable-next-line no-await-in-loop
    await batch.commit();
  }
  // The rules that are deployed today, loaded as the rules suite loads them.
  const rules = await fetch(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}:securityRules`, {
    method: 'PUT', body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: fs.readFileSync(path.join(repo, 'firestore.rules'), 'utf8') }] } }),
  });
  assert.equal(rules.status, 200, await rules.text());
  // The teacher's sign-in account, whose uid keys their saved preferences.
  await adminAuth.createUser({ uid: TEACHER_UID, email: TEACHER, password: PASSWORD, emailVerified: true });
  // Each student's sign-in accounts: a PIN account (uid student:<ID>), and a Google account where they have an address.
  for (const student of ALL_STUDENTS) {
    const uid = `student:${student.id.toUpperCase()}`;
    // eslint-disable-next-line no-await-in-loop
    await adminAuth.createUser({ uid });
    // eslint-disable-next-line no-await-in-loop
    await adminAuth.setCustomUserClaims(uid, { role: 'student', studentId: student.id });
    if (student.email) {
      // eslint-disable-next-line no-await-in-loop
      await adminAuth.createUser({ uid: student.googleUid, email: student.email, displayName: `${student.first} ${student.last}` });
    }
  }
  return fall;
};

test('the fall: one district\'s records as production holds them on 19 December, no district on any of them', async () => {
  const fall = await seedFall();
  S.fall = await everything();
  assert.equal(Object.keys(fall).filter((docPath) => Object.hasOwn(S.fall, docPath)).length, Object.keys(fall).length, 'every record of the fall is there');
  S.teacherContentBefore = teacherContent(S.fall);
  // The outside-ids lookup is written with its district from the start (its own design); nothing else carries one.
  assert.deepEqual(Object.entries(S.fall).filter(([docPath, record]) => DISTRICT_FIELD in record && !docPath.startsWith('outsideIds/')).map(([docPath]) => docPath), [], 'no record carries a district');
  const studentRecords = Object.keys(S.fall).filter((docPath) => tracesIn(S.fall[docPath]).length || tracesIn(docPath).length);
  saw('the fall', {
    records: Object.keys(S.fall).length, students: ALL_STUDENTS.length, recordsNamingAStudent: studentRecords.length,
    teacherContent: Object.keys(S.teacherContentBefore).length, accounts: (await adminAuth.listUsers(1000)).users.length,
  });
});

/* ---- C and D: the purge -------------------------------------------------- */

/**
 * The purge's operator library with the rule's own batch deletion, as the purge tool runs it. `runInDistrict` is
 * built here from the request wrapper's helper for a job's pass (withEachDistrict, one district): the library asks
 * for one and functions/lib/districtRequest.js exports none by that name.
 */
const ACTOR = Object.freeze({ uid: 'break-rehearsal-operator', email: ROOT_ADMIN_EMAIL });
const sentToTheRule = [];
const ruleAsCalled = async (options) => {
  sentToTheRule.push({ dryRun: Boolean(options.dryRun), studentIds: [...options.studentIds] });
  return permanentlyDeleteStudents(options);
};
const runInDistrict = (district, work) => withEachDistrict('studentPurge', () => [district], () => work())();
const purge = (extra) => runStudentPurge({
  db, auth: adminAuth, permanentlyDeleteStudents: ruleAsCalled, runInDistrict, actor: ACTOR, project: PROJECT, district: A,
  assumeCurrent: true, deleteKeptRecords: true, tool: { name: 'break rehearsal' }, ...extra,
});

test('the fall\'s records that browsers and the server write as students work, against their writers\' own builders', async () => {
  // The deletion seed's copies (breakRehearsalFall.mjs), one of each: every field a record carries is one its writer
  // gives it. (A writer adds a few fields of its own beside its builder's; they are named with each.)
  const one = (pattern) => Object.entries(S.fall).find(([place]) => pattern.test(place))?.[1];
  const extra = (record, built, writerAdds = []) => shapeOf(record).filter((key) => !new Set([...shapeOf(built), ...writerAdds]).has(key));
  const presence = one(/^presence\//);
  assert.deepEqual(extra(presence, { ...buildLiveStatus({ assignmentId: presence.assignmentId }), ...helpRequestFields({}) },
    ['studentId', 'name', 'classId', 'classPeriod', 'currentTeksCode', 'attemptSignalCount', 'pageVisible', 'updatedAt']), [], 'presence: src/App.jsx (buildLiveStatus)');
  const checkpoint = one(/^studentResponseCheckpoints\//);
  assert.deepEqual(extra(checkpoint, buildResponseCheckpointPayload({
    identity: { studentId: checkpoint.studentId, assignmentId: checkpoint.assignmentId, questionIndex: checkpoint.questionIndex, questionId: checkpoint.questionId, variantIndex: checkpoint.variantIndex, generationKey: checkpoint.generationKey, classId: checkpoint.classId },
    activityRole: checkpoint.activityRole, response: checkpoint.response, isComplete: checkpoint.isComplete, revision: checkpoint.revision,
  }), ['serverAcknowledgedAt', 'status', 'candidateFinalizeAt']), [], 'a response checkpoint: src/app/student/studentOutbox.js (buildResponseCheckpointPayload)');
  const question = one(/^askTeacherQuestions\//);
  assert.deepEqual(extra(question, buildTeacherQuestion({ ...question, timestamp: Date.now() })?.data), [], 'an Ask Teacher question: askTeacherStore.js (buildTeacherQuestion)');
  const draft = one(/^studentWorkspaceDrafts\//);
  assert.deepEqual(extra(draft, mergeWorkspaceDraftDocumentReport({ patch: buildWorkspaceDraftPatch({ studentId: draft.studentId, assignmentId: draft.assignmentId, classId: draft.classId }) }).document, ['updatedAt']), [],
    'a workspace draft: workspaceDraftStore.js (buildWorkspaceDraftPatch)');
  const week = one(/^weeklyPathGoalSnapshots\//);
  const frozen = freezeWeeklyPathGoalProposal(week, { studentId: week.studentId, classId: week.classId, courseId: week.courseId, now: Number(week.dueAt) - 3_600_000, requestedSessions: week.requestedSessions });
  assert.deepEqual(extra(week, frozen, ['createdAt', 'updatedAt', 'assignmentState']), [], 'a weekly goal: resolveWeeklyPathGoalSnapshot (freezeWeeklyPathGoalProposal)');
  saw('the fall\'s student-work records', { presence: 'as written', checkpoint: 'as written', askTeacher: 'as written', draft: 'as written', weeklyGoal: 'as written' });
});

test('D, the batch case (the library the tool wraps), C 8 / D 12: the dry run: how many students, and what would be deleted, anonymised and kept; nothing written', async () => {
  S.batchOut = newOut('purge');
  const before = await everything();
  const planned = await purge({ outDir: S.batchOut });
  assert.equal(planned.outcome, 'planned');
  assert.deepEqual(planned.counts, { students: ALL_STUDENTS.length, classes: new Set(ALL_STUDENTS.map((student) => student.classId)).size });
  assert.deepEqual(planned.leftOut, { otherDistrict: 0, noDistrict: 0, testConnection: 0, classOfAnotherDistrict: 0 });
  assert.equal(planned.districtRecord, 'none', 'the purge comes before the district\'s record is written');
  assert.deepEqual(await everything(), before, 'the dry run wrote nothing');
  assert.equal((await adminAuth.listUsers(1000)).users.length, 1 + ALL_STUDENTS.length + ALL_STUDENTS.filter((student) => student.email).length, 'and deleted no account');
  for (const file of [STUDENT_PURGE_PLAN_FILE, STUDENT_PURGE_DRY_RUN_FILE]) {
    assert.equal(fs.statSync(path.join(S.batchOut, file)).mode & 0o777, 0o600, `${file} is the operator's alone`);
  }
  S.batchPlan = planned;
  saw('D batch case: dry run', { counts: planned.counts, totals: planned.dryRun });
});

test('D, the batch case, D 14: kept records too, with the typed confirmation; stopped part-way, then run again: it finishes the rest and repeats nobody', async () => {
  // Refused without the whole batch's confirmation, typed exactly; nothing deleted.
  const before = await everything();
  await assert.rejects(purge({ outDir: S.batchOut, execute: true, plan: S.batchPlan.planSha256, operator: 'Rehearsal Operator', managedExport: 'projects/demo/operations/fall-export', keptRecordsTyped: 'DELETE KEPT RECORDS' }),
    new RegExp(`needs --kept-records-confirmation "${keptRecordsConfirmation(ALL_STUDENTS.length)}"`));
  assert.deepEqual(await everything(), before);

  // The first run stops part-way: the sign-in service fails for one student (the batch goes on with the others).
  const failing = ALL_STUDENTS[3];
  const deleteUser = adminAuth.deleteUser.bind(adminAuth);
  adminAuth.deleteUser = async (uid) => {
    if (uid === `student:${failing.id.toUpperCase()}`) throw Object.assign(new Error('made to fail: the sign-in service did not answer'), { code: 'auth/internal-error' });
    return deleteUser(uid);
  };
  const executeArgs = {
    outDir: S.batchOut, execute: true, plan: S.batchPlan.planSha256, operator: 'Rehearsal Operator', managedExport: 'projects/demo/operations/fall-export',
    keptRecordsTyped: keptRecordsConfirmation(ALL_STUDENTS.length),
  };
  sentToTheRule.length = 0;
  let first;
  try {
    first = await purge(executeArgs);
  } finally {
    adminAuth.deleteUser = deleteUser;
  }
  assert.equal(first.outcome, 'incomplete');
  assert.equal(first.failedStudents, 1);
  assert.equal(first.finishedStudents, ALL_STUDENTS.length - 1);
  const journal = JSON.parse(fs.readFileSync(path.join(S.batchOut, STUDENT_PURGE_JOURNAL_FILE), 'utf8'));
  assert.deepEqual(Object.keys(journal.finished).sort(), ALL_STUDENTS.filter((student) => student !== failing).map((student) => student.id).sort());

  // The plan's step 14: "run it again". As written, the same command is refused: it needs --resume.
  // KG1, CLOSED (connectors lane, 19fc092cb): the refusal says what the runbook says, again WITH --resume, and how many.
  await assert.rejects(purge(executeArgs), /did not finish\. Run the same command again WITH --resume: it sends only the students not finished \(1 of 7\), never a finished one\. Nothing was deleted\./, 'KG1 (closed): the refusal names --resume and the students left');
  const second = await purge({ ...executeArgs, resume: true });
  assert.equal(second.outcome, 'done');
  assert.deepEqual(sentToTheRule.map((call) => call.studentIds), [ALL_STUDENTS.map((student) => student.id).sort(), [failing.id]], 'the second run sent only the student the first did not finish');
  S.batchReceipt = JSON.parse(fs.readFileSync(path.join(S.batchOut, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
  assert.equal(S.batchReceipt.status, 'done');
  assert.equal(S.batchReceipt.finishedStudents, ALL_STUDENTS.length);
  saw('D batch case: purge', { firstRun: { outcome: first.outcome, finished: first.finishedStudents, failed: first.failedStudents }, secondRun: { outcome: second.outcome, sent: [failing.id].length }, receipt: S.batchReceipt.status });
});

/* ---- C and D through the plan's own tool ----------------------------------- */

/**
 * The plan's tool, as the operator types it (scripts/purge-students.mjs), in its own process: kept records too, the
 * current district taken for records with none (none carries one before F). `preload` is a test-only module loaded
 * first (the kill, or one student made to fail). Whatever it prints may name no student.
 */
const PURGE_TOOL = 'scripts/purge-students.mjs';
const purgeTool = (args, { preload = null, env = {}, keptRecords = true } = {}) => {
  const run = spawnSync(process.execPath, [...(preload ? ['--import', preload] : []), PURGE_TOOL,
    '--project', PROJECT, '--confirm-project', PROJECT, '--district', A, '--assume-current-district', ...(keptRecords ? ['--delete-kept-records'] : []), ...args], {
    cwd: repo, encoding: 'utf8', env: { ...process.env, ...env },
  });
  assert.deepEqual(tracesIn(run.stdout + run.stderr), [], `the tool's output names no student:\n${run.stdout}${run.stderr}`);
  return run;
};
/** Every plan's --out under one purge folder (the connectors lane's runbook 4a): --verify counts the receipts beside it. */
const PURGE_FOLDER = path.join(work, 'purge-folder');
const purgeOut = (name) => {
  fs.mkdirSync(PURGE_FOLDER, { recursive: true });
  return path.join(PURGE_FOLDER, `${name}-${outCount += 1}`);
};
const studentsFile = (ids) => {
  const file = path.join(work, `students-${outCount += 1}.txt`);
  fs.writeFileSync(file, `${ids.join('\n')}\n`, { mode: 0o600 });
  return file;
};
/** Each plan's dry-run file's sha256, as its planning run printed it (kept in the ticket with the plan's). */
const DRY_RUN_SHA = new Map();
const rememberDryRunSha = (planSha, stdout) => {
  const printed = /--dry-run-sha256 ([0-9a-f]{64})/.exec(stdout)?.[1] ?? null;
  assert.ok(printed, `the plan prints its dry-run file's sha256\n${stdout}`);
  DRY_RUN_SHA.set(planSha, printed);
};
const toolExecute = (sha, count) => ['--execute', '--plan', sha, '--dry-run-sha256', DRY_RUN_SHA.get(sha), '--i-understand-this-deletes', '--operator', 'Rehearsal Operator',
  '--operator-email', 'operator@fall-district.test', '--managed-export', 'projects/demo-break-rehearsal/operations/fall-export',
  '--kept-records-confirmation', keptRecordsConfirmation(count)];
const KILL_AT_JOURNAL = path.join(repo, 'tests/integration/breakRehearsal/killAtJournal.preload.mjs');
const FAIL_ONE_STUDENT = path.join(repo, 'tests/integration/studentPurge/failOneStudent.preload.mjs');
/** The roster's connection probe: the app reads past it by its id (src/App.jsx:1934, functions/accountsFunctions.js:790). */
const PROBE = 'grades/test_connection';
const studentIds = () => ALL_STUDENTS.map((student) => student.id).sort();

test('the fall again, for the plan\'s own tool: seeded afresh, with the roster\'s connection probe', async () => {
  // No code writes the probe (functions/shared/connectionProbe.js: it dates from the first commit), so no writer gives it
  // a shape; every tool knows it by its id alone, which is what this record has.
  await seedFall({ [PROBE]: { probe: true } });
  S.fall = await everything();
  S.teacherContentBefore = teacherContent(S.fall);
  assert.equal(Object.keys(S.fall).filter((docPath) => tracesIn(S.fall[docPath]).length).length > 0, true);
  assert.equal((await adminAuth.listUsers(1000)).users.length, 1 + ALL_STUDENTS.length + ALL_STUDENTS.filter((student) => student.email).length);
});

test('C 8 / D 12 through the tool: the plan of the whole district (the connection probe left out); a planned student re-created since the plan is refused', async () => {
  const before = await everything();
  // The plan's own command: the whole district.
  const wholeOut = purgeOut('purge-whole');
  const whole = purgeTool(['--out', wholeOut]);
  assert.equal(whole.status, 0, whole.stdout + whole.stderr);
  assert.match(whole.stdout, /PLAN WRITTEN\. Nothing was deleted\./);
  assert.match(whole.stdout, new RegExp(`${ALL_STUDENTS.length} student\\(s\\) in ${new Set(ALL_STUDENTS.map((student) => student.classId)).size} class\\(es\\)`));
  assert.match(whole.stdout, /The district's record: none yet\./, 'the purge comes before the district\'s record is written');
  assert.match(whole.stdout, /Kept records: DELETED TOO/);
  const wholeSha = /--plan ([0-9a-f]{64})/.exec(whole.stdout)[1];
  rememberDryRunSha(wholeSha, whole.stdout);
  S.wholePlan = { name: 'whole', scope: [], out: wholeOut, sha: wholeSha };
  const wholePlan = JSON.parse(fs.readFileSync(path.join(wholeOut, STUDENT_PURGE_PLAN_FILE), 'utf8'));
  S.kg17 = {
    planned: wholePlan.students.map((row) => row.studentId).sort(),
    dryRunWritten: fs.existsSync(path.join(wholeOut, STUDENT_PURGE_DRY_RUN_FILE)),
    createTimesRecorded: wholePlan.students.every((row) => typeof row.createTime === 'string' && row.createTime !== ''),
  };
  assert.deepEqual(S.kg17, { planned: studentIds(), dryRunWritten: true, createTimesRecorded: true },
    'KG17 closed (connectors lane, P1): the plan of the whole district names the students only, the connection probe left out; its dry run is written');
  assert.deepEqual(await everything(), before, 'the plan wrote nothing');
  assert.equal((await adminAuth.listUsers(1000)).users.length, 1 + ALL_STUDENTS.length + ALL_STUDENTS.filter((student) => student.email).length, 'and deleted no account');
  for (const file of [STUDENT_PURGE_PLAN_FILE, STUDENT_PURGE_DRY_RUN_FILE]) {
    assert.equal(fs.statSync(path.join(wholeOut, file)).mode & 0o777, 0o600, `${file} is the operator's alone`);
  }
  S.dryRunTotals = JSON.parse(fs.readFileSync(path.join(wholeOut, STUDENT_PURGE_DRY_RUN_FILE), 'utf8')).totals;
  finding('KG17', 'C 8 / D 12', '"the purge\'s dry run for the district"',
    `CLOSED (connectors lane, P1). Through the tool, the plan of the whole district leaves the connection probe (${PROBE}) out by its id, as the app does: it names the ${ALL_STUDENTS.length} students only, and its dry run is written. The plan is made as the plan says, for the whole district; --students-file is no longer needed.`);

  // P1c: between the plan and the run, a planned student's roster record is deleted and made again with the same id
  // (a student who left and came back, re-added by hand). The run is refused: the record is not the one the plan read.
  const returning = ALL_STUDENTS[0].id;
  const row = await data(`grades/${returning}`);
  await db.doc(`grades/${returning}`).delete();
  await db.doc(`grades/${returning}`).set(row);
  const beforeRun = await everything();
  const refused = purgeTool(['--out', wholeOut, ...toolExecute(wholeSha, ALL_STUDENTS.length)]);
  S.p1c = { status: refused.status, says: (refused.stderr.match(/\d+ planned student\(s\) re-created since the plan/) ?? [null])[0], changed: differences(beforeRun, await everything()) };
  assert.deepEqual(S.p1c, { status: 1, says: '1 planned student(s) re-created since the plan', changed: { added: [], removed: [], changed: [] } },
    'P1c (connectors lane): a planned student re-created since the plan is refused, and nothing is deleted');
  // The dry-run file is the operator's to read, and the run holds it to the sha256 the plan printed: changed after the plan
  // (here one count edited), the run is refused, and nothing is deleted.
  const dryRunFile = path.join(wholeOut, STUDENT_PURGE_DRY_RUN_FILE);
  const dryRunBytes = fs.readFileSync(dryRunFile);
  const edited = JSON.parse(dryRunBytes.toString('utf8'));
  edited.totals.wouldDelete.studentAliases = Number(edited.totals.wouldDelete.studentAliases ?? 0) + 1;
  fs.writeFileSync(dryRunFile, `${JSON.stringify(edited, null, 2)}\n`, { mode: 0o600 });
  const beforeEdited = await everything();
  const editedRun = purgeTool(['--out', wholeOut, ...toolExecute(wholeSha, ALL_STUDENTS.length)]);
  S.dryRunEdited = { status: editedRun.status, says: (editedRun.stderr.match(/is not the file the plan printed/) ?? [null])[0], changed: differences(beforeEdited, await everything()) };
  fs.writeFileSync(dryRunFile, dryRunBytes, { mode: 0o600 });
  assert.deepEqual(S.dryRunEdited, { status: 1, says: 'is not the file the plan printed', changed: { added: [], removed: [], changed: [] } },
    'the run refuses a dry-run file that is not the one the plan printed (--dry-run-sha256), and deletes nothing');
  // I2 (connectors lane): a plan is written only when the rule's dry run previewed every student. One student's preview
  // made to fail (a read refused): the plan is refused, its --out left as found (absent, or an empty folder made
  // beforehand), nothing written; counts by reason on the screen, no id.
  const beforeUnpreviewed = await everything();
  const absentOut = newOut('purge-unpreviewed');
  const emptyOut = newOut('purge-unpreviewed-empty');
  fs.mkdirSync(emptyOut, { mode: 0o700 });
  const unpreviewed = [absentOut, emptyOut].map((out) => purgeTool(['--out', out], { preload: FAIL_ONE_STUDENT, env: { STUDENT_PURGE_FAIL_POINTS_READ: ALL_STUDENTS[1].id } }));
  S.i2Plan = {
    status: unpreviewed.map((run) => run.status),
    says: unpreviewed.map((run) => (run.stderr.match(/could not preview 1 of \d+ student\(s\): 1 failed \(unavailable\)/) ?? [null])[0]),
    planWritten: unpreviewed.some((run) => /PLAN WRITTEN/.test(run.stdout)),
    outAsFound: { absent: !fs.existsSync(absentOut), empty: fs.readdirSync(emptyOut) },
    changed: differences(beforeUnpreviewed, await everything()),
  };
  assert.deepEqual(S.i2Plan, {
    status: [1, 1], says: Array(2).fill(`could not preview 1 of ${ALL_STUDENTS.length} student(s): 1 failed (unavailable)`), planWritten: false,
    outAsFound: { absent: true, empty: [] }, changed: { added: [], removed: [], changed: [] },
  }, 'I2: a student the dry run could not preview refuses the plan; --out is left as found; nothing is written');
  // I2: the run refuses a dry-run file without a successful preview of every planned student, even when it is the file
  // the sha256 names: one in the older shape (no status on any entry), one with a failed entry.
  const reshaped = (change) => {
    const shaped = JSON.parse(dryRunBytes.toString('utf8'));
    change(shaped.byStudent);
    const bytes = Buffer.from(`${JSON.stringify(shaped, null, 2)}\n`);
    fs.writeFileSync(dryRunFile, bytes, { mode: 0o600 });
    return createHash('sha256').update(bytes).digest('hex');
  };
  const beforeReshaped = await everything();
  const runWith = (sha) => purgeTool(['--out', wholeOut, ...toolExecute(wholeSha, ALL_STUDENTS.length).map((arg) => (arg === DRY_RUN_SHA.get(wholeSha) ? sha : arg))]);
  const olderShape = runWith(reshaped((byStudent) => Object.values(byStudent).forEach((entry) => { delete entry.status; })));
  const failedEntry = runWith(reshaped((byStudent) => { byStudent[ALL_STUDENTS[1].id] = { status: 'failed', code: 'unavailable' }; }));
  fs.writeFileSync(dryRunFile, dryRunBytes, { mode: 0o600 });
  const noPreview = (run) => ({ status: run.status, says: (run.stderr.match(/has no successful dry run for \d+ of \d+ planned student\(s\)/) ?? [null])[0] });
  S.i2Execute = { olderShape: noPreview(olderShape), failedEntry: noPreview(failedEntry), journal: fs.existsSync(path.join(wholeOut, STUDENT_PURGE_JOURNAL_FILE)), changed: differences(beforeReshaped, await everything()) };
  assert.deepEqual(S.i2Execute, {
    olderShape: { status: 1, says: `has no successful dry run for ${ALL_STUDENTS.length} of ${ALL_STUDENTS.length} planned student(s)` },
    failedEntry: { status: 1, says: `has no successful dry run for 1 of ${ALL_STUDENTS.length} planned student(s)` },
    journal: false, changed: { added: [], removed: [], changed: [] },
  }, 'I2: --execute refuses a dry-run file in the older shape, or with a failed entry, though its sha256 is the one typed; nothing is deleted');
  saw('C/D plan, through the tool', { whole: { status: whole.status, planned: S.kg17.planned.length }, recreated: S.p1c, dryRunEdited: S.dryRunEdited, totals: S.dryRunTotals, i2Plan: S.i2Plan, i2Execute: S.i2Execute });
});

/** A plan through the tool: its sha256, or the failed run. */
const toolPlan = (scope, out) => {
  const run = purgeTool([...scope, '--out', out]);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /PLAN WRITTEN\. Nothing was deleted\./);
  const sha = /--plan ([0-9a-f]{64})/.exec(run.stdout)[1];
  rememberDryRunSha(sha, run.stdout);
  return sha;
};
const receiptIn = (out) => JSON.parse(fs.readFileSync(path.join(out, STUDENT_PURGE_RECEIPT_FILE), 'utf8'));
/** --verify of a plan, reading only: each line's PASS or FAIL, and line 4's why (the teachers' content). */
const toolVerify = (plan) => {
  let receiptsNamed = null;
  const run = purgeTool([...plan.scope, '--out', plan.out, '--verify', '--plan', plan.sha], { keptRecords: false });
  return {
    status: run.status,
    lines: (run.stdout.match(/^(PASS|FAIL) \d\./gm) ?? []).map((line) => line.replace('.', '')),
    verdict: /^PASS: the plan's purge is complete\./m.test(run.stdout) ? 'complete' : (/^FAIL: the plan's purge is not complete\./m.test(run.stdout) ? 'not complete' : 'none'),
    line4: (run.stdout.match(/^(?:PASS|FAIL) 4\. [^\n]*/m) ?? [''])[0],
    receiptsCounted: (() => {
      const named = (run.stdout.match(/information: the receipts of other plans counted[^:]*: ([^\n]*)/) ?? [null, null])[1];
      receiptsNamed = named;
      return named === null ? 'not said' : (named.trim() === 'none' ? 0 : named.split(', ').length);
    })(),
    get receiptsNamed() { return receiptsNamed; },
  };
};
const studentsOf = (classId) => ALL_STUDENTS.filter((student) => student.classId === classId).map((student) => student.id).sort();

test('D 14 through the tool: a plan by list stopped by one student and resumed; a plan by class killed part-way and resumed; the rest of the district in one run', async () => {
  S.plans = [];
  const [firstClass, secondClass] = CLASSES;

  // 1. A plan by list, one class's students: one student's identity records refused by the database, then --resume.
  const listed = studentsOf(firstClass);
  const listOut = purgeOut('purge-list');
  const listScope = ['--students-file', studentsFile(listed)];
  const listSha = toolPlan(listScope, listOut);
  const failingOnList = ALL_STUDENTS.find((student) => student.classId === firstClass && student.email);
  const partly = purgeTool([...listScope, '--out', listOut, ...toolExecute(listSha, listed.length)], { preload: FAIL_ONE_STUDENT, env: { STUDENT_PURGE_FAIL_DIRECTORY: failingOnList.email } });
  assert.equal(partly.status, 1, partly.stdout + partly.stderr);
  assert.match(partly.stdout, new RegExp(`NOT COMPLETE: ${listed.length - 1} of ${listed.length} student\\(s\\) finished; 1 failed\\.`));
  assert.match(partly.stderr, /Run the same command again WITH --resume to finish it: it sends only the students not finished\./, 'the tool says to resume (KG1\'s words)');
  const listResumed = purgeTool([...listScope, '--out', listOut, '--resume', ...toolExecute(listSha, listed.length)]);
  assert.equal(listResumed.status, 0, `KG19 closed: a plan by list is resumed once some of its students are finished\n${listResumed.stdout}${listResumed.stderr}`);
  assert.match(listResumed.stdout, new RegExp(`DONE: ${listed.length} of ${listed.length} student\\(s\\) finished; 0 failed\\.`));
  finding('KG19', 'D 14', '"If it stops part-way, run it again: it finishes the rest and repeats nobody."',
    `CLOSED (connectors lane, P1b). A plan made with --students-file, stopped by one student failing (${listed.length - 1} of ${listed.length} finished), is finished by the same command with --resume: the finished students are taken from the journal before the list is checked against the roster.`);
  S.plans.push({ name: 'list', scope: listScope, out: listOut, sha: listSha });
  S.verifiedAfterRun = { list: toolVerify(S.plans.at(-1)) };

  // 2. A plan by class, killed outright after the rule deleted its first student, before the journal said so.
  const classIds = studentsOf(secondClass);
  const classOut = purgeOut('purge-class');
  const classScope = ['--class', secondClass];
  const classSha = toolPlan(classScope, classOut);
  const killed = purgeTool([...classScope, '--out', classOut, ...toolExecute(classSha, classIds.length)], { preload: KILL_AT_JOURNAL });
  assert.equal(killed.signal, 'SIGKILL', killed.stdout + killed.stderr);
  assert.equal(await data(`grades/${classIds[0]}`), null, 'the first student was deleted, roster row and all');
  assert.equal((await adminAuth.listUsers(1000)).users.some((user) => user.uid === `student:${classIds[0].toUpperCase()}`), false, 'with their sign-in account');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(classOut, STUDENT_PURGE_JOURNAL_FILE), 'utf8')).finished, {}, 'the journal does not know');
  assert.equal(receiptIn(classOut).status, 'pending');
  // I2: --verify line 2 FAILs while a planned student's dry run cannot be previewed, and says so by reason (no id).
  const unpreviewedAtVerify = purgeTool([...classScope, '--out', classOut, '--verify', '--plan', classSha], { keptRecords: false, preload: FAIL_ONE_STUDENT, env: { STUDENT_PURGE_FAIL_POINTS_READ: classIds[1] } });
  S.i2Verify = { status: unpreviewedAtVerify.status, line2: (unpreviewedAtVerify.stdout.match(/^FAIL 2\. [^\n]*/m) ?? [''])[0].includes('could not preview 1 planned student(s): 1 failed (unavailable)') };
  assert.deepEqual(S.i2Verify, { status: 1, line2: true }, 'I2: --verify line 2 FAILs while a planned student could not be previewed, naming the reason');
  // X3: a sibling whose run was cut off does not excuse a loss. The plan by list (done, checked above) checked now: the
  // killed run deleted a student, and its receipt (pending) counts only what it says it actually deleted.
  const afterCutSibling = toolVerify(S.plans[0]);
  S.x3 = { status: afterCutSibling.status, lines: afterCutSibling.lines, receiptsCounted: afterCutSibling.receiptsCounted, named: afterCutSibling.receiptsNamed };
  saw('X3 a cut-off sibling', { ...S.x3, line4: afterCutSibling.line4.slice(0, 300) });
  assert.deepEqual({ ...S.x3, named: /\(pending: only what it actually deleted\)/.test(S.x3.named ?? '') }, { status: 1, lines: ['PASS 1', 'PASS 2', 'PASS 3', 'FAIL 4'], receiptsCounted: 1, named: true },
    'X3: a sibling whose run was cut off (receipt pending) counts only what it says it actually deleted, so the loss it caused is not excused: line 4 FAILs');
  // The plan's step 14: "run it again". The same command is refused: it needs --resume, and says what it will do.
  const again = purgeTool([...classScope, '--out', classOut, ...toolExecute(classSha, classIds.length)]);
  assert.equal(again.status, 1);
  const kg1 = again.stderr.match(/did not finish\. Run the same command again WITH --resume: it sends only the students not finished \((\d+) of (\d+); (\d+) more no longer on the roster, which the rule will answer as already gone and the receipt will record as finished\), never a finished one\./);
  assert.ok(kg1, `KG1 and KG18: the refusal names --resume, the students left, and the one gone\n${again.stderr}`);
  S.kg1Unfinished = `${kg1[1]} of ${kg1[2]}; ${kg1[3]} gone`;
  assert.equal(S.kg1Unfinished, `${classIds.length - 1} of ${classIds.length}; 1 gone`, 'the count no longer includes the student the kill left unrecorded');
  finding('KG1', 'D 14', '"If it stops part-way, run it again: it finishes the rest and repeats nobody."',
    `CLOSED (connectors lane). The same command is refused while a journal is there, and says it as the runbook does: "Run the same command again WITH --resume: it sends only the students not finished (k of n...), never a finished one." After a kill between the roster delete and the journal write it counts the student the rule finished apart (here ${S.kg1Unfinished}), and --resume finishes (KG18).`);
  const resumed = purgeTool([...classScope, '--out', classOut, '--resume', ...toolExecute(classSha, classIds.length)]);
  assert.equal(resumed.status, 0, `KG18 closed: --resume after the kill finishes\n${resumed.stdout}${resumed.stderr}`);
  assert.match(resumed.stdout, new RegExp(`DONE: ${classIds.length} of ${classIds.length} student\\(s\\) finished; 0 failed\\.`));
  const classReceipt = receiptIn(classOut);
  S.kg18 = { status: classReceipt.status, notFound: classReceipt.notFound, interrupted: classReceipt.interrupted, resumed: classReceipt.resumed };
  assert.deepEqual(S.kg18, { status: 'done', notFound: 1, interrupted: true, resumed: 1 }, 'KG18 closed: the student the kill left unrecorded is answered as already gone and recorded as finished; the receipt says the run was cut off and resumed');
  finding('KG18', 'D 14', '"If it stops part-way, run it again: it finishes the rest and repeats nobody."',
    'CLOSED (connectors lane, P1b). Killed after the rule finished a student (roster row deleted last) and before the journal recorded it, --resume takes the planned student gone from the roster as finished: the rule answers it as already gone (notFound 1), and the receipt is "done", saying the run was cut off (interrupted) and resumed once. One plan, one --out, one receipt.');
  S.plans.push({ name: 'class', scope: classScope, out: classOut, sha: classSha });
  S.verifiedAfterRun.class = toolVerify(S.plans.at(-1));

  // 3. The rest of the district, a plan of the whole district, in one run.
  const restOut = purgeOut('purge-rest');
  const restSha = toolPlan([], restOut);
  // I2: a record made after the plan (a path session of a student of the rest, from a device still signed in): the run
  // deletes it too, so what it deleted is not what the plan's dry run said. The receipt says so: done-with-mismatch.
  const [lateFrom, lateSession] = Object.entries(S.fall).find(([docPath, record]) => docPath.startsWith('pathSessions/') && studentsOf(SEED_CLASS).includes(record?.studentId)) ?? [];
  assert.ok(lateFrom, 'a student of the rest has a path session to copy');
  await db.doc(`${lateFrom}-late`).set(lateSession);
  const rest = purgeTool(['--out', restOut, ...toolExecute(restSha, studentsOf(SEED_CLASS).length)]);
  assert.equal(rest.status, 1, rest.stdout + rest.stderr);
  assert.match(rest.stdout, new RegExp(`DONE, NOT AS PLANNED: ${studentsOf(SEED_CLASS).length} of ${studentsOf(SEED_CLASS).length} student\\(s\\) finished; 0 failed\\.`));
  assert.match(rest.stdout, /^FAIL actual equals planned, deleted pathSessions: no$/m);
  assert.equal(await data(`${lateFrom}-late`), null, 'the record made after the plan is deleted too');
  const restReceiptNow = receiptIn(restOut);
  S.i2Mismatch = { status: restReceiptNow.status, note: restReceiptNow.notes.includes('what the run deleted is not what the plan\'s dry run said, in: deleted pathSessions') };
  assert.deepEqual(S.i2Mismatch, { status: 'done-with-mismatch', note: true }, 'I2: a run that deleted other than its dry run said is done-with-mismatch, naming the collection');
  S.plans.push({ name: 'rest', scope: [], out: restOut, sha: restSha });
  S.verifiedAfterRun.rest = toolVerify(S.plans.at(-1));
  assert.notEqual(await data(PROBE), null, 'the connection probe is not a student and is left');
  saw('D purge, through the tool', {
    byList: { failedRun: partly.status, resume: listResumed.status }, byClassKilled: { signal: killed.signal, sameCommand: again.status, resume: resumed.status, receipt: S.kg18 },
    rest: rest.status, plans: S.plans.length,
  });
});

test('C 10 / D 15: the checks after the purge: --verify for each plan; no student record left; teacher content unchanged; receipts', async () => {
  const all = await everything();
  // No student record is left: no record, anywhere, names any student of the fall.
  const left = Object.entries(all).filter(([docPath, record]) => tracesIn(record).length || tracesIn(docPath).length)
    .map(([docPath, record]) => ({ docPath, names: [...new Set([...tracesIn(record), ...tracesIn(docPath)])] }));
  S.leftAfterPurge = left;
  assert.deepEqual((await adminAuth.listUsers(1000)).users.map((user) => user.uid), [TEACHER_UID], 'no student sign-in account is left; the teacher\'s is');

  // Teacher content unchanged.
  const teacherAfter = teacherContent(all);
  S.teacherContentChanges = differences(S.teacherContentBefore, teacherAfter);

  // One receipt per student: the journal is gone when each plan is done; the audit log has one entry per student.
  const journalsLeft = S.plans.filter((plan) => fs.existsSync(path.join(plan.out, STUDENT_PURGE_JOURNAL_FILE))).map((plan) => plan.name);
  assert.deepEqual(journalsLeft, [], 'every plan finished, and each removed its journal (no plan abandoned: KG18 and KG19 closed)');
  const deletions = Object.values(all).filter((record) => record.action === 'student_permanently_deleted');
  assert.equal(deletions.length, ALL_STUDENTS.length, 'one audit entry per student');
  assert.equal(new Set(deletions.map((record) => record.target)).size, ALL_STUDENTS.length, 'each with its own receipt');
  finding('KG2', 'D 15', '"one receipt per student in the journal"',
    `CLOSED (connectors lane, 19fc092cb). The purge removes its journal when it is done; done, scripts/purge-students.mjs now says so and where each student's record is: the audit log, ${deletions.length} entries "student_permanently_deleted", target "deleted-student:<receipt>". The runbook draft's step 4b says the same.`);

  // What is left naming a student: only the outside-ids lookup, which the deletion rule learns with the change that
  // first writes it (tests/integration/studentDeletion: LEFTOVERS); nothing in production writes it yet.
  assert.deepEqual(left.map((entry) => entry.docPath), ['outsideIds/o1-h0030bdc5aece10b313ec'], 'KNOWN GAP KG3: only the outside-ids lookup is left naming a student');
  finding('KG3', 'C 10 / D 15', '"no student record is left"',
    'True of everything production holds today. Two conditions: (1) OPEN: the outside-ids lookup (outsideIds/) is not deleted by the rule yet; if its writer reaches production before the purge, the purge leaves those entries. --verify finds it (below). (2) CLOSED (connectors lane, the commit after 19fc092cb): the scrub of a district\'s status copies now reads every status/ copy as one collection group, so a status copy under a district with no record document is scrubbed too (tests/integration/studentPurge, case 3).');

  // Teacher content "unchanged": the two records that held a student's entry lose that entry, and nothing else.
  assert.deepEqual(S.teacherContentChanges, { added: [], removed: [], changed: ['assignments/zzp-assign-1', 'disciplineSettings/zzp.teacher@district.example.test'] });
  S.teacherContentChanges.changed.forEach((docPath) => assert.deepEqual(tracesIn(teacherAfter[docPath]), [], `${docPath} no longer names a student`));
  finding('KG4', 'C 10 / D 15', '"classes, assignments, answer keys, question banks and settings are unchanged" / "teacher content unchanged"',
    'Not literally: a teacher record that holds a student\'s entry is rewritten without it (here an assignment\'s per-student entries and a teacher\'s discipline settings, its principal reports). Classes, answer keys, the question bank and settings are unchanged. The check should read "unchanged, except each student\'s own entry taken out", or be made by comparing with the dry run\'s list of rewrites. --verify line 4 holds the first half: no collection the plan deletes nothing from has lost a document.');

  // The check of step D: --verify, reading only (the runbook's check now, not receipt == plan): each plan checked right
  // after its own run (D 14, "Then check it"), and each checked again here, after the whole purge.
  const verdicts = (byPlan) => Object.fromEntries(Object.entries(byPlan).map(([name, { status, lines, verdict, receiptsCounted }]) => [name, { status, lines, verdict, receiptsCounted }]));
  S.verifiedAtEnd = Object.fromEntries(S.plans.map((plan) => [plan.name, toolVerify(plan)]));
  // X1: a copy of a plan's folder in the purge folder is the same plan, counted once.
  const copied = path.join(PURGE_FOLDER, 'purge-class-copy');
  fs.cpSync(S.plans[1].out, copied, { recursive: true });
  const withCopy = toolVerify(S.plans[0]);
  fs.rmSync(copied, { recursive: true, force: true });
  S.x1 = { status: withCopy.status, lines: withCopy.lines, receiptsCounted: withCopy.receiptsCounted };
  assert.deepEqual(S.x1, { status: 0, lines: ['PASS 1', 'PASS 2', 'PASS 3', 'PASS 4'], receiptsCounted: 2 }, 'X1: a copy of a plan\'s folder is the same plan, counted once');
  // One receipt moved out of the purge folder: the first plan's late check can no longer explain that plan's deletions.
  const restReceipt = path.join(S.plans[2].out, STUDENT_PURGE_RECEIPT_FILE);
  const movedTo = path.join(work, 'receipt-moved-out.json');
  fs.renameSync(restReceipt, movedTo);
  const withOneMoved = toolVerify(S.plans[0]);
  fs.renameSync(movedTo, restReceipt);
  S.verified = { afterRun: verdicts(S.verifiedAfterRun), atEnd: verdicts(S.verifiedAtEnd), listWithRestReceiptMoved: verdicts({ list: withOneMoved }).list };
  assert.match(S.verifiedAtEnd.list.receiptsNamed ?? '', /\(done-with-mismatch: only what it actually deleted\)/,
    'I2 and KG23: a sibling receipt that is done-with-mismatch counts what it actually deleted, never its plan');
  // The connectors lane's 451da4268: --verify takes the ticket's --dry-run-sha256, as the run does, and always says which
  // dry-run file it checked against. Typed and matching: checked; the file changed since the plan: refused, nothing read.
  const listPlan = S.plans[0];
  const listDrySha = DRY_RUN_SHA.get(listPlan.sha);
  const verifyArgs = [...listPlan.scope, '--out', listPlan.out, '--verify', '--plan', listPlan.sha];
  const checkedAgainst = (run) => (run.stdout.match(/^The dry-run file checked against: sha256 ([0-9a-f]{64}) \(([^)]*)\)\.$/m) ?? [null, null, null]).slice(1);
  const verifyLines = (run) => (run.stdout.match(/^(PASS|FAIL) \d\./gm) ?? []).length;
  const untypedVerify = purgeTool(verifyArgs, { keptRecords: false });
  const typedVerify = purgeTool([...verifyArgs, '--dry-run-sha256', listDrySha], { keptRecords: false });
  const listDryRunFile = path.join(listPlan.out, STUDENT_PURGE_DRY_RUN_FILE);
  const listDryRunBytes = fs.readFileSync(listDryRunFile);
  fs.writeFileSync(listDryRunFile, Buffer.concat([listDryRunBytes, Buffer.from('\n')]), { mode: 0o600 });
  const editedVerify = purgeTool([...verifyArgs, '--dry-run-sha256', listDrySha], { keptRecords: false });
  fs.writeFileSync(listDryRunFile, listDryRunBytes, { mode: 0o600 });
  S.verifyTicket = {
    untyped: { status: untypedVerify.status, checked: checkedAgainst(untypedVerify), lines: verifyLines(untypedVerify) },
    typed: { status: typedVerify.status, checked: checkedAgainst(typedVerify), lines: verifyLines(typedVerify) },
    edited: {
      status: editedVerify.status, lines: verifyLines(editedVerify),
      refused: /is not the file the plan printed \(its sha256 is not the --dry-run-sha256 typed\)[^\n]*Nothing was read\./.test(editedVerify.stdout + editedVerify.stderr),
    },
  };
  assert.deepEqual(S.verifyTicket, {
    untyped: { status: 0, checked: [listDrySha, 'no --dry-run-sha256 was typed: compare it with the ticket'], lines: 4 },
    typed: { status: 0, checked: [listDrySha, 'the one typed'], lines: 4 },
    edited: { status: 1, lines: 0, refused: true },
  }, '--verify names the dry-run file it checked; with the ticket\'s --dry-run-sha256 typed, a dry-run file changed since the plan is refused and nothing is read');
  saw('X1 copied folder', S.x1);
  saw('D --verify with the ticket', S.verifyTicket);
  saw('D --verify', { ...S.verified, line4AtEnd: Object.fromEntries(Object.entries(S.verifiedAtEnd).map(([name, entry]) => [name, entry.line4.slice(0, 200)])), line4Moved: withOneMoved.line4.slice(0, 200) });
  const complete = (receiptsCounted) => ({ status: 0, lines: ['PASS 1', 'PASS 2', 'PASS 3', 'PASS 4'], verdict: 'complete', receiptsCounted });
  const restWithLeftover = (receiptsCounted) => ({ status: 1, lines: ['PASS 1', 'PASS 2', 'FAIL 3', 'PASS 4'], verdict: 'not complete', receiptsCounted });
  assert.deepEqual(S.verified, {
    afterRun: { list: complete(0), class: complete(0), rest: restWithLeftover(0) },
    atEnd: { list: complete(2), class: complete(1), rest: restWithLeftover(0) },
    listWithRestReceiptMoved: { status: 1, lines: ['PASS 1', 'PASS 2', 'PASS 3', 'FAIL 4'], verdict: 'not complete', receiptsCounted: 1 },
  }, 'step D\'s check, --verify, each plan in turn (plan, run, verify, then the next plan): four PASS for the plans by list and by class, the plan of the rest FAILs line 3 on the outside-ids entry (KG3); checked again at the end each passes as before, counting the later plans\' receipts in the purge folder (KG23 closed); with one of those receipts moved out of the folder, line 4 FAILs');
  finding('KG23', 'C 10', '"check the purge" (--verify, after a purge made of several plans)',
    `CLOSED (connectors lane, e76676c17). Line 4 compares each collection with its size when the plan was made; a purge made of several plans used to make an earlier plan FAIL it when checked after the later plans ran (their students' documents read as its loss). --verify now counts the receipts of other plans in the same output folder (runs begun after this plan was made, their dry runs as recorded) and subtracts what they deleted. Measured, every plan's --out in one purge folder, each planned, run and checked in turn: checked again at the end, the plans by list and by class pass (counting ${S.verified.atEnd.list.receiptsCounted} and ${S.verified.atEnd.class.receiptsCounted} later receipts); with the last plan's receipt moved out of the folder, the first FAILs line 4 again. The runbook: keep every plan's --out in one folder. And the audit's fourth pass, measured: a sibling whose run was cut off (receipt pending) counts only what it actually deleted, so the plan by list checked then FAILs line 4 (X3); a copy of a plan's folder is counted once (X1); the run refuses a dry-run file that is not the one the plan printed (--dry-run-sha256); a sibling done-with-mismatch counts only what it actually deleted (I2).`);
  finding('KG21', 'C 10', '"the tool\'s receipt matches the dry run"',
    'CLOSED (connectors lane), by changing the check. The receipt\'s totals could fall short of the dry run after a student failed part-way (measured before: 1 alias counted of 2 deleted), and its asPlanned matched by construction. Step D\'s check is now --verify --plan <sha>: it reads the database, not the receipt, in four lines (every planned student finished or gone; the scope empty and the rule\'s dry run touching nothing; no document naming a planned id; no collection the plan deletes nothing from has lost a document). Measured, each plan checked right after its run: PASS on all four for the plans by list (one student failed, then --resume) and by class (killed, then --resume); the plan of the rest FAILs line 3 on the outside-ids entry (KG3), as it should. Checked again at the end, the same (KG23 closed). The receipt keeps what the rule actually deleted (actual), and says when a run was cut off or resumed; it is information, not the check.');

  // The receipts: the batch case's (KG5, closed) as before; through the tool, what each says.
  const batchDryRun = S.batchPlan.dryRun;
  assert.equal(S.batchReceipt.totals.deleted.studentAliases, ALL_STUDENTS.length, 'KG5 (closed): the receipt adds up the stopped run and its --resume');
  assert.equal(batchDryRun.wouldDelete.studentAliases, ALL_STUDENTS.length);
  assert.equal(S.batchReceipt.runs, 2, 'two runs, both counted');
  assert.deepEqual(S.batchReceipt.asPlanned, batchDryRun, 'KG5 (closed): the receipt equals the dry run, literally, rewrite counts and names included');
  S.receipts = Object.fromEntries(S.plans.map((plan) => {
    const receipt = receiptIn(plan.out);
    return [plan.name, { status: receipt.status, interrupted: receipt.interrupted, resumed: receipt.resumed, hasActual: Boolean(receipt.actual && Object.keys(receipt.actual).length) }];
  }));
  assert.deepEqual(S.receipts, {
    list: { status: 'done', interrupted: false, resumed: 1, hasActual: true },
    class: { status: 'done', interrupted: true, resumed: 1, hasActual: true },
    rest: { status: 'done-with-mismatch', interrupted: false, resumed: 0, hasActual: true },
  }, 'each plan\'s receipt is done (the rest: done-with-mismatch, I2), says whether a run was cut off or resumed, and carries what was actually deleted');
  finding('KG5', 'C 10', '"the tool\'s receipt matches the dry run"',
    `CLOSED (connectors lane, db7ad96a9). The batch case: the receipt adds up both runs (${S.batchReceipt.totals.deleted.studentAliases} of ${ALL_STUDENTS.length}, over ${S.batchReceipt.runs} runs) and its asPlanned equals the dry run literally. Through the tool, the district's purge took ${S.plans.length} plans (one by list, one by class, the rest of the district), each with a receipt that is done (the rest's done-with-mismatch: a record made after its plan was deleted too, I2) and carries what was actually deleted and whether a run was cut off or resumed; whether the purge is complete is --verify's (KG21).`);
  saw('D checks', {
    recordsNamingAStudent: left.map((entry) => entry.docPath), teacherContent: { added: S.teacherContentChanges.added.length, removed: S.teacherContentChanges.removed.length, changed: S.teacherContentChanges.changed },
    auditEntries: deletions.length, verify: S.verified, receipts: S.receipts, dryRunTotals: S.dryRunTotals,
  });
});

/** The readiness report, as an operator runs it (read only): { status, report }. */
const readiness = (district = A, extra = []) => {
  const run = tool('scripts/district-readiness.mjs', ['--district', district, '--project', PROJECT, '--json', ...extra]);
  let report = null;
  try { report = JSON.parse(run.stdout); } catch { report = null; }
  return { status: run.status, report, stderr: run.stderr, stdout: run.stdout };
};
/** The readiness report as the flag tool reads it: the JSON written to a file of its own. */
const readinessFile = (extra = [], district = A) => {
  const run = readiness(district, extra);
  const file = path.join(newOut('readiness'), 'readiness.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, run.stdout);
  return { run, file };
};
/** The rules' flag tool (scripts/set-district-rules-flag.mjs), as the January switch order's step 6 runs it. */
const rulesFlagTool = (args) => tool('scripts/set-district-rules-flag.mjs', ['--project', PROJECT, ...args]);
const flagToolRefusals = (run) => (run.stderr.match(/^\s+- .*$/gm) ?? []).map((line) => line.trim().slice(2));
const lineSummary = (report) => (report?.lines ?? []).map((entry) => `${entry.number} ${entry.topic}: ${entry.status} (${String(entry.why).slice(0, 140)})`);

/** The completeness count (the backfill tool, reading only): its report. */
const countAll = () => {
  const file = path.join(newOut('completeness'), 'completeness.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const run = tool('scripts/backfill-district.mjs', ['--count-all', '--project', PROJECT, '--district', A, '--out', file]);
  return { ...run, file, report: JSON.parse(fs.readFileSync(file, 'utf8')) };
};
/** The collections whose records are a student's own (the purge's wouldDelete, top level). */
const STUDENT_COLLECTIONS = () => Object.keys(S.dryRunTotals.wouldDelete).filter((name) => !name.includes('/') && !name.startsWith('class') && name !== 'liveChallengeAchievementJobs');

test('D 15: "the readiness report shows no student records": what it shows, and where the count is', async () => {
  const before = await everything();
  const run = readiness();
  assert.equal(run.status, 1, 'not ready: there is no district record yet (step F writes it)');
  const lines = run.report.lines;
  // One line is about student records: line 12, which counts only roster rows in no class. The student collections
  // read "ready" because they are empty, as a backfilled one does.
  S.line12 = lines.find((entry) => entry.topic === 'grades in no class');
  assert.deepEqual(lines.filter((entry) => /student record/i.test(`${entry.topic} ${entry.why}`)).map((entry) => entry.topic), ['grades in no class'], 'KNOWN GAP KG6: no readiness line counts student records');
  // The roster's connection probe (KG20, closed by the connectors lane): counted apart, never a record to stamp, and
  // named as left out of line 12.
  const backfillGrades = lines.find((entry) => entry.topic === 'backfill grades');
  assert.deepEqual([backfillGrades.status, S.line12.status], ['ready', 'ready'], `KG20 closed: the connection probe is no student on lines 3 and 12: ${backfillGrades.why} / ${S.line12.why}`);
  assert.match(S.line12.why, /grades\/test_connection, is no student: left out/, `KG20 closed: line 12 names the probe it leaves out: ${S.line12.why}`);
  S.probeLines = { backfillGrades: backfillGrades.why, line12: S.line12.why };
  // The count that does show it: the completeness count, collection by collection.
  const count = countAll();
  const byCollection = Object.fromEntries(count.report.collections.map((entry) => [entry.collection, entry]));
  const counted = STUDENT_COLLECTIONS().filter((name) => byCollection[name]);
  assert.ok(counted.length >= 15, counted.join(' '));
  // Every student collection is empty; the roster's connection probe is counted apart (KG20, closed).
  S.gradesCount = byCollection.grades;
  assert.equal(S.gradesCount.connectionProbe, 1, 'KG20 closed: the count names the connection probe apart from the roster\'s records');
  counted.forEach((name) => assert.equal(byCollection[name].records, 0, `${name} holds no record (${JSON.stringify(byCollection[name])})`));
  finding('KG6', 'D 15', '"the readiness report shows no student records"',
    `It has no such line. Line 12 ("grades in no class": ${S.line12.status}, "${S.line12.why}") counts only roster rows outside a class; an empty student collection reads "ready" exactly as a backfilled one does. Where the count is: \`node scripts/backfill-district.mjs --count-all --project P --district ${A} --out <file>\` (reading only), which counts every collection; the student collections (grades, studentDirectory, studentCredentials, presence, pathSessions, ... ${counted.length} of them) are 0; the roster's connection probe is counted apart (KG20, closed). The check should name that count, or the readiness report should gain the line.`);
  assert.deepEqual(await everything(), before, 'neither wrote anything');
  saw('D 15 readiness', { status: run.status, notReady: lines.filter((entry) => entry.status === 'not ready').map((entry) => entry.topic), studentCollectionsCounted: counted.length, grades: S.gradesCount });
});

/* ---- F: stamping --------------------------------------------------------- */

test('F 21: the district\'s record, dry run then for real; a second run is "unchanged"', async () => {
  const dry = tool('scripts/write-district-record.mjs', ['--project', PROJECT]);
  assert.equal(dry.status, 0, dry.stderr);
  const printed = JSON.parse(dry.stdout.slice(0, dry.stdout.indexOf('\nPLAN FINGERPRINT')));
  assert.deepEqual(printed.writes.map((write) => write.path), [`districts/${A}`, `districts/${A}/settings/policy`]);
  assert.equal(await data(`districts/${A}`), null, 'the dry run wrote nothing');
  const plan = new RegExp(`PLAN FINGERPRINT for project ${PROJECT}: ([0-9a-f]{16})`).exec(dry.stdout)[1];
  const write = () => tool('scripts/write-district-record.mjs', ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--plan', plan, '--operator', 'Rehearsal Operator', '--out', newOut('record-receipt')]);
  const run = write();
  assert.equal(run.status, 0, run.stderr);
  assert.equal(JSON.parse(run.stdout.slice(0, run.stdout.indexOf('\n\nReceipt: '))).outcome, 'written');
  assert.deepEqual(await data(`districts/${A}`), printed.writes[0].data, 'the record is the dry run\'s, exactly');
  const again = write();
  assert.equal(JSON.parse(again.stdout.slice(0, again.stdout.indexOf('\n\nReceipt: '))).outcome, 'unchanged');
  saw('F 21 record', { dryRun: 'printed, wrote nothing', execute: 'written', secondRun: 'unchanged' });
});

/** A backfill run, as an operator types it, for one collection. */
const backfill = (collection, { stamping = true, browserCarries = false } = {}) => {
  const out = newOut(`backfill-${collection}`);
  const run = tool('scripts/backfill-district.mjs', [
    '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', A, '--collection', collection, '--operator', 'Rehearsal Operator',
    '--out', out, '--i-understand-this-writes', '--batch-size', '50', '--pause-ms', '0', ...(browserCarries ? ['--browser-carries-district'] : []),
  ], stamping ? { [EMULATOR_STAMPING_VARIABLE]: 'on' } : {});
  const reportFile = path.join(out, BACKFILL_REPORT_FILE);
  return { ...run, out, report: fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : null };
};

test('F 22: "release with stamping on, and the creation-stamp trigger": a new record carries the district; the trigger does nothing yet', async () => {
  switches({ stampNewWrites: true });
  S.admin = await signedIn({ label: 'admin', email: ROOT_ADMIN_EMAIL });
  const made = await S.admin.call('saveClass', { name: 'Intervention, period 6', period: '6', teacherOfRecord: TEACHER });
  S.stampedClass = made.classId ?? made.class?.id ?? made.id;
  assert.equal((await data(`classes/${S.stampedClass}`))?.[DISTRICT_FIELD], A, 'a new record carries the district');
  // The creation-stamp trigger (cut to ask-teacher questions by the lead's decision of 2026-12-16), as the platform runs
  // it on a created record: with stamping on and the request's district still off (the plan turns that on in G 26), it
  // returns at once.
  const outcomes = {};
  for (const [name, params] of Object.entries({
    stampCreatedAskTeacherQuestion: { questionId: 'f22-nobody' },
  })) {
    // eslint-disable-next-line no-await-in-loop
    outcomes[name] = await fns[name].run({ params });
  }
  assert.deepEqual(Object.values(outcomes), ['off'], 'KNOWN GAP KG7: the creation-stamp trigger does nothing until the request\'s district is on');
  finding('KG7', 'F 22', '"Release with stamping on, and the creation-stamp trigger."',
    'The creation-stamp trigger acts only when the request\'s district (requestDistrictFromAccount, "one district per request") is on as well; the plan turns that on in G 26. Released in F it does nothing until G 26. Harmless in this order, because after the purge no student uses the platform before G 27; but the check of step 24 cannot see it work, and the plan should say it starts in G.');
  saw('F 22 stamping', { newRecord: A, triggers: outcomes });
});

test('F 23: the backfill, one collection at a time, from the tool\'s printed plan', async () => {
  const printed = tool('scripts/backfill-district.mjs', []);
  assert.equal(printed.status, 0, printed.stderr);
  S.backfillPlan = [...printed.stdout.matchAll(/^ {2}(\w+) +batches of/gm)].map((match) => match[1]);
  const browserWhole = [...printed.stdout.matchAll(/^ {2}(\w+) +batches of[^\n]*\n +Rewritten whole by the browser/gm)].map((match) => match[1]);
  assert.ok(S.backfillPlan.length > 100 && browserWhole.includes('teacherPreferences'), browserWhole.join(' '));
  const count = countAll();
  const holding = new Set(count.report.collections.filter((entry) => entry.records > 0).map((entry) => entry.collection));
  const results = {};
  for (const collection of S.backfillPlan.filter((name) => holding.has(name))) {
    const run = backfill(collection);
    (S.backfillOut ??= {})[collection] = run.out;
    results[collection] = run.status === 0 ? run.report.counters.stamped : `refused: ${run.stderr.split('\n').find((line) => line.trim()) ?? ''}`.slice(0, 200);
  }
  S.backfillResults = results;
  // Every collection that holds records is stamped, in the plan's order, but one: the teacher's saved preferences.
  assert.deepEqual(Object.entries(results).filter(([, outcome]) => typeof outcome !== 'number').map(([collection]) => collection), ['teacherPreferences']);
  const refused = backfill('teacherPreferences');
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /rewritten whole by the browser|Rewritten whole by the browser|--browser-carries-district/);
  // With the option the plan's own note says is only for when the browser carries the district: stamped, then lost
  // at the teacher's next save from the browser (the rules accept the two named fields of the save, and no other).
  const forced = backfill('teacherPreferences', { browserCarries: true });
  assert.equal(forced.status, 0, forced.stderr);
  assert.equal((await data(`teacherPreferences/${TEACHER_UID}`))[DISTRICT_FIELD], A);
  S.teacher = await signInAgain('teacher', TEACHER);
  await browserSavesTopicStyle(S.teacher, 'week');
  const saved = await data(`teacherPreferences/${TEACHER_UID}`);
  assert.equal(saved.classroomTopicStyle, 'week');
  // The browser carries the district from the teacher's token, and the token has none yet: the claim is issued at G 26.
  assert.equal(S.teacher.claims[DISTRICT_FIELD], undefined);
  assert.equal(saved[DISTRICT_FIELD], undefined, 'KG8 at F 23: no claim on the token yet (G 26 issues it), so the save carries no district: never a guess');
  finding('KG8', 'F 23 / F 24', '"Backfill teacher content only, one collection at a time, from the tool\'s printed plan." then "every record carries the district"',
    'CLOSED with the browser carrying the district (BROWSER_CARRIES_DISTRICT, on in this process), once the order is right. teacherPreferences (and eight other collections the browser rewrites whole) is refused by the backfill: its printed plan says "Only with --browser-carries-district, once the browser carries the district on its saves". saveTeacherTopicStyle (src/platform/classroom/teacherTopicStyle.js) now adds the caller\'s district, from the caller\'s own token; the deployed rules accept it (districtKeyIsCallers). But at F 23 no token carries the claim (G 26 issues it): forced here, the record is stamped and the teacher\'s next save, with no claim, carries no district and drops it (shown). In step G, with the claim, the backfill with --browser-carries-district stamps it and the teacher\'s next save keeps it (shown); line 3 of the readiness report is then READY at G 28 and G 29. So the plan needs: the browser\'s release with the switch on, the claim on every token (G 26 and the claims tool), and only then the backfill of the nine collections the browser rewrites whole.');
  saw('F 23 backfill', { planned: S.backfillPlan.length, holdingRecords: [...holding], results, teacherPreferences: 'refused; forced with --browser-carries-district: stamped, then lost at the teacher\'s next save, made before the claim (closed in step G)' });
});

test('F 24: "the readiness report shows every record carries the district, and none is unknown": two lines are not ready; the plan has no step for one of them', async () => {
  const notReady = (run) => run.report.lines.filter((entry) => entry.status === 'not ready').map((entry) => [entry.number, entry.topic]);
  const first = readiness();
  assert.equal(first.status, 1);
  assert.deepEqual(notReady(first), [[3, 'backfill teacherPreferences'], [4, 'settings copy']], `KNOWN GAPS KG8 and KG9\n${lineSummary(first.report).join('\n')}`);
  // "None is unknown": line 10, which is judged only with a switch on (stamping is on here, in this process only).
  assert.equal(first.report.lines.find((entry) => entry.number === 10).status, 'noted');
  // Line 5 reads the switches of the checkout, not this process's: the report cannot see that stamping is on.
  assert.match(first.report.lines.find((entry) => entry.number === 5).why, /stampNewWrites off/);

  // The step the plan does not have: the district's copy of the shared settings (scripts/copy-district-settings.mjs).
  const dry = tool('scripts/copy-district-settings.mjs', ['--project', PROJECT, '--district', A]);
  assert.equal(dry.status, 0, dry.stderr);
  const fingerprint = /Plan fingerprint: ([0-9a-f]{64})/.exec(dry.stdout)[1];
  const copy = tool('scripts/copy-district-settings.mjs', ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', A, '--plan', fingerprint, '--operator', 'Rehearsal Operator', '--out', newOut('settings-copy')]);
  assert.equal(copy.status, 0, `${copy.stdout}\n${copy.stderr}`);
  const second = readiness();
  assert.deepEqual(notReady(second), [[3, 'backfill teacherPreferences']], lineSummary(second.report).join('\n'));
  finding('KG9', 'F 24', '"Check: the readiness report shows every record carries the district, and none is unknown."',
    `Two lines are NOT READY after steps 21 to 23 as written: line 3 for teacherPreferences (finding F 23 / F 24) and line 4, "settings copy" (${first.report.lines.find((entry) => entry.number === 4).why}). Line 4 needs \`node scripts/copy-district-settings.mjs\` (dry run, then --execute with its fingerprint), which the plan never runs: a step is missing between 21 and 24. Run here, it clears line 4. Also: the report reads the switches of the checkout it runs from, not the release (line 5 says stamping off), so "none is unknown" (line 10) is only noted unless it is run with --expect stampNewWrites=true from the released code.`);
  saw('F 24 readiness', { asWritten: notReady(first), afterTheSettingsCopy: notReady(second) });
});

test('F 25: the way back, once: stamping off, then the backfill\'s undo; the state returns; then forward again', async () => {
  const classesBefore = Object.fromEntries(Object.entries(await everything()).filter(([docPath]) => docPath.startsWith('classes/') && TOP_LEVEL(docPath)));
  const undo = (execute) => tool('scripts/undo-district-backfill.mjs', [
    '--from', S.backfillOut.classes, '--project', PROJECT, '--district', A, '--collection', 'classes',
    ...(execute ? ['--execute', '--confirm-project', PROJECT, '--operator', 'Rehearsal Operator', '--out', newOut('undo-classes'), '--i-understand-this-writes', '--pause-ms', '0'] : []),
  ]);
  // The undo refuses while stamping is on (the release's switch, here the tool's emulator variable).
  const whileOn = tool('scripts/undo-district-backfill.mjs', ['--from', S.backfillOut.classes, '--project', PROJECT, '--district', A, '--collection', 'classes', '--execute', '--confirm-project', PROJECT,
    '--operator', 'Rehearsal Operator', '--out', newOut('undo-refused'), '--i-understand-this-writes'], { [EMULATOR_STAMPING_VARIABLE]: 'on' });
  assert.notEqual(whileOn.status, 0, whileOn.stdout);
  switches({});
  const dry = undo(false);
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /wouldRemove 3/);
  const run = undo(true);
  assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`);
  const undone = Object.fromEntries(Object.entries(await everything()).filter(([docPath]) => docPath.startsWith('classes/') && TOP_LEVEL(docPath)));
  // The three classes of the fall are as they were before the backfill; the class the server made with stamping on keeps its district.
  for (const docPath of Object.keys(classesBefore)) {
    if (docPath === `classes/${S.stampedClass}`) assert.equal(undone[docPath][DISTRICT_FIELD], A, 'the class the server stamped keeps it');
    else assert.deepEqual(undone[docPath], S.fall[docPath], `${docPath} is as the fall left it`);
  }
  // Forward again: stamping on, the backfill of classes again.
  switches({ stampNewWrites: true });
  const again = backfill('classes');
  assert.equal(again.status, 0, again.stderr);
  const redone = Object.fromEntries(Object.entries(await everything()).filter(([docPath]) => docPath.startsWith('classes/') && TOP_LEVEL(docPath)));
  assert.deepEqual(redone, classesBefore, 'and forward again, as before the undo');
  saw('F 25 way back', { undoWhileStampingOn: 'refused', undo: 'the backfill\'s 3 classes as the fall left them; the server-stamped class kept', forwardAgain: 'as before' });
});

/* ---- G: the first switches, with a made-up class ------------------------- */

const G_SWITCHES = Object.freeze({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true });
const MADE_UP = Object.freeze({
  pin: [{ id: '74101', first: 'Ione', last: 'Practice' }, { id: '74102', first: 'Jory', last: 'Practice' }],
  google: { id: '74103', first: 'Kestrel', last: 'Practice', email: 'kestrel.practice@student.fall-district.test' },
  pin_: '5821',
});
const G_ASSIGNMENT = 'made-up-class-check';
/** The scheduled jobs, every one, as the jobs suite lists them (tests/integration/districtJobs). */
const sectionJobs = requireFunctions('./classroomSectionEntry.js').cloudFunctions;
const JOB_NAMES = Object.freeze([
  'finalizeStudentResponseCheckpoints', 'closeOverdueLiveChallengeRounds', 'drainClassroomPushQueue', 'queueClassroomGradeCheckpoints',
  'queueClassroomSectionGradeCheckpoints', 'expireStaleStudentPresence', 'deleteExpiredStudentSpotlightFrames', 'finalizeAbandonedSecureExams',
  'submitDisciplineFormsOnSchedule', 'retryLiveChallengeAchievementJobs', 'publishTeamsSyncTargetsOnSchedule', 'expireAskTeacherQuestions',
  'prunePlatformHealth', 'publishWeeklyPathGrades',
]);
/** What the server logged, from here on: the lines of a refusal are what step 29 reads. */
const serverLog = [];
for (const level of ['log', 'info', 'warn', 'error']) {
  const original = console[level].bind(console);
  console[level] = (...args) => { serverLog.push(args.map((arg) => (typeof arg === 'string' ? arg : JSON.stringify(arg))).join(' ')); original(...args); };
}
// The functions' logger writes through its own saved copy of the console (firebase-functions/lib/logger/common.js):
// what it writes is kept too, so a callable's unhandled error, which the browser sees only as "internal", can be read.
const loggerConsole = requireFunctions(path.join(path.dirname(requireFunctions.resolve('firebase-functions/logger')), 'common.js')).UNPATCHED_CONSOLE;
for (const level of ['log', 'info', 'warn', 'error']) {
  const original = loggerConsole[level].bind(loggerConsole);
  loggerConsole[level] = (...args) => { serverLog.push(args.map((arg) => (typeof arg === 'string' ? arg : JSON.stringify(arg))).join(' ')); original(...args); };
}
const REFUSAL = /refus|permission-denied|not assigned to a district|another district|not a known district|no district to run for/i;
/** One pass of every scheduled job, as the scheduler runs them: { name: 'ran' | 'failed: ...' }. */
const jobPass = async () => {
  const outcome = {};
  for (const name of JOB_NAMES) {
    const job = fns[name] ?? sectionJobs[name];
    // eslint-disable-next-line no-await-in-loop
    outcome[name] = await job.run({ scheduleTime: new Date().toISOString() }).then(() => 'ran', (error) => `failed: ${String(error?.message ?? error).slice(0, 160)}`);
  }
  return outcome;
};
const literalResponse = (value) => ({ kind: 'scalar', type: 'literal', value, fields: [] });
const envelope = ({ actionId, questionIndex, response }) => ({
  schemaVersion: 1, actionId, kind: 'ordinarySubmission', assignmentId: G_ASSIGNMENT, questionIndex, questionId: S.gQuestionIds[questionIndex], variantIndex: 0,
  activityRole: 'classwork', capturedAt: Date.now(), previousTotalAttempts: 0, record: { totalAttempts: 1, attemptCount: 1, status: 'attempted' },
  response, capturedSectionAccess: null, hasClassworkGrade: true, hasDolGrade: false,
});

test('G 26: release with the sign-in claim issued and one district per request on: the teacher\'s open session, then a new sign-in', async () => {
  switches(G_SWITCHES);
  const open = await refusalOf(S.teacher.call('listClasses', {}));
  S.teacherG = await signInAgain('teacher-g', TEACHER);
  assert.equal(open, null, 'a session opened before the release (no claim) is still served: its district is read from the account');
  assert.equal(S.teacher.claims[DISTRICT_FIELD], undefined);
  assert.equal(S.teacherG.claims[DISTRICT_FIELD], A, 'a new sign-in carries the district');
  saw('G 26', { openSessionListClasses: 'served', openSessionClaim: null, newSignInClaim: A });
});

test('G 27: a made-up class: made, PIN and Google sign-in, assigned, answered, graded, a grade pushed to Classroom', async () => {
  const seen = {};
  const made = await S.admin.call('saveClass', { name: 'Practice class', period: '8', teacherOfRecord: TEACHER });
  S.gClass = made.classId ?? made.class?.id ?? made.id;
  seen.class = (await data(`classes/${S.gClass}`))?.[DISTRICT_FIELD] ?? null;
  for (const student of [...MADE_UP.pin, MADE_UP.google]) {
    // eslint-disable-next-line no-await-in-loop
    seen[`create ${student.id}`] = (await refusalOf(S.admin.call('createStudentAccount', { studentId: student.id, firstName: student.first, lastName: student.last, classId: S.gClass }))) ?? (await data(`grades/${student.id}`))?.[DISTRICT_FIELD] ?? null;
  }
  // The seeds' classes and roster rows (realShapes.mjs classRecord, rosterRow) are these callables' literals: pinned
  // against what saveClass and createStudentAccount wrote here.
  const madeClass = await data(`classes/${S.gClass}`);
  assert.deepEqual(shapeOf(classRecord({ name: 'Pin', teacherOfRecord: TEACHER }, { at: new Date(), by: 'u' })), shapeOf(madeClass), 'a class as saveClass writes one');
  assert.deepEqual(
    shapeOf(rosterRow({ studentId: '1', firstName: 'P', lastName: 'Q', klass: { classId: S.gClass, ...madeClass } }, { at: new Date(), by: 'u', byEmail: 'e@x.test' })),
    shapeOf(await data(`grades/${MADE_UP.pin[0].id}`)), 'a roster row as createStudentAccount writes one',
  );
  const code = await S.teacherG.call('issueClassJoinCode', { classId: S.gClass });
  S.joinCode = code.code ?? code.joinCode ?? code;
  seen.joinCode = typeof S.joinCode === 'string' ? 'issued' : JSON.stringify(code);
  // PIN: first sign-in with the class code, choosing the PIN; then signed in with the token the server minted.
  S.pinStudents = [];
  for (const student of MADE_UP.pin) {
    const client = browser(`pin-${student.id}`);
    // eslint-disable-next-line no-await-in-loop
    const answer = await client.call('studentSignIn', { studentId: student.id, passcode: MADE_UP.pin_, classCode: S.joinCode }).catch((error) => ({ refused: `${error.code}: ${error.message}` }));
    if (answer.refused) { seen[`pin ${student.id}`] = answer.refused; continue; }
    // eslint-disable-next-line no-await-in-loop
    const credential = await signInWithCustomToken(client.auth, answer.token);
    // eslint-disable-next-line no-await-in-loop
    const claims = (await credential.user.getIdTokenResult()).claims;
    seen[`pin ${student.id}`] = { role: claims.role, district: claims[DISTRICT_FIELD] ?? null };
    S.pinStudents.push({ ...client, student, claims });
  }
  // Google (the stand-in: an email account the Auth emulator signs in): told to link, links with the class code.
  const google = await signedIn({ label: 'google-student', email: MADE_UP.google.email });
  seen.googleFirst = google.role;
  seen.googleLink = (await refusalOf(google.call('linkGoogleAccount', { studentId: MADE_UP.google.id, classCode: S.joinCode }))) ?? 'linked';
  S.googleStudent = await signInAgain('google-student-2', MADE_UP.google.email);
  // The seeds' Google links and PIN credentials (realShapes.mjs studentDirectoryRecord, credentialRecord): pinned against
  // what linkGoogleAccount and the first PIN sign-in wrote here.
  assert.deepEqual(shapeOf(studentDirectoryRecord({ email: 'p@x.test', studentId: '1', uid: 'u' }, new Date())), shapeOf(await data(`studentDirectory/${MADE_UP.google.email}`)), 'a Google link as linkGoogleAccount writes one');
  assert.deepEqual(shapeOf(credentialRecord('1', '0000', new Date())), shapeOf(await data(`studentCredentials/${MADE_UP.pin[0].id}`)), 'a PIN credential as studentSignIn writes one');
  seen.googleAfterLink = { role: S.googleStudent.claims.role, studentId: S.googleStudent.claims.studentId, district: S.googleStudent.claims[DISTRICT_FIELD] ?? null };
  assert.deepEqual(seen, {
    class: A, 'create 74101': A, 'create 74102': A, 'create 74103': A, joinCode: 'issued',
    'pin 74101': { role: 'student', district: A }, 'pin 74102': { role: 'student', district: A },
    googleFirst: { role: null, needsLink: true, email: MADE_UP.google.email }, googleLink: 'linked', googleAfterLink: { role: 'student', studentId: MADE_UP.google.id, district: A },
  });
  saw('G 27 class and sign-ins', seen);
});

test('G 27: assign (the teacher\'s browser), answer (the students), grade (the teacher), push a grade to a test Classroom course', async () => {
  const seen = {};
  // The teacher creates the assignment from the browser, under the deployed rules: the record the workspace's own
  // publish builds for the class (realShapes.mjs publishedAssignment). It names no teacher.
  const gClassRecord = { classId: S.gClass, ...(await data(`classes/${S.gClass}`)) };
  const assignment = await publishedAssignment({
    title: 'Practice check', classes: [gClassRecord], teacherEmail: TEACHER, teacherUid: S.teacherG.uid,
    // Two typed answers in a field (the server regrades them) and one typed answer as a plain literal (KG24).
    questions: [typedFieldQuestion('Practice question 0', '4'), typedFieldQuestion('Practice question 1', '7'), typedQuestion('Practice question 2', '9')],
  });
  await closeShapes();
  S.gQuestionIds = questionsOf(assignment).map((question) => question.questionId);
  assert.deepEqual([assignment.teacherEmail, assignment.ownerEmail, assignment.assignedClassIds], [undefined, undefined, [S.gClass]], 'the publish names the class and no teacher');
  seen.browserCreate = await browserWritesAssignment(S.teacherG, G_ASSIGNMENT, assignment).then(() => 'written', (error) => `refused (${error.code})`);
  seen.assignmentDistrict = (await data(`assignments/${G_ASSIGNMENT}`))?.[DISTRICT_FIELD] ?? null;
  // The server's own trigger on every assignment write (absorbSharedStudentControls, under the record-district
  // wrapper, which stamps from the owner's staff record), as Firestore runs it after the write.
  const written = await db.doc(`assignments/${G_ASSIGNMENT}`).get();
  seen.assignmentTrigger = await fns.absorbSharedStudentControls.run({ params: { assignmentId: G_ASSIGNMENT }, data: { before: { exists: false, data: () => undefined }, after: written } })
    .then(() => 'ran', (error) => `failed: ${String(error.message).slice(0, 160)}`);
  seen.assignmentDistrictAfterTrigger = (await data(`assignments/${G_ASSIGNMENT}`))?.[DISTRICT_FIELD] ?? null;
  // The answer-key shadow, as Firestore runs it on the write.
  const after = await db.doc(`assignments/${G_ASSIGNMENT}`).get();
  seen.shadowKeys = await fns.shadowAssignmentKeys.run({ params: { assignmentId: G_ASSIGNMENT }, data: { before: { exists: false, data: () => undefined }, after } })
    .then((result) => result ?? 'ran', (error) => `failed: ${String(error.message).slice(0, 200)}`);
  seen.key = (await data(`assignmentKeys/${G_ASSIGNMENT}`)) ? 'written' : 'none';
  seen.keyDistrict = (await data(`assignmentKeys/${G_ASSIGNMENT}`))?.[DISTRICT_FIELD] ?? null;
  // The students answer, through the ingestion a Chromebook uses.
  for (const [index, student] of S.pinStudents.entries()) {
    // eslint-disable-next-line no-await-in-loop
    seen[`answer ${student.student.id}`] = await student.call('ingestStudentSubmissions', { submissions: [envelope({ actionId: `g-${student.student.id}-0`, questionIndex: 0, response: fieldsResponse(index === 0 ? '4' : '5') })] })
      .then((result) => JSON.stringify(result.receipts).slice(0, 200), (error) => `refused (${error.code}: ${error.message})`);
  }
  seen.answerGoogle = await S.googleStudent.call('ingestStudentSubmissions', { submissions: [envelope({ actionId: 'g-google-0', questionIndex: 0, response: fieldsResponse('4') })] })
    .then((result) => JSON.stringify(result.receipts).slice(0, 200), (error) => `refused (${error.code}: ${error.message})`);
  // KG24: the plain typed answer (a literal question as the workspace publishes it) is graded by the device, not the server.
  seen.answerGoogleLiteral = await S.googleStudent.call('ingestStudentSubmissions', { submissions: [envelope({ actionId: 'g-google-2', questionIndex: 2, response: literalResponse('9') })] })
    .then((result) => JSON.stringify(result.receipts).slice(0, 200), (error) => `refused (${error.code}: ${error.message})`);
  seen.gradedLiteral = (await data(`grades/${MADE_UP.google.id}`))?.gradesByAssignment?.[G_ASSIGNMENT]?.['2'] ?? null;
  // The fall's evidence events (from the deletion seed, breakRehearsalFall.mjs) against one the server's grading wrote
  // here: every field the fall's carries is one the writer writes.
  const realEvents = await db.collection(`grades/${MADE_UP.pin[0].id}/evidenceEvents`).get();
  const fallEvent = Object.entries(S.fall).find(([place]) => /^grades\/[^/]+\/evidenceEvents\//.test(place))?.[1];
  assert.ok(realEvents.size > 0 && fallEvent, 'the grading wrote an evidence event, and the fall holds one');
  assert.deepEqual(shapeOf(fallEvent).filter((key) => !shapeOf(realEvents.docs[0].data()).includes(key)), [], 'the fall\'s evidence event has only fields the grading writes');
  const graded = await data(`grades/${MADE_UP.pin[0].id}`);
  seen.gradedQ0 = graded?.gradesByAssignment?.[G_ASSIGNMENT]?.['0'] ?? null;
  // The teacher grades: full credit on the second student's answer, through the Response Inspector's callable.
  const beforeOverride = await data(`grades/${MADE_UP.pin[1].id}`);
  seen.teacherOverride = await S.teacherG.call('overrideStudentResponseGrade', { studentId: MADE_UP.pin[1].id, assignmentId: G_ASSIGNMENT, questionIndex: 0, action: 'grantFullCredit', reason: 'Equivalent answer accepted by teacher' })
    .then(() => 'granted', (error) => `refused (${error.code}: ${error.message})`);
  // A test Classroom course: the teacher maps the class to it and publishes the assignment there (the real callables;
  // Google is the recording stub, answering as a course would).
  answerGoogle('listCourses', async () => [{ id: 'g-test-course', name: 'Test course', courseState: 'ACTIVE' }]);
  answerGoogle('ensureTopic', async () => ({ topicId: 'g-topic', name: 'Practice' }));
  answerGoogle('findCourseWorkByPublicationMarker', async () => null);
  answerGoogle('createCourseWork', async () => ({ id: 'g-coursework', alternateLink: 'https://classroom.invalid/g-coursework' }));
  seen.courseMapping = await S.teacherG.call('saveClassroomCourseMapping', { courseId: 'g-test-course', courseName: 'Test course', classId: S.gClass }).then(() => 'saved', (error) => `refused (${error.code}: ${error.message})`);
  // The fall's Classroom mappings (realShapes.mjs classroomMapping) are this callable's literal and id: pinned against what it wrote.
  const pinMapping = classroomMapping({ teacherUid: S.teacherG.uid, teacherEmail: TEACHER, courseId: 'g-test-course', courseName: 'Test course', klass: { classId: S.gClass, ...(await data(`classes/${S.gClass}`)) } }, new Date());
  const madeMapping = await data(`classroomCourseMappings/${pinMapping.mappingId}`);
  assert.deepEqual([shapeOf(pinMapping), madeMapping?.teacherUid], [shapeOf(madeMapping), S.teacherG.uid], 'a Classroom mapping as saveClassroomCourseMapping writes one, at its id');
  seen.publish = await S.teacherG.call('publishAssignmentToClassroom', { assignmentId: G_ASSIGNMENT, courseId: 'g-test-course' }).then(() => 'published', (error) => `refused (${error.code}: ${String(error.message).slice(0, 200)})`);
  const links = await db.collection('classroomLinks').where('assignmentId', '==', G_ASSIGNMENT).get();
  seen.classroomLinks = links.docs.map((entry) => ({ id: entry.id, district: entry.data()[DISTRICT_FIELD] ?? null }));
  answerGoogle('findSubmissionForStudent', async (client, args) => ({ id: `submission-${args.googleUserId}`, state: 'CREATED' }));
  answerGoogle('patchGrade', async () => ({ state: 'CREATED' }));
  answerGoogle('returnSubmission', async () => ({ state: 'RETURNED' }));
  const { rosterLinkDocumentId } = requireFunctions('./lib/publication.js');
  // The student's Classroom roster link, as the server's roster sync writes it (functions/classroomFunctions.js
  // linkStudentToClassroom, its literal copied; with stamping on, carrying the district).
  const rosterLinkId = rosterLinkDocumentId('g-test-course', MADE_UP.pin[1].id);
  await db.doc(`classroomRosterLinks/${rosterLinkId}`).set({
    rosterLinkId, teacherUid: S.teacherG.uid, classId: S.gClass, courseId: 'g-test-course', studentId: MADE_UP.pin[1].id, googleUserId: 'google-g-1',
    name: `${MADE_UP.pin[1].first} ${MADE_UP.pin[1].last}`, email: null, updatedAt: new Date(), [DISTRICT_FIELD]: A,
  });
  const mark = googleCallsSince().length;
  const afterOverride = await db.doc(`grades/${MADE_UP.pin[1].id}`).get();
  seen.classroomSync = await fns.syncGradeToClassroom.run({ params: { studentId: MADE_UP.pin[1].id }, data: { before: { exists: true, data: () => beforeOverride }, after: afterOverride } })
    .then(() => 'ran', (error) => `failed: ${String(error.message).slice(0, 200)}`);
  seen.googleCalls = googleCallsSince(mark).map((entry) => entry.call);
  assert.equal(seen.browserCreate, 'written');
  assert.equal(seen.assignmentDistrict, A, 'KG10 closed: the assignment the teacher made in the browser carries the district as written');
  assert.deepEqual([seen.assignmentTrigger, seen.assignmentDistrictAfterTrigger], ['ran', A], 'the server\'s assignment trigger keeps it');
  assert.deepEqual([seen.key, seen.keyDistrict], ['written', A], 'its answer key, written by the server, does');
  assert.equal(seen.gradedQ0.gradedBy, 'server');
  assert.equal(seen.gradedQ0.status, 'correct');
  assert.equal(seen.gradedLiteral?.gradedBy, 'client', 'KNOWN GAP KG24: a typed answer published as a literal question is graded by the device, never by the server');
  finding('KG24', 'G 27 (any assignment, any day)', '"answered, graded" (the server grades what a student submits)',
    'Not for a plain typed answer. A literal question as the workspace publishes it carries its key in `answer` (Preflight refuses `acceptedAnswers`: "needs the expected expression in `answer`"); the server\'s grader marks a literal only by `acceptedAnswers` (functions/shared/ordinaryResponseGrading.mjs hasAnswerKey: "no-answer-key"). So ingestStudentSubmissions records it from the browser\'s sanitized record (gradedBy client). Measured with the real publish; the rehearsal\'s old hand-made question carried `acceptedAnswers`, which no publish writes, and so passed. A typed answer in a field (multiAnswer) is server-graded.');
  assert.equal(seen.teacherOverride, 'granted');
  assert.deepEqual([seen.courseMapping, seen.publish, seen.classroomLinks.map((entry) => entry.district)], ['saved', 'published', [A]]);
  assert.deepEqual([seen.classroomSync, seen.googleCalls], ['ran', ['getClassroomClient', 'findSubmissionForStudent', 'patchGrade']], 'the grade reached the test course');
  finding('KG10', 'G 27 (and F 24, G 29)', '"assign" with the switches of step G on, then "the readiness report is clean"',
    'CLOSED with the browser carrying the district (BROWSER_CARRIES_DISTRICT, on in this process). An assignment a teacher creates from the browser is written with the caller\'s district, from the caller\'s own token (measured); the server\'s own trigger on every assignment write (absorbSharedStudentControls) finds it stamped and keeps it, and its answer key is written stamped. The other 21 creates and whole saves of the 17 collections the browser writes (src/platform/district/browserCarriesDistrict.js; tests/platform/browserCarriesDistrict.test.mjs lists them) carry it the same way; measured here: teacherPreferences (KG8). A token without the claim carries nothing: never a guess.');
  saw('G 27 assign, answer, grade, push', seen);
});

test('KG8, in step G: once the teacher\'s token carries the claim, teacherPreferences is backfilled and the teacher\'s next save from the browser keeps the district', async () => {
  assert.equal(S.teacherG.claims[DISTRICT_FIELD], A, 'the claim, issued at G 26');
  const before = await data(`teacherPreferences/${TEACHER_UID}`);
  assert.equal(before[DISTRICT_FIELD], undefined, 'as F 23 left it');
  const run = backfill('teacherPreferences', { browserCarries: true });
  assert.equal(run.status, 0, run.stderr);
  assert.equal((await data(`teacherPreferences/${TEACHER_UID}`))[DISTRICT_FIELD], A);
  // The order: a session opened before G 26 holds a token from before the claim until it refreshes (within the hour);
  // the account itself has the claim (S.teacherG is the same account, signed in at G 26). Its save, after the
  // backfill, rewrites the record whole, carrying nothing. (Not refreshed here: January 12 measures this session as is.)
  assert.equal(S.teacher.uid, S.teacherG.uid, 'one account, two sessions');
  assert.equal(S.teacher.claims[DISTRICT_FIELD], undefined, 'the session opened before G 26, its token not yet refreshed');
  await browserSavesTopicStyle(S.teacher, 'week');
  S.kg22 = { staleTokenSave: (await data(`teacherPreferences/${TEACHER_UID}`))[DISTRICT_FIELD] ?? null, accountClaim: S.teacherG.claims[DISTRICT_FIELD] };
  assert.deepEqual(S.kg22, { staleTokenSave: null, accountClaim: A }, 'KNOWN GAP KG22: a save from a token older than the claim, after the backfill, drops the district again');
  finding('KG22', 'January, before the 12th (the corrected order)', '"backfill teacherPreferences once the browser carries the district on its saves"',
    'Not enough by itself: the browser carries the district from the caller\'s token, and a token from before the account had the claim carries none. Measured: after the teacherPreferences backfill, a save from the teacher\'s session opened before G 26, its token not yet refreshed, rewrote the record without the district, although the account had the claim (a later sign-in of the same account carried it). A token refreshes within the hour; an account that has not signed in since G 26 gets the claim only from the claims tool (backfill-district-claims). So the order is: the browser\'s switch, then the claims tool, then an hour (every open token refreshed), then the teacherPreferences backfill, then readiness line 3. Run again here, the backfill stamps it once more, and a save with the claim keeps it.');
  const again = backfill('teacherPreferences', { browserCarries: true });
  assert.equal(again.status, 0, again.stderr);
  assert.equal((await data(`teacherPreferences/${TEACHER_UID}`))[DISTRICT_FIELD], A);
  await browserSavesTopicStyle(S.teacherG, 'module');
  const saved = await data(`teacherPreferences/${TEACHER_UID}`);
  assert.deepEqual([saved.classroomTopicStyle, saved[DISTRICT_FIELD]], ['module', A], 'KG8 closed: the save from the browser keeps the district');
  saw('G 27 KG8', { claim: A, backfilled: run.report?.counters?.stamped ?? null, savedFromTheBrowser: { style: saved.classroomTopicStyle, district: saved[DISTRICT_FIELD] } });
});

test('G 27: the scheduled jobs run (one pass of each)', async () => {
  const mark = serverLog.length;
  S.jobsG27 = await jobPass();
  S.refusalsG27 = serverLog.slice(mark).filter((line) => REFUSAL.test(line)).map((line) => line.slice(0, 240));
  assert.deepEqual(Object.entries(S.jobsG27).filter(([, outcome]) => outcome !== 'ran'), []);
  assert.deepEqual(S.refusalsG27, []);
  saw('G 27 jobs', { jobs: 'all 14 ran', refusalsLogged: S.refusalsG27 });
});

test('F 24 again, in step G: a shared setting changed after the settings copy, with and without the server writing both copies', async () => {
  const seen = {};
  const line4 = (extra = []) => readiness(A, extra).report.lines.find((entry) => entry.number === 4);
  // Readiness runs as its own process, judging this checkout's switches (dual writes off) unless --expect names them.
  const before = line4();
  seen.before = `${before.status}: ${before.why}`;
  const change = (mode) => attempt(S.admin, 'setFamilyMessagingMode', { mode, testDistrictIds: [] }).then((answer) => (answer.refused ?? `set ${answer.mode}`));
  seen.changeDualWriteOff = await change('off');
  const off = line4();
  seen.afterChangeDualWriteOff = `${off.status}: ${off.why}`;
  switches({ ...G_SWITCHES, dualWriteDistrictSettings: true });
  seen.changeDualWriteOn = await change('off');
  const on = line4();
  seen.afterChangeDualWriteOn = `${on.status}: ${on.why}`;
  const released = line4(['--expect', 'dualWriteDistrictSettings=true']);
  seen.afterChangeDualWriteOnReleased = `${released.status}: ${released.why}`;
  switches(G_SWITCHES);
  S.settingsCopyStale = seen;
  // KG16 closed on the check: line 4 is READY only with the server writing both copies; equal without it is noted.
  assert.match(seen.before, /^noted: every settings document the program copies is there and equal to its source, but dualWriteDistrictSettings is off/, 'KG16: the order is said before any change');
  assert.equal(seen.changeDualWriteOff, 'set off');
  assert.match(seen.afterChangeDualWriteOff, /^not ready: differs from its source: familyMessaging.*; and dualWriteDistrictSettings is off/, 'without the server writing both copies, the district\'s copy goes stale at the next change, and line 4 says why');
  assert.equal(seen.changeDualWriteOn, 'set off');
  assert.match(seen.afterChangeDualWriteOn, /^noted: every settings document .* but dualWriteDistrictSettings is off/, 'equal again; from a checkout with dual writes off, noted');
  assert.match(seen.afterChangeDualWriteOnReleased, /^ready/, 'and READY judged as the released code, with dual writes on');
  finding('KG16', 'F 24 (where the settings copy belongs)', 'the step the plan does not have (KG9): copy the shared settings to the district',
    'Its place and its check. The copy refuses until the district\'s record is the only one and active, so it comes after step 21; its check is readiness line 4 READY ("every settings document the program copies is there and equal to its source"). But line 4 stays READY only while every change is written to both copies: measured here, one change of the family-messaging setting by the administrator with dualWriteDistrictSettings off made line 4 "differs from its source"; with it on, the next change made them equal again. So the order is the settings design\'s own (the plan document 2026-12-10-district-settings-per-district-design, steps 4 then 5): the server writes both copies (dualWriteDistrictSettings on, in the release of step 22), then the copy, then the check. That covers the two server-written status documents; the seven settings teachers save from the browser need the browser half of step 4, which needs the browser to carry its district (the same gap as KG10/KG12). Until then a teacher\'s save after the copy makes line 4 NOT READY again (from the design; the suite changed a server-written one).');
  saw('F 24 again: settings after the copy', seen);
});

test('G 28: per-district jobs on, once the standing readiness count is zero', async () => {
  const asIs = readiness(A, ['--expect', 'scopeJobWalks=true', '--expect', 'stampNewWrites=true', '--expect', 'requestDistrictFromAccount=true', '--expect', 'issueDistrictClaim=true']);
  S.readinessG28 = asIs;
  switches({ ...G_SWITCHES, scopeJobWalks: true });
  const mark = serverLog.length;
  S.jobsG28 = await jobPass();
  S.refusalsG28 = serverLog.slice(mark).filter((line) => REFUSAL.test(line)).map((line) => line.slice(0, 240));
  // "The standing readiness count": line 11, judged with scopeJobWalks expected on.
  const line11 = asIs.report.lines.find((entry) => entry.number === 11);
  assert.equal(line11.status, 'ready', line11.why);
  // Line 10 ("records no pass walks") is only noted: it is judged when the checkout's own switches are on.
  assert.deepEqual(asIs.report.lines.filter((entry) => entry.number === 10).map((entry) => entry.status), ['noted']);
  assert.deepEqual(Object.entries(S.jobsG28).filter(([, outcome]) => outcome !== 'ran'), []);
  assert.deepEqual(S.refusalsG28, []);
  // What else the report says, run from a checkout whose code has the switches off (as this one): line 5 for each
  // expected switch, and line 6, a staff account that has not signed in since G 26.
  const notReady = asIs.report.lines.filter((entry) => entry.status === 'not ready');
  assert.deepEqual([...new Set(notReady.map((entry) => entry.number))], [5, 6], 'KNOWN GAP KG11: lines 5 (the checkout\'s switches) and 6 (staff without the label); line 3 is ready (KG8 and KG10 closed: the browser carries the district); line 12 is ready (KG20 closed: the probe is no student)');
  finding('KG20', 'D 15, F 24, G 28', '"the readiness report shows no student records" / "every record carries the district" / "the readiness report is clean"',
    `CLOSED (connectors lane, KG20 slice 1). The roster's connection probe (${PROBE}) is counted apart: "backfill grades" is READY before F (${S.probeLines.backfillGrades}); line 12 is READY and names it as left out (${S.probeLines.line12}); the backfill never stamps it, and at G 28 only lines 5 and 6 are not ready.`);
  finding('KG11', 'G 28', '"Release with per-district jobs on, once the standing readiness count has been at zero for a day."',
    'Line 11 ("records stamped in time") is the standing count and reads READY here (judged only with --expect scopeJobWalks=true). Two things the step should say: (1) the readiness report judges the switches of the code it is run from; run from a checkout that is not the release, every --expect reads NOT READY on line 5 ("off in this checkout\'s code"), so it must be run from the released checkout; (2) line 6 counts staff accounts without the district\'s label (here one teacher who has not signed in since G 26). The plan has no step that gives existing accounts the label (scripts/backfill-district-claims.mjs, dry run then --execute); until they sign in again, they have none (see the January step "claim required").');
  // WHY scopeJobWalks IS NOT READY AT THE BREAK (finding J1: the January switch order takes this step out of the
  // break, to its step 4a). The switches' own rule (jobWalksReadiness, which readiness line 9 asks of the checkout it
  // is run from), asked as the release of this step would ask it: the break's switches with scopeJobWalks on, and
  // the browser's switch as the code ships it, which is off until January's step 2. The walked collections' counts
  // are the completeness count's, as line 9 reads them. This process stands the browser's switch in as on, which is
  // why the jobs above ran scoped and found their records; a release at the break would not have it.
  const noneIn = new Map(countAll().report.collections.map((entry) => [entry.collection, entry.none]));
  const unstamped = Object.fromEntries(JOB_WALKED_COLLECTIONS.filter((name) => noneIn.has(name)).map((name) => [name, noneIn.get(name)]));
  const releasedWith = (browser) => jobWalksReadiness({
    switches: { ...DISTRICT_TENANCY, ...G_SWITCHES, scopeJobWalks: true, BROWSER_CARRIES_DISTRICT: browser }, activeDistricts: 1, unstamped,
  });
  assert.equal(BROWSER_CARRIES_DISTRICT, false, 'as shipped, the browser does not carry its district (January\'s step 2 turns it on)');
  const atTheBreak = releasedWith(BROWSER_CARRIES_DISTRICT);
  assert.deepEqual([atTheBreak.ready, atTheBreak.problems.map((problem) => problem.split(':')[0])], [false, ['scopeJobWalks is on, and BROWSER_CARRIES_DISTRICT is off']],
    'J1: at the break the one thing the rule refuses is the browser\'s switch; issueDistrictClaim is on since G 26 and every walked collection is counted at none');
  // At step 4a, with the browser's switch released (step 2), the same rule is ready on the same counts. What is
  // then still not ready is line 6, above: staff without the label until the claims backfill (step 3).
  assert.deepEqual(releasedWith(true), { ready: true, problems: [] });
  saw('G 28', {
    line11: line11.status, notReady: notReady.map((entry) => `${entry.number} ${entry.topic}`), jobs: 'all 14 ran, scoped', refusalsLogged: S.refusalsG28,
    jobWalksRuleAtTheBreak: atTheBreak.problems.map((problem) => problem.split(':')[0]), jobWalksRuleAtStep4a: 'ready',
  });
});

test('G 29: "the readiness report is clean; nothing in the logs is refused that should not be"', async () => {
  const run = readiness(A, ['--expect', 'scopeJobWalks=true']);
  const notReady = run.report.lines.filter((entry) => entry.status === 'not ready').map((entry) => `${entry.number} ${entry.topic}`);
  assert.equal(run.status, 1, 'not clean');
  // Line 6 judges accounts without the label once the walks are scoped, on or expected (the report lane's
  // bd862504f): the teacher who has not signed in since G 26, until the claims backfill (January's step 3).
  assert.deepEqual(notReady, ['5 switch scopeJobWalks (this checkout)', '6 accounts: staff'], 'KNOWN GAP KG11 (KG8 closed in step G): line 5, the checkout\'s switch, and line 6, staff without the label');
  assert.deepEqual(serverLog.filter((line) => REFUSAL.test(line)), [], 'nothing was refused in the whole of step G');
  saw('G 29', { readiness: notReady, refusalsInTheLogs: 0 });
});

test('G 30: the way back, once: each switch off is a release; the class goes on working; new records carry no district again', async () => {
  switches({});
  const classes = await S.teacherG.call('listClasses', {});
  assert.ok(classes.classes.some((entry) => (entry.id ?? entry.classId) === S.gClass), 'the teacher still sees the class');
  const again = await browser('pin-again').call('studentSignIn', { studentId: MADE_UP.pin[0].id, passcode: MADE_UP.pin_ });
  assert.ok(again.token, 'a PIN student still signs in');
  const answer = await S.pinStudents[0].call('ingestStudentSubmissions', { submissions: [envelope({ actionId: 'g-74101-1', questionIndex: 1, response: fieldsResponse('7') })] });
  assert.equal(answer.receipts[0].disposition, 'accepted');
  const made = await S.admin.call('saveClass', { name: 'After the way back', period: '9', teacherOfRecord: TEACHER });
  assert.equal((await data(`classes/${made.classId ?? made.class?.id ?? made.id}`))?.[DISTRICT_FIELD], undefined, 'a new record carries no district again');
  const outcomes = await jobPass();
  assert.deepEqual(Object.entries(outcomes).filter(([, outcome]) => outcome !== 'ran'), []);
  // Forward again, for January.
  switches({ ...G_SWITCHES, scopeJobWalks: true });
  saw('G 30 way back', { teacher: 'served', pinSignIn: 'served', answer: 'accepted', newRecord: 'no district', jobs: 'all 14 ran', forwardAgain: true });
});

/* ---- January -------------------------------------------------------------- */

const loadRules = async (file) => {
  const response = await fetch(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}:securityRules`, {
    method: 'PUT', body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: fs.readFileSync(path.join(repo, file), 'utf8') }] } }),
  });
  assert.equal(response.status, 200, await response.text());
};
const browserRead = (client, docPath) => getDoc(doc(firestoreOf(client), docPath)).then((snapshot) => (snapshot.exists() ? 'read' : 'read (none)'), (error) => `refused (${error.code})`);
/** The server's trigger on an assignment write, as Firestore runs it after the write (it stamps from the owner). */
const assignmentTrigger = async (id) => {
  const written = await db.doc(`assignments/${id}`).get();
  if (written.exists) await fns.absorbSharedStudentControls.run({ params: { assignmentId: id }, data: { before: { exists: false, data: () => undefined }, after: written } });
};
/** The January practice assignment, as the workspace's publish builds it for the made-up class (built once). */
let januaryAssignment = null;
const browserCreateAssignment = async (client, id) => {
  if (!januaryAssignment) {
    januaryAssignment = await publishedAssignment({
      title: 'January practice', classes: [{ classId: S.gClass, ...(await data(`classes/${S.gClass}`)) }], questions: [typedQuestion('Practice question 0', '3')], teacherEmail: TEACHER, teacherUid: S.teacherG.uid,
    });
    await closeShapes();
  }
  const { [DISTRICT_FIELD]: _district, ...asPublished } = januaryAssignment;
  return browserWritesAssignment(client, id, asPublished).then(async () => { await assignmentTrigger(id); return 'written'; }, (error) => `refused (${error.code})`);
};

test('January, week of 12: the two-district security rules', async () => {
  const seen = {};
  await loadRules('firestore.rules.district-draft');
  // Released, as the draft file is: its switch is a document, absent until someone writes it; everything as before.
  seen.flagAbsent = {
    teacherReadsClass: await browserRead(S.teacherG, `classes/${S.gClass}`),
    teacherReadsBrowserAssignment: await browserRead(S.teacherG, `assignments/${G_ASSIGNMENT}`),
    teacherCreatesAssignment: await browserCreateAssignment(S.teacherG, 'jan-before-flag'),
  };
  // The switch: platformFlags/districtTenancy { enforced: true }, by its tool (KG12 (1)), as the January switch order's
  // step 6 runs it: a readiness report judged with the claim expected, then the dry run. This rehearsal gives existing
  // accounts the label on the 19th (the claims tool, below), so here the tool is measured against that order.
  const jan12Readiness = readinessFile(['--expect', 'issueDistrictClaim=true']);
  const jan12Tool = rulesFlagTool(['--district', A, '--readiness', jan12Readiness.file]);
  S.flagToolJan12 = { status: jan12Tool.status, refusals: flagToolRefusals(jan12Tool) };
  // Written here by hand, so the step's measurements below are as before.
  await db.doc('platformFlags/districtTenancy').set({ enforced: true });
  seen.enforced = {
    teacherReadsClass: await browserRead(S.teacherG, `classes/${S.gClass}`),
    teacherReadsOwnBrowserAssignment: await browserRead(S.teacherG, `assignments/${G_ASSIGNMENT}`),
    teacherReadsAssignmentBeforeFlag: await browserRead(S.teacherG, 'assignments/jan-before-flag'),
    teacherCreatesAssignment: await browserCreateAssignment(S.teacherG, 'jan-after-flag'),
    studentReadsOwnRoster: await browserRead(S.pinStudents[0], `grades/${MADE_UP.pin[0].id}`),
    studentReadsAssignment: await browserRead(S.pinStudents[0], `assignments/${G_ASSIGNMENT}`),
    teacherSavesPreference: await browserSavesTopicStyle(S.teacherG, 'module').then(() => 'written', (error) => `refused (${error.code})`),
    openSessionWithoutClaimReadsClass: await browserRead(S.teacher, `classes/${S.gClass}`),
  };
  S.janRules = seen;
  assert.deepEqual(seen, {
    flagAbsent: { teacherReadsClass: 'read', teacherReadsBrowserAssignment: 'read', teacherCreatesAssignment: 'written' },
    enforced: {
      teacherReadsClass: 'read',
      teacherReadsOwnBrowserAssignment: 'read',
      teacherReadsAssignmentBeforeFlag: 'read',
      teacherCreatesAssignment: 'written',
      studentReadsOwnRoster: 'read',
      studentReadsAssignment: 'read',
      teacherSavesPreference: 'written',
      openSessionWithoutClaimReadsClass: 'refused (permission-denied)',
    },
  }, 'KG12 (2) closed: under the enforced rules the browser\'s creates and whole saves carry the caller\'s district and are written; a session without the claim is still refused (KG12 (1) and the claims tool)');
  finding('KG12', 'January, week of 12', '"release the two-district security rules"',
    'Two things. (1) CLOSED (below, "KG12 (1)"). Releasing firestore.rules.district-draft changes nothing by itself: its switch is the document platformFlags/districtTenancy { enforced: true }, now written by scripts/set-district-rules-flag.mjs and step 6 of the January switch order. (2) CLOSED with the browser carrying the district (BROWSER_CARRIES_DISTRICT, on in this process). With the rules enforced, measured on the plan\'s own path: a teacher creates an assignment from the browser and saves a preference, both written, because each carries the caller\'s district (draft rules, recordInCallerDistrict and districtKeyIsCallers); tests/rules/browserCarriesDistrictRules.test.mjs holds the same for all 17 collections. Records already stamped (by the backfill, the server, or the assignment trigger) read as before, to teachers and students. Still: a session opened before G 26 (no claim) is refused even its class, and its writes carry nothing, so every account must carry the claim (scripts/backfill-district-claims.mjs) before the 12th; and the browser\'s release with the switch on comes before the backfill of the collections it rewrites whole (KG8).');
  saw('January 12 rules', seen);
});

test('January, week of 19: the sign-in claim required', async () => {
  // The rules back to the deployed file and the flag off, so this step measures the claim alone.
  await db.doc('platformFlags/districtTenancy').delete();
  await loadRules('firestore.rules');
  switches({ ...G_SWITCHES, scopeJobWalks: true, claimRequired: true });
  const seen = {};
  seen.openSessionWithoutClaim = (await refusalOf(S.teacher.call('listClasses', {}))) ?? 'served';
  seen.teacherWithClaim = (await refusalOf(S.teacherG.call('listClasses', {}))) ?? 'served';
  // The first teacher of the fall, who has not signed in since before the release: a new sign-in.
  // Their account as the fall left it: the teacher role from their fall sign-ins, no district.
  const returningUser = await adminAuth.createUser({ email: SEED_TEACHER, password: PASSWORD, emailVerified: true });
  await adminAuth.setCustomUserClaims(returningUser.uid, { role: 'teacher' });
  const returning = await signInAgain('returning-teacher', SEED_TEACHER).catch((error) => ({ refused: `${error.code}: ${error.message}` }));
  seen.returningTeacherSignsIn = returning.refused ?? { role: returning.claims.role, district: returning.claims[DISTRICT_FIELD] ?? null };
  const pin = await browser('pin-claim-required').call('studentSignIn', { studentId: MADE_UP.pin[1].id, passcode: MADE_UP.pin_ }).then(() => 'served', (error) => `refused (${error.code}: ${error.message})`);
  seen.pinSignIn = pin;
  seen.googleStudent = (await refusalOf(S.googleStudent.call('ingestStudentSubmissions', { submissions: [envelope({ actionId: 'j-google-1', questionIndex: 1, response: fieldsResponse('7') })] }))) ?? 'served';
  // The platform's administrator signs in again (their account as step F left it).
  S.adminAccountBefore19 = (await adminAuth.getUserByEmail(ROOT_ADMIN_EMAIL)).customClaims ?? null;
  S.adminRecordBefore19 = (await data(`teacherDirectory/${ROOT_ADMIN_EMAIL}`))?.[DISTRICT_FIELD] ?? null;
  const administrator = await signInAgain('admin-19', ROOT_ADMIN_EMAIL).catch((error) => ({ refused: `${error.code}: ${error.message}` }));
  seen.administratorSignsInAgain = administrator.refused ?? { role: administrator.claims.role, district: administrator.claims[DISTRICT_FIELD] ?? null };
  // A new teacher, added in January by the administrator, signs in for the first time (an account with no role yet).
  await S.admin.call('setTeacherAccess', { email: 'new.teacher@fall-district.test', active: true });
  // The seeds' staff records (realShapes.mjs teacherRecord) are this callable's literal: pinned against what it wrote.
  assert.deepEqual(shapeOf(teacherRecord('x@y.test', { at: new Date(), by: 'u' })), shapeOf(await data('teacherDirectory/new.teacher@fall-district.test')), 'a staff record as setTeacherAccess writes one');
  const newTeacher = await signedIn({ label: 'new-teacher', email: 'new.teacher@fall-district.test' }).catch((error) => ({ refused: `${error.code}: ${error.message}` }));
  seen.newTeacherFirstSignIn = newTeacher.refused ?? { role: newTeacher.claims.role ?? null, district: newTeacher.claims[DISTRICT_FIELD] ?? null };
  // A new student, added to the class, whose first Google sign-in links with the class code.
  await S.admin.call('createStudentAccount', { studentId: '74104', firstName: 'Lio', lastName: 'Practice', classId: S.gClass });
  const newStudent = await signedIn({ label: 'new-google-student', email: 'lio.practice@student.fall-district.test' }).catch((error) => ({ refused: `${error.code}: ${error.message}` }));
  seen.newGoogleStudentFirstSignIn = newStudent.refused ?? newStudent.role;
  seen.newGoogleStudentLinks = newStudent.refused ? 'not reached' : ((await refusalOf(newStudent.call('linkGoogleAccount', { studentId: '74104', classCode: S.joinCode }))) ?? 'linked');
  // Linked, its next sign-in carries the claims the link issued: "awaiting its district" settled to the roster row's.
  if (seen.newGoogleStudentLinks === 'linked') {
    const linkedStudent = await signInAgain('new-google-student-2', 'lio.practice@student.fall-district.test');
    seen.newGoogleStudentAfterLink = { role: linkedStudent.claims.role ?? null, studentId: linkedStudent.claims.studentId ?? null, district: linkedStudent.claims[DISTRICT_FIELD] ?? null };
  }
  // A new PIN student's first sign-in: the class code and a chosen PIN.
  await S.admin.call('createStudentAccount', { studentId: '74105', firstName: 'Mire', lastName: 'Practice', classId: S.gClass });
  seen.newPinStudentFirstSignIn = await browser('new-pin-student').call('studentSignIn', { studentId: '74105', passcode: MADE_UP.pin_, classCode: S.joinCode })
    .then((answer) => (answer.token ? 'served' : JSON.stringify(answer)), (error) => `refused (${error.code}: ${error.message})`);
  // MEASURED (finding A2, the audit's ask): the sign-in's write of a staff record that names no district, with the
  // claim not required and then required. The teacher's record is stood in as one a backfill missed; the teacher's
  // token carries the district since G 26. Not required: the sign-in is served and the record is left as it is,
  // since its district would be decided by its own absence (the two-district rehearsal's step 2b measures that with
  // stamping alone). Required: the sign-in is refused before anything is written, so the record is not stamped
  // there either: a staff record without a district is stamped by the typed backfill, never by a sign-in.
  const staffPath = `teacherDirectory/${TEACHER}`;
  const staffSignIn = async (label) => {
    const withoutDistrict = { ...(await data(staffPath)) };
    delete withoutDistrict[DISTRICT_FIELD];
    await db.doc(staffPath).set(withoutDistrict);
    const again = await signInAgain(label, TEACHER).catch((error) => ({ refused: `${error.code}: ${error.message}` }));
    return { signIn: again.refused ?? { district: again.claims[DISTRICT_FIELD] ?? null }, record: (await data(staffPath))[DISTRICT_FIELD] ?? null };
  };
  assert.equal((await data(staffPath))[DISTRICT_FIELD], A, 'the staff record, backfilled at F 23');
  switches({ ...G_SWITCHES, scopeJobWalks: true });
  seen.staffRecordWithoutDistrictClaimNotRequired = await staffSignIn('teacher-a2-off');
  switches({ ...G_SWITCHES, scopeJobWalks: true, claimRequired: true });
  seen.staffRecordWithoutDistrictClaimRequired = await staffSignIn('teacher-a2-on');
  // The record as the backfill left it, for the steps that follow.
  await db.doc(staffPath).set({ ...(await data(staffPath)), [DISTRICT_FIELD]: A });
  S.claimRequired = seen;
  assert.deepEqual(seen, {
    openSessionWithoutClaim: 'served', teacherWithClaim: 'served', returningTeacherSignsIn: { role: 'teacher', district: A }, pinSignIn: 'served', googleStudent: 'served',
    // A2: the same sign-in, the same record without a district: served and left as it is with the claim not required; refused, nothing written, with it required.
    staffRecordWithoutDistrictClaimNotRequired: { signIn: { district: A }, record: null },
    staffRecordWithoutDistrictClaimRequired: { signIn: 'functions/permission-denied: This account is not assigned to a district.', record: null },
    // KG14 closed: a first sign-in is settled from the caller's own staff record or roster row.
    newTeacherFirstSignIn: { role: 'teacher', district: A },
    newGoogleStudentFirstSignIn: { role: null, needsLink: true, email: 'lio.practice@student.fall-district.test' },
    newGoogleStudentLinks: 'linked',
    newGoogleStudentAfterLink: { role: 'student', studentId: '74104', district: A },
    newPinStudentFirstSignIn: seen.newPinStudentFirstSignIn,
    // KG13 closed: the administrator's staff record is read at sign-in.
    administratorSignsInAgain: { role: 'teacher', district: A },
  }, 'KG13 (the administrator) and KG14 (first sign-ins), closed');
  assert.deepEqual([S.adminAccountBefore19, S.adminRecordBefore19], [{ role: 'teacher', admin: true, rootAdmin: true }, A], 'the administrator\'s account has its role, no district; its staff record carries the district');
  // The step the plan does not have: the claims tool gives every existing account with a role its district's label.
  const claimsTool = (execute) => {
    const out = newOut('claims');
    const run = tool('scripts/backfill-district-claims.mjs', execute
      ? ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', A, '--operator', 'Rehearsal Operator', '--out', out, '--i-understand-this-writes', '--pause-ms', '0']
      : ['--project', PROJECT, '--district', A], { [EMULATOR_CLAIMS_VARIABLE]: 'on' });
    const reportFile = path.join(out, CLAIMS_REPORT_FILE);
    return { ...run, report: fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : null };
  };
  const dryClaims = claimsTool(false);
  assert.equal(dryClaims.status, 0, dryClaims.stderr);
  const claims = claimsTool(true);
  assert.equal(claims.status, 0, `${claims.stdout}\n${claims.stderr}`);
  S.claimsCounters = claims.report.counters;
  // After the tool the administrator's account carries the district, and a fresh session's token does; the sign-in's
  // own call (resolveSignedInRole, which the app makes after every sign-in) is served too (KG13 closed), as are the others.
  assert.equal((await adminAuth.getUserByEmail(ROOT_ADMIN_EMAIL)).customClaims[DISTRICT_FIELD], A);
  S.admin = browser('admin-after-tool');
  const adminCredential = await throughSignInService(() => signInWithEmailAndPassword(S.admin.auth, ROOT_ADMIN_EMAIL, PASSWORD));
  S.admin.uid = adminCredential.user.uid;
  assert.equal((await adminCredential.user.getIdTokenResult()).claims[DISTRICT_FIELD], A, 'the session carries the district');
  assert.equal(await refusalOf(S.admin.call('resolveSignedInRole', {})), null, 'KG13 closed: the administrator is served at sign-in under claim required');
  assert.equal(await refusalOf(S.admin.call('listClasses', {})), null);
  const newTeacherAfter = await signInAgain('new-teacher-after-tool', 'new.teacher@fall-district.test').catch((error) => `${error.code}: ${error.message}`);
  assert.equal(newTeacherAfter.claims?.[DISTRICT_FIELD], A, 'KG14 closed: the teacher of the first sign-in signs in again, carrying the district');
  finding('KG13', 'January, week of 19', '"make the sign-in claim required" (the administrator)',
    `Closed (export-purge lane, 2026-12-13): resolveSignedInRole reads the root administrator's staff record like any teacher's, so with claimRequired on the claims it writes carry the district that record names. Measured: the administrator signs in again (${JSON.stringify(seen.administratorSignsInAgain)}), and after the claims tool (${JSON.stringify(S.claimsCounters)}) the sign-in's own call is served. Separately, the claims tool (\`node scripts/backfill-district-claims.mjs\`, dry run then --execute) is a step the plan does not have; it labels every existing account with a role, which the enforced rules of the 12th need.`);
  finding('KG14', 'January, week of 19', '"make the sign-in claim required" (first sign-ins)',
    `Closed (export-purge lane, 2026-12-13): with requestDistrictFromAccount on, resolveSignedInRole and linkGoogleAccount (only these two) leave a sign-in with no district and no role "awaiting its district", which stamps nothing until it is settled from the caller's own staff record or the roster row the link names. Measured: a teacher the administrator added in January (${JSON.stringify(seen.newTeacherFirstSignIn)}); a new Google student is asked to link, links with the class code (${seen.newGoogleStudentLinks}) and signs in again carrying ${JSON.stringify(seen.newGoogleStudentAfterLink)}; a new PIN student's first sign-in: ${seen.newPinStudentFirstSignIn}. Accounts that exist keep working as before.`);
  saw('January 19 claim required', { ...seen, claimsTool: S.claimsCounters });
});

/**
 * A callable, as the browser calls it: its answer, or { refused }. An "internal" refusal hides the server's reason
 * from the browser; the functions' log is read for it.
 */
const attempt = async (client, name, payload, retried = false) => {
  const mark = serverLog.length;
  // The browser's own token first, through the sign-in service's retry: a closed idle connection there is otherwise
  // reported by the functions client as "internal" before any request is sent.
  if (client.auth?.currentUser) await throughSignInService(() => client.auth.currentUser.getIdToken());
  try {
    return await client.call(name, payload);
  } catch (error) {
    if (error.code !== 'functions/internal') return { refused: `${error.code}: ${error.message}` };
    const logged = serverLog.slice(mark).map((line) => { try { return JSON.parse(line); } catch { return null; } })
      .find((entry) => entry?.message?.startsWith?.('Unhandled error'));
    // The server logs every unhandled error. None logged: the request never ran (the browser's connection to this
    // process's functions host was closed while idle), and it is sent once more. Logged: the server's reason.
    if (!logged && !retried) return attempt(client, name, payload, true);
    return { refused: `functions/internal (the server's reason, which the browser does not see: ${String(logged?.message ?? 'not logged').slice(0, 200)})` };
  }
};
const B = 'rehearsal-district-b';
const B_PEOPLE = Object.freeze({ teacher: 'teacher.b@district-b.test', class: 'b-class-1', student: '82001', googleStudent: { id: '82002', email: 'student.b@student.district-b.test' } });

test('January, late: a second district: its record, a made-up roster; its teacher and its PIN student sign in carrying B; what B reaches of A', async () => {
  const seen = {};
  // Its record, from a profile file (B is not in the program's own list), dry run then for real.
  const profile = buildDistrictProfile(B, { name: 'Rehearsal District B', shortName: 'District B', state: 'TX' });
  const profileFile = path.join(newOut('profile-b'), 'profile.json');
  fs.mkdirSync(path.dirname(profileFile), { recursive: true });
  fs.writeFileSync(profileFile, JSON.stringify({ id: B, name: profile.name, shortName: profile.shortName, state: profile.state }, null, 2));
  const dry = tool('scripts/write-district-record.mjs', ['--profile', profileFile, '--project', PROJECT]);
  assert.equal(dry.status, 0, dry.stderr);
  seen.dryRunSaysInert = /INERT[\s\S]*knownDistrictsFromRecords/.test(dry.stdout);
  const fingerprint = new RegExp(`PLAN FINGERPRINT for project ${PROJECT}: ([0-9a-f]{16})`).exec(dry.stdout)[1];
  const writeB = (extra = []) => tool('scripts/write-district-record.mjs', ['--profile', profileFile, '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--plan', fingerprint,
    '--operator', 'Rehearsal Operator', '--out', newOut('record-b-receipt'), ...extra]);
  const count = countAll();
  seen.completeAtLateJanuary = count.status === 0;
  seen.withoutDistrict = count.report.collections.filter((entry) => entry.none > 0).map((entry) => `${entry.collection} ${entry.none}`);
  const refused = writeB(['--completeness', count.file]);
  seen.recordWithThatCount = refused.status === 0 ? 'written' : `refused: ${(refused.stderr.match(/Records without a district remain[^\n]*/) ?? [refused.stderr.split('\n').filter(Boolean).at(-1)])[0].slice(0, 160)}`;
  // What an operator does next: each of those collections backfilled again, counted, and the record written.
  for (const entry of count.report.collections.filter((item) => item.none > 0)) {
    const run = backfill(entry.collection, { browserCarries: entry.collection === 'teacherPreferences' });
    assert.equal(run.status, 0, `${entry.collection}\n${run.stderr}`);
  }
  const complete = countAll();
  assert.equal(complete.status, 0, complete.stdout);
  const written = writeB(['--completeness', complete.file]);
  assert.equal(written.status, 0, `${written.stdout}\n${written.stderr}`);
  seen.recordAfterBackfillingAgain = 'written';

  // B's made-up roster. The administrator's own tools first, as an administrator adds a teacher and a class.
  const access = await attempt(S.admin, 'setTeacherAccess', { email: B_PEOPLE.teacher, active: true });
  const viaTools = await attempt(S.admin, 'saveClass', { name: 'District B Algebra', period: '1', teacherOfRecord: B_PEOPLE.teacher });
  const toolClass = viaTools.classId ?? viaTools.class?.id ?? viaTools.id;
  seen.rosterViaAdministratorTools = {
    teacher: access.refused ?? (await data(`teacherDirectory/${B_PEOPLE.teacher}`))?.[DISTRICT_FIELD] ?? null,
    class: viaTools.refused ?? (await data(`classes/${toolClass}`))?.[DISTRICT_FIELD] ?? null,
  };
  if (toolClass) await db.doc(`classes/${toolClass}`).delete();
  // Written as a rostering connector would write it, carrying B (no tool writes a roster: report-roster-file.mjs only reads).
  const batch = db.batch();
  // The records are the app's own shapes (realShapes.mjs: setTeacherAccess, saveClass, createStudentAccount), each with B.
  const bAt = new Date();
  const bClass = { classId: B_PEOPLE.class, ...classRecord({ name: 'District B Algebra', course: 'algebra1', courseLevel: 'standard', period: '1', teacherOfRecord: B_PEOPLE.teacher }, { at: bAt, by: 'connector-b' }) };
  batch.set(db.doc(`teacherDirectory/${B_PEOPLE.teacher}`), { ...teacherRecord(B_PEOPLE.teacher, { at: bAt, by: 'connector-b' }), [DISTRICT_FIELD]: B });
  batch.set(db.doc(`classes/${B_PEOPLE.class}`), { ...classRecord(bClass, { at: bAt, by: 'connector-b' }), [DISTRICT_FIELD]: B });
  for (const id of [B_PEOPLE.student, B_PEOPLE.googleStudent.id]) {
    batch.set(db.doc(`grades/${id}`), { ...rosterRow({ studentId: id, firstName: 'Bea', lastName: `Example${id}`, klass: bClass }, { at: bAt, by: 'connector-b', byEmail: 'connector@district-b.test' }), [DISTRICT_FIELD]: B });
  }
  await batch.commit();
  await adminAuth.createUser({ email: B_PEOPLE.teacher, password: PASSWORD, emailVerified: true });

  // B's teacher signs in: as January left the switches (claim required), then with the server knowing B from its
  // record, then with the claim not required as well.
  const signIn = () => signInAgain(`teacher-b-${outCount += 1}`, B_PEOPLE.teacher).then((client) => ({ client, claims: { role: client.claims.role ?? null, district: client.claims[DISTRICT_FIELD] ?? null } }), (error) => ({ refused: `${error.code}: ${error.message}` }));
  seen.bTeacherAsJanuaryLeftIt = (await signIn()).refused ?? 'served';
  switches({ ...G_SWITCHES, scopeJobWalks: true, claimRequired: true, knownDistrictsFromRecords: true });
  const bTeacherKnown = await signIn();
  seen.bTeacherWithBKnown = bTeacherKnown.refused ?? bTeacherKnown.claims;
  switches({ ...G_SWITCHES, scopeJobWalks: true, knownDistrictsFromRecords: true });
  const bTeacher = await signIn();
  seen.bTeacherWithBKnownClaimNotRequired = bTeacher.refused ?? bTeacher.claims;
  S.bTeacher = bTeacher.client ?? null;
  // B's PIN student: a class code for B's class (issued by the administrator), then the first sign-in.
  const issued = await attempt(S.admin, 'issueClassJoinCode', { classId: B_PEOPLE.class });
  const code = issued.refused ? issued : (issued.code ?? issued.joinCode);
  seen.bJoinCode = code?.refused ?? 'issued';
  if (!code?.refused) {
    const client = browser('pin-b');
    const answer = await client.call('studentSignIn', { studentId: B_PEOPLE.student, passcode: MADE_UP.pin_, classCode: code }).catch((error) => ({ refused: `${error.code}: ${error.message}` }));
    if (answer.refused) seen.bPinStudent = answer.refused;
    else {
      const credential = await signInWithCustomToken(client.auth, answer.token);
      const claims = (await credential.user.getIdTokenResult()).claims;
      seen.bPinStudent = { role: claims.role, district: claims[DISTRICT_FIELD] ?? null };
      S.bPinStudent = client;
    }
  }
  // What B can reach of A: the enforced two-district rules, and the callables.
  await loadRules('firestore.rules.district-draft');
  // The flag by its tool, now that every account carries the label (the claims tool ran on the 19th): the draft rules are
  // deployed first (above), then the flag, as the tool cannot see which rules are deployed (the audit's caveat).
  // With two district records the tool needs a readiness report for each (the January page, step 6).
  const lateReadiness = readinessFile(['--expect', 'issueDistrictClaim=true']);
  const lateReadinessB = readinessFile(['--expect', 'issueDistrictClaim=true'], B);
  const linesForB = (lateReadinessB.run.report?.lines ?? []).filter((entry) => [1, 3, 6].includes(entry.number));
  seen.readinessForB = { lines: linesForB.length, notReady: linesForB.filter((entry) => entry.status !== 'ready').map((entry) => `${entry.number} ${entry.topic}: ${entry.status}`) };
  const flagDry = rulesFlagTool(['--district', A, '--readiness', lateReadiness.file, '--readiness', lateReadinessB.file]);
  const flagPlan = /PLAN FINGERPRINT: (\S+)/.exec(flagDry.stdout)?.[1] ?? null;
  S.flagReceiptOut = newOut('rules-flag');
  const flagOn = flagPlan ? rulesFlagTool(['--district', A, '--readiness', lateReadiness.file, '--readiness', lateReadinessB.file, '--execute', '--confirm-project', PROJECT, '--plan', flagPlan,
    '--operator', 'Rehearsal Operator', '--out', S.flagReceiptOut, '--i-understand-this-writes']) : null;
  seen.flagTool = {
    dryRun: flagDry.status === 0 ? 'planned' : `refused: ${flagToolRefusals(flagDry).join(' | ')}`,
    executed: flagOn ? (flagOn.status === 0 ? 'turned on' : `failed: ${flagOn.stderr.trim().slice(0, 200)}`) : 'not run',
    flag: (await data('platformFlags/districtTenancy')) ?? null,
  };
  // B's teacher: a session the server cannot issue today (above), its claims set by hand as enforcement would see them.
  const bTeacherSession = await signedIn({ label: 'teacher-b-claimed', email: 'teacher.b2@district-b.test', claims: { role: 'teacher', [DISTRICT_FIELD]: B } });
  await db.doc('teacherDirectory/teacher.b2@district-b.test').set({ ...teacherRecord('teacher.b2@district-b.test', { at: new Date(), by: 'connector-b' }), [DISTRICT_FIELD]: B });
  const fallAssignment = 'fall-assign-slope';
  seen.isolation = {
    bPinStudent: S.bPinStudent ? {
      ownRosterRow: await browserRead(S.bPinStudent, `grades/${B_PEOPLE.student}`),
      aRosterRow: await browserRead(S.bPinStudent, `grades/${MADE_UP.pin[0].id}`),
      aClass: await browserRead(S.bPinStudent, `classes/${S.gClass}`),
      aAssignment: await browserRead(S.bPinStudent, `assignments/${fallAssignment}`),
    } : 'no session',
    bTeacher: {
      ownClass: await browserRead(bTeacherSession, `classes/${B_PEOPLE.class}`),
      aClass: await browserRead(bTeacherSession, `classes/${S.gClass}`),
      aRosterRow: await browserRead(bTeacherSession, `grades/${MADE_UP.pin[0].id}`),
      aAssignment: await browserRead(bTeacherSession, `assignments/${fallAssignment}`),
      aAnswerKey: await browserRead(bTeacherSession, `assignmentKeys/${fallAssignment}`),
      listClasses: await attempt(bTeacherSession, 'listClasses', {}).then((answer) => (answer.refused ? answer.refused : (answer.classes ?? []).map((entry) => entry.id ?? entry.classId).sort())),
    },
    aTeacher: {
      ownClass: await browserRead(S.teacherG, `classes/${S.gClass}`),
      bClass: await browserRead(S.teacherG, `classes/${B_PEOPLE.class}`),
    },
  };
  S.secondDistrict = seen;
  // Its record: refused while any record has no district; the browser's records of steps G and January are such.
  assert.equal(seen.dryRunSaysInert, true);
  assert.equal(seen.completeAtLateJanuary, false);
  assert.deepEqual(seen.withoutDistrict, ['adminAuditLog 1', 'classes 1', 'studentSubmissionReceipts 1'], 'KNOWN GAP KG15 (1): records without a district hold up the second district\'s record');
  assert.match(seen.recordWithThatCount, /^refused: Records without a district remain/);
  assert.equal(seen.recordAfterBackfillingAgain, 'written');
  // Its roster: the administrator's tools put B's people in A.
  assert.deepEqual(seen.rosterViaAdministratorTools, { teacher: A, class: A });
  // Its teacher signs in once the server knows B (KG14's first sign-in, settled from their staff record), with the
  // claim required or not, carrying B; before that, refused. Its PIN student signs in, carrying B.
  assert.deepEqual([seen.bTeacherAsJanuaryLeftIt, seen.bTeacherWithBKnown, seen.bTeacherWithBKnownClaimNotRequired], [
    'functions/permission-denied: This account is not assigned to a district.',
    { role: 'teacher', district: B },
    { role: 'teacher', district: B },
  ], 'KG15 (4) closed by KG14: a second district\'s teacher signs in once B is known');
  assert.equal(seen.bJoinCode, 'issued');
  assert.deepEqual(seen.bPinStudent, { role: 'student', district: B });
  // What B reaches of A: nothing through the browser under the enforced rules, and nothing through listClasses (finding 4a closed).
  assert.deepEqual(seen.isolation.bPinStudent, { ownRosterRow: 'read', aRosterRow: 'refused (permission-denied)', aClass: 'refused (permission-denied)', aAssignment: 'refused (permission-denied)' });
  assert.deepEqual(Object.fromEntries(Object.entries(seen.isolation.bTeacher).filter(([name]) => name !== 'listClasses')), {
    ownClass: 'read', aClass: 'refused (permission-denied)', aRosterRow: 'refused (permission-denied)', aAssignment: 'refused (permission-denied)', aAnswerKey: 'refused (permission-denied)',
  });
  assert.deepEqual(seen.isolation.aTeacher, { ownClass: 'read', bClass: 'refused (permission-denied)' });
  const leaked = seen.isolation.bTeacher.listClasses.filter((id) => id !== B_PEOPLE.class);
  // Finding 4a closed: with one district per request, listClasses lists B's teacher B's classes only.
  assert.deepEqual(seen.isolation.bTeacher.listClasses, [B_PEOPLE.class], 'KG15 (5) / finding 4a closed: listClasses gives B\'s teacher B\'s class only');
  finding('KG15', 'January, late', '"write a second district\'s record, import a made-up roster, one test teacher and one test student sign in. That is when a second district can safely sign in."',
    `Five things, in the order met. (1) The record is refused while any record of the database has no district (${seen.withoutDistrict.join(', ')}): here three records made while step G 30's way back had the switches off (the teacher's saved preference no longer: KG8 closed). Every such record must be stamped first: here each collection was backfilled again, and then it was written. (2) The dry run says the record is INERT: the server knows B only with knownDistrictsFromRecords on, a switch the plan never names. (3) No tool imports a roster (scripts/report-roster-file.mjs only reads); the administrator's own tools put B's teacher and class in district A. B's people were written here as a rostering connector would, carrying B. (4) B's teacher signs in once the server knows B (knownDistrictsFromRecords on), with the claim required or not, carrying B: closed by KG14's first sign-in (export-purge lane, 2026-12-13); before B is known, "This account is not assigned to a district.". B's PIN student signs in, carrying B. (5) "Sees nothing of the first": true through the browser under the enforced two-district rules (B's student and a B teacher session made by hand are refused A's roster row, class, assignment and answer key; A's teacher is refused B's class), and now of listClasses too, which lists B's teacher B's class only (${leaked.length} of A's; finding 4a, closed by the export-purge lane, 2026-12-13). What remains of KG15 is (1) to (3).`);
  saw('January late, second district', seen);
});

/* ---------- January, late: Live Challenge in the second district (RL1 to RL3), and the role-wide lists (RL4) ---------- */

const mathPath = requireFunctions('./lib/mathPath.js');
const LC_STANDARD = 'BRKSUITE1';
const LC_SUFFIX = '--break-suite';
const lcSettings = Object.freeze({ courseId: 'algebra1', standardCode: LC_STANDARD, questionStyle: 'noTools', roundCount: 3, roundSeconds: 120, secondChanceMode: 'off' });
const roomOf = async (roomId) => (await db.doc(`liveChallengeRooms/${roomId}`).get()).data() || {};
const millisOf = (value) => value?.toMillis?.() ?? null;
/** A bank of choice questions only this suite draws (its own standard), as the Live Challenge suite makes one. */
const seedLiveChallengeBank = async () => {
  const challenge = await import(path.join(repo, 'functions/shared/liveChallenge.mjs'));
  const bank = [];
  const folder = path.join(repo, 'functions/seeds/pathQuestionBank');
  for (const file of fs.readdirSync(folder).filter((name) => name.endsWith('.json'))) {
    const parsed = JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8'));
    for (const item of (Array.isArray(parsed) ? parsed : (parsed.documents || []))) {
      if (String(item.courseId || 'algebra1') !== 'algebra1' || !Array.isArray(item.alignmentKeys) || !item.alignmentKeys.length) continue;
      const instantiated = await mathPath.instantiateQuestion(item, `brk-probe|${item.id}`);
      if (!instantiated?.question || !challenge.liveChallengeEligible(instantiated.question) || !mathPath.isChoiceOnlyPathQuestion(instantiated.question)) continue;
      if ((await mathPath.buildIssuePlan(instantiated.question)).issuable) bank.push(item);
      if (bank.length >= 4) break;
    }
    if (bank.length >= 4) break;
  }
  assert.ok(bank.length >= 3, 'the seed bank holds at least three gradable choice questions');
  // Stored as the bank's seed import stores an item (realShapes.mjs pathBankRecord: the Path compiler's document).
  const seededAt = new Date();
  await Promise.all(bank.map((item) => db.doc(`pathQuestionBank/${item.id}${LC_SUFFIX}`)
    .set(pathBankRecord({ ...item, id: `${item.id}${LC_SUFFIX}`, courseId: 'algebra1', active: true, alignmentKeys: [...item.alignmentKeys, `texas:${LC_STANDARD}`] }, seededAt))));
};
/** The server's own answer key for the open round, regenerated as submit does. */
const lcAnswer = async (roomId, roundIndex, correct) => {
  const state = (await db.doc(`liveChallengePrivate/${roomId}`).get()).data();
  const questionId = state.questionIds[roundIndex];
  const authored = state.roundQuestions?.[roundIndex] || (await db.doc(`pathQuestionBank/${questionId}`).get()).data();
  const instantiated = await mathPath.instantiateQuestion(authored, `challenge|${roomId}|${roundIndex}|${questionId}`);
  const plan = await mathPath.buildIssuePlan(instantiated.question);
  return { responses: Object.fromEntries(plan.privateGrading.fields.map((field) => [field.id, correct ? field.expected : '__not-an-answer__'])) };
};
/** One round: the student answers once it has started, the host closes it. Through the browsers, as the screens call. */
const lcRound = async (host, student, roomId, correct) => {
  const opened = await roomOf(roomId);
  const delay = Math.max(0, (millisOf(opened.startsAt) || 0) - Date.now() + 25);
  if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
  const room = await roomOf(roomId);
  await student.call('submitLiveChallengeResponse', {
    roomId, roundIndex: room.currentRound, roundVersion: room.roundVersion, roundToken: room.roundToken,
    submissionId: `${roomId}-${room.currentRound}`, humanElapsedMs: 2_000, responsePayload: await lcAnswer(roomId, room.currentRound, correct),
  });
  const after = await roomOf(roomId);
  await host.call('closeLiveChallengeRound', { roomId, expectedRoundIndex: after.currentRound, expectedRoundVersion: after.roundVersion });
};
/** Each top-level record's district, by path, of those that a step added or changed. */
const districtsOfChanged = (before, after) => {
  const changed = differences(before, after);
  return Object.fromEntries([...changed.added, ...changed.changed].filter(TOP_LEVEL).map((docPath) => [docPath, after[docPath]?.[DISTRICT_FIELD] ?? null]));
};

test('January, late, RL1: a whole Live Challenge game in district B, through the callables, with B\'s teacher and B\'s PIN student', async () => {
  assert.ok(S.bTeacher && S.bPinStudent, 'B\'s teacher and PIN student are signed in (above)');
  await seedLiveChallengeBank();
  const before = await everything();
  const { roomId } = await S.bTeacher.call('createLiveChallenge', { classId: B_PEOPLE.class, ...lcSettings });
  await S.bPinStudent.call('joinLiveChallenge', { roomId });
  await S.bTeacher.call('startLiveChallenge', { roomId });
  for (const [index, correct] of [true, false, true].entries()) {
    if (index) {
      const room = await roomOf(roomId);
      await S.bTeacher.call('advanceLiveChallenge', { roomId, expectedRoundIndex: room.currentRound, expectedRoundVersion: room.roundVersion });
    }
    await lcRound(S.bTeacher, S.bPinStudent, roomId, correct);
  }
  await S.bTeacher.call('finishLiveChallenge', { roomId });
  const recap = await S.bPinStudent.call('getLiveChallengeMatchRecap', { roomId });
  const after = await everything();
  const changed = districtsOfChanged(before, after);
  S.rl1 = {
    status: (await roomOf(roomId)).status,
    recapCorrect: recap.self?.correctCount ?? null,
    gameRecords: ['liveChallengeRooms', 'liveChallengeMatchResults', 'liveChallengeReports'].filter((name) => Object.hasOwn(changed, `${name}/${roomId}`)),
    notB: Object.entries(changed).filter(([, district]) => district !== B).map(([docPath, district]) => `${docPath} (${district})`),
    aChanged: Object.entries(changed).filter(([, district]) => district === A).map(([docPath]) => docPath),
    removed: differences(before, after).removed.filter(TOP_LEVEL),
  };
  S.rl1Room = roomId;
  assert.deepEqual(S.rl1, {
    status: 'finished', recapCorrect: 2, gameRecords: ['liveChallengeRooms', 'liveChallengeMatchResults', 'liveChallengeReports'], notB: [], aChanged: [], removed: [],
  }, 'RL1: B\'s game is played to the end; every top-level record it added or changed carries B; nothing of A\'s changed');
  saw('January late RL1: Live Challenge in B', { ...S.rl1, recordsWritten: Object.keys(changed).length });
});

test('January, late, RL2: the administrator signed in for district B cannot control A\'s room or launch for A\'s class (requestDistrictFromAccount on)', async () => {
  const { roomId: roomA } = await S.teacherG.call('createLiveChallenge', { classId: S.gClass, ...lcSettings });
  // The administrator's account, as an administrator signed in for district B carries it (decision 40); put back after.
  const adminUser = await adminAuth.getUserByEmail(ROOT_ADMIN_EMAIL);
  const claimsBefore = adminUser.customClaims ?? null;
  await adminAuth.setCustomUserClaims(adminUser.uid, { ...claimsBefore, [DISTRICT_FIELD]: B });
  const adminForB = browser('admin-for-b');
  await throughSignInService(() => signInWithEmailAndPassword(adminForB.auth, ROOT_ADMIN_EMAIL, PASSWORD));
  const tokenDistrict = (await throughSignInService(() => adminForB.auth.currentUser.getIdTokenResult())).claims[DISTRICT_FIELD];
  const before = await everything();
  const refusals = {};
  for (const name of ['getLiveChallengeHostRoster', 'cancelLiveChallenge']) {
    const answer = await attempt(adminForB, name, { roomId: roomA });
    refusals[name] = answer.refused ? answer.refused.split(':')[0] : 'accepted';
  }
  const launch = await attempt(adminForB, 'createLiveChallenge', { classId: S.gClass, ...lcSettings });
  refusals.launchForAClass = launch.refused ? launch.refused.split(':')[0] : 'accepted';
  const aRecordsChanged = Object.entries(districtsOfChanged(before, await everything())).filter(([, district]) => district === A).map(([docPath]) => docPath);
  await adminAuth.setCustomUserClaims(adminUser.uid, claimsBefore);
  S.rl2 = { tokenDistrict, switchOn: true, refusals, roomAStatus: (await roomOf(roomA)).status, aRecordsChanged };
  await S.teacherG.call('cancelLiveChallenge', { roomId: roomA });
  assert.deepEqual(S.rl2, {
    tokenDistrict: B, switchOn: true,
    refusals: { getLiveChallengeHostRoster: 'functions/permission-denied', cancelLiveChallenge: 'functions/permission-denied', launchForAClass: 'functions/permission-denied' },
    roomAStatus: 'lobby', aRecordsChanged: [],
  }, 'RL2: under requestDistrictFromAccount (on in this step), the administrator signed in for B is refused A\'s room and a launch for A\'s class, and A\'s records are unchanged');
  saw('January late RL2: the administrator for B against A\'s game', S.rl2);
});

test('January, late, RL3: closeOverdueLiveChallengeRounds with the step\'s switches closes B\'s overdue round, and nothing of A\'s', async () => {
  const { roomId } = await S.bTeacher.call('createLiveChallenge', { classId: B_PEOPLE.class, ...lcSettings });
  await S.bPinStudent.call('joinLiveChallenge', { roomId });
  await S.bTeacher.call('startLiveChallenge', { roomId });
  // The round is overdue: its deadline passed beyond the grace, and the sweep is due (as a host who closed the tab leaves it).
  const nowMs = Date.now();
  await db.doc(`liveChallengeRooms/${roomId}`).update({ endsAt: new Date(nowMs - 60_000) });
  await db.doc(`liveChallengePrivate/${roomId}`).update({ serverSweepDueAt: new Date(nowMs - 60_000) });
  const roomBefore = await roomOf(roomId);
  const before = await everything();
  const ran = await fns.closeOverdueLiveChallengeRounds.run({ scheduleTime: new Date().toISOString() }).then(() => 'ran', (error) => `failed: ${String(error?.message ?? error).slice(0, 160)}`);
  const roomAfter = await roomOf(roomId);
  const changed = districtsOfChanged(before, await everything());
  S.rl3 = {
    ran, roundBefore: roomBefore.roundState, roundAfter: roomAfter.roundState,
    notB: Object.entries(changed).filter(([, district]) => district !== B).map(([docPath, district]) => `${docPath} (${district})`),
  };
  await S.bTeacher.call('cancelLiveChallenge', { roomId }).catch(() => null);
  assert.deepEqual(S.rl3, { ran: 'ran', roundBefore: 'open', roundAfter: 'closed', notB: [] },
    'RL3: with knownDistrictsFromRecords on the job lists B (its active record) and, with scopeJobWalks on, B\'s own pass closes B\'s overdue round; nothing of A\'s is written');
  saw('January late RL3: the overdue round in B', S.rl3);
});

test('January, late, RL4: under the enforced rules, the role-wide lists ask by district only with QUERIES_ASK_BY_DISTRICT on', async () => {
  // Rows 1-5 as App.jsx and useAssignmentListeners.js build them; rows 7 and 8 through their real builders.
  const ask = (db, name) => (globalThis.__QUERIES_ASK_BY_DISTRICT__ ? query(collection(db, name), ...db.callerDistrictWhere()) : collection(db, name));
  const ROWS = [
    [1, 'teacher', (db) => ask(db, 'assignments')],
    [2, 'teacher', (db) => ask(db, 'assignments')],
    [3, 'teacher', (db) => ask(db, 'assignments')],
    [4, 'teacher', (db) => ask(db, 'classes')],
    [5, 'administrator', (db) => ask(db, 'grades')],
    [7, 'administrator', (db) => teacherClassControlsQuery(db, { isRootAdmin: true, classIds: [S.gClass] })],
    [8, 'student', (db, classId) => studentClassAssignmentsQuery(db, classId)],
  ];
  const askers = {
    A: { teacher: S.teacherG, administrator: S.admin, student: S.googleStudent, classId: S.gClass },
    B: { teacher: S.bTeacher, administrator: null, student: S.bPinStudent, classId: B_PEOPLE.class },
  };
  const listed = async (client, build, classId) => {
    const firestore = firestoreOf(client);
    await firestore.callerDistrictReady();
    return getDocs(build(firestore, classId)).then((snapshot) => {
      const districts = [...new Set(snapshot.docs.map((entry) => entry.data()?.[DISTRICT_FIELD] ?? null))].sort();
      return `listed ${snapshot.size}${snapshot.size ? `, of ${districts.join(', ')}` : ''}`;
    }, (error) => `refused (${error.code})`);
  };
  const was = globalThis.__QUERIES_ASK_BY_DISTRICT__;
  const seen = {};
  try {
    for (const on of [false, true]) {
      globalThis.__QUERIES_ASK_BY_DISTRICT__ = on;
      for (const [district, people] of Object.entries(askers)) {
        for (const [row, kind, build] of ROWS) {
          if (!people[kind]) continue;
          seen[`${on ? 'on' : 'off'} ${district} row ${row}`] = await listed(people[kind], build, people.classId);
        }
      }
    }
  } finally {
    globalThis.__QUERIES_ASK_BY_DISTRICT__ = was;
  }
  S.rl4 = seen;
  const refused = 'refused (permission-denied)';
  const offRows = Object.fromEntries(Object.keys(seen).filter((key) => key.startsWith('off')).map((key) => [key, refused]));
  assert.deepEqual(seen, {
    ...offRows,
    'on A row 1': `listed 6, of ${A}`, 'on A row 2': `listed 6, of ${A}`, 'on A row 3': `listed 6, of ${A}`, 'on A row 4': `listed 6, of ${A}`,
    'on A row 5': `listed 5, of ${A}`, 'on A row 7': 'listed 0', 'on A row 8': `listed 3, of ${A}`,
    'on B row 1': 'listed 0', 'on B row 2': 'listed 0', 'on B row 3': 'listed 0', 'on B row 4': `listed 1, of ${B}`, 'on B row 8': 'listed 0',
  }, 'RL4: off (as shipped), every role-wide list is refused under enforcement; on, each is allowed and lists only its caller\'s district (A\'s people A\'s records, the roster\'s connection probe not among them since the backfill no longer stamps it (KG20), B\'s teacher B\'s class and nothing of A\'s)');
  assert.equal(Object.keys(offRows).length, 12, 'twelve lists off: seven for A\'s people, five for B\'s (no administrator of B)');
  saw('January late RL4: role-wide lists', seen);
});

test('January, the rules\' flag by its tool (KG12 (1)): refused on the 12th in this rehearsal\'s order, turned on late in January, and turned back from its receipt', async () => {
  const receipt = path.join(S.flagReceiptOut, 'rules-flag-receipt.json');
  const backDry = rulesFlagTool(['--turn-back', '--receipt', receipt]);
  const backPlan = /PLAN FINGERPRINT: (\S+)/.exec(backDry.stdout)?.[1] ?? null;
  const back = backPlan ? rulesFlagTool(['--turn-back', '--receipt', receipt, '--execute', '--confirm-project', PROJECT, '--plan', backPlan,
    '--operator', 'Rehearsal Operator', '--out', newOut('rules-flag-back'), '--i-understand-this-writes']) : null;
  S.flagTool = {
    jan12: S.flagToolJan12,
    late: S.secondDistrict.flagTool,
    readinessForB: S.secondDistrict.readinessForB,
    turnBack: { dryRun: backDry.status === 0 ? 'planned' : `refused: ${flagToolRefusals(backDry).join(' | ')}`, executed: back ? (back.status === 0 ? 'turned back' : `failed: ${back.stderr.trim().slice(0, 200)}`) : 'not run' },
    flagAfter: (await data('platformFlags/districtTenancy')) ?? null,
  };
  // Turned on again with B present (the switch order, step 6, a second time), then back.
  const enable = (label) => {
    const reportA = readinessFile(['--expect', 'issueDistrictClaim=true']);
    const reportB = readinessFile(['--expect', 'issueDistrictClaim=true'], B);
    const readinessArgs = ['--district', A, '--readiness', reportA.file, '--readiness', reportB.file];
    const dry = rulesFlagTool(readinessArgs);
    const plan = /PLAN FINGERPRINT: (\S+)/.exec(dry.stdout)?.[1] ?? null;
    const shownB = (dry.stdout.match(new RegExp(`district "${B}"[^\\n]*Its record is "([^"]+)"(: NOT ACTIVE \\(shown, not refused\\))?`)) ?? []).slice(1).filter(Boolean).join('');
    return { dry, plan, shownB, readinessArgs, label };
  };
  const again = enable('again');
  const againOut = newOut('rules-flag-again');
  const againOn = again.plan ? rulesFlagTool([...again.readinessArgs, '--execute', '--confirm-project', PROJECT, '--plan', again.plan,
    '--operator', 'Rehearsal Operator', '--out', againOut, '--i-understand-this-writes']) : null;
  const flagAgain = (await data('platformFlags/districtTenancy')) ?? null;
  const againReceipt = path.join(againOut, 'rules-flag-receipt.json');
  const againBackDry = rulesFlagTool(['--turn-back', '--receipt', againReceipt]);
  const againBackPlan = /PLAN FINGERPRINT: (\S+)/.exec(againBackDry.stdout)?.[1] ?? null;
  const againBack = againBackPlan ? rulesFlagTool(['--turn-back', '--receipt', againReceipt, '--execute', '--confirm-project', PROJECT, '--plan', againBackPlan,
    '--operator', 'Rehearsal Operator', '--out', newOut('rules-flag-again-back'), '--i-understand-this-writes']) : null;
  // B suspended: another district's record that is not active is shown, not refused (dry run only), then put back.
  const recordB = await data(`districts/${B}`);
  await db.doc(`districts/${B}`).set({ ...recordB, status: 'suspended', active: false });
  const suspended = enable('suspended');
  await db.doc(`districts/${B}`).set(recordB);
  S.flagToolAgain = {
    reEnable: { dryRun: again.dry.status === 0 ? 'planned' : `refused: ${flagToolRefusals(again.dry).join(' | ')}`, shownB: again.shownB, executed: againOn ? (againOn.status === 0 ? 'turned on' : 'failed') : 'not run', flag: flagAgain },
    reTurnBack: againBack ? (againBack.status === 0 ? 'turned back' : 'failed') : 'not run',
    flagAfterAgain: (await data('platformFlags/districtTenancy')) ?? null,
    bSuspended: { dryRun: suspended.dry.status === 0 ? 'planned' : `refused: ${flagToolRefusals(suspended.dry).join(' | ')}`, shownB: suspended.shownB },
  };
  saw('January rules flag tool, again', S.flagToolAgain);
  assert.deepEqual(S.flagToolAgain, {
    reEnable: { dryRun: 'planned', shownB: 'active', executed: 'turned on', flag: { enforced: true } },
    reTurnBack: 'turned back',
    flagAfterAgain: null,
    bSuspended: { dryRun: 'planned', shownB: 'suspended: NOT ACTIVE (shown, not refused)' },
  }, 'the flag turned on again with B present (a report for each district, B\'s shown as active), back again from its receipt; with B suspended the dry run still plans, showing B as not active');
  assert.deepEqual(S.flagTool, {
    jan12: {
      status: 1,
      refusals: [
        'Readiness line 3 (backfill adminAuditLog) is NOT READY: 1 record without a district (counted now).',
        'Readiness line 3 (backfill classes) is NOT READY: 1 record without a district (counted now).',
        'Readiness line 3 (backfill studentSubmissionReceipts) is NOT READY: 1 record without a district (counted now).',
        'Readiness line 6 (accounts: staff) is NOT READY: 1 carry the district\'s label; 1 belong to it by their record and do not; 0 could not be told; 0 carry another district\'s; 0 have no record to read.',
        'Readiness line 6 (accounts: students) is NOT READY: 2 carry the district\'s label; 1 belong to it by their record and do not; 0 could not be told; 0 carry another district\'s; 0 have no record to read.',
      ],
    },
    late: { dryRun: 'planned', executed: 'turned on', flag: { enforced: true } },
    // 122: line 3 counts the eight restroom pass collections too (build step 2), each ready (none exists yet).
    readinessForB: { lines: 122, notReady: [] },
    turnBack: { dryRun: 'planned', executed: 'turned back' },
    flagAfter: null,
  }, 'KG12 (1) closed by scripts/set-district-rules-flag.mjs: on the 12th of this rehearsal it refuses (accounts without the label, line 6; and the records G 30\'s way back left without a district, line 3); late in January, after the claims tool and a backfill again, with a READY readiness report for each district with a record (A and B), it turns the flag on; its receipt turns it back (the document absent again, as before)');
  finding('KG12 (1)', 'January, week of 12 (the switch order, step 6)', '"write platformFlags/districtTenancy { enforced: true }"',
    'CLOSED by its tool (the switches lane, scripts/set-district-rules-flag.mjs): dry run, then --execute with the plan\'s fingerprint, a receipt, and --turn-back from that receipt. It writes only with a readiness report under 30 minutes old judged with --expect issueDistrictClaim=true, lines 1, 3 and 6 READY. Measured: on the 12th, in this rehearsal\'s order, it refused, on line 6 (one staff and one student account without the label: the claims tool runs on the 19th here; in the corrected order it is step 3) and on line 3 (three records G 30\'s way back wrote without a district): so any spell with the switches off before the 12th needs a backfill again before the flag. Late in January, after the claims tool and a backfill again, given a readiness report for each district with a record (A, and B: its lines 1, 3 and 6 READY), it planned and turned the flag on; its receipt turned it back, the document absent again. The audit\'s caveat stands: the tool cannot see which rules are deployed, so the draft rules are released first, then the flag (here: the draft loaded, then the tool).');
  saw('January rules flag tool', S.flagTool);
});
