// MAKE-UP RULES FOR TEAMS GRADES, phase 1b (plan 2026-12-03).
//
// A rule on a TEAMS assignment names the MathMaster work that makes it up.
// "Raise the grade" gives: the higher of the original grade and the make-up
// score held to the cap. These tests hold each of the owner's decisions:
//
//   the cap is 70 unless set (1 to 100)      it only ever raises
//   only a final make-up score counts        no chains, and never itself
//   an integrity zero on the original stays  one on the make-up counts as 0
//   under review on the original holds it    an old `makeups` entry is a link
//   a hand-made TEAMS assignment is raised only where TEAMS holds a number
//
// and the two promises of the change: no grade goes down because of it, and
// a class with no rule stores exactly what it stored before.
//
// functions/shared/teamsMakeupRules.mjs (the arithmetic), teamsSyncEngine.mjs
// and teamsSyncServer.mjs (the sync), myTeamsGrades.mjs (the student's card),
// gradingFunctions.js (the publish and the callable), and Grade Export's
// make-up list. Synthetic students on the synthetic TEAMS gradebook.
import assert from 'node:assert/strict';
import test from 'node:test';

import * as rules from '../../functions/shared/teamsMakeupRules.mjs';
import * as server from '../../functions/shared/teamsSyncServer.mjs';
import { planTeamsTarget, TEAMS_CELL_STATUS, TEAMS_EXCEPTION } from '../../functions/shared/teamsSyncEngine.mjs';
import { planMyTeamsGrades } from '../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../functions/shared/teamsGradebookCopy.mjs';
import {
  buildTeamsMakeupRows, chooseMakeupWork, makeupCapOf, makeupCountsOnItsOwn, makeupPartOf, makeupRuleToSave, makeupSavedText, teamsMakeupParts, defaultMakeupPart,
  TEAMS_MAKEUP_EFFECT_CHOICES,
} from '../../src/platform/gradeTransfer/teamsGradebookCopyView.js';
import { buildTeamsMirrorView, describeMirrorCell } from '../../src/platform/gradeTransfer/teamsGradebookMirror.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const {
  applyTeamsMakeupRules, applyTeamsMakeupRuleRequest, effectiveTeamsMakeupRules, normalizeTeamsMakeupRuleRequest, raisedTeamsGrade,
  teamsMakeupCopySections, teamsMakeupRaiseKey, isTeamsMakeupRaiseKey, TEAMS_MAKEUP_SKIPPED, TeamsMakeupRuleError,
} = rules;

const CLASS = 'alg1p1';
const SECTION = '15001/05';
const SECOND = '15001/55';
const NOW = Date.parse('2026-12-03T18:00:00Z');
const STUDENTS = [['u-ada', '150001'], ['u-ben', '150002'], ['u-cal', '150003'], ['u-dee', '150004'], ['u-eli', '150005']];
const [ADA, BEN, CAL, DEE, ELI] = STUDENTS.map(([studentId, sisStudentId]) => ({ studentId, sisStudentId }));
const ROSTER = new Map(STUDENTS);
const sisOf = (studentId) => ROSTER.get(studentId);

const QUIZ = `${CLASS}__quiz1`;
const MAKEUP = `${CLASS}__mu1`;
// An open lesson is due after NOW: the card treats one past its due date as
// closed, whatever a stale `closed` flag says (review of #686, 2026-12-04).
const lesson = (key, name, grades = {}, extra = {}, flags = {}) => ({
  key, classId: CLASS, name, category: 'Daily', assignedDate: '2026-11-10', dueDate: extra.closed === false ? '2026-12-10' : '2026-11-12', closed: true, countedWeight: 1,
  rows: Object.entries(grades).map(([studentId, grade]) => ({ studentId, sisStudentId: sisOf(studentId), grade, ...flags[studentId] })),
  withheld: [], excused: [], unresolved: [], ...extra,
});
const rule = (assignmentId = 'mu1', extra = {}) => ({ options: [{ assignmentId, section: '', title: 'Quiz 1 make-up' }], need: 1, cap: 70, effect: 'raise', at: '2026-12-03T00:00:00Z', by: 'teacher@example.org', ...extra });
// One section; the quiz's TEAMS assignment is C1 (the sync made it).
const stateOf = (extra = {}) => ({
  sections: [{ sectionRef: SECTION, label: '' }],
  matchesReviewedAt: '2026-12-01T00:00:00Z',
  columnMap: { [`${QUIZ}@${SECTION}`]: 'C1' },
  makeupRules: { [`${SECTION}|C1`]: rule() },
  ...extra,
});
const apply = (targets, classState = stateOf(), more = {}) => applyTeamsMakeupRules({ classId: CLASS, classState, targets, roster: ROSTER, ...more });
const rowsOf = (result, key) => Object.fromEntries(result.targets.find((target) => target.key === key).rows.map((row) => [row.studentId, row.grade]));

/* ───────────── the arithmetic ───────────── */

test('the new grade is the higher of the original and the make-up score held to the cap', () => {
  // The plan's own three students, with the default cap of 70.
  assert.equal(raisedTeamsGrade({ original: 82, score: 95 }), 82, 'a student with 82 keeps 82');
  assert.equal(raisedTeamsGrade({ original: 40, score: 95 }), 70, '40 and a 95 on the make-up is 70');
  assert.equal(raisedTeamsGrade({ original: 40, score: 55 }), 55, '40 and a 55 on the make-up is 55');
  assert.equal(rules.TEAMS_MAKEUP_DEFAULT_CAP, 70);
  // The teacher's cap, 1 to 100. 100 is "raise to the make-up's score".
  assert.equal(raisedTeamsGrade({ original: 40, score: 95, cap: 100 }), 95);
  assert.equal(raisedTeamsGrade({ original: 40, score: 95, cap: 85 }), 85);
  assert.equal(raisedTeamsGrade({ original: 0, score: 95, cap: 1 }), 1);
  // A cap that is not one is the default, never "no cap".
  for (const cap of [0, 101, 70.5, '', null, undefined, 'high', NaN]) assert.equal(raisedTeamsGrade({ original: 40, score: 95, cap }), 70, String(cap));
  // A score that is not a number raises nothing.
  for (const score of [null, undefined, NaN, 'EX']) assert.equal(raisedTeamsGrade({ original: 40, score }), 40, String(score));
});

test('no grade ever goes down: every original, score and cap', () => {
  for (let original = 0; original <= 100; original += 1) {
    for (let score = 0; score <= 100; score += 7) {
      for (const cap of [1, 50, 70, 100]) {
        const grade = raisedTeamsGrade({ original, score, cap });
        assert.ok(grade >= original, `${original}, ${score}, ${cap}`);
        assert.ok(grade === original || grade <= cap, `never above the cap by the rule: ${original}, ${score}, ${cap}`);
        assert.equal(grade, Math.max(original, Math.min(score, cap)));
      }
    }
  }
});

/* ───────────── a lesson's TEAMS assignment ───────────── */

test('a raise rule on a lesson raises the stored grade once the make-up is final, up to the cap', () => {
  const targets = [
    lesson(QUIZ, 'Quiz 1', { 'u-ada': 82, 'u-ben': 40, 'u-cal': 40, 'u-dee': 40 }),
    lesson(MAKEUP, 'Quiz 1 make-up', { 'u-ada': 95, 'u-ben': 95, 'u-cal': 55 }),
  ];
  const result = apply(targets);
  assert.deepEqual(rowsOf(result, QUIZ), { 'u-ada': 82, 'u-ben': 70, 'u-cal': 55, 'u-dee': 40 }, 'Dee did no make-up');
  assert.equal(result.raised, 2);
  const quiz = result.targets.find((target) => target.key === QUIZ);
  assert.deepEqual(quiz.rows.map((row) => row.makeup || null), [null, { from: 40 }, { from: 40 }, null], 'a raised row says what it was');
  // The make-up's own grades are its own: nothing is done to them.
  assert.equal(result.targets.find((target) => target.key === MAKEUP), targets[1]);
  // The teacher's own cap.
  const to85 = apply(targets, stateOf({ makeupRules: { [`${SECTION}|C1`]: rule('mu1', { cap: 85 }) } }));
  assert.deepEqual(rowsOf(to85, QUIZ), { 'u-ada': 85, 'u-ben': 85, 'u-cal': 55, 'u-dee': 40 });
  // What was handed in is not changed in place.
  assert.deepEqual(rowsOf({ targets }, QUIZ), { 'u-ada': 82, 'u-ben': 40, 'u-cal': 40, 'u-dee': 40 });
  // A lesson the teacher matched to their own TEAMS assignment is a lesson's too.
  const matched = apply(targets, stateOf({ columnMap: {}, matches: { [`${QUIZ}@${SECTION}`]: { columnId: 'C1', columnName: 'Quiz one' } } }));
  assert.deepEqual(rowsOf(matched, QUIZ), { 'u-ada': 82, 'u-ben': 70, 'u-cal': 55, 'u-dee': 40 });
});

test('only a final make-up score counts: the make-up has closed for that student', () => {
  const quiz = lesson(QUIZ, 'Quiz 1', { 'u-ben': 40, 'u-cal': 40 });
  // Still open: its scores may change, so nothing is raised on them.
  const open = apply([quiz, lesson(MAKEUP, 'Make-up', { 'u-ben': 95, 'u-cal': 95 }, { closed: false })]);
  assert.deepEqual(rowsOf(open, QUIZ), { 'u-ben': 40, 'u-cal': 40 });
  assert.equal(open.raised, 0);
  // Closed, but Cal has an extension (withheld) and Ben's is final.
  const extended = apply([quiz, lesson(MAKEUP, 'Make-up', { 'u-ben': 95 }, { withheld: [{ studentId: 'u-cal', sisStudentId: sisOf('u-cal'), reason: 'Extension' }] })]);
  assert.deepEqual(rowsOf(extended, QUIZ), { 'u-ben': 70, 'u-cal': 40 });
  // A make-up that is not published at all raises nothing.
  assert.deepEqual(rowsOf(apply([quiz]), QUIZ), { 'u-ben': 40, 'u-cal': 40 });
  // A make-up held for the teacher (unresolved) is not final either.
  const heldBack = apply([quiz, lesson(MAKEUP, 'Make-up', {}, { unresolved: [{ studentId: 'u-ben', sisStudentId: sisOf('u-ben'), reason: 'Recovery held' }] })]);
  assert.deepEqual(rowsOf(heldBack, QUIZ), { 'u-ben': 40, 'u-cal': 40 });
});

test('integrity: a decided zero on the original stays 0, one on the make-up counts as 0, and a review holds the raise', () => {
  const makeup = lesson(MAKEUP, 'Make-up', { 'u-ada': 95, 'u-ben': 0, 'u-cal': 95, 'u-dee': 95 }, {}, { 'u-ben': { verdict: true } });
  const quiz = lesson(QUIZ, 'Quiz 1', { 'u-ada': 0, 'u-ben': 40, 'u-cal': 40, 'u-dee': 0 }, {}, { 'u-ada': { verdict: true }, 'u-cal': { holdRaise: true } });
  const result = apply([quiz, makeup]);
  const row = (studentId) => result.targets.find((target) => target.key === QUIZ).rows.find((entry) => entry.studentId === studentId);
  assert.deepEqual(row('u-ada'), { studentId: 'u-ada', sisStudentId: '150001', grade: 0, verdict: true }, 'the teacher\'s decision stands: no make-up raises it');
  assert.deepEqual(row('u-ben'), { studentId: 'u-ben', sisStudentId: '150002', grade: 40 }, 'a decided zero on the make-up adds nothing');
  assert.deepEqual(row('u-cal'), { studentId: 'u-cal', sisStudentId: '150003', grade: 40, holdRaise: true, makeup: { waiting: 'review', to: 70 } }, 'under review: the grade is not raised yet');
  assert.deepEqual(row('u-dee'), { studentId: 'u-dee', sisStudentId: '150004', grade: 70, makeup: { from: 0 } }, 'an ordinary 0 is raised');
  assert.deepEqual([result.raised, result.waiting], [1, 1]);
  // The review closes: the next publish raises it.
  const closed = apply([lesson(QUIZ, 'Quiz 1', { 'u-cal': 40 }), makeup]);
  assert.deepEqual(rowsOf(closed, QUIZ), { 'u-cal': 70 });
});

test('rules do not chain, and a make-up cannot make up itself', () => {
  // The make-up has a rule of its own (its make-up is `mu2`), which raises it
  // to 70. The quiz still sees the make-up's own 30.
  const targets = [
    lesson(QUIZ, 'Quiz 1', { 'u-ben': 20 }),
    lesson(MAKEUP, 'Make-up', { 'u-ben': 30 }),
    lesson(`${CLASS}__mu2`, 'Second make-up', { 'u-ben': 100 }),
  ];
  const state = stateOf({
    columnMap: { [`${QUIZ}@${SECTION}`]: 'C1', [`${MAKEUP}@${SECTION}`]: 'C2' },
    makeupRules: { [`${SECTION}|C1`]: rule('mu1'), [`${SECTION}|C2`]: rule('mu2') },
  });
  const result = apply(targets, state);
  assert.deepEqual(rowsOf(result, MAKEUP), { 'u-ben': 70 }, 'the make-up is raised by its own rule');
  assert.deepEqual(rowsOf(result, QUIZ), { 'u-ben': 30 }, 'the quiz is raised to the make-up\'s OWN score, not its raised one');
  // The order the targets come in does not matter.
  assert.deepEqual(rowsOf(apply([...targets].reverse(), state), QUIZ), { 'u-ben': 30 });

  // Itself: the rule is not applied, and the save refuses it.
  const itself = stateOf({ makeupRules: { [`${SECTION}|C1`]: rule('quiz1') } });
  const same = apply([lesson(QUIZ, 'Quiz 1', { 'u-ben': 20 })], itself);
  assert.deepEqual(rowsOf(same, QUIZ), { 'u-ben': 20 });
  assert.deepEqual(same.skipped, [{ key: QUIZ, reason: TEAMS_MAKEUP_SKIPPED.ITSELF }]);
  const asked = normalizeTeamsMakeupRuleRequest({ columns: [{ sectionRef: SECTION, columnId: 'C1' }], rule: { options: [{ assignmentId: 'quiz1', section: '' }] } }, { sections: itself.sections });
  assert.throws(() => applyTeamsMakeupRuleRequest(stateOf({ makeupRules: {} }), asked, { classId: CLASS }), /cannot be the make-up for its own TEAMS assignment/);
});

test('a make-up that is not sent to TEAMS, or sent at #Count 0, still raises', () => {
  const targets = [lesson(QUIZ, 'Quiz 1', { 'u-ben': 40 }), lesson(MAKEUP, 'Make-up', { 'u-ben': 95 })];
  for (const post of ['none', 'zero']) {
    const state = stateOf({ routes: { [MAKEUP]: { post, at: '', by: '' } } });
    assert.deepEqual(rowsOf(apply(targets, state), QUIZ), { 'u-ben': 70 }, post);
    // And the sync does with the make-up itself what its route says.
    const routed = server.applyTeamsRoutes(apply(targets, state).targets, state.routes);
    assert.deepEqual(routed.map((target) => [target.key, target.countedWeight]), post === 'none' ? [[QUIZ, 1]] : [[QUIZ, 1], [MAKEUP, 0]]);
  }
  // A lesson that is itself not sent keeps its rule's grade in what is stored
  // (the student's card reads it); the sync still leaves it out.
  const quizNotSent = stateOf({ routes: { [QUIZ]: { post: 'none', at: '', by: '' } } });
  const stored = apply(targets, quizNotSent).targets;
  assert.deepEqual(rowsOf({ targets: stored }, QUIZ), { 'u-ben': 70 });
  assert.deepEqual(server.applyTeamsRoutes(stored, quizNotSent.routes).map((target) => target.key), [MAKEUP]);
});

test('in a class with two TEAMS sections a lesson is raised only when both carry the same rule', () => {
  const targets = [lesson(QUIZ, 'Quiz 1', { 'u-ben': 40 }), lesson(MAKEUP, 'Make-up', { 'u-ben': 95 })];
  const two = (makeupRules, columnMap = { [`${QUIZ}@${SECTION}`]: 'C1', [`${QUIZ}@${SECOND}`]: 'D1' }) => stateOf({ sections: [{ sectionRef: SECTION }, { sectionRef: SECOND }], columnMap, makeupRules });
  assert.deepEqual(rowsOf(apply(targets, two({ [`${SECTION}|C1`]: rule(), [`${SECOND}|D1`]: rule() })), QUIZ), { 'u-ben': 70 });
  for (const [why, state] of [
    ['one section has no rule', two({ [`${SECTION}|C1`]: rule() })],
    ['one section is a link only', two({ [`${SECTION}|C1`]: rule(), [`${SECOND}|D1`]: rule('mu1', { effect: 'link' }) })],
    ['the caps differ', two({ [`${SECTION}|C1`]: rule(), [`${SECOND}|D1`]: rule('mu1', { cap: 80 }) })],
    ['the lesson has no TEAMS assignment in one section yet', two({ [`${SECTION}|C1`]: rule() }, { [`${QUIZ}@${SECTION}`]: 'C1' })],
  ]) {
    const result = apply(targets, state);
    assert.deepEqual(rowsOf(result, QUIZ), { 'u-ben': 40 }, why);
    assert.deepEqual(result.skipped, [{ key: QUIZ, reason: TEAMS_MAKEUP_SKIPPED.SECTIONS_DIFFER }], why);
  }
});

/* ───────────── no rule, no change ───────────── */

test('a class with `makeups` links and no rule stores exactly what it stored before', () => {
  const sent = [
    { key: QUIZ, name: 'Quiz 1', category: 'Daily', assignedDate: '2026-11-10', dueDate: '2026-11-12', closed: true, rows: [{ ...BEN, grade: 40 }, { ...CAL, grade: 0, verdict: true }] },
    { key: MAKEUP, name: 'Quiz 1 make-up', category: 'Daily', dueDate: '2026-11-20', closed: true, rows: [{ ...BEN, grade: 95 }, { ...CAL, grade: 95 }] },
  ];
  // The publish, as gradingFunctions.js runs it: checked, held, then the rules.
  const publish = (classState) => {
    const { targets } = server.normalizeTeamsTargets({ classId: CLASS, roster: ROSTER, targets: sent });
    const held = server.applyIntegrityReviewHolds({ classId: CLASS, targets, reviews: [] });
    return { held, result: server.applyTeamsMakeupRules({ classId: CLASS, classState, targets: held, roster: ROSTER }) };
  };
  const links = { [`${SECTION}|C1`]: { assignmentId: 'mu1', title: 'Quiz 1 make-up', at: '2026-12-02T00:00:00Z', by: 'teacher@example.org' }, [`${SECTION}|HAND`]: { assignmentId: 'mu1', title: 'Quiz 1 make-up' } };
  const before = publish({ sections: [{ sectionRef: SECTION }], columnMap: { [`${QUIZ}@${SECTION}`]: 'C1' } });
  const linked = publish({ sections: [{ sectionRef: SECTION }], columnMap: { [`${QUIZ}@${SECTION}`]: 'C1' }, makeups: links });
  assert.equal(JSON.stringify(linked.result.targets), JSON.stringify(before.result.targets), 'byte for byte what a class with nothing set stores');
  assert.equal(JSON.stringify(linked.result.targets), JSON.stringify(linked.held), 'and exactly what went in');
  linked.result.targets.forEach((target, index) => assert.equal(target, linked.held[index], 'the same objects: nothing is added to them'));
  assert.deepEqual([linked.result.raised, linked.result.waiting, linked.result.handMade, linked.result.skipped], [0, 0, 0, []]);
  assert.deepEqual(teamsMakeupCopySections({ sections: [{ sectionRef: SECTION }], makeups: links }), [], 'and no gradebook copy is read for it');

  // An old entry is read as a link, and reading it rewrites nothing.
  const frozen = Object.freeze({ sections: [{ sectionRef: SECTION }], makeups: Object.freeze(structuredClone(links)) });
  assert.deepEqual(effectiveTeamsMakeupRules(frozen)[`${SECTION}|C1`], { options: [{ assignmentId: 'mu1', section: '', title: 'Quiz 1 make-up' }], need: 1, cap: 70, effect: 'link' });
  assert.deepEqual(frozen.makeups, links);
  assert.deepEqual(server.teamsMakeupLinkState(frozen), { [`${SECTION}|C1`]: { assignmentId: 'mu1', title: 'Quiz 1 make-up' }, [`${SECTION}|HAND`]: { assignmentId: 'mu1', title: 'Quiz 1 make-up' } }, 'Grade Export reads the same links as before');
  // A link entry under `makeupRules` changes no grade either.
  const asLink = publish({ sections: [{ sectionRef: SECTION }], columnMap: { [`${QUIZ}@${SECTION}`]: 'C1' }, makeupRules: { [`${SECTION}|C1`]: rule('mu1', { effect: 'link' }) } });
  assert.equal(JSON.stringify(asLink.result.targets), JSON.stringify(before.result.targets));
  // The same class with the rule set to raise: only Ben's grade changes.
  const raising = publish({ sections: [{ sectionRef: SECTION }], columnMap: { [`${QUIZ}@${SECTION}`]: 'C1' }, makeups: links, makeupRules: { [`${SECTION}|C1`]: rule() } });
  assert.deepEqual(raising.result.targets[0].rows, [{ ...BEN, grade: 70, makeup: { from: 40 } }, { ...CAL, grade: 0, verdict: true }]);
  assert.equal(raising.result.targets[1], raising.held[1]);
  // A browser cannot send a row marked as raised, nor a raise-only target.
  const forged = server.normalizeTeamsTargets({ classId: CLASS, roster: ROSTER, targets: [{ ...sent[0], raiseOnly: { sectionRef: SECTION, columnId: 'HAND' }, rows: [{ ...BEN, grade: 40, makeup: { from: 1 } }] }] }).targets[0];
  assert.deepEqual([forged.raiseOnly, forged.rows[0].makeup], [undefined, undefined]);
  const reserved = { ...before.held[0], key: teamsMakeupRaiseKey(CLASS, SECTION, 'HAND') };
  assert.deepEqual(server.applyTeamsMakeupRules({ classId: CLASS, classState: {}, targets: [reserved, before.held[1]] }).targets, [before.held[1]], 'a target under the reserved key is never a lesson');
});

/* ───────────── the stored rule and the request ───────────── */

test('a rule is stored in the plan\'s shape, and a cleared one is gone', () => {
  const sections = [{ sectionRef: SECTION }, { sectionRef: SECOND }];
  const columns = [{ sectionRef: SECTION, columnId: 'C1' }, { sectionRef: SECOND, columnId: 'D1' }];
  const ask = (rule, list = columns) => normalizeTeamsMakeupRuleRequest({ columns: list, rule }, { sections });
  assert.deepEqual(ask({ options: [{ assignmentId: 'mu1' }] }).rule, { options: [{ assignmentId: 'mu1', section: '' }], need: 1, cap: 70, effect: 'raise' }, 'the cap is 70 and the effect is raise unless said');
  assert.deepEqual(ask({ options: [{ assignmentId: 'mu1', section: 'dol' }], cap: 85, effect: 'link' }).rule, { options: [{ assignmentId: 'mu1', section: 'dol' }], need: 1, cap: 85, effect: 'link' });
  assert.equal(ask(null).rule, null);
  for (const [bad, message] of [
    // Phase 3 allows several options (tests/platform/teamsMakeupRulesPhase3.test.mjs); these are still refused.
    [{ options: [{ assignmentId: 'a' }, { assignmentId: 'a' }] }, /listed twice/],
    [{ options: Array.from({ length: 7 }, (_, index) => ({ assignmentId: `a${index}` })) }, /at most 6 options/],
    [{ options: [{ assignmentId: 'a' }], need: 2 }, /from 1 to 1, or all/],
    [{ options: [{ assignmentId: 'a' }, { assignmentId: 'b' }], need: 0 }, /from 1 to 2, or all/],
    [{ options: [{ assignmentId: 'a' }, { assignmentId: 'b' }], need: 1.5 }, /from 1 to 2, or all/],
    [{ options: [] }, /Choose the make-up/],
    [undefined, /Choose the make-up/],
    [{ options: [{ assignmentId: 'no/slashes' }] }, /not a MathMaster assignment/],
    [{ options: [{ assignmentId: 'a', section: 'homework' }] }, /not a part/],
    [{ options: [{ assignmentId: 'a' }], effect: 'replace' }, /Link only/],
    [{ options: [{ assignmentId: 'a' }], cap: 0 }, /1 to 100/],
    [{ options: [{ assignmentId: 'a' }], cap: 101 }, /1 to 100/],
    [{ options: [{ assignmentId: 'a' }], cap: 69.5 }, /1 to 100/],
  ]) assert.throws(() => ask(bad), (error) => error instanceof TeamsMakeupRuleError && message.test(error.message), JSON.stringify(bad));
  assert.throws(() => ask({ options: [{ assignmentId: 'a' }] }, [{ sectionRef: '15001/09', columnId: 'C1' }]), /not linked/);
  assert.throws(() => ask({ options: [{ assignmentId: 'a' }] }, [columns[0], columns[0]]), /listed twice/);
  assert.throws(() => ask({ options: [{ assignmentId: 'a' }] }, []), /Choose the TEAMS assignment/);
  assert.throws(() => ask({ options: [{ assignmentId: 'a' }] }, [{ sectionRef: SECTION, columnId: 'bad id!' }]), /not a TEAMS assignment/);

  const old = { [`${SECTION}|C1`]: { assignmentId: 'old', title: 'Old link' }, [`${SECTION}|KEEP`]: { assignmentId: 'keep', title: 'Kept' } };
  const set = applyTeamsMakeupRuleRequest({ sections, makeups: old }, ask({ options: [{ assignmentId: 'mu1' }], cap: 80 }), { classId: CLASS, titles: { mu1: 'T'.repeat(300) }, by: 'teacher@example.org', at: '2026-12-03T10:00:00.000Z' });
  assert.deepEqual(set.makeupRules[`${SECOND}|D1`], { options: [{ assignmentId: 'mu1', section: '', title: 'T'.repeat(200) }], need: 1, cap: 80, effect: 'raise', at: '2026-12-03T10:00:00.000Z', by: 'teacher@example.org' });
  assert.deepEqual(set.makeups, old, 'the older entries are not rewritten');
  const now = effectiveTeamsMakeupRules({ ...set });
  assert.deepEqual([now[`${SECTION}|C1`].effect, now[`${SECTION}|C1`].options[0].assignmentId, now[`${SECTION}|KEEP`].effect], ['raise', 'mu1', 'link'], 'the rule is read in place of the older link');
  assert.deepEqual(server.teamsMakeupRuleState(set)[`${SECTION}|C1`], { options: [{ assignmentId: 'mu1', section: '', title: 'T'.repeat(200) }], need: 1, cap: 80, effect: 'raise' }, 'Grade Export is not told who set it');
  // Cleared: the rule and the older link under the same key both go.
  const cleared = applyTeamsMakeupRuleRequest({ sections, ...set }, ask(null));
  assert.deepEqual([cleared.makeupRules, cleared.makeups], [{}, { [`${SECTION}|KEEP`]: old[`${SECTION}|KEEP`] }]);
  // 400 a class, counting the older links.
  const full = Object.fromEntries(Array.from({ length: 400 }, (_, index) => [`${SECTION}|X${index}`, { assignmentId: 'a', title: '' }]));
  assert.throws(() => applyTeamsMakeupRuleRequest({ sections, makeups: full }, ask({ options: [{ assignmentId: 'b' }] }, [columns[0]]), { classId: CLASS }), /at most 400 make-ups/);
  assert.equal(Object.keys(applyTeamsMakeupRuleRequest({ sections, makeups: full }, ask({ options: [{ assignmentId: 'b' }] }, [{ sectionRef: SECTION, columnId: 'X0' }]), { classId: CLASS }).makeupRules).length, 1, 'changing one of the 400 is allowed');
  // A stored rule that cannot be worked out changes no grade: the same option
  // twice, a need it cannot meet, more than 6 options, an unknown effect.
  const seven = Array.from({ length: 7 }, (_, index) => ({ assignmentId: `a${index}`, section: '' }));
  for (const stored of [{ ...rule(), options: [...rule().options, ...rule().options] }, { ...rule(), need: 2 }, { ...rule(), options: seven }, { ...rule(), effect: 'replace' }, { ...rule(), options: [] }, 'raise', null]) {
    assert.deepEqual(effectiveTeamsMakeupRules({ makeupRules: { [`${SECTION}|C1`]: stored } }), {}, JSON.stringify(stored));
  }
});

/* ───────────── a hand-made TEAMS assignment ───────────── */

const column = (id, name, extra = {}) => ({ id, name, category: 'Test', markingPeriod: 'MP3', assignedDate: '2026-11-10', dueDate: '2026-11-10', count: 1, max: 100, source: 'teams', lessonKey: '', ...extra });
const copyOf = (grades, columns = [column('HAND', 'Paper test')]) => ({
  version: TEAMS_COPY_VERSION, sectionRef: SECTION, readAt: '2026-12-03T12:00:00.000Z', markingPeriod: 'MP3', averagesRead: false, columns,
  students: Object.entries(grades).map(([sis, value]) => ({ sis, average: null, grades: value })),
});
const handState = (extra = {}) => stateOf({ columnMap: {}, makeupRules: { [`${SECTION}|HAND`]: rule() }, ...extra });
const RAISE_KEY = teamsMakeupRaiseKey(CLASS, SECTION, 'HAND');

test('a hand-made TEAMS assignment gets a row only for a number lower than the capped make-up score', () => {
  const makeup = lesson(MAKEUP, 'Make-up', { 'u-ada': 95, 'u-ben': 95, 'u-cal': 95, 'u-dee': 55, 'u-eli': 95 });
  const copy = copyOf({
    150001: { HAND: 40 }, // lower: raised to 70
    150002: {}, // blank: never filled
    150003: { HAND: 'EX' }, // a code: never written over
    150004: { HAND: 55 }, // equal to the make-up score: nothing to do
    150005: { HAND: 88 }, // higher: kept
    150099: { HAND: 10 }, // not a MathMaster student of this class
  });
  const result = apply([makeup], handState(), { copies: { [SECTION]: copy } });
  assert.equal(result.targets.length, 2);
  const raise = result.targets[1];
  assert.deepEqual(raise, {
    key: RAISE_KEY, classId: CLASS, name: 'Make-up raises: Paper test', category: 'Test', assignedDate: '', dueDate: '2026-11-10', closed: true, countedWeight: 1,
    raiseOnly: { sectionRef: SECTION, columnId: 'HAND' },
    rows: [{ studentId: 'u-ada', sisStudentId: '150001', grade: 70, makeup: { from: 40 } }],
    withheld: [], excused: [], unresolved: [],
  });
  assert.equal(result.handMade, 1);
  assert.equal(isTeamsMakeupRaiseKey(CLASS, raise.key), true);
  assert.equal(isTeamsMakeupRaiseKey(CLASS, QUIZ), false);
  assert.match(raise.key, /^[A-Za-z0-9_.:-]{1,200}$/, 'a key the sync can store');
  // Nobody to raise: nothing is published for it at all.
  assert.equal(apply([makeup], handState(), { copies: { [SECTION]: copyOf({ 150002: {}, 150003: { HAND: 'EX' }, 150005: { HAND: 88 } }) } }).targets.length, 1);
  // The make-up is still open: nothing.
  assert.equal(apply([{ ...makeup, closed: false }], handState(), { copies: { [SECTION]: copy } }).targets.length, 1);
  // A decided zero on the make-up counts as 0: nothing is raised with it.
  const decided = lesson(MAKEUP, 'Make-up', { 'u-ada': 0 }, {}, { 'u-ada': { verdict: true } });
  assert.equal(apply([decided], handState(), { copies: { [SECTION]: copy } }).targets.length, 1);
  // A link only: nothing.
  assert.equal(apply([makeup], handState({ makeupRules: { [`${SECTION}|HAND`]: rule('mu1', { effect: 'link' }) } }), { copies: { [SECTION]: copy } }).targets.length, 1);
});

test('the gradebook copies are read only for a raise rule on a hand-made assignment, and a rule that cannot apply says why', () => {
  assert.deepEqual(teamsMakeupCopySections(stateOf()), [], 'a rule on a lesson needs no copy');
  assert.deepEqual(teamsMakeupCopySections(stateOf({ makeupRules: {} })), []);
  assert.deepEqual(teamsMakeupCopySections(handState({ makeupRules: { [`${SECTION}|HAND`]: rule('mu1', { effect: 'link' }) } })), [], 'nor does a link');
  assert.deepEqual(teamsMakeupCopySections(handState()), [SECTION]);
  assert.deepEqual(teamsMakeupCopySections(handState({ makeupRules: { [`${SECOND}|HAND`]: rule() } })), [], 'a section no longer linked is not read');
  assert.deepEqual(teamsMakeupCopySections(stateOf({ sections: [{ sectionRef: SECTION }, { sectionRef: SECOND }], makeupRules: { [`${SECTION}|C1`]: rule(), [`${SECOND}|HAND`]: rule() } })), [SECOND], 'only the section that has one');

  const makeup = lesson(MAKEUP, 'Make-up', { 'u-ada': 95 });
  const skippedFor = (state, copies) => apply([makeup], state, { copies }).skipped.map((entry) => entry.reason);
  assert.deepEqual(skippedFor(handState(), {}), [TEAMS_MAKEUP_SKIPPED.NOT_READ]);
  assert.deepEqual(skippedFor(handState(), { [SECTION]: copyOf({ 150001: { OTHER: 40 } }, [column('OTHER', 'Other')]) }), [TEAMS_MAKEUP_SKIPPED.NOT_IN_COPY]);
  // Out of 50, or its Maximum Value was not read: a score out of 100 is not written into it.
  for (const max of [50, null]) assert.deepEqual(skippedFor(handState(), { [SECTION]: copyOf({ 150001: { HAND: 40 } }, [column('HAND', 'Paper test', { max })]) }), [TEAMS_MAKEUP_SKIPPED.NOT_OUT_OF_100], String(max));
  // A rule on a lesson that is not published is not treated as hand-made.
  const unpublished = apply([makeup], stateOf(), { copies: { [SECTION]: copyOf({ 150001: { C1: 40 } }, [column('C1', 'Quiz 1')]) } });
  assert.deepEqual([unpublished.targets.length, unpublished.skipped], [1, [{ key: `${SECTION}|C1`, reason: TEAMS_MAKEUP_SKIPPED.LESSON_NOT_PUBLISHED }]]);
  // The class is at its limit of targets: the raise waits, and says so.
  const copy = copyOf({ 150001: { HAND: 40 } });
  assert.deepEqual(apply([makeup], handState(), { copies: { [SECTION]: copy }, maxTargets: 1 }).skipped, [{ key: `${SECTION}|HAND`, reason: TEAMS_MAKEUP_SKIPPED.TOO_MANY }]);
  // Two students under one district ID: neither is raised.
  const shared = applyTeamsMakeupRules({ classId: CLASS, classState: handState(), targets: [makeup], copies: { [SECTION]: copy }, roster: new Map([['u-ada', '150001'], ['u-twin', '150001']]) });
  assert.equal(shared.targets.length, 1);
});

// The server and the extension, in miniature (as tests/platform/teamsSyncRoutes.test.mjs).
const book = () => createTeamsTestGradebook({
  sections: { [SECTION]: { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }], categories: { Daily: 60, Test: 40 }, roster: STUDENTS.map(([, sisStudentId]) => ({ sisStudentId, enteredOn: '2026-08-13' })) } },
  importOnly: true,
});
// What extension 0.5.2 reads: each assignment's Maximum Value too.
const readback = async (gradebook) => {
  const read = await gradebook.readGradebook(SECTION);
  return { ...read, columns: read.columns.map((item) => ({ ...item, max: item.maxScore ?? 100 })) };
};
const makeSync = (classState, lessons) => {
  const store = { classState: { ...classState, capabilities: { provisional: 'assignment-weight-zero' } }, ledger: {}, lessons, stored: [], copies: {} };
  const publish = () => {
    const result = applyTeamsMakeupRules({ classId: CLASS, classState: store.classState, targets: store.lessons, copies: store.copies, roster: ROSTER, previous: store.stored });
    store.stored = structuredClone(result.targets);
    // As writeTeamsSyncTargets does: the record of raises goes on the class document.
    if (result.raisedChanged) Object.assign(store.classState, structuredClone({ makeupRaised: result.makeupRaised, makeupRaisedBy: result.makeupRaisedBy }));
    return result;
  };
  const step = ({ readbacks, outcomes = [], dryRun = false, unattended = false }) => {
    const keys = server.teamsLedgerKeysFor(store.stored, store.classState.sections);
    const ledger = Object.fromEntries(keys.filter((key) => store.ledger[key]).map((key) => [key, store.ledger[key]]));
    const result = server.teamsSyncStep({ classState: store.classState, targets: store.stored, ledger, readbacks, outcomes, runnerId: 'runner-aaaaaaaa', now: NOW, dryRun, unattended });
    if (result.changed) {
      server.changedTeamsLedgerKeys(ledger, result.ledger).forEach((key) => { store.ledger[key] = structuredClone(result.ledger[key]); });
      store.classState = structuredClone(result.classState);
    }
    if (result.copies) store.copies = structuredClone(result.copies);
    store.mirror = result.mirror;
    return result.response;
  };
  return { store, publish, step };
};
const runSync = async (sync, gradebook, options = {}) => {
  const seen = [];
  let outcomes = [];
  for (let pass = 0; pass < 8; pass += 1) {
    const response = sync.step({ readbacks: { [SECTION]: await readback(gradebook) }, outcomes, ...options });
    seen.push(response);
    if (!response.ops.length) break;
    outcomes = [];
    for (const op of response.ops) {
      // The only thing a raise rule on a hand-made assignment may ever ask for.
      if (op.type !== 'importScores') { outcomes.push({ opId: op.opId, ok: true, columnId: op.type === 'createColumn' ? await gradebook.createColumn(op.sectionRef, { ...op.spec, name: op.spec.teamsFields['Assignment Name'], weight: op.spec.teamsFields['#Count'] }) : undefined }); continue; }
      outcomes.push({ opId: op.opId, ok: true, ...(await gradebook.importScores(op.columnId, op.importFile.body, { overwrite: op.importFile.overwrite })) });
    }
  }
  return seen;
};

test('the sync raises that one cell of a hand-made assignment and changes nothing else in it', async () => {
  const gradebook = book();
  const hand = gradebook.teacherCreateColumn(SECTION, { name: 'Paper test', category: 'Test', markingPeriod: 'MP3', assignedDate: '2026-11-10', dueDate: '2026-11-10' });
  gradebook.teacherEnter(hand, ADA.sisStudentId, 40);
  gradebook.teacherEnter(hand, CAL.sisStudentId, 'EX');
  gradebook.teacherEnter(hand, DEE.sisStudentId, 55);
  gradebook.teacherEnter(hand, ELI.sisStudentId, 88);
  const before = (await readback(gradebook)).columns.find((item) => item.id === hand);
  // The make-up is not sent to TEAMS itself, so the only thing to do is the raise.
  const sync = makeSync(
    { sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', routes: { [MAKEUP]: { post: 'none', at: '', by: '' } }, makeupRules: { [`${SECTION}|${hand}`]: rule() } },
    [lesson(MAKEUP, 'Make-up', { 'u-ada': 95, 'u-ben': 95, 'u-cal': 95, 'u-dee': 55, 'u-eli': 95 })],
  );
  // A Preview reads TEAMS and keeps the copy; the publish then knows the originals.
  sync.step({ readbacks: { [SECTION]: await readback(gradebook) }, dryRun: true });
  assert.equal(sync.store.copies[SECTION].columns[0].source, 'teams');
  assert.equal(sync.publish().handMade, 1);
  const raiseKey = teamsMakeupRaiseKey(CLASS, SECTION, hand);

  const preview = sync.step({ readbacks: { [SECTION]: await readback(gradebook) }, dryRun: true });
  assert.deepEqual(preview.ops.map((op) => [op.type, op.columnId, op.importFile.overwrite, op.importFile.body]), [['importScores', hand, true, '150001,70\r\n']]);
  const seen = await runSync(sync, gradebook);
  assert.deepEqual(seen.flatMap((response) => response.ops.map((op) => op.type)), ['importScores'], 'one import and nothing else: no assignment made, no dates, no #Count');
  assert.equal(gradebook.cell(hand, ADA.sisStudentId), 70, 'raised');
  assert.equal(gradebook.cell(hand, BEN.sisStudentId) ?? null, null, 'a blank stays blank');
  assert.equal(gradebook.cell(hand, CAL.sisStudentId), 'EX', 'a code stays');
  assert.equal(gradebook.cell(hand, DEE.sisStudentId), 55);
  assert.equal(gradebook.cell(hand, ELI.sisStudentId), 88, 'a higher grade stays');
  assert.deepEqual([gradebook.calls.createColumn, gradebook.calls.setColumnWeight, gradebook.calls.setColumnDates, gradebook.calls.deleteColumn, gradebook.calls.clearScores], [0, [], [], [], 0]);
  assert.deepEqual((await readback(gradebook)).columns.find((item) => item.id === hand), before, 'its name, dates, category and #Count are as the teacher made them');
  assert.equal(seen.at(-1).status, 'done');
  assert.deepEqual(seen.at(-1).exceptions, []);

  // The assignment stays the teacher's own: no lesson is recorded as writing to it.
  assert.deepEqual(sync.store.classState.columnMap, {});
  assert.equal(sync.store.ledger[`${raiseKey}@${SECTION}`].columnId, undefined);
  assert.equal(sync.store.copies[SECTION].columns.find((item) => item.id === hand).source, 'teams');
  assert.equal(sync.store.copies[SECTION].columns.find((item) => item.id === hand).lessonKey, '');
  // The teacher's mirror says what happened and what the grade was.
  const line = sync.store.mirror[SECTION].lessons.find((entry) => entry.targetKey === raiseKey);
  assert.equal(line.name, 'Make-up raises: Paper test');
  assert.deepEqual(line.cells, [['150001', 'u-ada', 'verified', 70, 70, 'Raised by make-up rule, from 40']]);

  // The next publish reads the new copy: the cell is at the capped score, and
  // still says what it was raised from. A sync then asks TEAMS for nothing.
  const again = sync.publish();
  assert.deepEqual(again.targets.find((target) => target.key === raiseKey).rows, [{ studentId: 'u-ada', sisStudentId: '150001', grade: 70, makeup: { from: 40 } }]);
  assert.equal(again.handMade, 0, 'nothing new to raise');
  assert.deepEqual((await runSync(sync, gradebook)).flatMap((response) => response.ops), []);
  // The teacher raises it further by hand: kept, never lowered back to 70.
  gradebook.teacherEnter(hand, ADA.sisStudentId, 90);
  assert.deepEqual((await runSync(sync, gradebook)).flatMap((response) => response.ops), []);
  assert.equal(gradebook.cell(hand, ADA.sisStudentId), 90);
  // And lowers it below the make-up: raised again, as any lower hand-typed grade is.
  gradebook.teacherEnter(hand, ADA.sisStudentId, 30);
  await runSync(sync, gradebook);
  assert.equal(gradebook.cell(hand, ADA.sisStudentId), 70);
});

test('the sync reads TEAMS again before it raises: a cell that changed since the copy is left alone', async () => {
  const setUp = async (change) => {
    const gradebook = book();
    const hand = gradebook.teacherCreateColumn(SECTION, { name: 'Paper test', category: 'Test', markingPeriod: 'MP3', assignedDate: '2026-11-10', dueDate: '2026-11-10' });
    gradebook.teacherEnter(hand, ADA.sisStudentId, 40);
    const sync = makeSync(
      { sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', routes: { [MAKEUP]: { post: 'none', at: '', by: '' } }, makeupRules: { [`${SECTION}|${hand}`]: rule() } },
      [lesson(MAKEUP, 'Make-up', { 'u-ada': 95 })],
    );
    sync.step({ readbacks: { [SECTION]: await readback(gradebook) }, dryRun: true });
    sync.publish();
    await change({ gradebook, hand, sync });
    const seen = await runSync(sync, gradebook);
    return { gradebook, hand, sync, ops: seen.flatMap((response) => response.ops) };
  };
  // The teacher typed a code, a higher grade, or cleared it, after the copy was read.
  for (const value of ['EX', 85, '']) {
    const { gradebook, hand, ops } = await setUp(({ gradebook: teams, hand: id }) => teams.teacherEnter(id, ADA.sisStudentId, value));
    assert.deepEqual(ops, [], String(value));
    assert.equal(gradebook.cell(hand, ADA.sisStudentId) ?? '', value);
  }
  // The teacher matched a lesson to that assignment since: it is the lesson's now.
  const matched = await setUp(({ sync, hand }) => { sync.store.classState.matches = { [`${QUIZ}@${SECTION}`]: { columnId: hand, columnName: 'Paper test' } }; });
  assert.deepEqual(matched.ops, []);
  assert.equal(matched.gradebook.cell(matched.hand, ADA.sisStudentId), 40);
  // The section was unlinked from the class: nothing is planned for it.
  const plan = (target, gradebook, extra = {}) => planTeamsTarget({ target: { ...target, teamsSectionRef: SECTION }, gradebook, ...extra });
  const raise = { key: `${RAISE_KEY}@${SECTION}`, raiseOnly: { sectionRef: SECTION, columnId: 'HAND' }, name: 'Make-up raises', category: 'Test', dueDate: '2026-11-10', closed: true, rows: [{ ...ADA, grade: 70, makeup: { from: 40 } }] };
  const teams = (extra = {}) => ({ markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18', locked: false }], roster: [{ sisStudentId: ADA.sisStudentId }], columns: [{ id: 'HAND', name: 'Paper test', category: 'Test', markingPeriod: 'MP3', weight: 1, max: 100 }], cells: { HAND: { [ADA.sisStudentId]: 40 } }, ...extra });
  assert.deepEqual(plan(raise, teams()).ops.map((op) => [op.type, op.overwrite, op.rows]), [['importScores', true, [{ sisStudentId: ADA.sisStudentId, grade: 70 }]]]);
  // Not in this reading, a closed marking period, not out of 100, not on the roster: nothing.
  assert.deepEqual(plan(raise, teams({ columns: [] })).ops, []);
  const locked = plan(raise, teams({ markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18', locked: true }] }));
  assert.deepEqual([locked.ops, locked.exceptions.map((item) => item.code)], [[], [TEAMS_EXCEPTION.MARKING_PERIOD_LOCKED]]);
  for (const max of [50, undefined]) assert.deepEqual(plan(raise, teams({ columns: [{ id: 'HAND', name: 'Paper test', category: 'Test', markingPeriod: 'MP3', weight: 1, max }] })).ops, [], String(max));
  const gone = plan(raise, teams({ roster: [] }));
  assert.deepEqual([gone.ops, gone.cells[0].status], [[], TEAMS_CELL_STATUS.BLOCKED]);
  // Three tries that did not show in TEAMS: it stops and says so.
  const stuck = plan(raise, teams(), { ledgerEntry: { cells: { [ADA.sisStudentId]: { pending: { value: 70, attempts: 3 } } } } });
  assert.deepEqual([stuck.ops, stuck.exceptions.map((item) => item.code)], [[], [TEAMS_EXCEPTION.OVERWRITE_NOT_PERSISTING]]);
});

test('a raise for a hand-made assignment goes with "only the lessons I check", and not with a one-time send of another lesson', async () => {
  const gradebook = book();
  const hand = gradebook.teacherCreateColumn(SECTION, { name: 'Paper test', category: 'Test', markingPeriod: 'MP3', assignedDate: '2026-11-10', dueDate: '2026-11-10' });
  gradebook.teacherEnter(hand, ADA.sisStudentId, 40);
  const sync = makeSync(
    { sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', selection: { mode: 'chosen', targetKeys: [] }, makeupRules: { [`${SECTION}|${hand}`]: rule() } },
    [lesson(MAKEUP, 'Make-up', { 'u-ada': 95 })],
  );
  sync.step({ readbacks: { [SECTION]: await readback(gradebook) }, dryRun: true });
  sync.publish();
  sync.store.classState.sendOnce = { targetKey: MAKEUP, at: new Date(NOW).toISOString(), until: new Date(NOW + 3600000).toISOString() };
  const once = sync.step({ readbacks: { [SECTION]: await readback(gradebook) }, dryRun: true });
  assert.equal(once.ops.some((op) => op.columnId === hand), false, 'a one-time send sends only its lesson');
  sync.store.classState.sendOnce = null;
  const seen = await runSync(sync, gradebook);
  assert.deepEqual(seen.flatMap((response) => response.ops.map((op) => [op.type, op.columnId])), [['importScores', hand]], 'the make-up lesson is not checked, so only the raise goes');
  assert.equal(gradebook.cell(hand, ADA.sisStudentId), 70);
});

/* ───────────── what the sync and the mirror do with a raised lesson grade ───────────── */

test('a raised lesson grade is sent like any grade, and the mirror says it was raised and from what', async () => {
  const gradebook = book();
  const state = { sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', routes: { [MAKEUP]: { post: 'none', at: '', by: '' } } };
  const lessons = [lesson(QUIZ, 'Quiz 1', { 'u-ada': 82, 'u-ben': 40, 'u-cal': 40 }), lesson(MAKEUP, 'Make-up', { 'u-ben': 95 })];
  const sync = makeSync(state, lessons);
  // First with no rule: the lesson is in TEAMS with its own grades.
  sync.publish();
  await runSync(sync, gradebook);
  const quizColumn = sync.store.classState.columnMap[`${QUIZ}@${SECTION}`];
  assert.equal(gradebook.cell(quizColumn, BEN.sisStudentId), 40);
  // The teacher sets the rule; the next publish and sync raise Ben alone.
  sync.store.classState.makeupRules = { [`${SECTION}|${quizColumn}`]: rule() };
  assert.equal(sync.publish().raised, 1);
  const preview = sync.step({ readbacks: { [SECTION]: await readback(gradebook) }, dryRun: true });
  assert.deepEqual(preview.ops.map((op) => [op.type, op.importFile.overwrite, op.importFile.body]), [['importScores', true, '150002,70\r\n']]);
  await runSync(sync, gradebook);
  assert.deepEqual([ADA, BEN, CAL].map((student) => gradebook.cell(quizColumn, student.sisStudentId)), [82, 70, 40]);
  const cells = Object.fromEntries(sync.store.mirror[SECTION].lessons.find((entry) => entry.targetKey === QUIZ).cells.map((cell) => [cell[1], cell]));
  assert.deepEqual(cells['u-ben'], ['150002', 'u-ben', 'verified', 70, 70, 'Raised by make-up rule, from 40']);
  assert.equal(cells['u-ada'][5], '', 'a grade no rule raised says nothing of one');
  // In Grade Export: the sentence a teacher reads on the cell, sent or waiting to be.
  assert.equal(describeMirrorCell(cells['u-ben']).words, 'TEAMS has 70. Raised by make-up rule, from 40.');
  assert.equal(describeMirrorCell(['150002', 'u-ben', 'queued', 40, 70, 'Correction 40 → 70. Raised by make-up rule, from 40']).words, 'TEAMS has 40; a sync sends 70. Raised by make-up rule, from 40.');
  assert.equal(describeMirrorCell(['150002', 'u-ben', 'queued', 40, 70, 'Correction 40 → 70']).words, 'TEAMS has 40; a sync sends 70.');
  // The grades Grade Export builds in the browser are before any rule: a
  // raised grade is not counted as "changed since" unless the student's own
  // grade has gone above what the rule gave.
  const sections = [{ sectionRef: SECTION, mirror: sync.store.mirror[SECTION] }];
  const changed = (grade) => buildTeamsMirrorView({ sections, targets: [lesson(QUIZ, 'Quiz 1', { 'u-ada': 82, 'u-ben': grade, 'u-cal': 40 })] }).lessons.find((entry) => entry.targetKey === QUIZ).changedSince;
  assert.deepEqual([changed(40), changed(60), changed(70), changed(75)], [0, 0, 0, 1]);
  assert.equal(buildTeamsMirrorView({ sections, targets: [lesson(QUIZ, 'Quiz 1', { 'u-ada': 90, 'u-ben': 40, 'u-cal': 40 })] }).lessons.find((entry) => entry.targetKey === QUIZ).changedSince, 1, 'an ordinary change is still counted');
});

test('a raise held for the teacher\'s review is listed with the raises waiting for it', () => {
  const teams = { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18', locked: false }], roster: [{ sisStudentId: CAL.sisStudentId }], columns: [{ id: 'C1', name: 'Quiz 1', category: 'Daily', markingPeriod: 'MP3', weight: 1 }], cells: { C1: { [CAL.sisStudentId]: 40 } } };
  const target = { ...lesson(QUIZ, 'Quiz 1', { 'u-cal': 40 }, {}, { 'u-cal': { holdRaise: true, makeup: { waiting: 'review', to: 70 } } }), key: `${QUIZ}@${SECTION}`, teamsSectionRef: SECTION };
  const ledgerEntry = { columnId: 'C1', created: true, columnName: 'Quiz 1', weightState: 'counted', cells: { [CAL.sisStudentId]: { value: 40, verifiedAt: '2026-12-01T00:00:00Z' } } };
  const plan = planTeamsTarget({ target, ledgerEntry, gradebook: teams });
  assert.deepEqual(plan.ops, [], 'nothing is sent: the grade stays 40');
  assert.deepEqual(plan.exceptions.map((item) => [item.code, item.teams, item.mathmaster]), [[TEAMS_EXCEPTION.RAISE_HELD_FOR_REVIEW, 40, 70]]);
  assert.equal(plan.cells[0].detail, 'Make-up rule would raise it to 70, waiting for your integrity review');
  // TEAMS already holds at least that much: nothing is waiting.
  const high = planTeamsTarget({ target, ledgerEntry: { ...ledgerEntry, cells: {} }, gradebook: { ...teams, cells: { C1: { [CAL.sisStudentId]: 75 } } } });
  assert.equal(high.exceptions.some((item) => item.code === TEAMS_EXCEPTION.RAISE_HELD_FOR_REVIEW), false);
});

/* ───────────── the owner's decisions of 2026-12-03 on #683 ───────────── */

const NO_GRADE = 'No finalized canonical grade';
const nothingFrom = (...students) => students.map((student) => ({ ...student, reason: NO_GRADE }));
const rowOf = (result, key, studentId) => result.targets.find((target) => target.key === key).rows.find((entry) => entry.studentId === studentId);

test('nothing turned in on a lesson counts as 0: a finished make-up gives its score held to the cap', () => {
  assert.equal(rules.TEAMS_NO_GRADE_REASON, NO_GRADE, 'the reason the publish gives for nothing turned in');
  const quiz = (extra = {}) => lesson(QUIZ, 'Quiz 1', { 'u-ada': 82 }, {
    unresolved: [...nothingFrom(BEN, CAL, ELI), { ...DEE, reason: 'Canonical grade needs review' }],
    ...extra,
  });
  const makeup = lesson(MAKEUP, 'Make-up', { 'u-ben': 95, 'u-cal': 55, 'u-dee': 95 });
  const result = apply([quiz(), makeup]);
  assert.deepEqual(rowsOf(result, QUIZ), { 'u-ada': 82, 'u-ben': 70, 'u-cal': 55 }, '95 is held to 70; 55 is 55');
  assert.deepEqual(rowOf(result, QUIZ, 'u-ben'), { studentId: 'u-ben', sisStudentId: '150002', grade: 70, makeup: { from: 0, missing: true } });
  assert.equal(result.raised, 2);
  // Eli did no make-up and stays missing; Dee's grade waits on the teacher and is left alone.
  assert.deepEqual(result.targets.find((target) => target.key === QUIZ).unresolved, [{ ...ELI, reason: NO_GRADE }, { ...DEE, reason: 'Canonical grade needs review' }]);
  // An excused or extended student is left exactly as they are.
  const left = apply([lesson(QUIZ, 'Quiz 1', { 'u-ada': 82 }, { excused: [{ ...BEN, reason: 'Practice Pass' }], withheld: [{ ...CAL, reason: 'Active individual extension' }] }), makeup]);
  assert.deepEqual(rowsOf(left, QUIZ), { 'u-ada': 82 });
  assert.deepEqual([left.targets.find((target) => target.key === QUIZ).excused.length, left.targets.find((target) => target.key === QUIZ).withheld.length], [1, 1]);
  // The lesson is still open: nothing is missing yet.
  assert.deepEqual(rowsOf(apply([quiz({ closed: false }), makeup]), QUIZ), { 'u-ada': 82 });
  // A make-up score of 0, one not final, or a link gives no row.
  assert.deepEqual(rowsOf(apply([quiz(), lesson(MAKEUP, 'Make-up', { 'u-ben': 0 })]), QUIZ), { 'u-ada': 82 });
  assert.deepEqual(rowsOf(apply([quiz(), lesson(MAKEUP, 'Make-up', { 'u-ben': 95 }, { closed: false })]), QUIZ), { 'u-ada': 82 });
  assert.deepEqual(rowsOf(apply([quiz(), makeup], stateOf({ makeupRules: { [`${SECTION}|C1`]: rule('mu1', { effect: 'link' }) } })), QUIZ), { 'u-ada': 82 });
  // What was handed in is not changed in place.
  const handed = quiz();
  apply([handed, makeup]);
  assert.deepEqual([handed.rows.length, handed.unresolved.length], [1, 4]);
});

test('the sync fills the blank of a student who turned nothing in, and never writes over a code', async () => {
  const gradebook = book();
  const state = { sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', routes: { [MAKEUP]: { post: 'none', at: '', by: '' } } };
  const lessons = [lesson(QUIZ, 'Quiz 1', { 'u-ada': 82 }, { unresolved: nothingFrom(BEN, CAL) }), lesson(MAKEUP, 'Make-up', { 'u-ben': 95, 'u-cal': 95 })];
  const sync = makeSync(state, lessons);
  sync.publish();
  await runSync(sync, gradebook);
  const quizColumn = sync.store.classState.columnMap[`${QUIZ}@${SECTION}`];
  assert.deepEqual([BEN, CAL].map((student) => gradebook.cell(quizColumn, student.sisStudentId) ?? null), [null, null], 'no rule: a blank each');
  gradebook.teacherEnter(quizColumn, CAL.sisStudentId, 'EX');
  sync.store.classState.makeupRules = { [`${SECTION}|${quizColumn}`]: rule() };
  assert.equal(sync.publish().raised, 2);
  await runSync(sync, gradebook);
  assert.deepEqual([ADA, BEN, CAL].map((student) => gradebook.cell(quizColumn, student.sisStudentId)), [82, 70, 'EX'], 'Ben gets 70; the teacher\'s EX stays');
  const cells = Object.fromEntries(sync.store.mirror[SECTION].lessons.find((entry) => entry.targetKey === QUIZ).cells.map((cell) => [cell[1], cell]));
  assert.equal(cells['u-ben'][5], 'Raised by make-up rule, from no grade');
  assert.equal(describeMirrorCell(cells['u-ben']).words, 'TEAMS has 70. Raised by make-up rule, from no grade.');
  assert.equal(cells['u-cal'][2], TEAMS_CELL_STATUS.PRESERVED);
});

test('a raise once given is kept: the rule removed, made a link, or a later lower make-up score', () => {
  const quiz = lesson(QUIZ, 'Quiz 1', { 'u-ada': 82, 'u-ben': 40 }, { unresolved: nothingFrom(CAL) });
  const makeup = lesson(MAKEUP, 'Make-up', { 'u-ben': 95, 'u-cal': 60 });
  const first = apply([quiz, makeup]);
  assert.deepEqual(rowsOf(first, QUIZ), { 'u-ada': 82, 'u-ben': 70, 'u-cal': 60 });
  assert.deepEqual([first.raisedChanged, first.makeupRaised], [true, { [QUIZ]: { 'u-ben': 70, 'u-cal': 60 } }], 'each raise is recorded for the class document');
  const kept = { makeupRaised: first.makeupRaised };
  const expected = { 'u-ada': 82, 'u-ben': 70, 'u-cal': 60 };
  // Published again with nothing changed: the same grades, and nothing more to store.
  const again = apply([quiz, makeup], stateOf(kept));
  assert.deepEqual([rowsOf(again, QUIZ), again.raised, again.raisedChanged], [expected, 2, false]);
  // The rule is removed.
  const removed = apply([quiz, makeup], stateOf({ makeupRules: {}, ...kept }));
  assert.deepEqual(rowsOf(removed, QUIZ), expected, 'removing the rule lowers no grade');
  assert.deepEqual(rowOf(removed, QUIZ, 'u-ben').makeup, { from: 40 }, 'and the mirror still says why it is 70');
  assert.deepEqual(rowOf(removed, QUIZ, 'u-cal').makeup, { from: 0, missing: true });
  assert.deepEqual([removed.raised, removed.raisedChanged], [2, false], 'two grades stand raised');
  // The rule is made a link, in `makeupRules` or as an older `makeups` entry.
  assert.deepEqual(rowsOf(apply([quiz, makeup], stateOf({ makeupRules: { [`${SECTION}|C1`]: rule('mu1', { effect: 'link' }) }, ...kept })), QUIZ), expected);
  assert.deepEqual(rowsOf(apply([quiz, makeup], stateOf({ makeupRules: {}, makeups: { [`${SECTION}|C1`]: { assignmentId: 'mu1', title: 'Make-up' } }, ...kept })), QUIZ), expected);
  // A later, lower make-up score; the make-up reopened; the make-up gone; a lower cap.
  assert.deepEqual(rowsOf(apply([quiz, lesson(MAKEUP, 'Make-up', { 'u-ben': 50, 'u-cal': 10 })], stateOf(kept)), QUIZ), expected);
  assert.deepEqual(rowsOf(apply([quiz, { ...makeup, closed: false }], stateOf(kept)), QUIZ), expected);
  assert.deepEqual(rowsOf(apply([quiz], stateOf(kept)), QUIZ), expected);
  assert.deepEqual(rowsOf(apply([quiz, makeup], stateOf({ makeupRules: { [`${SECTION}|C1`]: rule('mu1', { cap: 50 }) }, ...kept })), QUIZ), expected);
  // A higher cap raises further, and that is recorded too.
  const higher = apply([quiz, makeup], stateOf({ makeupRules: { [`${SECTION}|C1`]: rule('mu1', { cap: 90 }) }, ...kept }));
  assert.deepEqual([rowsOf(higher, QUIZ), higher.makeupRaised[QUIZ]], [{ 'u-ada': 82, 'u-ben': 90, 'u-cal': 60 }, { 'u-ben': 90, 'u-cal': 60 }]);
  // The student's own grade goes above the kept raise: it is their grade, with no note.
  const better = apply([lesson(QUIZ, 'Quiz 1', { 'u-ada': 82, 'u-ben': 88, 'u-cal': 75 }), makeup], stateOf({ makeupRules: {}, ...kept }));
  assert.deepEqual(rowsOf(better, QUIZ), { 'u-ada': 82, 'u-ben': 88, 'u-cal': 75 });
  assert.equal(better.targets.find((target) => target.key === QUIZ).rows.some((row) => row.makeup), false);
  // The record is of this class's lessons and whole grades only.
  assert.deepEqual(rules.teamsMakeupRaisedState({ makeupRaised: { [QUIZ]: { 'u-ben': 70, 'u-cal': 0, 'u-dee': 101, 'u-eli': '70', '': 70 }, 'bad key!': { 'u-ben': 70 }, [MAKEUP]: 'x' } }), { [QUIZ]: { 'u-ben': 70 } });
});

test('a confirmed integrity zero on the original wins over a kept raise', () => {
  const makeup = lesson(MAKEUP, 'Make-up', { 'u-ben': 95 });
  const first = apply([lesson(QUIZ, 'Quiz 1', { 'u-ben': 40 }), makeup]);
  assert.deepEqual(first.makeupRaised, { [QUIZ]: { 'u-ben': 70 } });
  const decided = lesson(QUIZ, 'Quiz 1', { 'u-ben': 0 }, {}, { 'u-ben': { verdict: true } });
  for (const classState of [stateOf({ makeupRaised: first.makeupRaised }), stateOf({ makeupRules: {}, makeupRaised: first.makeupRaised })]) {
    const result = apply([decided, makeup], classState);
    assert.deepEqual(rowOf(result, QUIZ, 'u-ben'), { studentId: 'u-ben', sisStudentId: '150002', grade: 0, verdict: true }, 'the 0 stands');
    assert.deepEqual([result.raisedChanged, result.makeupRaised], [true, {}], 'and the kept raise is gone for good');
  }
  // A review opened on the original after the raise does not take it back.
  const review = apply([lesson(QUIZ, 'Quiz 1', { 'u-ben': 40 }, {}, { 'u-ben': { holdRaise: true } }), makeup], stateOf({ makeupRaised: first.makeupRaised }));
  assert.equal(rowOf(review, QUIZ, 'u-ben').grade, 70);
});

test('a confirmed integrity zero on the make-up takes back the raise it gave', () => {
  const quiz = lesson(QUIZ, 'Quiz 1', { 'u-ben': 40, 'u-cal': 40 }, { unresolved: nothingFrom(DEE) });
  const first = apply([quiz, lesson(MAKEUP, 'Make-up', { 'u-ben': 95, 'u-cal': 95, 'u-dee': 95 })]);
  assert.deepEqual(rowsOf(first, QUIZ), { 'u-ben': 70, 'u-cal': 70, 'u-dee': 70 });
  assert.deepEqual(first.makeupRaisedBy, { [QUIZ]: { 'u-ben': [MAKEUP], 'u-cal': [MAKEUP], 'u-dee': [MAKEUP] } }, 'which make-up raised each student is recorded with the raises (per student, owner 2026-12-05)');
  const kept = { makeupRaised: first.makeupRaised, makeupRaisedBy: first.makeupRaisedBy };
  // The teacher confirms a zero on Ben's and Dee's make-up. Cal's is untouched.
  const zeroed = lesson(MAKEUP, 'Make-up', { 'u-ben': 0, 'u-cal': 95, 'u-dee': 0 }, {}, { 'u-ben': { verdict: true }, 'u-dee': { verdict: true } });
  // With the rule still set, made a link, or removed: the raise is gone each time.
  for (const classState of [stateOf(kept), stateOf({ makeupRules: { [`${SECTION}|C1`]: rule('mu1', { effect: 'link' }) }, ...kept }), stateOf({ makeupRules: {}, ...kept })]) {
    const result = apply([quiz, zeroed], classState);
    assert.deepEqual(rowsOf(result, QUIZ), { 'u-ben': 40, 'u-cal': 70 }, 'Ben is back at his own 40; Dee has no grade again');
    assert.equal(rowOf(result, QUIZ, 'u-ben').makeup, undefined);
    assert.deepEqual(result.targets.find((target) => target.key === QUIZ).unresolved, nothingFrom(DEE));
    assert.deepEqual([result.raisedChanged, result.makeupRaised, result.makeupRaisedBy], [true, { [QUIZ]: { 'u-cal': 70 } }, { [QUIZ]: { 'u-cal': [MAKEUP] } }]);
  }
  // The last raise on a lesson taken back: nothing is left on record for it.
  const last = apply([quiz, lesson(MAKEUP, 'Make-up', { 'u-ben': 0, 'u-cal': 0, 'u-dee': 0 }, {}, { 'u-ben': { verdict: true }, 'u-cal': { verdict: true }, 'u-dee': { verdict: true } })], stateOf({ makeupRules: {}, ...kept }));
  assert.deepEqual([rowsOf(last, QUIZ), last.makeupRaised, last.makeupRaisedBy], [{ 'u-ben': 40, 'u-cal': 40 }, {}, {}]);
  // An ordinary 0 on the make-up (no decision), or a review opened on it, takes nothing back.
  assert.deepEqual(rowsOf(apply([quiz, lesson(MAKEUP, 'Make-up', { 'u-ben': 0, 'u-cal': 95 }, {}, { 'u-cal': { holdRaise: true } })], stateOf(kept)), QUIZ), { 'u-ben': 70, 'u-cal': 70, 'u-dee': 70 });
  // A decided zero on other work the lesson was never raised by takes nothing back.
  const other = lesson(`${CLASS}__other`, 'Other', { 'u-ben': 0 }, {}, { 'u-ben': { verdict: true } });
  assert.deepEqual(rowsOf(apply([quiz, other], stateOf({ makeupRules: {}, ...kept })), QUIZ), { 'u-ben': 70, 'u-cal': 70, 'u-dee': 70 });
  // The record of which make-ups is only of this class's lessons that hold a raise.
  // An older record (one list a lesson) is read as that list for each student raised on the lesson.
  assert.deepEqual(rules.teamsMakeupRaisedByState({ makeupRaised: { [QUIZ]: { 'u-ben': 70 } }, makeupRaisedBy: { [QUIZ]: [MAKEUP, MAKEUP, 'bad key!', 7], [MAKEUP]: [QUIZ], x: 'y' } }), { [QUIZ]: { 'u-ben': [MAKEUP] } });
  // The per-student record keeps only students who hold a raise, and only good keys.
  assert.deepEqual(rules.teamsMakeupRaisedByState({ makeupRaised: { [QUIZ]: { 'u-ben': 70 } }, makeupRaisedBy: { [QUIZ]: { 'u-ben': [MAKEUP, 'bad key!', MAKEUP], 'u-cal': [MAKEUP], 'u-dee': 'x' } } }), { [QUIZ]: { 'u-ben': [MAKEUP] } });
});

test('the sync keeps the raised grade in TEAMS after the rule is removed', async () => {
  const gradebook = book();
  const state = { sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', routes: { [MAKEUP]: { post: 'none', at: '', by: '' } } };
  const sync = makeSync(state, [lesson(QUIZ, 'Quiz 1', { 'u-ada': 82, 'u-ben': 40 }), lesson(MAKEUP, 'Make-up', { 'u-ben': 95 })]);
  sync.publish();
  await runSync(sync, gradebook);
  const quizColumn = sync.store.classState.columnMap[`${QUIZ}@${SECTION}`];
  sync.store.classState.makeupRules = { [`${SECTION}|${quizColumn}`]: rule() };
  sync.publish();
  await runSync(sync, gradebook);
  assert.equal(gradebook.cell(quizColumn, BEN.sisStudentId), 70);
  assert.deepEqual(sync.store.classState.makeupRaised, { [QUIZ]: { 'u-ben': 70 } });
  // The teacher removes the rule; then the make-up score drops.
  for (const change of [
    () => { delete sync.store.classState.makeupRules; },
    () => { sync.store.classState.makeupRules = { [`${SECTION}|${quizColumn}`]: rule('mu1', { effect: 'link' }) }; },
    () => { sync.store.classState.makeupRules = { [`${SECTION}|${quizColumn}`]: rule() }; sync.store.lessons[1] = lesson(MAKEUP, 'Make-up', { 'u-ben': 20 }); },
  ]) {
    change();
    sync.publish();
    const preview = sync.step({ readbacks: { [SECTION]: await readback(gradebook) }, dryRun: true });
    assert.deepEqual(preview.ops.filter((op) => op.type === 'importScores'), [], 'no grade is sent: none is lowered');
    await runSync(sync, gradebook);
    assert.equal(gradebook.cell(quizColumn, BEN.sisStudentId), 70);
  }
});

test('a raise that cannot be recorded is not given, and the publish says so', () => {
  // The record is as full as it may get (it lives on the class document).
  const filler = {};
  for (let index = 0; JSON.stringify(filler).length < rules.TEAMS_MAKEUP_RULE_LIMITS.raisedBytes; index += 1) filler[`u-filler-${String(index).padStart(6, '0')}`] = 70;
  const classState = stateOf({ makeupRaised: { [`${CLASS}__other`]: filler, [QUIZ]: { 'u-ada': 60 } } });
  const result = apply([lesson(QUIZ, 'Quiz 1', { 'u-ada': 40, 'u-ben': 40 }, { unresolved: nothingFrom(CAL) }), lesson(MAKEUP, 'Make-up', { 'u-ada': 95, 'u-ben': 95, 'u-cal': 95 })], classState);
  assert.deepEqual(rowsOf(result, QUIZ), { 'u-ada': 70, 'u-ben': 40 }, 'Ada is on record already and is raised further; Ben and Cal are not raised');
  assert.deepEqual(result.skipped, [{ key: QUIZ, reason: TEAMS_MAKEUP_SKIPPED.RECORD_FULL }]);
  assert.equal(result.makeupRaised[QUIZ]['u-ben'], undefined);
  assert.ok(rules.TEAMS_MAKEUP_RULE_LIMITS.raisedBytes <= 250000, 'well inside a 1 MiB document');
});

test('a make-up under integrity review does not count until the review is closed', () => {
  const quiz = lesson(QUIZ, 'Quiz 1', { 'u-ben': 40, 'u-cal': 40 }, { unresolved: nothingFrom(DEE) });
  const makeup = lesson(MAKEUP, 'Make-up', { 'u-ben': 95, 'u-cal': 95, 'u-dee': 95 });
  // The mark comes from the teacher's review log, as the hold on an original does (#675).
  const held = (reviews) => server.applyIntegrityReviewHolds({ classId: CLASS, targets: [quiz, makeup], reviews });
  const under = apply(held([{ studentId: 'u-ben', assignmentId: 'mu1' }, { studentId: 'u-dee', assignmentId: 'mu1' }]));
  assert.deepEqual(rowsOf(under, QUIZ), { 'u-ben': 40, 'u-cal': 70 }, 'Ben and Dee wait; Cal is raised');
  assert.deepEqual(under.makeupRaised, { [QUIZ]: { 'u-cal': 70 } });
  assert.equal(rowOf(under, MAKEUP, 'u-ben').grade, 95, 'the make-up\'s own grade is its own');
  // (The answer also lists each option since phase 3; a held option is not final and says so.)
  const heldScore = rules.teamsMakeupOptionScore({ classId: CLASS, rule: rule(), targetOf: new Map(held([{ studentId: 'u-ben', assignmentId: 'mu1' }]).map((target) => [target.key, target])), studentId: 'u-ben' });
  assert.deepEqual({ final: heldScore.final, score: heldScore.score, review: heldScore.review }, { final: false, score: null, review: true });
  // The review is closed with no consequence: the next publish raises them.
  assert.deepEqual(rowsOf(apply(held([]), stateOf({ makeupRaised: under.makeupRaised })), QUIZ), { 'u-ben': 70, 'u-cal': 70, 'u-dee': 70 });
  // It is closed with a zero: the make-up counts as 0.
  const zero = apply([quiz, lesson(MAKEUP, 'Make-up', { 'u-ben': 0 }, {}, { 'u-ben': { verdict: true } })]);
  assert.deepEqual(rowsOf(zero, QUIZ), { 'u-ben': 40, 'u-cal': 40 });
  // A review opened after the raise was given does not take it back.
  const later = apply(held([{ studentId: 'u-cal', assignmentId: 'mu1' }]), stateOf({ makeupRaised: under.makeupRaised }));
  assert.equal(rowOf(later, QUIZ, 'u-cal').grade, 70);
  // A hand-made TEAMS assignment waits the same way.
  const copies = { [SECTION]: copyOf({ 150002: { HAND: 40 }, 150003: { HAND: 40 } }) };
  const hand = apply(server.applyIntegrityReviewHolds({ classId: CLASS, targets: [makeup], reviews: [{ studentId: 'u-ben', assignmentId: 'mu1' }] }), handState(), { copies });
  assert.deepEqual(hand.targets.find((target) => target.raiseOnly).rows.map((row) => [row.studentId, row.grade]), [['u-cal', 70]]);
});

/* ───────────── the student's card ───────────── */

const cardCopy = (grades, columns) => ({ ...copyOf({}, columns), averagesRead: true, students: [{ sis: ADA.sisStudentId, ...grades }] });
const card = ({ classState, targets, copy, whatIfScores = null }) => {
  const plan = planMyTeamsGrades({ student: { ...ADA, createdAt: '2026-08-13T14:00:00Z' }, classId: CLASS, className: 'Algebra 1', classState, copies: [{ sectionRef: SECTION, copy }], targets, now: NOW });
  return plan.finish({}, whatIfScores ? { whatIfScores } : {}).classes[0];
};
const named = (answer, name) => answer.items.find((item) => item.name === name);

test('the student\'s what-if on a low grade goes up to the cap, not to 100, and a link promises nothing', () => {
  // Paper test 40 (hand-made, Test) and Homework 80 (hand-made, Daily): 0.6 × 80 + 0.4 × 40 = 64.
  const columns = [column('HAND', 'Paper test'), column('HW', 'Homework', { category: 'Daily' })];
  const copy = cardCopy({ average: 64, grades: { HAND: 40, HW: 80 } }, columns);
  const open = [lesson(MAKEUP, 'Make-up', {}, { closed: false })];
  const raising = card({ classState: handState(), targets: open, copy });
  assert.deepEqual(named(raising, 'Paper test').makeup, { assignmentId: 'mu1', section: null, kind: 'assignment', label: 'Quiz 1 make-up' });
  assert.deepEqual(named(raising, 'Paper test').whatIf, { min: 40, max: 70 }, 'up to the cap');
  assert.equal(raising.projected.value, 64, 'nothing is raised before the make-up is final');
  // A typed 95 is held to 70: 0.6 × 80 + 0.4 × 70 = 76.
  assert.equal(card({ classState: handState(), targets: open, copy, whatIfScores: { [`teams|${SECTION}|HAND`]: 95 } }).whatIf.average, 76);
  assert.deepEqual(named(card({ classState: handState({ makeupRules: { [`${SECTION}|HAND`]: rule('mu1', { cap: 90 }) } }), targets: open, copy }), 'Paper test').whatIf, { min: 40, max: 90 });
  // A link only (a rule, or an older `makeups` entry): the link is shown, and no raise is promised.
  for (const classState of [
    handState({ makeupRules: { [`${SECTION}|HAND`]: rule('mu1', { effect: 'link' }) } }),
    handState({ makeupRules: {}, makeups: { [`${SECTION}|HAND`]: { assignmentId: 'mu1', title: 'Quiz 1 make-up' } } }),
  ]) {
    const linked = named(card({ classState, targets: open, copy }), 'Paper test');
    assert.deepEqual([linked.makeup?.assignmentId, linked.whatIf], ['mu1', null]);
  }
  // An assignment not out of 100 is not raised by the sync, so nothing is promised.
  const outOf50 = cardCopy({ average: 80, grades: { HAND: 20, HW: 80 } }, [column('HAND', 'Paper test', { max: 50 }), columns[1]]);
  assert.equal(named(card({ classState: handState(), targets: open, copy: outOf50 }), 'Paper test').whatIf, null);
});

test('the projection uses the raised grade once the make-up is final, by the same arithmetic the sync uses', () => {
  const columns = [column('HAND', 'Paper test'), column('HW', 'Homework', { category: 'Daily' })];
  const copy = cardCopy({ average: 64, grades: { HAND: 40, HW: 80 } }, columns);
  const final = (score) => [lesson(MAKEUP, 'Make-up', { 'u-ada': score })];
  // (The make-up is not sent to TEAMS itself, so it is not a grade of its own here.)
  const notSent = { routes: { [MAKEUP]: { post: 'none', at: '', by: '' } } };
  const handState = (extra = {}) => stateOf({ columnMap: {}, makeupRules: { [`${SECTION}|HAND`]: rule() }, ...notSent, ...extra });
  const answer = card({ classState: handState(), targets: final(95), copy });
  assert.equal(answer.average, 64, 'TEAMS\'s own average is as TEAMS has it');
  assert.equal(answer.projected.value, 76, '0.6 × 80 + 0.4 × 70');
  assert.equal(named(answer, 'Paper test').score, 40, 'the grade shown is still TEAMS\'s');
  assert.equal(named(answer, 'Paper test').whatIf, null, 'the make-up is final: nothing more can be earned');
  assert.equal(card({ classState: handState(), targets: final(55), copy }).projected.value, 70, '0.6 × 80 + 0.4 × 55');
  assert.equal(card({ classState: handState(), targets: final(30), copy }).projected.value, 64, 'a lower make-up score changes nothing');
  // The same number the publish would send for this student.
  const published = apply(final(95), handState(), { copies: { [SECTION]: copy } }).targets.find((target) => target.raiseOnly);
  assert.equal(published.rows[0].grade, 70);
  // The raise-only target the publish stores is not a lesson on the card.
  const withStored = card({ classState: handState(), targets: [...final(95), published], copy });
  assert.deepEqual(withStored.items.map((item) => item.name).sort(), answer.items.map((item) => item.name).sort());
  assert.equal(withStored.projected.value, 76);

  // A LESSON's assignment: the published grade already holds the raise.
  const lessonCopy = cardCopy({ average: 64, grades: { C1: 40, HW: 80 } }, [column('C1', 'Quiz 1', { source: 'created', lessonKey: QUIZ }), columns[1]]);
  const state = stateOf();
  const stored = (makeupTarget) => apply([lesson(QUIZ, 'Quiz 1', { 'u-ada': 40 }, { category: 'Test' }), makeupTarget], state).targets;
  const before = card({ classState: state, targets: stored(lesson(MAKEUP, 'Make-up', {}, { closed: false })), copy: lessonCopy });
  assert.deepEqual(named(before, 'Quiz 1').whatIf, { min: 40, max: 70 }, 'a low lesson grade with a raise rule: up to the cap');
  const after = card({ classState: state, targets: stored(lesson(MAKEUP, 'Make-up', { 'u-ada': 95 })), copy: lessonCopy });
  assert.equal(named(after, 'Quiz 1').whatIf, null);
  assert.equal(named(after, 'Quiz 1').sendRequest.canRequest, true, 'the raised grade can be asked for like any grade above TEAMS\'s');
  // A decided grade gets no make-up and no what-if, with or without a rule.
  const decided = card({ classState: state, targets: [lesson(QUIZ, 'Quiz 1', { 'u-ada': 0 }, { category: 'Test' }, { 'u-ada': { verdict: true } }), lesson(MAKEUP, 'Make-up', {}, { closed: false })], copy: cardCopy({ average: 48, grades: { C1: 0, HW: 80 } }, lessonCopy.columns) });
  assert.deepEqual([named(decided, 'Quiz 1').makeup, named(decided, 'Quiz 1').whatIf], [null, null]);
});

test('the card agrees: nothing turned in can earn up to the cap, and a make-up under review adds nothing yet', () => {
  const columns = [column('C1', 'Quiz 1', { source: 'created', lessonKey: QUIZ }), column('HW', 'Homework', { category: 'Daily' })];
  // (The make-up is not sent to TEAMS itself, so it is not a grade of its own here.)
  const state = stateOf({ routes: { [MAKEUP]: { post: 'none', at: '', by: '' } } });
  // Ada turned nothing in on the closed quiz: TEAMS has a blank, the card counts 0. 0.6 × 80 + 0.4 × 0 = 48.
  const copy = cardCopy({ average: 80, grades: { HW: 80 } }, columns);
  const missing = lesson(QUIZ, 'Quiz 1', {}, { category: 'Test', unresolved: nothingFrom(ADA) });
  const before = card({ classState: state, targets: [missing, lesson(MAKEUP, 'Make-up', {}, { closed: false })], copy });
  assert.deepEqual([named(before, 'Quiz 1').makeup?.assignmentId, named(before, 'Quiz 1').whatIf?.max], ['mu1', 70], 'the make-up can earn up to the cap');
  assert.equal(named(card({ classState: { ...state, makeupRules: { [`${SECTION}|C1`]: rule('mu1', { effect: 'link' }) } }, targets: [missing, lesson(MAKEUP, 'Make-up', {}, { closed: false })], copy }), 'Quiz 1').whatIf, null, 'a link promises nothing');
  // The make-up is final: the published lesson holds the 70, and the card counts it.
  const stored = apply([missing, lesson(MAKEUP, 'Make-up', { 'u-ada': 95 })], state).targets;
  const after = card({ classState: state, targets: stored, copy });
  assert.equal(after.projected.value, 76, '0.6 × 80 + 0.4 × 70');
  assert.equal(named(after, 'Quiz 1').whatIf, null);

  // A hand-made assignment: a make-up under the teacher's review is not counted yet.
  const handColumns = [column('HAND', 'Paper test'), columns[1]];
  const handCopy = cardCopy({ average: 64, grades: { HAND: 40, HW: 80 } }, handColumns);
  const hand = stateOf({ columnMap: {}, makeupRules: { [`${SECTION}|HAND`]: rule() }, routes: { [MAKEUP]: { post: 'none', at: '', by: '' } } });
  const under = card({ classState: hand, targets: [lesson(MAKEUP, 'Make-up', { 'u-ada': 95 }, {}, { 'u-ada': { holdRaise: true } })], copy: handCopy });
  assert.equal(under.projected.value, 64, 'nothing is raised while the review is open');
  assert.equal(card({ classState: hand, targets: [lesson(MAKEUP, 'Make-up', { 'u-ada': 95 })], copy: handCopy }).projected.value, 76);
});

/* ───────────── the publish and the callable ───────────── */

test('the rules are applied in the one place both ways of publishing go through, after the review holds', () => {
  const write = executableSource(functionsDeclaration('writeTeamsSyncTargets'));
  const holds = write.indexOf('module.applyIntegrityReviewHolds(');
  const applied = write.indexOf('module.applyTeamsMakeupRules(');
  const stored = write.indexOf('const changed = targets.filter(');
  assert.ok(holds > 0 && applied > holds && stored > applied, 'holds, then rules, then what is stored');
  assert.match(write, /const makeup = module\.applyTeamsMakeupRules\(\{\s*classId,\s*classState,\s*targets: held,/, 'the rules see the held rows');
  assert.match(write, /const targets = makeup\.targets;/, 'and what is stored is what the rules answered');
  // The record of raises is stored with them, only when it changed.
  assert.match(write, /\.\.\.\(makeup\.raisedChanged \? \[\(batch\) => batch\.update\(classRef, \{ makeupRaised: teamsSyncPlain\(makeup\.makeupRaised\), makeupRaisedBy: teamsSyncPlain\(makeup\.makeupRaisedBy\) \}\)\] : \[\]\),/);
  // The gradebook copies are read only for the sections that need them.
  // (Read once, with the sections a new Practice Pass needs, teamsPracticePass.mjs.)
  assert.match(write, /const makeupCopySections = module\.teamsMakeupCopySections\(classState\);/);
  assert.match(write, /const copySections = \[\.\.\.new Set\(\[\.\.\.makeupCopySections, \.\.\.passCopySections\]\)\];\s*const copySnapshots = copySections\.length\s*\? await db\.getAll\(\.\.\.copySections\.map\(\(sectionRef\) => teamsGradebookCopyDoc\(classRef, classId, sectionRef\)\)\)\s*: \[\];/);
  assert.match(write, /module\.applyTeamsMakeupRules\(\{[^}]*copies: copiesFor\(makeupCopySections\),/, 'the rules see only their own sections');
  assert.equal((write.match(/teamsGradebookCopyDoc\(/g) || []).length, 1);
  assert.match(executableSource(functionsDeclaration('publishTeamsSyncTargets')), /return writeTeamsSyncTargets\(/);
  assert.match(executableSource(functionsDeclaration('publishTeamsSyncTargetsOnSchedule')), /=> writeTeamsSyncTargets\(/);
  // Nothing else applies them: not a sync step, not the mirror.
  for (const name of ['teamsSyncStep', 'getTeamsSyncMirror', 'publishTeamsSyncTargets']) assert.doesNotMatch(executableSource(functionsDeclaration(name)), /applyTeamsMakeupRules/, name);
  assert.equal(server.applyTeamsMakeupRules, applyTeamsMakeupRules, 'the callable reaches the one module');
});

test('setting a rule is for the teacher of the class, with every make-up one of the class\'s own assignments', () => {
  const save = executableSource(functionsDeclaration('saveTeamsSyncMakeupRule'));
  const teacher = save.indexOf('await requireTeacher(request)');
  const authority = save.indexOf('await gradeTransferClassAuthority(db, request, request.data?.classId)');
  assert.ok(teacher >= 0 && authority > teacher && save.indexOf('.collection("teamsSyncClasses")') > authority);
  assert.doesNotMatch(save.slice(authority + 70), /request\.data\??\.classId/, 'only the class the check returned');
  const inside = save.slice(save.indexOf('db.runTransaction(async (transaction) =>'));
  assert.match(inside, /for \(const option of asked\.rule \? asked\.rule\.options : \[\]\) \{[\s\S]*?transaction\.get\(db\.collection\("assignments"\)\.doc\(option\.assignmentId\)\)[\s\S]*?if \(!assignment \|\| !classIds\.includes\(authority\.classId\)\) \{\s*throw new HttpsError\("failed-precondition"/, 'each option is read inside the transaction and must be assigned to the class');
  assert.match(inside, /transaction\.update\(ref, \{ makeupRules: teamsSyncPlain\(next\.makeupRules\), makeups: teamsSyncPlain\(next\.makeups\) \}\);/);
  // Both callables go through it; the older one can only ever save a link.
  assert.match(executableSource(functionsDeclaration('setTeamsSyncMakeupRule')), /=> saveTeamsSyncMakeupRule\(request, request\.data\?\.rule\)/);
  const older = executableSource(functionsDeclaration('setTeamsSyncMakeup'));
  assert.match(older, /return saveTeamsSyncMakeupRule\(request, assignmentId === null \? null : \{ options: \[\{ assignmentId, section: "" \}\], effect: "link" \}\);/);
  assert.doesNotMatch(older, /raise/);
  const mirror = executableSource(functionsDeclaration('getTeamsSyncMirror'));
  assert.match(mirror, /makeups: module\.teamsMakeupLinkState\(classState\),\s*makeupRules: module\.teamsMakeupRuleState\(classState\),/);
});

/* ───────────── the teacher's screen ───────────── */

// (The screen itself is drawn in tests/platform/teamsMakeupRulesRender.test.mjs.)
test('Grade Export\'s make-up list: what is shown, what is saved, and when the work would help twice', () => {
  const copies = [
    { sectionRef: SECTION, read: true, columns: [{ id: 'A1', name: 'Paper test', category: 'Test', due: 'Nov 10', source: 'teams' }, { id: 'A2', name: 'Quiz 1', category: 'Daily', due: 'Nov 12', source: 'created' }] },
    { sectionRef: SECOND, read: true, columns: [{ id: 'B1', name: 'Paper test', category: 'Test', due: 'Nov 10', source: 'teams' }, { id: 'B2', name: 'Quiz 1', category: 'Daily', due: 'Nov 12', source: 'created' }] },
  ];
  const state = (extra = {}) => ({ options: [{ assignmentId: 'mu1', section: '', title: 'Quiz 1 make-up' }], need: 1, cap: 70, effect: 'raise', ...extra });
  const rows = buildTeamsMakeupRows({
    copies,
    makeups: { [`${SECTION}|A2`]: { assignmentId: 'old', title: 'Old link' }, [`${SECOND}|B2`]: { assignmentId: 'old', title: 'Old link' } },
    makeupRules: { [`${SECTION}|A1`]: state({ cap: 80 }), [`${SECOND}|B1`]: state({ cap: 80 }) },
  });
  assert.deepEqual(rows.map((row) => [row.name, row.current]), [
    ['Paper test', { assignmentId: 'mu1', title: 'Quiz 1 make-up', section: '', effect: 'raise', cap: 80 }],
    ['Quiz 1', { assignmentId: 'old', title: 'Old link', section: '', effect: 'link', cap: 70 }],
  ]);
  // Sections that differ in effect or cap are "different", not silently one of them.
  const differ = buildTeamsMakeupRows({ copies, makeupRules: { [`${SECTION}|A1`]: state(), [`${SECOND}|B1`]: state({ effect: 'link' }) } });
  assert.equal(differ[0].current, 'mixed');
  assert.equal(buildTeamsMakeupRows({ copies, makeupRules: { [`${SECTION}|A1`]: state(), [`${SECOND}|B1`]: state({ cap: 90 }) } })[0].current, 'mixed');

  // What is saved, and what the teacher is told.
  assert.equal(makeupRuleToSave(null), null);
  assert.deepEqual(makeupRuleToSave({ assignmentId: 'mu1', effect: 'raise', cap: 80, section: 'dol' }), { options: [{ assignmentId: 'mu1', section: 'dol' }], cap: 80, effect: 'raise' });
  assert.deepEqual(makeupRuleToSave({ assignmentId: 'mu1' }), { options: [{ assignmentId: 'mu1', section: '' }], cap: 70, effect: 'raise' }, 'a raise unless the teacher chose a link');
  assert.deepEqual(makeupRuleToSave({ assignmentId: 'mu1', effect: 'link' }), { options: [{ assignmentId: 'mu1', section: '' }], cap: 70, effect: 'link' });
  // A NEW make-up starts as "Raise the grade" at 70; changing the work of one keeps what it does.
  assert.deepEqual(chooseMakeupWork(null, 'mu1', []), { assignmentId: 'mu1', effect: 'raise', cap: 70, section: '' });
  assert.deepEqual(chooseMakeupWork({ assignmentId: 'old', effect: 'link', cap: 70 }, 'mu1', []), { assignmentId: 'mu1', effect: 'link', cap: 70, section: '' }, 'a link saved before stays a link');
  assert.deepEqual(chooseMakeupWork({ assignmentId: 'old', effect: 'raise', cap: 85 }, 'l1', [{ section: 'warmup' }, { section: 'dol' }]), { assignmentId: 'l1', effect: 'raise', cap: 85, section: 'warmup' });
  assert.equal(chooseMakeupWork({ assignmentId: 'old', effect: 'raise', cap: 85 }, '', []), null);
  assert.deepEqual(TEAMS_MAKEUP_EFFECT_CHOICES.map((choice) => choice.value), ['raise', 'link'], 'the raise is offered first');
  assert.deepEqual([70, '85', 1, 100, 0, 101, 7.5, '', 'x'].map(makeupCapOf), [70, 85, 1, 100, null, null, null, null, null]);
  assert.match(makeupSavedText({ name: 'Paper test', title: 'Quiz 1 make-up', choice: { assignmentId: 'mu1', effect: 'raise', cap: 80 } }), /The make-up for Paper test is Quiz 1 make-up\. It can raise a grade up to 80\. It never lowers a grade\..* A grade it has raised stays raised if you change this later\./);
  assert.match(makeupSavedText({ name: 'Paper test', title: 'Quiz 1 make-up', choice: { assignmentId: 'mu1', effect: 'link' } }), /link only: no grade changes/);
  assert.equal(makeupSavedText({ name: 'Paper test', choice: null }), 'Saved. Paper test has no make-up.');

  // The parts of a make-up that have grades, from the class's own lessons.
  const targets = [{ key: `${CLASS}__mu1`, name: 'Quiz 1 make-up' }, { key: `${CLASS}__l1__warmup`, name: 'L1 - Warm-Up' }, { key: `${CLASS}__l1__dol`, name: 'L1 - DOL' }, { key: `${CLASS}__mu10`, name: 'Other' }];
  assert.deepEqual(teamsMakeupParts(targets, CLASS, 'mu1'), [{ section: '', label: 'Quiz 1 make-up' }]);
  assert.deepEqual(teamsMakeupParts(targets, CLASS, 'l1'), [{ section: 'warmup', label: 'Warm-Up' }, { section: 'dol', label: 'DOL' }]);
  assert.deepEqual(teamsMakeupParts(targets, CLASS, 'none'), []);
  assert.deepEqual([defaultMakeupPart(teamsMakeupParts(targets, CLASS, 'mu1')), defaultMakeupPart(teamsMakeupParts(targets, CLASS, 'l1')), defaultMakeupPart([])], ['', 'warmup', '']);
  // Counted on its own: sent to TEAMS as an ordinary lesson.
  const counts = (extra) => makeupCountsOnItsOwn({ targets, classId: CLASS, assignmentId: 'mu1', section: '', ...extra });
  assert.equal(counts({}), true);
  assert.equal(counts({ routes: { [`${CLASS}__mu1`]: { post: 'none' } } }), false);
  assert.equal(counts({ routes: { [`${CLASS}__mu1`]: { post: 'zero' } } }), false);
  assert.equal(counts({ selection: { mode: 'chosen', targetKeys: [] } }), false, 'not among the lessons the teacher sends');
  assert.equal(counts({ selection: { mode: 'chosen', targetKeys: [`${CLASS}__mu1`] } }), true);
  assert.equal(makeupCountsOnItsOwn({ targets, classId: CLASS, assignmentId: 'unpublished' }), false);

  // A raise line for a hand-made assignment is not a lesson to check.
  const view = buildTeamsMirrorView({
    sections: [{ sectionRef: SECTION, mirror: { version: 1, sectionRef: SECTION, lessons: [{ key: `${RAISE_KEY}@${SECTION}`, targetKey: RAISE_KEY, name: 'Make-up raises: Paper test', columnId: 'HAND', own: true, ops: { corrections: 1 }, exceptions: [], cells: [['150001', 'u-ada', 'queued', 40, 70, 'Raised by make-up rule 40 → 70']] }] } }],
    selection: { mode: 'chosen', targetKeys: [] },
    targets: [],
  });
  assert.equal(view.lessons[0].chosen, true);
  assert.equal(view.grids[0].rows[0].cells[0].mark, 'change');
  assert.equal(view.grids[0].rows[0].cells[0].words, 'TEAMS has 40; a sync sends 70. Raised by make-up rule 40 → 70.');
});

/* ───────────── phase 3: one make-up for several assignments, end to end ───────────── */

// The owner's question (Dec 3): "Confirm that a single make-up assignment or
// test can be used for more than 1 assignment to update a grade." Two rules
// name the same make-up; the publish, the sync and the fake TEAMS raise both.
test('one make-up raises two TEAMS assignments, from the publish through the sync into TEAMS', async () => {
  const gradebook = book();
  const QUIZ2 = `${CLASS}__quiz2`;
  const state = { sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', routes: { [MAKEUP]: { post: 'none', at: '', by: '' } } };
  const lessons = [
    lesson(QUIZ, 'Quiz 1', { 'u-ada': 82, 'u-ben': 40, 'u-cal': 40 }),
    lesson(QUIZ2, 'Quiz 2', { 'u-ada': 90, 'u-ben': 30, 'u-cal': 65 }),
    lesson(MAKEUP, 'Make-up', { 'u-ben': 95, 'u-cal': 60 }),
  ];
  const sync = makeSync(state, lessons);
  sync.publish();
  await runSync(sync, gradebook);
  const column1 = sync.store.classState.columnMap[`${QUIZ}@${SECTION}`];
  const column2 = sync.store.classState.columnMap[`${QUIZ2}@${SECTION}`];
  // The same make-up on both: Quiz 1 up to 70, Quiz 2 up to 80.
  sync.store.classState.makeupRules = { [`${SECTION}|${column1}`]: rule(), [`${SECTION}|${column2}`]: rule('mu1', { cap: 80 }) };
  const published = sync.publish();
  assert.equal(published.raised, 3, 'Ben on both; Cal\'s 60 raises Quiz 1 (40), not Quiz 2 (65)');
  assert.deepEqual(published.makeupRaisedBy, { [QUIZ]: { 'u-ben': [MAKEUP], 'u-cal': [MAKEUP] }, [QUIZ2]: { 'u-ben': [MAKEUP] } });
  await runSync(sync, gradebook);
  assert.deepEqual([ADA, BEN, CAL].map((student) => gradebook.cell(column1, student.sisStudentId)), [82, 70, 60]);
  assert.deepEqual([ADA, BEN, CAL].map((student) => gradebook.cell(column2, student.sisStudentId)), [90, 80, 65]);
  const cell = (key, studentId) => sync.store.mirror[SECTION].lessons.find((entry) => entry.targetKey === key).cells.find((entry) => entry[1] === studentId);
  assert.equal(cell(QUIZ2, 'u-ben')[5], 'Raised by make-up rule, from 30');
  // Phase 3 too: a SET of options that names the same make-up, on Quiz 2.
  sync.store.lessons = [...lessons, lesson(`${CLASS}__mu2`, 'Practice B', { 'u-cal': 100 })];
  sync.store.classState.makeupRules[`${SECTION}|${column2}`] = { ...rule('mu1', { cap: 80 }), options: [{ assignmentId: 'mu1', section: '', title: 'Make-up' }, { assignmentId: 'mu2', section: '', title: 'Practice B' }], need: 2 };
  sync.publish();
  await runSync(sync, gradebook);
  assert.deepEqual([BEN, CAL].map((student) => gradebook.cell(column2, student.sisStudentId)), [80, 80], 'Ben keeps 80; Cal (60 + 100) / 2 = 80');
});

/* ───────────── the whole of work sent in one part (2026-12-10) ───────────── */

// The Thanksgiving packet goes to TEAMS only as its Classwork. A make-up the
// teacher linked before make-up rules became a raise rule naming the WHOLE
// assignment (''), a target that is never published, and raised nobody,
// without a word, in two classes. The whole of work sent in one part is that part.
const PACKET = `${CLASS}__packet`;
const packetPart = (section, grades, extra = {}, flags = {}) => lesson(`${PACKET}__${section}`, `Packet - ${section}`, grades, extra, flags);
const wholePacket = (extra = {}) => rule('packet', { options: [{ assignmentId: 'packet', section: '', title: 'Thanksgiving packet' }], ...extra });

test('a make-up of the whole assignment raises from its one published part', () => {
  const quiz = lesson(QUIZ, 'Quiz 1', { 'u-ada': 82, 'u-ben': 61, 'u-cal': 0, 'u-dee': 19 });
  const classwork = packetPart('classwork', { 'u-ben': 79, 'u-cal': 79, 'u-dee': 50 });
  const state = stateOf({ makeupRules: { [`${SECTION}|C1`]: wholePacket() } });
  const result = apply([quiz, classwork], state);
  assert.deepEqual(rowsOf(result, QUIZ), { 'u-ada': 82, 'u-ben': 70, 'u-cal': 70, 'u-dee': 50 });
  assert.deepEqual(result.skipped, []);
  // The part that gave the raise is the one recorded, so a confirmed zero on it takes the raise back.
  assert.deepEqual(result.makeupRaisedBy[QUIZ]['u-ben'], [`${PACKET}__classwork`]);
  const zeroed = packetPart('classwork', { 'u-ben': 0, 'u-cal': 79, 'u-dee': 50 }, {}, { 'u-ben': { verdict: true } });
  const after = apply([quiz, zeroed], stateOf({ makeupRules: { [`${SECTION}|C1`]: wholePacket() }, makeupRaised: result.makeupRaised, makeupRaisedBy: result.makeupRaisedBy }));
  assert.deepEqual(rowsOf(after, QUIZ), { 'u-ada': 82, 'u-ben': 61, 'u-cal': 70, 'u-dee': 50 });
  // It is the same as naming the part.
  const named = apply([quiz, classwork], stateOf({ makeupRules: { [`${SECTION}|C1`]: rule('packet', { options: [{ assignmentId: 'packet', section: 'classwork', title: '' }] }) } }));
  assert.deepEqual(rowsOf(named, QUIZ), rowsOf(result, QUIZ));
  // Only a closed part counts, as for any make-up.
  assert.deepEqual(rowsOf(apply([quiz, packetPart('classwork', { 'u-ben': 79 }, { closed: false })], state), QUIZ), { 'u-ada': 82, 'u-ben': 61, 'u-cal': 0, 'u-dee': 19 });
});

test('a make-up of the whole assignment sent in two parts raises nobody until the teacher chooses one', () => {
  const quiz = lesson(QUIZ, 'Quiz 1', { 'u-ben': 40 });
  const parts = [packetPart('warmup', { 'u-ben': 100 }), packetPart('classwork', { 'u-ben': 95 })];
  const state = stateOf({ makeupRules: { [`${SECTION}|C1`]: wholePacket() } });
  assert.deepEqual(rowsOf(apply([quiz, ...parts], state), QUIZ), { 'u-ben': 40 });
  // A whole target, when there is one, is the one read: what it always was.
  assert.deepEqual(rowsOf(apply([quiz, ...parts, lesson(PACKET, 'Packet', { 'u-ben': 55 })], state), QUIZ), { 'u-ben': 55 });
  // Another assignment's parts are not this one's.
  assert.equal(rules.teamsMakeupOptionKeyIn(CLASS, { assignmentId: 'packet', section: '' }, new Map([[`${CLASS}__packet2__classwork`, {}]])), PACKET);
  assert.equal(rules.teamsMakeupOptionKeyIn(CLASS, { assignmentId: 'packet', section: '' }, new Map([[`${PACKET}__classwork`, {}]])), `${PACKET}__classwork`);
});

test('the whole of an assignment cannot make up a part of it', () => {
  const classworkKey = `${PACKET}__classwork`;
  const state = stateOf({ columnMap: { [`${classworkKey}@${SECTION}`]: 'C9' }, makeupRules: { [`${SECTION}|C9`]: wholePacket() } });
  const result = apply([packetPart('classwork', { 'u-ben': 40 })], state);
  assert.deepEqual(result.skipped, [{ key: classworkKey, reason: TEAMS_MAKEUP_SKIPPED.ITSELF }]);
  const asked = normalizeTeamsMakeupRuleRequest({ columns: [{ sectionRef: SECTION, columnId: 'C9' }], rule: { options: [{ assignmentId: 'packet', section: '' }] } }, { sections: state.sections });
  assert.throws(() => applyTeamsMakeupRuleRequest(stateOf({ columnMap: state.columnMap, makeupRules: {} }), asked, { classId: CLASS }), /cannot be the make-up for its own TEAMS assignment/);
  // Another part of it still can: its Warm-Up made up by its Classwork, named as a part.
  const warmup = stateOf({ columnMap: { [`${PACKET}__warmup@${SECTION}`]: 'C8' }, makeupRules: { [`${SECTION}|C8`]: rule('packet', { options: [{ assignmentId: 'packet', section: 'classwork', title: '' }] }) } });
  assert.deepEqual(rowsOf(apply([packetPart('warmup', { 'u-ben': 40 }), packetPart('classwork', { 'u-ben': 90 })], warmup), `${PACKET}__warmup`), { 'u-ben': 70 });
});

test('the student\'s card and the make-up list read the whole of work sent in one part the same way', () => {
  const copy = cardCopy({ average: 64, grades: { HAND: 40, HW: 80 } }, [column('HAND', 'Paper test'), column('HW', 'Homework', { category: 'Daily' })]);
  const classState = handState({ makeupRules: { [`${SECTION}|HAND`]: wholePacket() } });
  // Ada's packet Classwork is 95, and counts on its own too (Daily: 80 and 95):
  // 0.6 × 87.5 + 0.4 × 70 = 80.5, the Paper test raised to 70 as the sync will
  // raise it. (Read as nothing made up, it was 0.6 × 87.5 + 0.4 × 40 = 68.5.)
  const targets = [packetPart('classwork', { 'u-ada': 95 })];
  const done = card({ classState, targets, copy });
  assert.equal(done.projected.value, 81);
  assert.equal(named(done, 'Paper test').makeup.closed, true);
  const asPart = card({ classState: handState({ makeupRules: { [`${SECTION}|HAND`]: rule('packet', { options: [{ assignmentId: 'packet', section: 'classwork', title: '' }] }) } }), targets, copy });
  assert.equal(asPart.projected.value, done.projected.value, 'the same as naming the part');
  // The make-up list warns only when the sync will find no grades.
  assert.equal(makeupPartOf([{ section: 'classwork', label: 'Classwork' }], ''), 'classwork');
  assert.equal(makeupPartOf([{ section: '', label: 'Packet' }], ''), '');
  assert.equal(makeupPartOf([{ section: 'warmup', label: 'Warm-Up' }, { section: 'classwork', label: 'Classwork' }], ''), '', 'two parts: the teacher chooses');
  assert.equal(makeupPartOf([{ section: 'classwork', label: 'Classwork' }], 'dol'), 'dol', 'a part named is never changed');
  assert.deepEqual(teamsMakeupParts([packetPart('classwork', {})], CLASS, 'packet'), [{ section: 'classwork', label: 'Classwork' }]);
});
