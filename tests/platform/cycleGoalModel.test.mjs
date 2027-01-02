// THE STUDENT'S CYCLE GOAL PANEL: its words and choices (src/components/student/goals/cycleGoalModel.js).
// The panel itself is driven in a real browser (tests/browser/goalCycleStudent.mjs); that it is in no build with
// the switch off is tests/platform/goalCycleScreensFold.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as model from '../../src/components/student/goals/cycleGoalModel.js';
import { GOAL_AIMS, validateCycleGoalChoice } from '../../functions/shared/goalKinds.mjs';
import { GOAL_KINDS_OFFERED } from '../../functions/shared/goalCycles.mjs';
import { reflectionChoices, validateReflection } from '../../functions/shared/goalConferring.mjs';
import { PLAN_WHEN, PLAN_WILL } from '../../functions/shared/studentGoals.mjs';
import { studentLabelForTeks } from '../../src/platform/path/skillLabels.js';
import * as record from '../../functions/shared/goalCycleRecord.mjs';

const SKILL = { standard: 'A.3C', status: 'Developing', tries: 4, right: 3, masteredReachable: false };
const CHOICES = { kinds: [...GOAL_KINDS_OFFERED], aims: Object.fromEntries(Object.entries(GOAL_AIMS).map(([kind, aims]) => [kind, [...aims]])), skills: [SKILL], keepMissing: null };
const PLAN = { when: PLAN_WHEN[0], will: PLAN_WILL[0] };

test('every kind the server offers has words; a skill is offered only where one can be suggested', () => {
  assert.deepEqual(Object.keys(model.KIND_WORDS).sort(), [...GOAL_KINDS_OFFERED].sort());
  assert.deepEqual(model.kindChoices(CHOICES).map((choice) => choice.kind), GOAL_KINDS_OFFERED);
  assert.deepEqual(model.kindChoices({ ...CHOICES, skills: [] }).map((choice) => choice.kind), ['onTime', 'pathWeeks', 'testScore']);
  assert.deepEqual(model.kindChoices({ ...CHOICES, kinds: ['onTime'] }).map((choice) => choice.label), ['Turn in my work on time']);
  assert.deepEqual(model.kindChoices(null), []);
});

test('what the panel sends is what the server accepts, for every kind and every aim', () => {
  for (const kind of ['onTime', 'pathWeeks', 'testScore']) {
    const offered = model.aimChoices(kind, CHOICES);
    assert.equal(offered.length, GOAL_AIMS[kind].length, kind);
    for (const { aim, label } of offered) {
      assert.ok(label.length > 8, label);
      const request = model.cycleGoalRequest({ kind, aim, ...PLAN });
      assert.equal(validateCycleGoalChoice(request, { kinds: GOAL_KINDS_OFFERED }).ok, true, JSON.stringify(request));
    }
  }
  const [skill] = model.skillsOffered(CHOICES);
  const request = model.cycleGoalRequest({ kind: 'skill', skill, target: 'oneLevel', ...PLAN });
  assert.deepEqual(request, { kind: 'skill', standard: 'A.3C', target: 'oneLevel', plan: PLAN });
  assert.equal(validateCycleGoalChoice(request, { kinds: GOAL_KINDS_OFFERED }).ok, true);
});

test('a goal card: the goal and its figure in words, the source, what was agreed with the teacher', () => {
  const card = model.describeCycleGoal({
    id: 'g', kind: 'onTime', aim: 'all', plan: PLAN, startsAt: Date.UTC(2026, 8, 15, 15), endsAt: Date.UTC(2026, 9, 12, 5), status: 'active',
    figure: { kind: 'onTime', due: 3, onTime: 2, late: 1, notFinished: 0, source: 'From made-up records.' },
    conferences: [{ number: 1, at: Date.UTC(2026, 8, 17, 15), agreed: 'changePlan', agreedLabel: 'Change the plan', plan: { when: PLAN_WHEN[1], will: PLAN_WILL[2] } }],
    lookBack: { open: false, mine: null, choices: null },
  });
  assert.equal(card.sentence, 'Turn in all my work on time');
  assert.equal(card.running, true);
  assert.equal(card.result, null);
  assert.equal(card.figure, '2 of 3 pieces of work due were turned in on time.');
  assert.equal(card.source, 'From made-up records.');
  assert.equal(card.setOn, 'September 15');
  assert.match(card.conferences[0].line, /^September 17: you and your teacher agreed: Change the plan\. New plan: When I /);
  const skill = model.describeCycleGoal({ id: 's', kind: 'skill', standard: 'A.3C', target: 'oneLevel', plan: PLAN, startsAt: 1, endsAt: 2, status: 'reached', figure: { kind: 'skill', started: 'Developing', now: 'Secure' } });
  assert.equal(skill.sentence, `Move up one level on ${studentLabelForTeks('A.3C')}`);
  assert.equal(skill.result, 'Reached');
  assert.equal(skill.figure, 'Started at Developing. Now at Secure.');
  for (const status of ['reached', 'notYet', 'nothingToCount', 'ended', 'switched']) assert.ok(model.RESULT_WORDS[status], status);
});

test('the cycle line says the last day, and says when the cycle is almost over or has ended', () => {
  const cycle = { number: 2, endsAt: Date.UTC(2026, 9, 12, 5), state: 'running' };
  assert.equal(model.cycleLine(cycle), 'Goal cycle 2. Last day: Sunday, October 11.');
  assert.equal(model.cycleLine({ ...cycle, state: 'lookingBack' }), 'Goal cycle 2 is almost over. Last day: Sunday, October 11.');
  assert.equal(model.cycleLine({ ...cycle, state: 'ended' }), 'Goal cycle 2 has ended.');
});

test('the look back: the form starts from the answers given, is whole only with all three, and sends what the server accepts', () => {
  const lists = reflectionChoices();
  const mine = Object.fromEntries(Object.entries(lists).map(([key, { options }]) => [key, options[1]]));
  const answers = model.lookBackStart(mine);
  assert.equal(model.lookBackComplete(answers), true);
  assert.equal(validateReflection(answers).ok, true);
  assert.equal(model.lookBackComplete(model.lookBackStart(null)), false);
  assert.equal(model.lookBackComplete({ ...answers, next: null }), false);
  assert.equal(model.lookBackLine(mine), `What helped: ${mine.helped.label}. What got in the way: ${mine.gotInTheWay.label}. What next: ${mine.next.label}.`);
});

test('no word of cause, rank or detection in what a student reads', () => {
  const text = ['cycleGoalModel.js', 'MyCycleGoalPanel.jsx'].map((file) => readFileSync(new URL(`../../src/components/student/goals/${file}`, import.meta.url), 'utf8')).join('\n')
    .replace(/^\s*(\/\/|\*|\/\*).*$/gm, '');
  assert.equal(/\b(because of|caused|thanks to|led to|rank|percentile|cheat|detect|AI)\b/.test(text), false);
});

test('the student reads the same sentences as the teacher\'s record: the panel\'s copies equal the record\'s, for every kind, aim and figure', () => {
  const goals = [
    ...Object.entries(GOAL_AIMS).flatMap(([kind, aims]) => aims.map((aim) => ({ kind, aim }))),
    { kind: 'skill', standard: 'A.3C', target: 'oneLevel' }, { kind: 'skill', standard: 'A.3C', target: 'mastered' },
  ];
  assert.equal(goals.length, 11);
  for (const goal of goals) assert.equal(model.goalSentence(goal), record.goalSentence(goal), JSON.stringify(goal));
  const figures = [
    null, { kind: 'onTime', due: 0, onTime: 0 }, { kind: 'onTime', due: 1, onTime: 1 }, { kind: 'onTime', due: 5, onTime: 3 }, { kind: 'onTime', due: 5, onTime: 3, incomplete: true },
    { kind: 'pathWeeks', weeks: 0, hit: 0 }, { kind: 'pathWeeks', weeks: 1, hit: 1 }, { kind: 'pathWeeks', weeks: 4, hit: 2 },
    { kind: 'testScore', score: null }, { kind: 'testScore', score: 0 }, { kind: 'testScore', score: 91 },
    { kind: 'skill', started: 'Developing', now: 'Secure' }, { kind: 'skill', started: null, now: null },
  ];
  for (const figure of figures) assert.equal(model.figureSentence(figure), record.figureSentence(figure), JSON.stringify(figure));
  assert.doesNotMatch(readFileSync(new URL('../../src/components/student/goals/cycleGoalModel.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), /goalCycleRecord\.mjs'/, 'a copy, not an import');
});
