/*
 * SOLVER-RACE-AV-LABEL (the owner's Q82): the absolute-value focuses stay
 * available and are labelled Algebra II. The course of each focus comes from
 * the repository's TEKS mapping (texasStandards.mjs); the label is display
 * text only.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { getTexasStandard } from '../../functions/shared/texasStandards.mjs';
import { SOLVER_RACE_FAMILIES, SOLVER_RACE_FOCUS, solverRaceFamilyPlan } from '../../functions/shared/solverRace.mjs';
import { CLASSIC_SETUP_CHOICES } from '../../functions/shared/liveChallengeModes.mjs';
import {
  SOLVER_RACE_FAMILY_TEKS,
  solverRaceFamilyLabel,
  solverRaceFocusCourse,
  solverRaceMixedCourseHint,
  solverRaceRoundCourseSuffix,
} from '../../functions/shared/solverRaceCourse.mjs';
import { SOLVER_RACE_FOCUS_LABEL, classMemoryDetail } from '../../functions/shared/liveChallengeClassMemory.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const ALGEBRA_II_FAMILIES = ['absoluteValueEquation', 'absoluteValueInequality'];

test('each Solver Race family names a known TEKS expectation, and its course is the mapping\'s', () => {
  assert.deepEqual(Object.keys(SOLVER_RACE_FAMILY_TEKS).sort(), [...SOLVER_RACE_FAMILIES].sort(), 'every family, no other');
  for (const family of SOLVER_RACE_FAMILIES) {
    const standard = getTexasStandard(SOLVER_RACE_FAMILY_TEKS[family]);
    assert.ok(standard, `${family}: ${SOLVER_RACE_FAMILY_TEKS[family]} is in texasStandards.mjs`);
    const course = solverRaceFocusCourse(family);
    assert.equal(course.courseId, standard.courseId, family);
    assert.equal(course.teks, standard.code, family);
  }
  assert.deepEqual(
    Object.fromEntries(SOLVER_RACE_FAMILIES.map((family) => [family, solverRaceFocusCourse(family).label])),
    {
      linearEquation: 'Algebra I',
      literalEquation: 'Algebra I',
      linearInequality: 'Algebra I',
      absoluteValueEquation: 'Algebra II',
      absoluteValueInequality: 'Algebra II',
    },
  );
  assert.equal(solverRaceFocusCourse('mixed'), null, 'mixed is no one course');
  assert.equal(solverRaceFocusCourse('toString'), null, 'no inherited name is a family');
});

test('the launch screen\'s focus picker names Algebra II beside exactly the absolute-value focuses; nothing hidden or disabled', () => {
  const teacher = read('src/components/liveChallenge/LiveChallengeTeacher.jsx');
  const start = teacher.indexOf('Race focus');
  const picker = teacher.slice(start, teacher.indexOf('</select>', start));
  const options = [...picker.matchAll(/<option value="([^"]+)"([^>]*)>([^<]*)<\/option>/g)].map(([, value, attributes, text]) => ({ value, attributes, text }));
  assert.deepEqual(options.map(({ value }) => value), [...SOLVER_RACE_FOCUS], 'every focus offered, in order');
  for (const { value, attributes, text } of options) {
    assert.equal(attributes.trim(), '', `${value}: no disabled or hidden option`);
    assert.equal(/Algebra II/.test(text), ALGEBRA_II_FAMILIES.includes(value), `${value}: "${text}"`);
    assert.equal(text, SOLVER_RACE_FOCUS_LABEL[value], `${value}: named the way the class memory card names it`);
    if (value !== 'mixed') assert.equal(text, solverRaceFamilyLabel(value), `${value}: the label the TEKS mapping gives`);
  }
});

test('the projector adds Algebra II to an absolute-value round only, the round\'s own family first; the dry run names the family', () => {
  const round = (challengeFamily, extra = {}) => ({ challengeMode: 'solverRace', solverRaceFocus: 'mixed', currentQuestion: { challengeFamily }, ...extra });
  assert.equal(solverRaceRoundCourseSuffix(round('absoluteValueEquation')), ' · Algebra II');
  assert.equal(solverRaceRoundCourseSuffix(round('absoluteValueInequality')), ' · Algebra II');
  for (const family of ['linearEquation', 'literalEquation', 'linearInequality']) assert.equal(solverRaceRoundCourseSuffix(round(family)), '', family);
  assert.equal(solverRaceRoundCourseSuffix(round('linearEquation', { solverRaceFocus: 'absoluteValueEquation' })), '', 'the round on screen, not the room');
  assert.equal(solverRaceRoundCourseSuffix({ challengeMode: 'solverRace', solverRaceFocus: 'absoluteValueInequality', currentQuestion: { tool: { challengeFamily: 'absoluteValueInequality' } } }), ' · Algebra II', 'the tool\'s family');
  assert.equal(solverRaceRoundCourseSuffix({ challengeMode: 'solverRace', solverRaceFocus: 'absoluteValueEquation' }), ' · Algebra II', 'between rounds: the focus');
  assert.equal(solverRaceRoundCourseSuffix({ challengeMode: 'standard', solverRaceFocus: 'absoluteValueEquation' }), '', 'not a Solver Race');
  assert.equal(solverRaceRoundCourseSuffix({}), '');
  assert.match(read('src/components/liveChallenge/LiveChallengeArenaProjector.jsx'), /const family = `\$\{projectorFamilyLabel\(room\)\}\$\{solverRaceRoundCourseSuffix\(room\)\}`;/);
  assert.match(read('src/components/liveChallenge/ChallengeDryRun.jsx'), /\{solverRaceFamilyLabel\(round\?\.question\?\.tool\?\.challengeFamily\) \|\| round\?\.question\?\.tool\?\.challengeFamily \|\| 'Solver Race'\}/);
});

test('the mixed hint names the Algebra II rounds a mixed race of every allowed length deals, from its own family plan', () => {
  const counts = [...new Set([...CLASSIC_SETUP_CHOICES.roundCounts, ...Array.from({ length: 18 }, (_, index) => index + 3)])];
  for (const count of counts) {
    const plan = solverRaceFamilyPlan(count, 'mixed');
    const rounds = plan.map((family, index) => (ALGEBRA_II_FAMILIES.includes(family) ? index + 1 : null)).filter(Boolean);
    const hint = solverRaceMixedCourseHint(count);
    if (!rounds.length) { assert.equal(hint, '', `${count} rounds: no Algebra II round, no hint`); continue; }
    assert.deepEqual(rounds, Array.from({ length: rounds.length }, (_, index) => plan.length - rounds.length + index + 1), `${count} rounds: they come last`);
    const where = rounds.length === 1 ? `the last round of ${plan.length}` : `the last ${rounds.length} of ${plan.length} rounds`;
    assert.ok(hint.endsWith(`(Algebra II): ${where}.`), `${count} rounds: "${hint}"`);
    const families = ALGEBRA_II_FAMILIES.filter((family) => plan.includes(family));
    assert.ok(hint.startsWith(`Mixed includes ${families.map((family) => solverRaceFamilyLabel(family).replace(' · Algebra II', '')).join(' and ')} `), hint);
  }
  assert.equal(solverRaceMixedCourseHint(10), 'Mixed includes Absolute Value Equations and Absolute Value Inequalities (Algebra II): the last 4 of 10 rounds.');
  assert.equal(solverRaceMixedCourseHint(20), 'Mixed includes Absolute Value Equations and Absolute Value Inequalities (Algebra II): the last 8 of 20 rounds.');
  // Shown under the picker for Mixed only, from the race's round count.
  assert.match(read('src/components/liveChallenge/LiveChallengeTeacher.jsx'), /\{solverRaceFocus === 'mixed' && solverRaceMixedCourseHint\(roundCount\) && <span data-testid="solver-race-mixed-course-hint"[^>]*>\{solverRaceMixedCourseHint\(roundCount\)\}<\/span>\}/);
});

test('the class memory card names an absolute-value race with Algebra II, and an Algebra I race as before', () => {
  const memory = (focus) => ({ version: 1, game: 'solverRace', settings: { focus, difficulty: 'developing', timingMode: 'timed', roundCount: 10, roundSeconds: 45 }, results: { completedPerStudent: 7, weakest: null } });
  assert.equal(classMemoryDetail(memory('absoluteValueEquation')), 'Absolute Value Equations · Algebra II · 7 rounds solved per student');
  assert.equal(classMemoryDetail(memory('absoluteValueInequality')), 'Absolute Value Inequalities · Algebra II · 7 rounds solved per student');
  assert.equal(classMemoryDetail(memory('linearInequality')), 'Linear Inequalities · 7 rounds solved per student');
  assert.equal(classMemoryDetail(memory('mixed')), 'Mixed Solver Race · 7 rounds solved per student');
});
