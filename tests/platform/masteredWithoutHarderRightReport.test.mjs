// THE COUNT OF STORED "MASTERED" SKILLS WITH NO RIGHT ANSWER TO A HARDER
// QUESTION (scripts/report-mastered-without-harder-right.mjs,
// scripts/lib/masteredWithoutHarderRight.mjs;
// docs/handoffs/lanes/mastered-needs-right.md).
//
// On made-up students, never a real project. Every stored record here is made
// by the real scorer from the same evidence the count then reads. What is held:
//   - each kind: the right answer is there; answered and not right; not right
//     but answers are missing; no harder answer found;
//   - what "right" means: the FINAL attempt, at DOK 3 or above, not removed;
//   - what student screens stop showing as Mastered on the day the rule is switched on;
//   - IT ONLY READS, and prints counts only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { MASTERY_STATUS, isMasteredProfile } from '../../functions/shared/masteryRule.mjs';
import { applyMasteryEvent, masteryEventFacts } from '../../functions/shared/masteryScoring.mjs';
import {
  EVENT_FIELDS, KIND, PROFILE_FIELDS, STUDENT_FIELDS, countLines, finalAnswersBySkill, gatherMasteredWithoutHarderRight, gatherSwitchOnDay, kindOf, masteredOnScreen, switchOnLines, withoutRight,
} from '../../scripts/lib/masteredWithoutHarderRight.mjs';
import { studentView } from '../../scripts/lib/masteryScoringBackfill.mjs';
import { VOIDED_EVIDENCE_FIELD } from '../../scripts/lib/pathChoiceMasteryRemoval.mjs';
import { splitQuestionRecord } from '../../functions/shared/gradeEntryStorage.mjs';
import { recordQuestionAttempt } from '../../src/attemptPolicy.js';
import { studentScopedAssignment } from '../../src/platform/assignments/studentAssignmentScope.js';
import { readOnlyStore } from './helpers/readOnlyFirestore.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TOOL = 'scripts/report-mastered-without-harder-right.mjs';
const LIBRARY = 'scripts/lib/masteredWithoutHarderRight.mjs';
const helpers = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const SKILL = 'A.5A';
const HOUR = 3600000;
const NEVER = 'NEVER-READ';

const event = (studentId, index, { q = `q${index}`, right = true, dok = 2, n = 1, at = index, code = SKILL, role = 'practice', modified = false } = {}) => ({
  eventKey: `${studentId}-${index}`,
  studentId,
  occurredAt: Date.UTC(2026, 9, 1) + at * HOUR,
  masteryEvidenceKeys: [`texas:${code}`],
  questionSnapshot: { questionInstanceId: q, dok, familyId: 'f', prompt: NEVER },
  source: { kind: 'path', activityRole: role },
  performance: { score: right ? 1 : 0, isCorrect: right, attemptNumber: n },
  submittedResponse: NEVER,
  supportUsage: modified ? { modified: true, note: NEVER } : { note: NEVER },
});
const right = (count) => Array.from({ length: count }, () => ({}));
const WRONG_3 = { dok: 3, right: false };

const documents = new Map();
/** Scores `answers` into the student's stored record; `kept` says which of the events are still stored. */
const student = (studentId, answers, { kept = () => true, voided = [], extra = {} } = {}) => {
  const events = answers.map((options, index) => event(studentId, index, options));
  const profiles = {};
  events.forEach((evidence) => {
    const facts = masteryEventFacts(evidence, helpers);
    facts.codes.forEach((code) => { profiles[code] = applyMasteryEvent(profiles[code], facts, code, { now: evidence.occurredAt }).entry; });
  });
  documents.set(`studentMasteryProfiles/${studentId}`, {
    studentId, profiles, displayName: NEVER,
    ...(voided.length ? { [VOIDED_EVIDENCE_FIELD]: Object.fromEntries(voided.map((index) => [`v${index}`, { eventKey: `${studentId}-${index}` }])) } : {}),
  });
  events.filter((_, index) => kept(index)).forEach((evidence) => documents.set(`grades/${studentId}/evidenceEvents/${evidence.eventKey}`, evidence));
  documents.set(`grades/${studentId}`, { displayName: NEVER, gradesByAssignment: {}, ...extra });
  return profiles;
};

/** An assignment of one question on the skill. */
const question = { questionId: 'aq0', type: 'algebra', dok: 2, alignments: [{ framework: 'teks', code: SKILL, role: 'primary', evidenceLevel: 'assessed' }] };
documents.set('assignments/A1', { title: NEVER, assignedClassIds: ['C1'], questions: [question] });

// 6 right at DOK 2 and one wrong at DOK 3 is 86: Mastered today.
student('s01-right', [...right(6), { dok: 3 }]);
student('s02-wrong', [...right(6), WRONG_3]);
student('s03-right-then-wrong', [...right(6), { q: 'h', dok: 3 }, { q: 'h', ...WRONG_3, n: 2 }]);
student('s04-wrong-then-right', [...right(6), { q: 'h', ...WRONG_3 }, { q: 'h', dok: 3, n: 2 }]);
student('s05-dok4-right', [...right(6), { dok: 4 }]);
// The right DOK-3 answer is no longer stored: a wrong one is, and the record counts more than was found.
student('s06-some-missing', [...right(7), { dok: 3 }, WRONG_3], { kept: (index) => index !== 7 });
student('s07-none-found', [...right(6), { dok: 3 }], { kept: (index) => index !== 6 });
student('s08-removed', [...right(6), { dok: 3 }], { voided: [6] });
student('s09-not-mastered', [...right(1), WRONG_3]);
student('s10-wrong-too', [...right(6), WRONG_3]);
// Two Mastered skills, one of each; a modified DOK-3 answer right counts as right, as today.
student('s11-two-skills', [
  ...right(6), WRONG_3, ...Array.from({ length: 4 }, () => ({ code: 'A.3A' })), { code: 'A.3A', dok: 3, modified: true },
]);
// An event that names another student is not this student's (the trigger skips it).
documents.set('grades/s02-wrong/evidenceEvents/not-theirs', event('someone-else', 99, { dok: 3 }));
documents.set('studentMasteryProfiles/s12-empty', { studentId: 's12-empty' });
documents.set('studentMasteryProfiles/s13-malformed', { profiles: { [SKILL]: null, 'A.3A': 'x' } });

const gather = async (options = {}) => {
  const store = readOnlyStore(documents);
  return { ...store, report: await gatherMasteredWithoutHarderRight({ db: store.db, documentId: '__name__', helpers, ...options }) };
};

const finalsOf = (studentId) => finalAnswersBySkill({
  studentId, helpers,
  events: [...documents].filter(([key]) => key.startsWith(`grades/${studentId}/evidenceEvents/`)).map(([key, evidence]) => ({ id: key.split('/').at(-1), evidence })),
})[SKILL];
const kindFor = (studentId) => kindOf(documents.get(`studentMasteryProfiles/${studentId}`).profiles[SKILL], finalsOf(studentId));

test('every made-up record is Mastered today by the real scorer, but the one meant not to be', () => {
  const mastered = [...documents].filter(([key]) => key.startsWith('studentMasteryProfiles/s')).filter(([, data]) => data.profiles?.[SKILL] && isMasteredProfile(data.profiles[SKILL])).map(([key]) => key.split('/')[1]);
  assert.deepEqual(mastered.map((id) => id.slice(0, 3)), ['s01', 's02', 's04', 's05', 's06', 's07', 's08', 's10', 's11', 's03'].sort());
});

test('each skill is sorted by the final attempt at its harder questions, and what cannot be told is said so', () => {
  assert.equal(kindFor('s01-right'), KIND.RIGHT);
  assert.equal(kindFor('s02-wrong'), KIND.NOT_RIGHT, 'another student\'s right answer is not theirs');
  assert.equal(kindFor('s03-right-then-wrong'), KIND.NOT_RIGHT, 'the final attempt is the one that counts');
  assert.equal(kindFor('s04-wrong-then-right'), KIND.RIGHT);
  assert.equal(kindFor('s05-dok4-right'), KIND.RIGHT, 'above DOK 3 counts, as in the rule');
  assert.equal(kindFor('s06-some-missing'), KIND.SOME_MISSING, 'the record counts more questions than were found');
  assert.equal(kindFor('s07-none-found'), KIND.NONE_FOUND);
  assert.equal(kindOf({}, undefined), KIND.NONE_FOUND);
});

test('two tries stored with the same time: the higher attempt number is the final one, whichever is read first', () => {
  for (const [first, second] of [[1, 2], [2, 1]]) {
    const tries = [first, second].map((n, index) => event('tie', index, { q: 'h', dok: 3, n, right: n === 2, at: 5 }));
    const finals = finalAnswersBySkill({ studentId: 'tie', helpers, events: tries.map((evidence) => ({ id: evidence.eventKey, evidence })) })[SKILL];
    assert.deepEqual([...finals.values()], [{ isCorrect: true, dok: 3 }]);
  }
});

test('the whole count, whatever the page size', async () => {
  for (const pageSize of [1, 3, 13, 100]) {
    // eslint-disable-next-line no-await-in-loop
    const { report, attempts } = await gather({ pageSize });
    assert.deepEqual(report, {
      students: 13, studentsWithMastered: 10, mastered: 11, studentsWithoutRight: 7,
      kinds: {
        [KIND.RIGHT]: 4, // s01, s04, s05, s11's second skill
        [KIND.NOT_RIGHT]: 4, // s02, s03, s10, s11
        [KIND.SOME_MISSING]: 1, // s06
        [KIND.NONE_FOUND]: 2, // s07, s08 (removed from mastery)
      },
    }, `page size ${pageSize}`);
    assert.equal(withoutRight(report), 7);
    assert.deepEqual(attempts, [], 'no write was attempted');
  }
});

// The day the rule is switched on. A question's record: right first time.
const once = () => recordQuestionAttempt({ record: null, isCorrect: true, supportUsage: {} }).record;
const shownBy = (rows) => {
  const store = readOnlyStore(new Map(rows));
  return { ...store, day: (options = {}) => gatherSwitchOnDay({ db: store.db, documentId: '__name__', ...options }) };
};

test('SWITCH-ON DAY: a skill shown as Mastered from the assignment average alone is counted; one the evidence calls Mastered is not', async () => {
  const mastered = documents.get('studentMasteryProfiles/s02-wrong').profiles;
  const secure = student('scratch', right(3));
  ['studentMasteryProfiles/scratch', 'grades/scratch', ...[0, 1, 2].map((n) => `grades/scratch/evidenceEvents/scratch-${n}`)].forEach((key) => documents.delete(key));
  const grade = { classId: 'C1', gradesByAssignment: { A1: { 0: once() } } };
  const { attempts, day } = shownBy([
    ['assignments/A1', documents.get('assignments/A1')],
    ['grades/average-only', grade],
    ['grades/evidence-secure', grade], ['studentMasteryProfiles/evidence-secure', { profiles: secure }],
    ['grades/evidence-mastered', grade], ['studentMasteryProfiles/evidence-mastered', { profiles: mastered }],
    ['grades/another-class', { ...grade, classId: 'ANOTHER' }],
    ['grades/no-work', {}],
    ['grades/not-right', { classId: 'C1', gradesByAssignment: { A1: { 0: recordQuestionAttempt({ record: null, isCorrect: false, supportUsage: {} }).record } } }],
  ]);
  for (const pageSize of [1, 2, 6, 100]) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await day({ pageSize }), { students: 6, shown: 3, drop: 2, studentsDropping: 2 }, `page size ${pageSize}`);
  }
  assert.deepEqual(attempts, [], 'no write was attempted');
  assert.equal(globalThis.__MASTERED_NEEDS_HARDER_RIGHT__, undefined, 'the switches are put back');
  const screen = switchOnLines(await day()).join('\n');
  assert.match(screen, /on student screens now: 3 \(6 students/);
  assert.match(screen, /show Secure instead that day: 2 \(2 students\)/);
});

test('a record stored split is read whole: help kept in its detail lowers the average, so it is not shown as Mastered', async () => {
  const helped = recordQuestionAttempt({ record: null, isCorrect: true, supportUsage: { hintUsed: true } }).record;
  const { summary, detail } = splitQuestionRecord(helped);
  assert.ok(detail, 'the record splits');
  const rows = [['assignments/A1', documents.get('assignments/A1')], ['grades/split', { classId: 'C1', gradesByAssignment: { A1: { 0: summary } } }]];
  assert.equal((await shownBy([...rows, ['grades/split/responseDetail/A1', { questions: { 0: detail } }]]).day()).shown, 0);
  assert.equal((await shownBy([['assignments/A1', documents.get('assignments/A1')], ['grades/split', { classId: 'C1', gradesByAssignment: { A1: { 0: once() } } }]]).day()).shown, 1, 'the same without help');
});

test('the screens are the student app\'s own: the same as the app\'s scoped assignment gives', () => {
  const data = { gradesByAssignment: { A1: { 0: once() } } };
  const inputs = { student: { id: 'x', ...data }, assignments: [studentScopedAssignment('A1', documents.get('assignments/A1'), 'x')], serverProfiles: {} };
  assert.deepEqual([...masteredOnScreen({ ...inputs, ruleOn: false })], [SKILL]);
  assert.deepEqual([...masteredOnScreen({ ...inputs, ruleOn: true })], []);
  assert.equal(studentView(inputs).unified[SKILL].mastery.status, MASTERY_STATUS.MASTERED);
});

test('it reads masked fields: no answer, no support, no name; and opens evidence only for a student with a Mastered skill', async () => {
  const { masks, reads } = await gather();
  const maskOf = (label) => JSON.stringify(masks.find(([name]) => name === label)?.[1]);
  assert.equal(maskOf('studentMasteryProfiles'), JSON.stringify(PROFILE_FIELDS));
  assert.equal(maskOf('grades/s01-right/evidenceEvents'), JSON.stringify(EVENT_FIELDS));
  const store = readOnlyStore(documents);
  await gatherSwitchOnDay({ db: store.db, documentId: '__name__' });
  assert.equal(JSON.stringify(store.masks.find(([name]) => name === 'grades')?.[1]), JSON.stringify(STUDENT_FIELDS));
  assert.doesNotMatch(JSON.stringify(EVENT_FIELDS), /submittedResponse|supportUsage|prompt/);
  assert.ok(!reads.includes('grades/s09-not-mastered/evidenceEvents'));
});

test('the screen is counts: no student and no skill', async () => {
  const { report } = await gather();
  const screen = countLines(report).join('\n');
  assert.match(screen, /Skills stored as Mastered: 11 \(10 students\)/);
  assert.match(screen, /answered right is in the evidence: 4$/m);
  assert.match(screen, /can be shown: 7 \(7 students\)/);
  assert.match(screen, /every question the record counts found: 4$/m);
  assert.match(screen, /may be missing: 1$/m);
  assert.match(screen, /was found: 2$/m);
  assert.doesNotMatch(screen, /s\d\d-|A\.\dA|NEVER-READ|undefined|NaN/);
});

test('the command refuses without the project typed twice, and has no way to write', () => {
  const run = (...args) => spawnSync(process.execPath, [TOOL, ...args], { cwd: repoRoot, encoding: 'utf8', env: { PATH: process.env.PATH } });
  for (const args of [[], ['--project', 'demo-x'], ['--project', 'demo-x', '--confirm-project', 'demo-y'],
    ['--project', 'demo-x', '--confirm-project', 'demo-x', '--execute'], ['--project', 'demo-x', '--confirm-project', 'demo-x', '--page-size', '0']]) {
    const result = run(...args);
    assert.equal(result.status, 2, args.join(' '));
    assert.match(result.stderr, /Nothing was read or written/);
  }
  for (const file of [TOOL, LIBRARY]) {
    const source = executableSource(readFileSync(path.join(repoRoot, file), 'utf8')).replace(/new Map\(\)\)?\)\.set\(/g, 'new Map-put(');
    assert.doesNotMatch(source, /\.(set|update|delete|create|add|batch|runTransaction|bulkWriter|recursiveDelete)\(|writeFile|appendFile|mkdir/, file);
  }
});
