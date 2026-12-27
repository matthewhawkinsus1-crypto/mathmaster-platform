/*
 * WITH NO answerForm ANYWHERE IN THE CALL, THE FOUR CALLABLES ARE EXACTLY AS
 * THEY WERE (SERVER-KEY-FORM-CHECK; the lanes lead's condition).
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * commitTeacherQuestionRepair (with its preview), commitFullAssignmentRepair,
 * createAssignmentContentVersion and seedPathQuestionBank are each called on
 * a call that carries no answerForm setting, and what each answered, wrote and
 * read is recorded: the answer, every document added or changed (with the
 * sha256 of its data), and the database reads and writes the functions made
 * (callableIsolation/touchCounter.mjs). Run-to-run values (Firestore's own
 * ids, UUIDs, times) are replaced (answerFormKeyFixture.mjs normalized), and
 * the administrator's address is recorded as whose it is, not as the address.
 *
 * answerFormKeyServerUnchanged.expected.json is this file's record made on
 * the tree BEFORE the check (5deed0ef9, the pair's head), with
 * ANSWER_FORM_UNCHANGED_WRITE=1; on this tree the record must be the same,
 * byte for byte. Synthetic identities only.
 *
 * The record was made again when the administrator's address became a role in
 * it: on the code that compared an address and on the code that compares a
 * fingerprint, the same byte for byte.
 *
 * Since district R1 the server labels what it creates (stampNewWrites), and the
 * record is from before that: the switches R1 turned on are stood in off here,
 * and those R2 turned on (the caller's own record is read first), so the
 * record stays the one made before the check.
 *
 * WHEN THE STORED LESSON IS CORRECTED, make the record again, and make it
 * twice: with this folder and the corrected lesson on the code before the
 * check (cbd6565cf^), and on this tree. The two must be the same, byte for
 * byte. Against the record before, only the sha256 of the lesson documents
 * may differ, never an answer, a read or a write. One exception: a
 * correction to Question 14 (a2r1-p-14), which this test sends, also changes
 * the planHash in the answers and the sha256 of the version event and the
 * repair history. (answerFormKeyLesson.json has to equal the compiled lesson:
 * tests/platform/answerFormKeyCheck.test.mjs.)
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

import { installTouchCounter, startCounting, stopCounting } from '../callableIsolation/touchCounter.mjs';
import {
  PLAIN_QUESTION, ROOT_ADMIN_EMAIL, fullAudit, normalized, plainSeedItems, questionOf, reworded, storedLesson,
} from './answerFormKeyFixture.mjs';

const { standInDistrictTenancyForTest } = await import('../../../functions/shared/districtTenancy.mjs');
const { adminAuth, changesBetween, db, projectSnapshot, repo, shutdown, signedIn } = await import('./callableHost.mjs');

const EXPECTED = new URL('./answerFormKeyServerUnchanged.expected.json', import.meta.url);
const EMAILS = ['answer-form-unchanged.teacher@example.test', ROOT_ADMIN_EMAIL];
const DISTRICT_RECORDS_READ = 'query districts where status EQUAL {value}';
const IDS = { repair: 'answer-form-unchanged-repair', audit: 'answer-form-unchanged-audit', release: 'answer-form-unchanged-release' };
let restoreTenancy;
let teacher;
let administrator;
const record = {};

const callers = () => ({ teacher: teacher?.uid, administrator: administrator?.uid, administratorAddress: ROOT_ADMIN_EMAIL });
const removeAccounts = () => Promise.all(EMAILS.map((email) => adminAuth.getUserByEmail(email).then((user) => adminAuth.deleteUser(user.uid), () => null)));

/** What `run` answered, wrote and read. */
const recorded = async (run) => {
  const before_ = await projectSnapshot();
  startCounting({});
  let answer;
  try {
    answer = await run();
  } finally {
    record.touches = await stopCounting();
  }
  const after_ = await projectSnapshot();
  const changes = changesBetween(before_, after_);
  // Each written document's data, normalized, by its sha256 (a whole lesson each: the hash keeps the record small and byte-exact).
  const written = Object.fromEntries([...changes.added, ...changes.changed].map((path) => [
    normalized(path, callers()), createHash('sha256').update(JSON.stringify(normalized(after_.get(path).data, callers()))).digest('hex'),
  ]));
  return normalized({ answer, changes, written, reads: record.touches.reads, writes: record.touches.writes, touched: record.touches.touched }, callers());
};

before(async () => {
  installTouchCounter(repo);
  restoreTenancy = standInDistrictTenancyForTest({
    stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false,
  });
  await removeAccounts();
  teacher = await signedIn({ label: 'answer-form-unchanged-teacher', email: EMAILS[0], claims: { role: 'teacher' } });
  administrator = await signedIn({ label: 'answer-form-unchanged-administrator', email: EMAILS[1], claims: { role: 'teacher', admin: true, rootAdmin: true } });
  for (const id of Object.values(IDS)) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('assignments').doc(id).set(storedLesson());
  }
});

after(async () => {
  restoreTenancy?.();
  const added = (await projectSnapshot());
  await Promise.all([...added.keys()].filter((path) => /^(assignments|assignmentRepairAudits|assignmentRepairHistory|assignmentVersionEvents|assignmentPlatformIssues|pathQuestionBank|adminAuditLog)\//.test(path))
    .map((path) => db.doc(path).delete()));
  await removeAccounts();
  await shutdown();
});

test('no answerForm in the call: each callable answers, writes and reads exactly as on the tree before the check', async () => {
  const stored = storedLesson();
  const replacement = reworded(questionOf(stored, PLAIN_QUESTION));
  const runs = {};
  runs.previewTeacherQuestionRepair = await recorded(() => teacher.call('previewTeacherQuestionRepair', {
    assignmentId: IDS.repair, baseRevision: 1, replacements: [{ questionId: PLAIN_QUESTION, question: replacement }],
  }));
  const preview = await teacher.call('previewTeacherQuestionRepair', {
    assignmentId: IDS.repair, baseRevision: 1, replacements: [{ questionId: PLAIN_QUESTION, question: replacement }],
  });
  runs.commitTeacherQuestionRepair = await recorded(() => teacher.call('commitTeacherQuestionRepair', {
    assignmentId: IDS.repair, baseRevision: 1, expectedPlanHash: preview.planHash, replacements: [{ questionId: PLAIN_QUESTION, question: replacement }],
  }));
  runs.commitFullAssignmentRepair = await recorded(() => administrator.call('commitFullAssignmentRepair', fullAudit(IDS.audit, stored, [{ questionId: PLAIN_QUESTION, question: replacement }])));
  runs.createAssignmentContentVersion = await recorded(() => administrator.call('createAssignmentContentVersion', fullAudit(IDS.release, stored, [{ questionId: PLAIN_QUESTION, question: replacement }])));
  runs.seedPathQuestionBank = await recorded(() => administrator.call('seedPathQuestionBank', { items: plainSeedItems(), dryRun: false }));

  // Each went through: the record is of the calls working, not of refusals.
  assert.equal(runs.commitTeacherQuestionRepair.answer.applied, true);
  assert.deepEqual(runs.commitFullAssignmentRepair.answer.changedQuestionIds, [PLAIN_QUESTION]);
  assert.ok(runs.createAssignmentContentVersion.answer.contentVersion >= 2);
  assert.equal(runs.seedPathQuestionBank.answer.imported, true);
  assert.ok(Object.values(runs).every((run) => run.reads + run.writes > 0), 'each call was counted');
  // Today the bank import reads nothing; with no answerForm it still reads nothing.
  assert.equal(runs.seedPathQuestionBank.reads, 0);

  // claimRequired (on since R5): before the handler, the request wrapper reads the district records to learn whether
  // one district is known (the ruling's read). It is kept a minute, so the first call of this process pays it. It is
  // held here and taken off that call, so the record stays the one made before the check.
  const first = runs.previewTeacherQuestionRepair;
  assert.deepEqual(first.touched.filter((entry) => entry === DISTRICT_RECORDS_READ), [DISTRICT_RECORDS_READ], 'the wrapper read the district records, once');
  first.touched = first.touched.filter((entry) => entry !== DISTRICT_RECORDS_READ);
  first.reads -= 1;

  const text = `${JSON.stringify(runs, null, 2)}\n`;
  if (process.env.ANSWER_FORM_UNCHANGED_WRITE === '1') {
    writeFileSync(EXPECTED, text);
    return;
  }
  assert.equal(text, readFileSync(EXPECTED, 'utf8'), 'the same answers, writes and reads as before the check');
});
