/*
 * STUDENT WORK SURVIVES THE DEVICE.
 *
 * Students were losing Classwork and Practice progress after turning a
 * Chromebook off. There are four different kinds of state behind that one
 * complaint, and they fail for different reasons:
 *
 *   1. submitted work        — canonical in grades/{studentId}; restored at
 *                              sign-in, plus whatever the durable outbox still
 *                              owes the server;
 *   2. unfinished workspaces — local-first drafts with a coalesced server copy;
 *   3. the resume position   — server-backed so a different Chromebook works;
 *   4. Practice Mode         — persisted, and kept away from grades entirely.
 *
 * The other half of this file is the performance contract. All of the above is
 * worth nothing if it puts a network round trip in front of a keystroke.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  MAX_WORKSPACE_DRAFT_ENTRIES,
  TOOL_WORKSPACE_FRESH_FIELD,
  buildWorkspaceDraftPatch,
  isSyncableDraftKey,
  mergeWorkspaceDraftDocument,
  readWorkspaceDraftEntries,
  sanitizeWorkspaceDraftValue,
  selectRestorableDraftEntries,
  workspaceDraftDocumentId,
} from '../../functions/shared/workspaceDraftSchema.mjs';
import { createWorkspaceDraftSync } from '../../src/platform/persistence/workspaceDraftSync.js';
import { canonicalResponseSavedAt } from '../../src/platform/persistence/canonicalResponseTime.js';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import {
  createDurableAction,
  createMemoryOutboxStorage,
  drainDurableActions,
  enqueueDurableAction,
  listDurableActions,
  overlayDurableActionsOnGrades,
} from '../../src/platform/performance/durableActionOutbox.js';
import { normalizeQuestionRecord, recordQuestionAttempt } from '../../functions/shared/attemptPolicy.mjs';
import { region } from './helpers/sourceContract.mjs';
import { appFactorySeam, appFactorySource } from './helpers/appScreens.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const appSource = readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8');
const draftStorageSource = readFileSync(new URL('../../src/questionDraftStorage.js', import.meta.url), 'utf8');
const syncSource = readFileSync(new URL('../../src/platform/persistence/workspaceDraftSync.js', import.meta.url), 'utf8');
const engineSource = readFileSync(new URL('../../src/QuestionEngine.jsx', import.meta.url), 'utf8');

const STUDENT = 'S1042';
const ASSIGNMENT = 'A1';

const draftKey = (questionIndex, suffix, { sessionMode = 'graded', variantIndex = 0 } = {}) => (
  `${buildQuestionDraftKey({ studentId: STUDENT, assignmentId: ASSIGNMENT, questionIndex, variantIndex, sessionMode })}:${suffix}`
);

/** A scheduler whose timers only fire when the test says so. */
const manualScheduler = () => {
  const queued = new Map();
  let nextHandle = 1;
  return {
    set: (callback) => { const handle = nextHandle += 1; queued.set(handle, callback); return handle; },
    clear: (handle) => queued.delete(handle),
    runAll() {
      const callbacks = [...queued.values()];
      queued.clear();
      callbacks.forEach((callback) => callback());
      return callbacks.length;
    },
    pending: () => queued.size,
  };
};

const trackingSync = (overrides = {}) => {
  const writes = [];
  const scheduler = manualScheduler();
  const sync = createWorkspaceDraftSync({
    studentId: STUDENT,
    assignmentId: ASSIGNMENT,
    classId: 'class-a',
    scheduler,
    flush: async ({ document }) => { writes.push(document); },
    ...overrides,
  });
  return { sync, scheduler, writes };
};

/* ==========================================================================
 * 1-3. SUBMITTED WORK SURVIVES A FRESH APPLICATION SESSION.
 * ======================================================================== */

/**
 * A fresh sign-in, the way App.jsx does it: the canonical grades document is
 * the tracker, and anything the durable outbox still owes the server is
 * overlaid on top so the student sees their own score before the network
 * catches up.
 */
const hydrateFreshSession = async ({ canonicalGrades, storage }) => {
  const queued = await listDurableActions({ storage, studentId: STUDENT });
  return overlayDurableActionsOnGrades(canonicalGrades, queued);
};

const submitAttempt = (record, isCorrect) => recordQuestionAttempt({
  record,
  isCorrect,
  questionDetails: 'question',
  responseKey: isCorrect ? 'right' : 'wrong',
  maximumAttempts: 3,
});

test('submitted Classwork survives a fresh application session', async () => {
  const canonical = { [ASSIGNMENT]: { 0: submitAttempt(null, true).record } };
  const restored = await hydrateFreshSession({ canonicalGrades: canonical, storage: createMemoryOutboxStorage() });
  const record = normalizeQuestionRecord(restored[ASSIGNMENT][0]);
  assert.equal(record.status, 'correct');
  assert.equal(record.attemptCount, 1);
  assert.equal(record.totalAttempts, 1);
  assert.equal(record.partialCredit, 100);
});

test('submitted Practice-section work survives a fresh application session', async () => {
  // Practice inside an open graded assignment is canonical exactly like
  // Classwork. Only POST-deadline Practice Mode is the separate structure.
  const first = submitAttempt(null, false);
  const second = submitAttempt(first.record, true);
  const canonical = { [ASSIGNMENT]: { 3: second.record } };
  const restored = await hydrateFreshSession({ canonicalGrades: canonical, storage: createMemoryOutboxStorage() });
  const record = normalizeQuestionRecord(restored[ASSIGNMENT][3]);
  assert.equal(record.status, 'correct');
  assert.equal(record.totalAttempts, 2);
});

test('several submitted questions keep their statuses, attempt counts and variants', async () => {
  const wrongTwice = submitAttempt(submitAttempt(null, false).record, false);
  const canonical = {
    [ASSIGNMENT]: {
      0: submitAttempt(null, true).record,
      1: wrongTwice.record,
      2: { ...submitAttempt(null, false).record, variantIndex: 2, bestPartialCredit: 60 },
    },
  };
  const restored = await hydrateFreshSession({ canonicalGrades: canonical, storage: createMemoryOutboxStorage() });
  assert.equal(normalizeQuestionRecord(restored[ASSIGNMENT][0]).status, 'correct');
  assert.equal(normalizeQuestionRecord(restored[ASSIGNMENT][1]).attemptCount, 2);
  assert.equal(normalizeQuestionRecord(restored[ASSIGNMENT][1]).status, 'attempted');
  assert.equal(normalizeQuestionRecord(restored[ASSIGNMENT][2]).variantIndex, 2);
  assert.equal(normalizeQuestionRecord(restored[ASSIGNMENT][2]).bestPartialCredit, 60);
});

test('work submitted while offline is still there after a restart, and reconciles', async () => {
  // The Chromebook was turned off before the network came back. The envelope is
  // in IndexedDB, so a fresh session shows the score AND still owes the server.
  const storage = createMemoryOutboxStorage();
  const outcome = submitAttempt(null, true);
  await enqueueDurableAction(createDurableAction({
    kind: 'ordinarySubmission',
    studentId: STUDENT,
    assignmentId: ASSIGNMENT,
    questionIndex: 4,
    payload: { previousTotalAttempts: 0, activityRole: 'classwork', record: outcome.record },
  }), { storage });

  const restored = await hydrateFreshSession({ canonicalGrades: {}, storage });
  assert.equal(normalizeQuestionRecord(restored[ASSIGNMENT][4]).status, 'correct');

  const reconciled = [];
  const result = await drainDurableActions({
    storage,
    studentId: STUDENT,
    reconcile: async (action) => { reconciled.push(action); return { status: 'durable' }; },
  });
  assert.equal(result.recovered, 1);
  assert.equal(result.remaining, 0);
  assert.equal(reconciled[0].questionIndex, 4);
});

/* ==========================================================================
 * 4-7. UNFINISHED WORKSPACES SURVIVE, AND NEVER BEAT NEWER WORK.
 * ======================================================================== */

test('a partially completed Work View is captured for every draft-backed tool', () => {
  const { sync, scheduler, writes } = trackingSync();
  // One of each shape a real tool stores: a typed expression, a map of table
  // cells, plotted points, and a workflow stage.
  sync.record({ key: draftKey(0, 'literal'), value: 'A/b', savedAt: 10 });
  sync.record({ key: draftKey(1, 'table'), value: { 'x=1': '5', 'x=2': '9' }, savedAt: 11 });
  sync.record({ key: draftKey(2, 'line'), value: { slope: '3', intercept: '-2' }, savedAt: 12 });
  sync.record({ key: draftKey(3, 'workflow'), value: { stage: 2, responses: { a: 'yes' } }, savedAt: 13 });
  scheduler.runAll();

  assert.equal(writes.length, 1, 'four edits, one write');
  assert.equal(writes[0].entries.length, 4);
  assert.deepEqual(writes[0].entries.map((entry) => entry.questionIndex), [0, 1, 2, 3]);
  const restored = readWorkspaceDraftEntries(writes[0]);
  assert.deepEqual(restored[1].value, { 'x=1': '5', 'x=2': '9' });
  assert.deepEqual(restored[2].value, { slope: '3', intercept: '-2' });
  assert.deepEqual(restored[3].value, { stage: 2, responses: { a: 'yes' } });
});

test('a workspace whose shape Firestore would reject still round-trips', () => {
  // Plotted strokes are arrays of arrays of points, which Firestore refuses to
  // store directly. The draft is serialized, so the tool gets its own shape
  // back exactly.
  const value = { strokes: [[{ x: 1, y: 2 }, { x: 3, y: 4 }], []], chosenXValues: { t1: '5' } };
  const { sync, scheduler, writes } = trackingSync();
  sync.record({ key: draftKey(0, 'graph-story'), value, savedAt: 1 });
  scheduler.runAll();
  assert.equal(typeof writes[0].entries[0].valueJson, 'string');
  assert.deepEqual(readWorkspaceDraftEntries(writes[0])[0].value, value);
});

test('a server-backed draft restores on a different device', () => {
  const stored = mergeWorkspaceDraftDocument({
    existing: null,
    patch: buildWorkspaceDraftPatch({
      studentId: STUDENT,
      assignmentId: ASSIGNMENT,
      entries: [{ key: draftKey(0, 'literal'), value: 'A/b', savedAt: 5_000, questionIndex: 0 }],
    }),
  });
  // The second Chromebook has never seen this assignment.
  const restorable = selectRestorableDraftEntries({
    entries: readWorkspaceDraftEntries(stored),
    localSavedAt: () => 0,
    canonicalSavedAt: () => 0,
  });
  assert.equal(restorable.length, 1);
  assert.equal(restorable[0].value, 'A/b');
  assert.equal(workspaceDraftDocumentId({ studentId: STUDENT, assignmentId: ASSIGNMENT }), 'S1042__A1');
});

test('an older draft cannot overwrite newer submitted work', () => {
  const entries = [{ key: draftKey(0, 'literal'), value: 'half-finished', savedAt: 1_000, questionIndex: 0 }];
  // The student submitted question 0 from another device AFTER this draft.
  const restorable = selectRestorableDraftEntries({
    entries,
    localSavedAt: () => 0,
    canonicalSavedAt: () => 2_000,
  });
  assert.equal(restorable.length, 0);
});

test('a draft this device already has a newer copy of is left alone', () => {
  // Saved by this build: its time is an edit's (the edit-time marker, PQ-044),
  // so it replaces an older copy here.
  const entries = [{ key: draftKey(0, 'literal'), value: 'stale', savedAt: 1_000, questionIndex: 0, savedAtIsEdit: true }];
  assert.equal(selectRestorableDraftEntries({ entries, localSavedAt: () => 4_000, canonicalSavedAt: () => 0 }).length, 0);
  assert.equal(selectRestorableDraftEntries({ entries, localSavedAt: () => 100, canonicalSavedAt: () => 0 }).length, 1);
  // Saved by an older build, whose time may be an opening's: it goes only
  // where this device has nothing dated of its own.
  const legacy = [{ key: draftKey(0, 'literal'), value: 'stale', savedAt: 1_000, questionIndex: 0 }];
  assert.equal(selectRestorableDraftEntries({ entries: legacy, localSavedAt: () => 100, canonicalSavedAt: () => 0 }).length, 0);
  assert.equal(selectRestorableDraftEntries({ entries: legacy, localSavedAt: () => 0, canonicalSavedAt: () => 0 }).length, 1);
});

test('the latest incomplete draft restores without becoming an attempt', () => {
  const { sync, scheduler, writes } = trackingSync();
  sync.record({ key: draftKey(0, 'literal'), value: 'A/', savedAt: 20 });
  scheduler.runAll();
  const document = writes[0];
  // A workspace document carries work, never a result.
  for (const forbidden of ['gradesByAssignment', 'isCorrect', 'score', 'record', 'attemptCount', 'totalAttempts', 'evidenceEvent']) {
    assert.ok(!Object.hasOwn(document, forbidden), `a workspace draft must not carry ${forbidden}`);
  }
  assert.equal(readWorkspaceDraftEntries(document)[0].value, 'A/');
});

test('restoring drafts is the last step, after canonical grades and the outbox', () => {
  const start = appSource.indexOf('SERVER-BACKED WORKING DRAFTS');
  const block = appSource.slice(start, appSource.indexOf('const assignmentOpenSpanRef', start));
  // The assignment's server copy, read as it opens (held for its first save).
  assert.match(block, /openWorkspaceDraft\(\{ studentId: user\.id, assignmentId: activeAssignmentId \}\)/);
  assert.match(block, /selectRestorableDraftEntries\(\{/);
  assert.match(block, /localSavedAt: \(key\) => questionDraftSavedAt\(key\)/);
  // Against the question's last canonical response, read by the shared reader:
  // `lastAttemptAt` for an attempt the student made, and for a deadline
  // auto-submit (which records the close) when its work was captured. Named
  // once (Batch 3) and handed to the restore and both settles.
  assert.match(block, /const canonicalSavedAt = \(entry\) => canonicalResponseSavedAt\(normalizeQuestionRecord\(assignmentGrades\[entry\?\.questionIndex\]\)\);/);
  const restore = block.slice(block.indexOf('selectRestorableDraftEntries({'), block.indexOf('});', block.indexOf('selectRestorableDraftEntries({')));
  assert.match(restore, /\n\s*canonicalSavedAt,\n/);
  assert.equal(canonicalResponseSavedAt({ lastAttemptAt: '2026-09-14T15:00:00.000Z' }), Date.parse('2026-09-14T15:00:00.000Z'));
});

/* ==========================================================================
 * 8-11. RESUME POSITION AND PRACTICE MODE.
 * ======================================================================== */

test('the resume position is written to the server, not only to this browser', () => {
  const { sync, scheduler, writes } = trackingSync();
  sync.setResume({ questionIndex: 4, activityRole: 'classwork', variantIndex: 1, updatedAt: 99 });
  scheduler.runAll();
  assert.deepEqual(writes[0].resume, { questionIndex: 4, activityRole: 'classwork', variantIndex: 1, updatedAt: 99 });
  assert.match(appSource, /workspaceDraftSyncRef\.current\?\.setResume\(\{/);
  assert.match(appSource, /readLatestWorkspaceResume\(studentId\)/);
});

test('post-deadline Practice Mode survives a fresh session', () => {
  const { sync, scheduler, writes } = trackingSync();
  sync.setPractice({ 0: { status: 'correct', attemptCount: 1 }, 1: { status: 'attempted', attemptCount: 2 } });
  scheduler.runAll();
  assert.equal(writes[0].practice[0].status, 'correct');
  assert.equal(writes[0].practice[1].attemptCount, 2);
  assert.match(appSource, /sync\.setPractice\(practiceTracker\[activeAssignmentId\] \|\| null\)/);
});

test('Practice Mode persistence cannot change a canonical grade or wake Classroom', () => {
  const { sync, scheduler, writes } = trackingSync();
  sync.setPractice({ 0: { status: 'correct' } });
  scheduler.runAll();
  // It is a different collection from grades/{studentId}, which is the only
  // document the Classroom passback trigger watches.
  assert.equal(writes[0].documentId, 'S1042__A1');
  assert.ok(!Object.hasOwn(writes[0], 'gradesByAssignment'));
  const start = appSource.indexOf('POST-DEADLINE PRACTICE MODE IS NOT A GRADE');
  const block = appSource.slice(start, appSource.indexOf('const assignmentOpenSpanRef', start));
  assert.doesNotMatch(block, /updateDoc\(doc\(db, 'grades'/);
  assert.doesNotMatch(block, /setTracker\(/);
});

test('practising after the deadline never overwrites the graded workspace', () => {
  const graded = draftKey(2, 'literal', { sessionMode: 'graded' });
  const practice = draftKey(2, 'literal', { sessionMode: 'post-deadline-practice' });
  assert.notEqual(graded, practice);
  const { sync, scheduler, writes } = trackingSync();
  sync.record({ key: graded, value: 'submitted work', savedAt: 1 });
  sync.record({ key: practice, value: 'practice attempt', savedAt: 2 });
  scheduler.runAll();
  assert.equal(writes[0].entries.length, 2, 'both survive, in their own buckets');
});

/* ==========================================================================
 * 12-14. THE INTERACTION PATH NEVER WAITS ON THE NETWORK.
 * ======================================================================== */

test('saving a draft does not block the interaction critical path', () => {
  let flushed = 0;
  const scheduler = manualScheduler();
  const sync = createWorkspaceDraftSync({
    studentId: STUDENT,
    assignmentId: ASSIGNMENT,
    scheduler,
    // A flush that never settles: a dead network, a hung request.
    flush: () => new Promise(() => { flushed += 1; }),
  });
  // Every one of these returns synchronously.
  for (let index = 0; index < 50; index += 1) {
    assert.equal(sync.record({ key: draftKey(0, 'literal'), value: `x${index}`, savedAt: index }), true);
  }
  assert.equal(flushed, 0, 'nothing is written while the student is still typing');
  scheduler.runAll();
  assert.equal(flushed, 1);
  // And the student can keep working against a request that never returns.
  assert.equal(sync.record({ key: draftKey(0, 'literal'), value: 'still typing', savedAt: 999 }), true);
});

test('high-frequency answer changes are coalesced instead of written per keystroke', () => {
  const { sync, scheduler, writes } = trackingSync();
  'A/b'.split('').forEach((character, index) => {
    sync.record({ key: draftKey(0, 'literal'), value: 'A/b'.slice(0, index + 1), savedAt: index });
  });
  assert.equal(writes.length, 0);
  assert.equal(scheduler.pending(), 1, 'one pending flush, not one per character');
  scheduler.runAll();
  assert.equal(writes.length, 1);
  assert.equal(writes[0].entries.length, 1);
  assert.equal(readWorkspaceDraftEntries(writes[0])[0].value, 'A/b', 'the newest value wins');
});

test('the local draft write is synchronous and only then offers a background save', () => {
  const start = draftStorageSource.indexOf('export const writeQuestionDraft');
  const block = draftStorageSource.slice(start, draftStorageSource.indexOf('export const questionDraftSavedAt'));
  assert.doesNotMatch(block, /await|async/);
  // Offered with its time and whether it was the student's edit (PQ-044) —
  // and whether that time is an edit's (the edit-time marker).
  // (The value offered is the one stored: `written`, which for a field-record
  // draft keeps answers the page never saw — Batch 3.)
  const offered = block.match(/notifyDraftWritten\(key, (\w+), savedAt, isEdit\b[^;]*\);/)?.[1];
  assert.ok(offered, 'the write offers the draft to the background save');
  assert.match(block, new RegExp(`notifyDraftWritten\\(key, ${offered}, savedAt, isEdit\\b[^;]*\\);[\\s\\S]*window\\.localStorage\\.setItem\\(key, JSON\\.stringify\\(\\{[\\s\\S]*?value: ${offered},`));
  // Subscribers cannot break the keystroke.
  assert.match(draftStorageSource, /try \{\s*\n\s*listener\(\{ key, value, savedAt, edit\b[\s\S]*?\}\);\s*\n\s*\} catch/);
});

test('temporary network loss leaves the work locally durable and retries later', async () => {
  const scheduler = manualScheduler();
  let attempts = 0;
  const writes = [];
  const sync = createWorkspaceDraftSync({
    studentId: STUDENT,
    assignmentId: ASSIGNMENT,
    scheduler,
    flush: async ({ document }) => {
      attempts += 1;
      if (attempts === 1) throw new Error('offline');
      writes.push(document);
    },
  });
  sync.record({ key: draftKey(0, 'literal'), value: 'A/b', savedAt: 1 });
  scheduler.runAll();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(attempts, 1);
  assert.equal(writes.length, 0, 'the first flush failed');
  // The failure re-armed the flush rather than dropping the work.
  assert.equal(scheduler.pending(), 1);
  scheduler.runAll();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(writes.length, 1);
  assert.equal(readWorkspaceDraftEntries(writes[0])[0].value, 'A/b');
});

test('the submission path still captures durably first and reconciles in the background', () => {
  // Since the App split handleGradeSubmit is createGradingControls's
  // (src/app/student/gradingControls.js); the reconcile it launches is the
  // one App takes from createStudentOutbox and hands it.
  const block = region(appFactorySource('createGradingControls'), 'const handleGradeSubmit = async (', 'const handleStepGrade', 'handleGradeSubmit');
  assert.ok(appFactorySeam('createStudentOutbox').taken.includes('reconcileAndReportStudentOutbox'), 'App takes the reconcile from the outbox');
  assert.ok(appFactorySeam('createGradingControls').parameters.includes('reconcileAndReportStudentOutbox'), 'and hands it to the grading controls');
  // The student's click waits on IndexedDB, never on Firestore.
  assert.match(block, /queuedAction = await enqueueDurableAction\(createDurableAction\(\{/);
  // Delivery now wraps the drain with pre/post device reports; it is still
  // launched only after local state advances and remains deliberately voided.
  assert.match(block, /void \(async \(\) => \{[\s\S]*?await reconcileAndReportStudentOutbox\(\{ successStatus: 'submitted' \}\)/);
  const capture = block.indexOf('enqueueDurableAction');
  const uiUpdate = block.indexOf('setTracker(updatedTracker)');
  const network = block.indexOf('reconcileAndReportStudentOutbox');
  assert.ok(capture >= 0 && capture < uiUpdate && uiUpdate < network, 'capture, then UI, then network');
});

test('response checkpointing is debounced and hands off to the outbox, never awaited by a tool', () => {
  const start = engineSource.indexOf('DEADLINE RESPONSE CHECKPOINTING');
  const block = engineSource.slice(start, engineSource.indexOf('const isMultipart', start));
  assert.match(block, /window\.setTimeout\(\s*\n?\s*\(\) => flushResponseCheckpoint\('debounce'\),\s*\n?\s*CHECKPOINT_DEBOUNCE_MS/);
  assert.doesNotMatch(block, /await /);
  // Since the App split what follows the handler in App is its call of
  // createGradingControls (handleGradeSubmit moved there).
  const handler = region(appSource, 'const handleResponseCheckpoint = useCallback', '= createGradingControls(', 'handleResponseCheckpoint');
  assert.match(handler, /void drainStudentOutbox\(\)/);
  // A response that has not changed does not queue a write at all.
  assert.match(handler, /if \(checkpointFingerprintRef\.current\.get\(documentId\) === fingerprint\) return;/);
});

/* ==========================================================================
 * 15. SECURE AND PRIVATE STATE NEVER USES ORDINARY DRAFT PERSISTENCE.
 * ======================================================================== */

test('secure Test Cycle and private Path state never reach ordinary draft persistence', () => {
  assert.equal(isSyncableDraftKey('mathmaster:draft:v2::S1:A1:0:0:student:literal'), true);
  assert.equal(isSyncableDraftKey('mathmaster:draft:v2::S1:A1:0:0:preview:literal'), false);
  assert.equal(isSyncableDraftKey('mathmaster:draft:v2::S1:A1:0:0:student:test-cycle'), false);
  assert.equal(isSyncableDraftKey('mathmaster:draft:v2::S1:A1:0:0:student:secure-exam'), false);
  assert.equal(isSyncableDraftKey('mathmaster:draft:v2::S1:A1:0:0:student:path-session'), false);

  // A teacher preview is not a student's work and never syncs.
  const { sync, scheduler, writes } = trackingSync();
  assert.equal(sync.record({ key: draftKey(0, 'literal', { sessionMode: 'preview' }), value: 'x', savedAt: 1 }), false);
  scheduler.runAll();
  assert.equal(writes.length, 0);

  // Test Cycle assignments are excluded at the App level as well.
  const start = appSource.indexOf('SERVER-BACKED WORKING DRAFTS');
  const block = appSource.slice(start, appSource.indexOf('const assignmentOpenSpanRef', start));
  // The exclusion is a yes/no derived from the open assignment, so the sync
  // does not depend on the whole (live) assignment list; the effect bails on it.
  assert.match(block, /const activeAssignmentUsesWorkspaceDrafts = useMemo\(\(\) => \{[\s\S]*?return Boolean\(assignment\) && !isTestCycleAssignment\(assignment\);/);
  // (Before the sync only the wait for the server's delivery pins starts, RT15:
  // nothing between the bail-out and the sync reads or writes a draft.)
  assert.match(block, /if \(!activeAssignmentUsesWorkspaceDrafts\) return undefined;\s*\n\s*let cancelled = false;\n(?:(?!createWorkspaceDraftSync|WorkspaceDraft\(|QuestionDraft|subscribeToQuestionDrafts)[\s\S])*?const sync = createWorkspaceDraftSync/);
});

test('an answer key can never be stored in a workspace draft', () => {
  assert.equal(sanitizeWorkspaceDraftValue({ answer: '3' }).ok, true, 'a student typing "answer" is fine');
  assert.equal(sanitizeWorkspaceDraftValue({ acceptedAnswers: ['3'] }).ok, false);
  assert.equal(sanitizeWorkspaceDraftValue({ nested: { solution: [2, 5] } }).ok, false);
  assert.equal(sanitizeWorkspaceDraftValue({ isCorrect: true }).ok, false);
  assert.equal(sanitizeWorkspaceDraftValue({ seed: 42 }).ok, false);
  assert.equal(sanitizeWorkspaceDraftValue('x'.repeat(20_000)).ok, false, 'oversized values are dropped');

  const { sync, scheduler, writes } = trackingSync();
  assert.equal(sync.record({ key: draftKey(0, 'literal'), value: { acceptedAnswers: ['A/b'] }, savedAt: 1 }), false);
  sync.record({ key: draftKey(0, 'literal'), value: 'A/b', savedAt: 2 });
  scheduler.runAll();
  assert.equal(writes[0].entries.length, 1);
  assert.equal(readWorkspaceDraftEntries(writes[0])[0].value, 'A/b');
});

test('another student or another assignment can never be written through this sync', () => {
  const { sync } = trackingSync();
  const otherStudent = `${buildQuestionDraftKey({ studentId: 'S2000', assignmentId: ASSIGNMENT, questionIndex: 0, variantIndex: 0 })}:literal`;
  const otherAssignment = `${buildQuestionDraftKey({ studentId: STUDENT, assignmentId: 'A9', questionIndex: 0, variantIndex: 0 })}:literal`;
  assert.equal(sync.record({ key: otherStudent, value: 'x', savedAt: 1 }), false);
  assert.equal(sync.record({ key: otherAssignment, value: 'x', savedAt: 1 }), false);
});

test('the sync layer is injected with its writer, so nothing in it reaches Firestore directly', () => {
  assert.doesNotMatch(syncSource, /firebase\/firestore/);
  assert.doesNotMatch(syncSource, /from '\.\.\/\.\.\/firebase'/);
  assert.match(syncSource, /flush\(\{ document \}\)/);
});

test('every new module App.jsx calls is actually imported there', () => {
  /*
   * The one failure the whole gate misses. App.jsx is .jsx, so no test imports
   * it, the build does not resolve free identifiers, and lint has no no-undef
   * here: wiring a module in without importing it is a runtime ReferenceError
   * that passes every check. See AGENTS.md.
   */
  const symbols = [
    'checkpointDocumentId', 'checkpointEligibility', 'enqueueResponseCheckpoint', 'responseFingerprint',
    'resolveAuthoritativeClose', 'createWorkspaceDraftSync', 'openWorkspaceDraft', 'createHeldDraftReads',
    'readLatestWorkspaceResume', 'selectRestorableDraftEntries', 'readWorkspaceDraftEntries',
    'subscribeToQuestionDrafts', 'questionDraftSavedAt', 'restoreQuestionDrafts', 'forgetSessionPathCoverage',
  ];
  const importBlock = appSource.slice(0, appSource.indexOf('\nfunction App()'));
  const imports = importBlock.match(/import\s[\s\S]*?from\s+'[^']+';/g)?.join('\n') || '';
  for (const symbol of symbols) {
    assert.match(appSource, new RegExp(`[^\\w]${symbol}\\(`), `${symbol} is not called in App.jsx — update this list`);
    assert.match(imports, new RegExp(`\\b${symbol}\\b`), `App.jsx calls ${symbol} without importing it`);
  }
});

/* ==========================================================================
 * REVIEW FINDINGS. Each of these is a bug that was really there.
 * ======================================================================== */

test('a revision enqueued during an in-flight drain is not deleted by the drain', async () => {
  /*
   * A checkpoint's queue id is deterministic so a new revision replaces the
   * old one in place. An unconditional delete after reconciling therefore threw
   * away a revision written while the drain was running, leaving the SERVER
   * holding the stale response — the exact bug checkpoints exist to prevent.
   */
  const storage = createMemoryOutboxStorage();
  const identity = { studentId: STUDENT, assignmentId: ASSIGNMENT, questionIndex: 0 };
  const revisionOne = createDurableAction({
    kind: 'responseCheckpoint', actionId: 'response_checkpoint:fixed', ...identity,
    payload: { documentId: 'fixed', revision: 1, isComplete: true, response: { kind: 'scalar', value: '7' } },
  });
  await enqueueDurableAction(revisionOne, { storage });

  const reconciled = [];
  const result = await drainDurableActions({
    storage,
    studentId: STUDENT,
    reconcile: async (action) => {
      reconciled.push(action.payload.revision);
      // The student clears their answer while this reconcile is in flight.
      await enqueueDurableAction(createDurableAction({
        kind: 'responseCheckpoint', actionId: 'response_checkpoint:fixed', ...identity,
        payload: { documentId: 'fixed', revision: 2, isComplete: false, response: { kind: 'scalar', value: '' } },
      }), { storage });
      return { status: 'durable' };
    },
  });

  assert.deepEqual(reconciled, [1]);
  const remaining = await listDurableActions({ storage, studentId: STUDENT });
  assert.equal(remaining.length, 1, 'the newer revision survived the drain');
  assert.equal(remaining[0].payload.revision, 2);
  assert.equal(remaining[0].payload.isComplete, false);
  assert.equal(result.remaining, 1);
});

test('a reconciled action with no newer revision is still removed', async () => {
  const storage = createMemoryOutboxStorage();
  await enqueueDurableAction(createDurableAction({
    kind: 'ordinarySubmission', studentId: STUDENT, assignmentId: ASSIGNMENT, questionIndex: 1,
    payload: { previousTotalAttempts: 0, record: {} },
  }), { storage });
  const result = await drainDurableActions({ storage, studentId: STUDENT, reconcile: async () => ({ status: 'durable' }) });
  assert.equal(result.recovered, 1);
  assert.equal(result.remaining, 0);
});

test('the page-lifecycle listener is registered once, so cleanup means unmount', () => {
  /*
   * `onResponseCheckpoint` changes identity whenever the parent re-renders with
   * new grades. An effect that depended on it would be torn down and re-run on
   * ordinary state churn — and its cleanup flushes a checkpoint, turning "the
   * page is going away" into "something re-rendered".
   */
  const start = engineSource.indexOf('REGISTERED ONCE, SO THE CLEANUP MEANS UNMOUNT');
  assert.ok(start > 0, 'the page-lifecycle listener must document why it has no dependencies');
  const block = engineSource.slice(start, start + 1400);
  assert.match(block, /window\.addEventListener\('pagehide', flush\)/);
  assert.match(block, /flushCheckpointRef\.current\('page-lifecycle'\)/);
  // The subscription must not depend on the callback identity.
  assert.match(block, /\}, \[\]\);/);
  assert.doesNotMatch(block, /\}, \[onResponseCheckpoint/);
});

test('the deadline finalizer writes the projections an attempt updates, not just the record', async () => {
  /*
   * prerequisiteAccess opens the next assignment only when the prerequisite's
   * classworkGradesByAssignment score is 100. A finalizer that wrote only
   * gradesByAssignment would record a student's final classwork response and
   * still leave them locked out.
   */
  const { evaluateClassworkCompletionRule, classworkGradeProjection, mergeSupportUsage } =
    await import('../../functions/shared/assignmentProjections.mjs');
  const { prerequisiteAccess } = await import('../../src/assignmentLifecycle.js');

  const tracker = { 0: { status: 'correct' }, 1: { status: 'correct' } };
  const completion = evaluateClassworkCompletionRule({
    classworkIndices: [0, 1],
    assignmentTracker: tracker,
    totalTimeSeconds: 900,
    completionRule: {},
  });
  assert.equal(completion.met, true);
  assert.equal(completion.completionPercent, 100);

  const grade = classworkGradeProjection({ completion, existingGrade: null, recordedAt: '2026-09-14T15:10:00.000Z' });
  assert.equal(grade.score, 100);
  // The gate the student would otherwise have stayed behind.
  const gated = prerequisiteAccess({
    assignment: { prerequisiteAssignmentId: ASSIGNMENT },
    classworkGradesByAssignment: {},
  });
  assert.equal(gated.open, false);
  const opened = prerequisiteAccess({
    assignment: { prerequisiteAssignmentId: ASSIGNMENT },
    classworkGradesByAssignment: { [ASSIGNMENT]: grade },
  });
  assert.equal(opened.open, true);

  // Support usage accumulates rather than replacing.
  assert.deepEqual(
    mergeSupportUsage({ accommodations: ['calculator'] }, { accommodations: ['readAloud'], modified: true }),
    { modified: true, accommodations: ['calculator', 'readAloud'], modifications: [] },
  );
});

test('the finalization transaction persists every projection it derived', () => {
  const functionsSource = functionsBackendSource();
  const start = functionsSource.indexOf('async function finalizeOneResponseCheckpoint');
  const block = functionsSource.slice(start, functionsSource.indexOf('exports.finalizeStudentResponseCheckpoints'));
  // The question record: its summary on this path and its detail beside it (functions/lib/gradeDetailStore.js).
  // The finalized record, marked when its results are held (functions/lib/heldResults.js), is the one stored.
  assert.match(block, /const storedRecord = await heldResults\.gradeEntryFor\(\{\s*assignment, question, questionIndex: checkpoint\.questionIndex, record: finalization\.record, /);
  assert.match(block, /\.\.\.await questionRecordUpdates\(\{\s*writer: transaction, gradeRef, studentId: gradeRef\.id, assignmentId,\s*questionKey: String\(checkpoint\.questionIndex\), record: storedRecord,/);
  assert.match(block, /new FieldPath\("supportUsageByAssignment", assignmentId\)/);
  assert.match(block, /new FieldPath\("classworkGradesByAssignment", assignmentId\)/);
  assert.match(block, /new FieldPath\("dolGradesByAssignment", assignmentId, finalization\.dolDateKey\)/);
  assert.match(block, /transaction\.update\(gradeRef, \.\.\.gradeUpdates\)/);
});

test('a deferred reconcile of revision 1 leaves revision 2 queued, and a second drain sends it', async () => {
  /*
   * The full race, driven deliberately:
   *   enqueue revision 1 → start the drain → while its reconcile is still
   *   pending, enqueue revision 2 under the SAME deterministic action id →
   *   resolve revision 1 → revision 2 must still be queued → drain again →
   *   revision 2 reconciles → nothing remains.
   */
  const storage = createMemoryOutboxStorage();
  const identity = { studentId: STUDENT, assignmentId: ASSIGNMENT, questionIndex: 0 };
  const checkpoint = (revision, value, isComplete) => createDurableAction({
    kind: 'responseCheckpoint',
    actionId: 'response_checkpoint:coalesced',
    ...identity,
    payload: { documentId: 'coalesced', revision, isComplete, response: { kind: 'scalar', value } },
  });

  await enqueueDurableAction(checkpoint(1, '7', true), { storage });

  let releaseFirstReconcile;
  const firstReconcileStarted = new Promise((resolve) => { releaseFirstReconcile = resolve; });
  let resolveFirst;
  const firstReconcileGate = new Promise((resolve) => { resolveFirst = resolve; });
  const reconciledRevisions = [];

  const firstDrain = drainDurableActions({
    storage,
    studentId: STUDENT,
    reconcile: async (action) => {
      reconciledRevisions.push(action.payload.revision);
      releaseFirstReconcile();
      await firstReconcileGate;
      return { status: 'durable' };
    },
  });

  await firstReconcileStarted;
  // The student clears their answer while revision 1 is still in flight.
  await enqueueDurableAction(checkpoint(2, '', false), { storage });
  resolveFirst();
  const firstResult = await firstDrain;

  assert.deepEqual(reconciledRevisions, [1]);
  assert.equal(firstResult.remaining, 1, 'revision 2 was not deleted by revision 1 finishing');
  const queued = await listDurableActions({ storage, studentId: STUDENT });
  assert.equal(queued[0].payload.revision, 2);
  assert.equal(queued[0].payload.isComplete, false);

  const secondResult = await drainDurableActions({
    storage,
    studentId: STUDENT,
    reconcile: async (action) => { reconciledRevisions.push(action.payload.revision); return { status: 'durable' }; },
  });
  assert.deepEqual(reconciledRevisions, [1, 2], 'the newest revision reconciled on the next drain');
  assert.equal(secondResult.remaining, 0);
  assert.equal((await listDurableActions({ storage, studentId: STUDENT })).length, 0);
});

test('the removal guard owns its transaction, so its handler cannot be clobbered', () => {
  /*
   * This guard exists because the first version of the fix routed through
   * `transactionRequest`, which assigns its OWN `onsuccess` to whatever request
   * it is handed. That silently replaced the read handler and the delete was
   * never issued — every row stayed queued forever. The in-memory adapter has
   * its own correct implementation, so no unit test could see it; only
   * tests/browser/durableOutboxRecovery.mjs, against real IndexedDB, caught it.
   */
  const source = readFileSync(new URL('../../src/platform/performance/durableActionOutbox.js', import.meta.url), 'utf8');
  const start = source.indexOf('const removeIfCurrentTransaction');
  assert.ok(start > 0, 'removeIfCurrent must own its own transaction');
  const block = source.slice(start, source.indexOf('export const indexedDbOutboxStorage'));
  // The read and the delete share one readwrite transaction.
  assert.match(block, /database\.transaction\(STORE_NAME, 'readwrite'\)/);
  assert.match(block, /const read = store\.get\(actionId\);/);
  assert.match(block, /store\.delete\(actionId\);/);
  // It resolves on transaction completion, not on the request's own success.
  assert.match(block, /transaction\.oncomplete = \(\) => resolve\(removed\)/);
  // And it must NOT go back through the shared helper that overwrites onsuccess.
  assert.doesNotMatch(block, /transactionRequest\(/);
  // The memory adapter mirrors the semantics so unit tests stay meaningful.
  assert.match(source, /async removeIfCurrent\(actionId, expectedCreatedOrder\) \{/);
});

test('transactionRequest assigns its own onsuccess, which is why removeIfCurrent avoids it', () => {
  // Pins the reason the guard above exists: if this helper ever stopped
  // overwriting the handler, the constraint could be relaxed deliberately
  // rather than by accident.
  const source = readFileSync(new URL('../../src/platform/performance/durableActionOutbox.js', import.meta.url), 'utf8');
  const start = source.indexOf('const transactionRequest');
  const block = source.slice(start, source.indexOf('const removeIfCurrentTransaction'));
  assert.match(block, /request\.onsuccess = \(\) => \{ result = request\.result; \};/);
});

test('a unique-id submission is still removed normally', async () => {
  // The guard must not change behaviour for actions that never coalesce.
  const storage = createMemoryOutboxStorage();
  for (const questionIndex of [0, 1, 2]) {
    await enqueueDurableAction(createDurableAction({
      kind: 'ordinarySubmission', studentId: STUDENT, assignmentId: ASSIGNMENT, questionIndex,
      payload: { previousTotalAttempts: 0, record: {} },
    }), { storage });
  }
  const result = await drainDurableActions({ storage, studentId: STUDENT, reconcile: async () => ({ status: 'durable' }) });
  assert.equal(result.recovered, 3);
  assert.equal(result.remaining, 0);
});

/* ==========================================================================
 * A BACKGROUND SAVE MERGES. IT NEVER REPLACES THE DOCUMENT.
 *
 * The bug these cover: the sync sent a whole document built only from THIS
 * session's pending edits, and the store wrote it with setDoc. A device that
 * restored ten questions and then edited one erased the other nine — for every
 * device.
 * ======================================================================== */

/** Run a patch through the same merge the Firestore transaction runs. */
const applyPatch = (existing, patch) => mergeWorkspaceDraftDocument({ existing, patch });

const entryFor = (questionIndex, value, savedAt) => ({
  key: draftKey(questionIndex, 'literal'),
  value,
  savedAt,
  questionIndex,
});

const serverWith = (entries, extra = {}) => applyPatch(null, buildWorkspaceDraftPatch({
  studentId: STUDENT, assignmentId: ASSIGNMENT, entries, ...extra,
}));

const valueOf = (document, questionIndex) => readWorkspaceDraftEntries(document)
  .find((entry) => entry.questionIndex === questionIndex)?.value;

test('a fresh device that edits one new question keeps the three it restored', () => {
  const server = serverWith([entryFor(1, 'one', 10), entryFor(2, 'two', 11), entryFor(3, 'three', 12)]);
  assert.equal(server.entries.length, 3);
  // Fresh Chromebook: it restored Q1-Q3, then the student works on Q4 only.
  const { sync, scheduler, writes } = trackingSync();
  sync.record({ key: draftKey(4, 'literal'), value: 'four', savedAt: 20 });
  scheduler.runAll();
  const merged = applyPatch(server, writes[0]);
  assert.deepEqual(readWorkspaceDraftEntries(merged).map((entry) => entry.questionIndex).sort(), [1, 2, 3, 4]);
  assert.equal(valueOf(merged, 1), 'one');
  assert.equal(valueOf(merged, 4), 'four');
});

test('editing one of ten questions leaves the other nine', () => {
  const server = serverWith(Array.from({ length: 10 }, (_, index) => entryFor(index, `q${index}`, 100 + index)));
  const { sync, scheduler, writes } = trackingSync();
  sync.record({ key: draftKey(5, 'literal'), value: 'edited', savedAt: 500 });
  scheduler.runAll();
  assert.equal(writes[0].entries.length, 1, 'only the changed entry is sent');
  const merged = applyPatch(server, writes[0]);
  assert.equal(readWorkspaceDraftEntries(merged).length, 10);
  assert.equal(valueOf(merged, 5), 'edited');
  assert.equal(valueOf(merged, 9), 'q9');
});

test('updating the resume position alone does not erase draft entries', () => {
  const server = serverWith([entryFor(0, 'kept', 10), entryFor(1, 'also kept', 11)]);
  const { sync, scheduler, writes } = trackingSync();
  sync.setResume({ questionIndex: 7, activityRole: 'classwork', variantIndex: 0, updatedAt: 900 });
  scheduler.runAll();
  assert.equal(writes[0].entries.length, 0, 'a resume update sends no draft entries');
  const merged = applyPatch(server, writes[0]);
  assert.equal(readWorkspaceDraftEntries(merged).length, 2);
  assert.equal(merged.resume.questionIndex, 7);
});

test('updating Practice Mode alone does not erase ordinary draft entries', () => {
  const server = serverWith([entryFor(0, 'kept', 10)]);
  const { sync, scheduler, writes } = trackingSync();
  sync.setPractice({ 0: { status: 'correct' } });
  scheduler.runAll();
  const merged = applyPatch(server, writes[0]);
  assert.equal(valueOf(merged, 0), 'kept');
  assert.equal(merged.practice[0].status, 'correct');
});

test('editing an ordinary question does not erase Practice Mode', () => {
  const withPractice = applyPatch(null, buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [],
    practice: { 3: { status: 'attempted', attemptCount: 2 } }, hasPractice: true, practiceUpdatedAt: 50,
  }));
  assert.equal(withPractice.practice[3].attemptCount, 2);
  const { sync, scheduler, writes } = trackingSync();
  sync.record({ key: draftKey(0, 'literal'), value: 'ordinary work', savedAt: 60 });
  scheduler.runAll();
  const merged = applyPatch(withPractice, writes[0]);
  assert.equal(merged.practice[3].attemptCount, 2, 'Practice Mode survived a draft write');
  assert.equal(valueOf(merged, 0), 'ordinary work');
});

test('editing an ordinary question does not erase the resume position', () => {
  const withResume = applyPatch(null, buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [],
    resume: { questionIndex: 6, activityRole: 'practice', variantIndex: 1, updatedAt: 40 }, hasResume: true,
  }));
  const { sync, scheduler, writes } = trackingSync();
  sync.record({ key: draftKey(0, 'literal'), value: 'ordinary work', savedAt: 60 });
  scheduler.runAll();
  assert.equal(writes[0].hasResume, false, 'an entries-only patch must not claim to carry a resume');
  const merged = applyPatch(withResume, writes[0]);
  assert.equal(merged.resume.questionIndex, 6, 'the resume position survived a draft write');
  assert.equal(valueOf(merged, 0), 'ordinary work');
});

test('two devices editing different questions both survive', () => {
  let server = serverWith([]);
  const deviceA = trackingSync();
  const deviceB = trackingSync();
  deviceA.sync.record({ key: draftKey(1, 'literal'), value: 'from A', savedAt: 100 });
  deviceB.sync.record({ key: draftKey(2, 'literal'), value: 'from B', savedAt: 101 });
  deviceA.scheduler.runAll();
  deviceB.scheduler.runAll();
  // Serialized by the transaction, in either order.
  server = applyPatch(server, deviceA.writes[0]);
  server = applyPatch(server, deviceB.writes[0]);
  assert.equal(valueOf(server, 1), 'from A');
  assert.equal(valueOf(server, 2), 'from B');

  const reversed = applyPatch(applyPatch(serverWith([]), deviceB.writes[0]), deviceA.writes[0]);
  assert.equal(valueOf(reversed, 1), 'from A');
  assert.equal(valueOf(reversed, 2), 'from B');
});

test('for the same key the newer save wins, and a stale device cannot wipe it', () => {
  // A per-device revision would be meaningless here: device A's revision 15
  // and device B's revision 2 say nothing about which is newer. The entry's own
  // savedAt does.
  let server = serverWith([entryFor(1, 'newer work', 5_000)]);
  const stale = buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT,
    entries: [entryFor(1, 'stale work', 1_000)],
  });
  server = applyPatch(server, stale);
  assert.equal(valueOf(server, 1), 'newer work', 'the stale device did not overwrite newer work');

  const newer = buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT,
    entries: [entryFor(1, 'newest work', 9_000)],
  });
  assert.equal(valueOf(applyPatch(server, newer), 1), 'newest work');
});

test('a stale resume or Practice update cannot roll back a newer one', () => {
  // Practice is merged per question by progress (practiceTrackerMerge.mjs), so
  // the records are the ones a student can actually have: the newer one is the
  // second try that came out correct, the stale one the first try.
  let server = applyPatch(null, buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [],
    resume: { questionIndex: 9, activityRole: 'dol', variantIndex: 0, updatedAt: 5_000 }, hasResume: true,
    practice: { 1: { status: 'correct', attemptCount: 2, totalAttempts: 2 } }, hasPractice: true, practiceUpdatedAt: 5_000,
  }));
  server = applyPatch(server, buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [],
    resume: { questionIndex: 2, activityRole: 'warmup', variantIndex: 0, updatedAt: 1_000 }, hasResume: true,
    practice: { 1: { status: 'attempted', attemptCount: 1, totalAttempts: 1 } }, hasPractice: true, practiceUpdatedAt: 1_000,
  }));
  assert.equal(server.resume.questionIndex, 9);
  assert.equal(server.practice[1].status, 'correct');
});

test('a failed write and its retry cannot revert a newer unrelated entry', async () => {
  const scheduler = manualScheduler();
  let attempts = 0;
  let server = serverWith([entryFor(1, 'device A work', 100)]);
  const sync = createWorkspaceDraftSync({
    studentId: STUDENT,
    assignmentId: ASSIGNMENT,
    scheduler,
    flush: async ({ document }) => {
      attempts += 1;
      if (attempts === 1) throw new Error('offline');
      server = applyPatch(server, document);
    },
  });
  sync.record({ key: draftKey(2, 'literal'), value: 'device B work', savedAt: 200 });
  scheduler.runAll();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(attempts, 1);

  // Another device lands newer work for question 1 while this one is retrying.
  server = applyPatch(server, buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [entryFor(1, 'device A newer', 300)],
  }));

  scheduler.runAll();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(valueOf(server, 1), 'device A newer', 'the retry did not revert the newer unrelated entry');
  assert.equal(valueOf(server, 2), 'device B work');
});

test('an edit made while a flush is in flight is not dropped when that flush succeeds', async () => {
  const scheduler = manualScheduler();
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let server = serverWith([]);
  const sync = createWorkspaceDraftSync({
    studentId: STUDENT,
    assignmentId: ASSIGNMENT,
    scheduler,
    flush: async ({ document }) => { await gate; server = applyPatch(server, document); },
  });
  sync.record({ key: draftKey(0, 'literal'), value: 'first', savedAt: 10 });
  scheduler.runAll();
  // The student keeps typing while the write is in flight.
  sync.record({ key: draftKey(0, 'literal'), value: 'second', savedAt: 20 });
  release();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(valueOf(server, 0), 'first');
  // The newer value is still pending and goes out on the next flush.
  assert.deepEqual(sync.pendingKeys(), [draftKey(0, 'literal')]);
  scheduler.runAll();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(valueOf(server, 0), 'second');
});

test('the store merges inside a transaction rather than replacing the document', () => {
  const storeSource = readFileSync(new URL('../../src/platform/persistence/workspaceDraftStore.js', import.meta.url), 'utf8');
  // Every save reads what is stored inside its transaction, alone or in the
  // opening read's (openWorkspaceDraft, held for the first save), and writes
  // the merge of the two (draftOpeningReadOnce.test.mjs runs both).
  const alone = region(storeSource, 'export const writeWorkspaceDraft', '\n};', 'the save on its own');
  assert.match(alone, /await runTransaction\(db, async \(transaction\) => \{\s*const existing = storedData\(await transaction\.get\(reference\)\);[\s\S]*droppedKeys = writeMerged\(transaction, reference, existing, patch\);/);
  const held = region(storeSource, 'export const openWorkspaceDraft', '\n};', 'the held read');
  assert.match(held, /transact: \(update\) => \(globalThis\.__BROWSER_CARRIES_DISTRICT__ \? db\.callerDistrictReady\(\)\.then\(\(\) => runTransaction\(db, update\)\) : runTransaction\(db, update\)\),\s*read: async \(transaction\) => storedData\(await transaction\.get\(reference\)\),\s*write: \(transaction, existing, patch\) => \(\{ written: true, droppedKeys: writeMerged\(transaction, reference, existing, patch\) \}\),/);
  // The merge (with the report of what its caps left out, Batch 3) is what is set.
  const merged = region(storeSource, 'const writeMerged = ', '\n};', 'the merged write');
  assert.match(merged, /const report = mergeWorkspaceDraftDocumentReport\(\{ existing, patch \}\);/);
  assert.match(merged, /transaction\.set\(reference, \{\s*\.\.\.report\.document,/);
  // A bare setDoc of the caller's document is what caused the data loss.
  assert.doesNotMatch(storeSource, /await setDoc\(/);
});

test('the merge is bounded, keeping the newest work when the caps are reached', () => {
  const many = Array.from({ length: MAX_WORKSPACE_DRAFT_ENTRIES + 20 }, (_, index) => entryFor(index, `q${index}`, index + 1));
  const merged = serverWith(many);
  assert.equal(merged.entries.length, MAX_WORKSPACE_DRAFT_ENTRIES);
  const savedAts = merged.entries.map((entry) => entry.savedAt);
  assert.equal(Math.min(...savedAts) > 20, true, 'the oldest drafts are the ones dropped');
});

/* ===========================================================================
 * A TOOL'S WORKSPACE IS ONE RECORD OF FIELDS, MERGED FIELD BY FIELD.
 *
 * `${draftKey}:work:${scope}` (usePersistentToolState) holds every answerable
 * value of a tool — the Multiple Representations board keeps twenty of them,
 * and its collapsed panels, in one record — and a field is in the record only
 * once a device has set it. The question opens before the server's copy is
 * read (PQ-044), so on a Chromebook that has never seen this work the record
 * starts empty, and the student's first edit — a typed box, a collapsed panel,
 * a "Find the slope" — saved `{ thatField }` as the newest copy of the whole
 * workspace. Newest-wins per key then kept that on the server and restored it
 * over every other device: the whole board, gone everywhere.
 * ======================================================================== */

const BOARD_KEY = draftKey(4, 'work:tool');
const fullBoard = () => ({
  slopeInterceptEquation: 'y=-2x+6',
  standardFormEquation: '2x+y=6',
  tableRows: [{ x: '0', y: '6' }, { x: '1', y: '4' }, { x: '2', y: '2' }, { x: '3', y: '0' }],
  graph1Points: [[3, 0], [0, 6]],
  processLog: { v: 1, bind: 'lmr1-0123456789abcdef', entries: [{ id: 'readSlopeIntercept-1', strategy: 'readSlopeIntercept', from: 'given', at: 1, tries: 1, ev: { m: '-2', b: '6' } }] },
  expandedCards: { equationForms: true, features: true, table: true, context: true, graph1: true, graph2: true, graph3: true },
});
const boardEntry = (value, savedAt) => ({ key: BOARD_KEY, value, savedAt, questionIndex: 4, savedAtIsEdit: true });

test('a fresh Chromebook\'s first edit to a tool workspace keeps every field the server already had', () => {
  const server = serverWith([boardEntry(fullBoard(), 1_000)]);
  // Chromebook B has never seen this work: its record starts empty, and the
  // student collapses one panel before the server's copy has been read.
  const deviceB = trackingSync();
  const collapsed = { ...fullBoard().expandedCards, table: false };
  // Its record says it started from nothing, and which field the student edited.
  deviceB.sync.record({ key: BOARD_KEY, value: { expandedCards: collapsed, [TOOL_WORKSPACE_FRESH_FIELD]: ['expandedCards'] }, savedAt: 2_000, edit: true });
  deviceB.scheduler.runAll();
  const merged = applyPatch(server, deviceB.writes[0]);
  const board = readWorkspaceDraftEntries(merged).find((entry) => entry.key === BOARD_KEY);
  assert.equal(board.value.slopeInterceptEquation, 'y=-2x+6', 'the equation from Chromebook A survives');
  assert.deepEqual(board.value.tableRows, fullBoard().tableRows, 'the table survives');
  assert.deepEqual(board.value.graph1Points, [[3, 0], [0, 6]], 'the graph survives');
  assert.equal(board.value.processLog.entries.length, 1, 'the established facts survive');
  assert.equal(board.value.expandedCards.table, false, 'and Chromebook B\'s own change is kept');
  assert.equal(board.savedAt, 2_000, 'the merged copy is as new as the newest edit');
  assert.equal(board.savedAtIsEdit, true);
  assert.equal(TOOL_WORKSPACE_FRESH_FIELD in board.value, false, 'merged with the server copy, it is no longer fresh');
});

test('the merge does not depend on which save reaches the server first', () => {
  // Chromebook A's save was still pending (offline, or inside the debounce)
  // when Chromebook B's partial record landed.
  const partialFirst = serverWith([boardEntry({ slopeInterceptEquation: 'y=-2x+7', [TOOL_WORKSPACE_FRESH_FIELD]: ['slopeInterceptEquation'] }, 2_000)]);
  const merged = applyPatch(partialFirst, buildWorkspaceDraftPatch({ studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [boardEntry(fullBoard(), 1_000)] }));
  const board = readWorkspaceDraftEntries(merged).find((entry) => entry.key === BOARD_KEY);
  assert.equal(board.value.slopeInterceptEquation, 'y=-2x+7', 'the field the student edited comes from the fresh copy');
  assert.deepEqual(board.value.tableRows, fullBoard().tableRows, 'a field only the older copy holds is kept');
  assert.equal(board.savedAt, 2_000);
});

test('starting a tool over still clears it everywhere, and other drafts still replace whole', () => {
  // "Start over" tombstones the whole record with null (resetQuestionDraftFamily).
  const reset = applyPatch(serverWith([boardEntry(fullBoard(), 1_000)]), buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [boardEntry(null, 2_000)],
  }));
  assert.equal(readWorkspaceDraftEntries(reset).find((entry) => entry.key === BOARD_KEY).value, null);
  // The first edit after the reset starts a new record; the tombstone keeps nothing for it to merge.
  const restarted = applyPatch(reset, buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [boardEntry({ slopeInterceptEquation: 'y=x' }, 3_000)],
  }));
  assert.deepEqual(readWorkspaceDraftEntries(restarted).find((entry) => entry.key === BOARD_KEY).value, { slopeInterceptEquation: 'y=x' });
  // A draft that is not a tool workspace is a whole state, not a set of fields.
  const literal = applyPatch(serverWith([entryFor(4, { answer: '12', unit: 'cm' }, 1_000)]), buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [entryFor(4, { answer: '13' }, 2_000)],
  }));
  assert.deepEqual(valueOf(literal, 4), { answer: '13' });
});

test('Start over still sticks when the student types again before the reset reaches the server', () => {
  // The sync keeps one pending entry per key, so a reset followed by an edit
  // inside the debounce — or while offline — sends only the new record. It is
  // built on the reset (not fresh), so it replaces the old work whole.
  const server = serverWith([boardEntry(fullBoard(), 1_000)]);
  const device = trackingSync();
  device.sync.record({ key: BOARD_KEY, value: null, savedAt: 2_000, edit: true });
  device.sync.record({ key: BOARD_KEY, value: { slopeInterceptEquation: 'y=x' }, savedAt: 3_000, edit: true });
  device.scheduler.runAll();
  assert.equal(device.writes[0].entries.length, 1, 'only the newest copy of the key is sent');
  const merged = applyPatch(server, device.writes[0]);
  assert.deepEqual(readWorkspaceDraftEntries(merged).find((entry) => entry.key === BOARD_KEY).value, { slopeInterceptEquation: 'y=x' });
});

test('only what the fresh device\'s student edited overrides; a newer copy that is not fresh still replaces whole', () => {
  // A tool that sets a field as it mounts (a derived default) puts it in the
  // record without the student touching it. On a fresh device that value was
  // derived without the server's copy, so it must not override it.
  const server = serverWith([boardEntry(fullBoard(), 1_000)]);
  const fresh = buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT,
    entries: [boardEntry({ tableRows: [{ x: '', y: '' }], featureSlope: '-2', [TOOL_WORKSPACE_FRESH_FIELD]: ['featureSlope'] }, 2_000)],
  });
  const merged = readWorkspaceDraftEntries(applyPatch(server, fresh)).find((entry) => entry.key === BOARD_KEY).value;
  assert.deepEqual(merged.tableRows, fullBoard().tableRows, 'a field the student did not edit there keeps the server\'s value');
  assert.equal(merged.featureSlope, '-2', 'a field only the fresh copy holds is kept');
  // Newer and built on a copy of its own (not fresh): the ordinary rule, whole,
  // whether what it replaces was fresh or not.
  const freshStored = serverWith([boardEntry({ featureSlope: '4', [TOOL_WORKSPACE_FRESH_FIELD]: ['featureSlope'] }, 1_000)]);
  const own = buildWorkspaceDraftPatch({ studentId: STUDENT, assignmentId: ASSIGNMENT, entries: [boardEntry({ slopeInterceptEquation: 'y=4x' }, 2_000)] });
  assert.deepEqual(readWorkspaceDraftEntries(applyPatch(freshStored, own)).find((entry) => entry.key === BOARD_KEY).value, { slopeInterceptEquation: 'y=4x' });
});

test('the server read settles a workspace this device started from nothing before restoring, and remounts the open question for either', () => {
  const app = appSource.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
  assert.match(app, /import \{[^}]*\breconcileToolWorkspaceDrafts\b[^}]*\} from '\.\/questionDraftStorage';/, 'imported next to its call');
  const start = app.indexOf('const readServerCopy = () => {');
  assert.notEqual(start, -1, 'the server read is where it was');
  const read = app.slice(start, app.indexOf('\n    readServerCopy();', start));
  // (It also takes the canonical guard, and field-record drafts are settled
  // beside it — Batch 3; fieldRecordDraftMerge.test.mjs.)
  const settle = read.indexOf('reconcileToolWorkspaceDrafts(entries, { studentId: user.id, assignmentId: activeAssignmentId');
  const restore = read.indexOf('restoreQuestionDrafts(restorable');
  assert.notEqual(settle, -1, 'the read settles fresh workspaces');
  assert.ok(restore > settle, 'before the restore, so a newer server copy is not then swapped in over the student\'s edits');
  // Both report what they wrote in, and the question on screen remounts for
  // either when it is one of its own drafts (draftRestoreRemountScope.test.mjs).
  assert.match(read.slice(settle), /^reconcileToolWorkspaceDrafts\(entries, \{[^}]*\bchanged \}\);/, 'the settle reports the workspaces it changed');
  assert.match(read.slice(restore), /^restoreQuestionDrafts\(restorable\b[^;]*\{ changed \}\);\s*if \(draftsOfQuestionChanged\(changed, currentQuestionIndexRef\.current\)\) \{[\s\S]*?setWorkspaceDraftGeneration\(\(value\) => value \+ 1\);/, 'and the question remounts for either');
});

test('a merge that would outgrow the value cap falls back to the newer copy, whole', () => {
  // Each copy fits; together they would not. The ordinary rule then applies.
  const big = (prefix) => Object.fromEntries(Array.from({ length: 30 }, (_, index) => [`${prefix}${index}`, 'x'.repeat(300)]));
  const server = serverWith([boardEntry(big('a'), 1_000)]);
  const fresh = buildWorkspaceDraftPatch({
    studentId: STUDENT, assignmentId: ASSIGNMENT,
    entries: [boardEntry({ ...big('b'), [TOOL_WORKSPACE_FRESH_FIELD]: ['b0'] }, 2_000)],
  });
  const board = readWorkspaceDraftEntries(applyPatch(server, fresh)).find((entry) => entry.key === BOARD_KEY);
  assert.equal(board.savedAt, 2_000);
  assert.equal('a0' in board.value, false, 'nothing is merged in past the cap');
  assert.equal(board.value.b0, 'x'.repeat(300));
});

test('leaving the assignment while a save is in flight still sends the edits made during it — once', async () => {
  // App.jsx's teardown is flushNow() then stop(). With a save already on its
  // way, flushNow hands it back without sending what changed since, and a
  // stopped sync scheduled nothing after it: those last edits stayed on this
  // Chromebook, and a tool workspace never offers its draft again on opening,
  // so another device never saw them.
  const scheduler = manualScheduler();
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let server = serverWith([]);
  let writes = 0;
  const sync = createWorkspaceDraftSync({
    studentId: STUDENT,
    assignmentId: ASSIGNMENT,
    scheduler,
    flush: async ({ document }) => { writes += 1; await gate; server = applyPatch(server, document); },
  });
  sync.record({ key: draftKey(0, 'literal'), value: 'first', savedAt: 10 });
  scheduler.runAll();
  sync.record({ key: draftKey(0, 'literal'), value: 'second', savedAt: 20 });
  // The student leaves the assignment before the save lands.
  void sync.flushNow();
  sync.stop();
  assert.equal(writes, 1, 'nothing new is sent while the first save is in flight');
  release();
  for (let turn = 0; turn < 4; turn += 1) await new Promise((resolve) => setImmediate(resolve));
  assert.equal(writes, 2, 'one last save follows it');
  assert.equal(valueOf(server, 0), 'second', 'and it carries the edit made during the first');
  // And then the sync is stopped: nothing further is recorded or sent.
  assert.equal(sync.record({ key: draftKey(1, 'literal'), value: 'late', savedAt: 30 }), false);
  scheduler.runAll();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(writes, 2);
});
