// "Message a family": the wording and the checks (functions/shared/familyOutreach.mjs)
// and what a district decides (functions/shared/familyOutreachDistrict.mjs).
// docs/plans/2026-12-08-family-message-creator.md.
//
// The class is synthetic (fixtures/classTeamsOutlook.mjs). Every plan a
// message carries is checked against the answer that student's own card gets,
// so "the family, the student and the teacher see the same plan" is what the
// code does, not what its comment says.
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  INTERNAL_TERMS, OUTREACH_PURPOSES, allowedContactCategory, draftFamilyMessage, familyDayWords, familyPlanOf, internalTermsIn, namesAnotherStudent,
  normalizeOutreachSettings, outreachContactCategory, parentContactForOutreachEmail, validateOutreachMessage, validateOutreachSettingsInput,
} from '../../functions/shared/familyOutreach.mjs';
// The names added by the review of #759 are read off the module, so that on
// code without one a test fails by itself (not the whole file on its import).
import * as outreach from '../../functions/shared/familyOutreach.mjs';
import { DEFAULT_DISTRICT_OUTREACH, districtOutreachForScreen, districtOutreachProfile, outreachChoicesFromDistrict } from '../../functions/shared/familyOutreachDistrict.mjs';
import { PLATFORM_DEFAULT_PROFILE, buildDistrictProfile, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtConnector } from '../../functions/shared/districtConnectorCatalog.mjs';
import { DISCIPLINE_TIME_ZONE } from '../../functions/shared/disciplineTracker.mjs';
import { NOTHING_TO_SHOW } from '../../functions/shared/myTeamsGrades.mjs';
import { planTeamsMoves } from '../../functions/shared/myTeamsMoves.mjs';
import { FAMILY_TEXT_MAX } from '../../functions/shared/disciplineTracker.mjs';
import { OUTLOOK_NOW, buildClassOutlookSchool, buildStudentTeamsGradesFixture } from './fixtures/classTeamsOutlook.mjs';

const school = buildClassOutlookSchool();
const roster = school.roster.filter((record) => !record.mergedInto);
const record = (studentId) => roster.find((entry) => entry.id === studentId);
// What the student's own card is answered.
const cardOf = (studentId) => buildStudentTeamsGradesFixture({ studentId });
const planOf = (studentId) => {
  const card = cardOf(studentId);
  return familyPlanOf(card.classes[0] || null, { reason: card.reason });
};
const SETTINGS = { signName: 'Ms. Lane', tutoring: 'Tuesday and Thursday, 4:15 to 5:00' };
const draft = (studentId, overrides = {}) => draftFamilyMessage({
  purpose: 'plan', channel: 'text', student: record(studentId), classLabel: 'Algebra I', settings: SETTINGS, plan: planOf(studentId), now: OUTLOOK_NOW, ...overrides,
});
const withCard = roster.filter((entry) => cardOf(entry.id)?.classes?.length).map((entry) => entry.id);

/* ───────────────────────── the plan is the student's own ───────────────────────── */

test('the plan is read off the student\'s own card: the same steps, in its "Biggest boost" order, with its closing days', () => {
  assert.ok(withCard.length >= 5, 'the fixture has students with a card');
  let withSteps = 0;
  withCard.forEach((studentId) => {
    const answer = cardOf(studentId).classes[0];
    const plan = planOf(studentId);
    const byKey = new Map(answer.moves.map((move) => [move.key, move]));
    assert.deepEqual(plan.steps.map((step) => step.key), answer.paths.impact, `${studentId}: the card's own order`);
    plan.steps.forEach((step) => {
      const move = byKey.get(step.key);
      assert.equal(step.closes, move.closes, `${studentId}: ${step.key} closes when the card says`);
      assert.equal(step.cap, move.cap);
    });
    assert.equal(plan.average, answer.average, 'the gradebook average as read, never the estimate');
    assert.equal(plan.missing, answer.items.filter((item) => item.status === 'missing').length);
    withSteps += plan.steps.length ? 1 : 0;
  });
  assert.ok(withSteps >= 4);
});

test('a text names the first three steps of the card, each with its due date, on one line', () => {
  const answer = cardOf('u-ada').classes[0];
  const first = answer.paths.impact.slice(0, 3).map((key) => answer.moves.find((move) => move.key === key));
  const { body, steps } = draft('u-ada');
  assert.deepEqual(steps.map((step) => step.closes), first.map((move) => move.closes));
  assert.deepEqual(steps.map((step) => step.due), first.map((move) => move.due), 'the due date is the card\'s own');
  let at = -1;
  first.forEach((move) => {
    assert.ok(move.due, 'the card gives this work a due date');
    const line = `${move.label} (due ${familyDayWords(move.due)})`;
    assert.ok(body.includes(line), `the text says: ${line}`);
    assert.ok(body.indexOf(line) > at, 'in the card\'s order');
    at = body.indexOf(line);
  });
  assert.match(body, /^Hello from Ms\. Lane \(Algebra I\)\. Ada's grade is 60 as of Tue, Dec 1\. Ada can still raise it\. Next steps: /);
  assert.match(body, /Tutoring: Tuesday and Thursday, 4:15 to 5:00\./);
  assert.ok(body.length <= FAMILY_TEXT_MAX);
});

test('an email carries up to five steps, says what a make-up counts up to, and when the grade was read', () => {
  const { subject, body, steps } = draft('u-ada', { channel: 'email' });
  assert.equal(subject, 'Ada\'s plan for Algebra I');
  assert.equal(steps.length, 4, 'every step of this card');
  assert.match(body, /Ada's grade in the gradebook is 60 \(as of Tue, Dec 1\)\./);
  assert.match(body, /- Unit 3 make-up: due Wed, Dec 9\. It counts up to 70\./);
  // A second try is said plainly, by the grade it raises; it has no date on the card.
  assert.match(body, /- Second try: 1\. Warm-Up: Two-step equations\. It counts up to 85\./);
  assert.match(body, /Thank you,\nMs\. Lane$/);
});

/* ───────────────────────── a text is one line (review of #759, F1) ───────────────────────── */

// Every line break a browser, a paste or a phone can put in a text.
const LINE_BREAKS = ['\n', '\r', '\r\n', '\u2028', '\u2029', '\u0085', '\v', '\f'];
const ANY_LINE_BREAK = /[\n\r\v\f\u0085\u2028\u2029]/;

test('F1: no text draft has a line break anywhere, for any purpose, student or plan; an email keeps its lines', () => {
  let texts = 0;
  Object.keys(OUTREACH_PURPOSES).forEach((purpose) => [true, false].forEach((includePlan) => roster.forEach((entry) => {
    const { body } = draft(entry.id, { purpose, includePlan });
    assert.doesNotMatch(body, ANY_LINE_BREAK, `${purpose}/${entry.id}/${includePlan}`);
    texts += 1;
  })));
  assert.ok(texts >= 40);
  assert.match(draft('u-ada', { channel: 'email' }).body, /\n/);
  // Whatever comes in from outside the wording: a label, the tutoring line, a district's required line.
  const messy = { average: 50, moves: [{ key: 'assignment|a1|', kind: 'assignment', label: 'Lesson 1:\nfractions\u2028again', closes: '2026-12-11', due: '2026-12-11', cap: null, raises: [{ name: 'x' }] }], paths: { impact: ['assignment|a1|'] }, items: [] };
  const { body } = draftFamilyMessage({
    purpose: 'plan', channel: 'text', student: { id: 's1', firstName: 'Jordan', lastName: 'Avery' }, settings: { signName: 'Ms.\nLane', tutoring: 'Tue\r\n4:15' },
    plan: familyPlanOf(messy), profile: { ...DEFAULT_DISTRICT_OUTREACH, requiredWording: { text: 'Line one.\nLine two.', email: '' } }, now: OUTLOOK_NOW,
  });
  assert.doesNotMatch(body, ANY_LINE_BREAK);
  assert.match(body, /Lesson 1: fractions again \(due Fri, Dec 11\)/);
  assert.match(body, /Line one\. Line two\.$/);
});

test('F1: a text the teacher edited is refused, on the server\'s own check, for any line break in it; an email is not', () => {
  LINE_BREAKS.forEach((lineBreak) => {
    assert.throws(
      () => validateOutreachMessage({ channel: 'text', body: `Ada did well.${lineBreak}Thank you.`, studentId: 'u-ada', roster }),
      /one line/, `refused: ${JSON.stringify(lineBreak)}`,
    );
  });
  // Only what is at the very ends is dropped; nothing in the middle is rewritten for the teacher.
  assert.equal(validateOutreachMessage({ channel: 'text', body: '\n  Ada did well.  \r\n', studentId: 'u-ada', roster }).body, 'Ada did well.');
  assert.equal(validateOutreachMessage({ channel: 'email', body: 'Hello,\r\n\r\nAda did well.', studentId: 'u-ada', roster }).body, 'Hello,\n\nAda did well.');
  // Every draft passes the check it will meet.
  roster.forEach((entry) => assert.ok(validateOutreachMessage({ channel: 'text', body: draft(entry.id).body, studentId: entry.id, roster, ignore: [SETTINGS.signName, 'Algebra I'] })));
});

/* ───────────────────────── dates a family reads (review of #759, F4) ───────────────────────── */

const move = (overrides = {}) => ({ key: 'assignment|a1|', kind: 'assignment', label: 'Lesson 4.3', closes: '2026-12-11', due: '2026-12-11', cap: null, raises: [{ name: 'Lesson 4.3' }], ...overrides });
const planWith = (...moves) => familyPlanOf({ average: 62, asOf: '2026-12-07T21:00:00.000Z', moves, paths: { impact: moves.map((entry) => entry.key) }, items: [] });
const jordan = { id: 's1', firstName: 'Jordan', lastName: 'Avery' };
const jordanDraft = (plan, overrides = {}) => draftFamilyMessage({ purpose: 'plan', channel: 'text', student: jordan, settings: SETTINGS, plan, now: Date.parse('2026-12-08T15:00:00Z'), ...overrides });

test('F4: a step shows its due date; once that has passed and late work is still taken, "late work accepted until"; never "closes"', () => {
  const today = '2026-12-08';
  const when = (overrides) => outreach.stepWhen(planWith(move(overrides)).steps[0], { today });
  assert.equal(when({}), 'due Fri, Dec 11');
  // Late work is accepted until the 16th, and the due date has not passed: the due date.
  assert.equal(when({ due: '2026-12-11', closes: '2026-12-16' }), 'due Fri, Dec 11');
  // The due date has passed and the late window is open.
  assert.equal(when({ due: '2026-12-04', closes: '2026-12-16' }), 'late work accepted until Wed, Dec 16');
  // Due on the day the draft is made: the date, not "today".
  assert.equal(when({ due: today, closes: today }), 'due Tue, Dec 8');
  // A card from before `due` was on a step: its one date is the due date.
  assert.equal(when({ due: undefined }), 'due Fri, Dec 11');
  assert.equal(when({ due: null, closes: null }), '');
  const late = move({ key: 'assignment|a2|', label: 'Lesson 4.1', due: '2026-12-04', closes: '2026-12-16' });
  const text = jordanDraft(planWith(move(), late)).body;
  assert.match(text, /Lesson 4\.3 \(due Fri, Dec 11\); Lesson 4\.1 \(late work accepted until Wed, Dec 16\)\./);
  const email = jordanDraft(planWith(move(), late), { channel: 'email' }).body;
  assert.match(email, /- Lesson 4\.3: due Fri, Dec 11\.\n- Lesson 4\.1: late work accepted until Wed, Dec 16\./);
  assert.doesNotMatch(`${text}${email}`, /closes/i);
});

test('F4: the due date on a step is the work\'s own, carried by the card beside the day it closes', () => {
  const reach = (overrides) => ({ itemKey: 'i1', name: 'Lesson 4.1', floor: 0, ceiling: 100, max: 100, kind: 'assignment', work: { assignmentId: 'a1', section: 'practice' }, label: 'Lesson 4.1', cap: null, category: 'Daily', ...overrides });
  const averageWith = (scores) => [...scores.values()].reduce((sum, score) => sum + score, 0) / Math.max(1, scores.size);
  const [late] = planTeamsMoves({ reaches: [reach({ closes: '2026-12-16', due: '2026-12-04' })], averageWith, projected: 0 }).moves;
  assert.deepEqual([late.closes, late.due], ['2026-12-16', '2026-12-04']);
  const [plain] = planTeamsMoves({ reaches: [reach({ closes: '2026-12-11' })], averageWith, projected: 0 }).moves;
  assert.deepEqual([plain.closes, plain.due], ['2026-12-11', null]);
});

test('F4: a Late Pass step says when the student\'s Late Passes end, as the student\'s card does, never that the lesson closes then', () => {
  const pass = move({ key: 'latePass|a1|', kind: 'latePass', closes: '2026-12-18', due: undefined });
  const [step] = planWith(pass).steps;
  assert.equal(outreach.stepWhen(step, { today: '2026-12-08' }), 'Late Passes end Fri, Dec 18');
  // Even after that day: it is never a due date.
  assert.equal(outreach.stepWhen(step, { today: '2026-12-20' }), 'Late Passes end Fri, Dec 18');
  assert.match(jordanDraft(planWith(pass)).body, /Use a Late Pass to reopen Lesson 4\.3 \(Late Passes end Fri, Dec 18\)/);
  assert.match(jordanDraft(planWith(pass), { channel: 'email' }).body, /- Use a Late Pass to reopen Lesson 4\.3: Late Passes end Fri, Dec 18\./);
});

test('F4: no draft uses a word that is only true on the day it was written', () => {
  // A queued text can wait up to 3 days before it is sent.
  const RELATIVE = /\b(today|tonight|tomorrow|yesterday|right now|currently|this (week|morning|afternoon|evening)|next week|in \d+ days?)\b/i;
  const dueDays = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-09'];
  Object.keys(OUTREACH_PURPOSES).forEach((purpose) => ['text', 'email'].forEach((channel) => {
    withCard.forEach((studentId) => dueDays.forEach((day) => {
      // Drafted on each day a step is due, the day before and the day after.
      const { body, subject } = draft(studentId, { purpose, channel, includePlan: true, now: Date.parse(`${day}T18:00:00Z`) });
      assert.doesNotMatch(`${subject}\n${body}`, RELATIVE, `${purpose}/${channel}/${studentId}/${day}`);
    }));
  }));
  // The grade is said with the day it was read, as a weekday and a date.
  assert.match(draft('u-ada').body, /Ada's grade is 60 as of Tue, Dec 1\./);
  // With no reading time on the card, no day is made up.
  assert.match(jordanDraft({ ...planWith(move()), asOf: null }).body, /Jordan's grade is 62\. /);
});

test('F4: the district\'s time zone is a setting of the district\'s profile, and it decides which day a date has passed on', () => {
  assert.equal(DEFAULT_DISTRICT_OUTREACH.timeZone, DISCIPLINE_TIME_ZONE, 'the zone the SchoolStatus queue keeps its days in');
  assert.equal(districtOutreachProfile({ timeZone: 'America/New_York' }).timeZone, 'America/New_York');
  assert.equal(districtOutreachProfile({ timeZone: 'Mars/Olympus' }).timeZone, DEFAULT_DISTRICT_OUTREACH.timeZone);
  assert.equal(districtOutreachForScreen(DEFAULT_DISTRICT_OUTREACH).timeZone, DEFAULT_DISTRICT_OUTREACH.timeZone);
  // 03:30 UTC on Dec 5 is still Dec 4 in Chicago and already Dec 5 in Berlin.
  const now = Date.parse('2026-12-05T03:30:00Z');
  const late = planWith(move({ due: '2026-12-04', closes: '2026-12-16' }));
  assert.match(jordanDraft(late, { now }).body, /\(due Fri, Dec 4\)/);
  assert.match(jordanDraft(late, { now, profile: districtOutreachProfile({ timeZone: 'Europe/Berlin' }) }).body, /\(late work accepted until Wed, Dec 16\)/);
  // The grade's day is the district's day too.
  assert.match(jordanDraft({ ...planWith(move()), asOf: '2026-12-08T03:30:00Z' }).body, /as of Mon, Dec 7\./);
  assert.match(jordanDraft({ ...planWith(move()), asOf: '2026-12-08T03:30:00Z' }, { profile: districtOutreachProfile({ timeZone: 'Europe/Berlin' }) }).body, /as of Tue, Dec 8\./);
});

test('F4: why there is no plan is said to the teacher in the teacher\'s words, for every reason the student\'s card has', () => {
  Object.entries(NOTHING_TO_SHOW).forEach(([code, studentSentence]) => {
    const reason = outreach.teacherPlanReason(studentSentence, NOTHING_TO_SHOW);
    assert.equal(reason, outreach.TEACHER_PLAN_REASONS[code], code);
    assert.notEqual(reason, studentSentence);
    assert.doesNotMatch(reason, /\b(you|your)\b/i, `${code}: not in the student's voice`);
    assert.match(reason, /student|class/i);
  });
  assert.deepEqual(Object.keys(outreach.TEACHER_PLAN_REASONS).sort(), Object.keys(NOTHING_TO_SHOW).sort(), 'a reason added to the card needs the teacher\'s sentence');
  // A sentence it does not know may be in the student's voice: it is not passed on.
  assert.equal(outreach.teacherPlanReason('Your teacher is thinking about it.', NOTHING_TO_SHOW), outreach.NO_PLAN_REASON);
  assert.equal(outreach.teacherPlanReason('', NOTHING_TO_SHOW), outreach.NO_PLAN_REASON);
});

test('F7: a time that is not one never breaks a draft: the grade is said without a day', () => {
  ['soon', {}, 'NaN', '2026-13-45T99:00:00Z', 8.64e15 + 1].forEach((asOf) => {
    const plan = { ...planWith(move()), asOf };
    ['text', 'email'].forEach((channel) => {
      const { body } = jordanDraft(plan, { channel });
      assert.match(body, /grade(?: in the gradebook)? is 62\./, `${channel}: ${String(asOf)}`);
      assert.doesNotMatch(body, /as of|Invalid/);
    });
  });
});

test('the grade in a message is never the projected or the best possible number', () => {
  // Dev's card: TEAMS average 37, projected 30, best 66.
  const answer = cardOf('u-dev').classes[0];
  assert.notEqual(answer.projected.value, answer.average);
  ['text', 'email'].forEach((channel) => {
    const { body } = draft('u-dev', { channel });
    assert.ok(body.includes(`is ${answer.average} `));
    assert.doesNotMatch(body, new RegExp(`\\b(${answer.projected.value}|${answer.possible.best})\\b`));
  });
});

/* ───────────────────────── words a family reads ───────────────────────── */

test('every draft names only its own student, by first name, with no ID and no internal term', () => {
  const others = (studentId) => roster.filter((entry) => entry.id !== studentId);
  Object.keys(OUTREACH_PURPOSES).forEach((purpose) => ['text', 'email'].forEach((channel) => withCard.forEach((studentId) => {
    const { body, subject } = draft(studentId, { purpose, channel, includePlan: true });
    const said = `${subject}\n${body}`;
    assert.deepEqual(internalTermsIn(said), [], `${purpose}/${channel}/${studentId}`);
    assert.doesNotMatch(said, /TEAMS|Recovery|DOL\b|projected|estimate/i);
    assert.equal(namesAnotherStudent(said, { studentId, roster }), '');
    others(studentId).forEach((other) => {
      assert.ok(!said.includes(other.lastName), 'no other family name');
      assert.ok(!said.includes(String(other.sisStudentId)), 'no district ID');
    });
    assert.ok(!said.includes(record(studentId).lastName), 'first name only');
    assert.ok(!said.includes(studentId) && !said.includes(String(record(studentId).sisStudentId)));
    assert.ok(body.length <= DEFAULT_DISTRICT_OUTREACH.channels[channel].maxLength);
  })));
});

test('a Late Pass step is said plainly, and nothing is said about unused passes or points', () => {
  const answer = { average: 62, moves: [{ key: 'latePass|a1|', kind: 'latePass', label: 'Lesson 4.3', closes: '2026-12-18', raises: [{ name: 'Lesson 4.3' }], cap: null }], paths: { impact: ['latePass|a1|'] }, items: [] };
  const { body } = draftFamilyMessage({ purpose: 'plan', channel: 'email', student: { id: 's1', firstName: 'Jordan', lastName: 'Avery' }, settings: SETTINGS, plan: familyPlanOf(answer), now: OUTLOOK_NOW });
  assert.match(body, /- Use a Late Pass to reopen Lesson 4\.3: Late Passes end Fri, Dec 18\./);
  assert.doesNotMatch(body, /points/i);
});

test('a make-up with several options says how many to finish, of which', () => {
  const answer = { average: 55, moves: [{ key: 'makeupSet|x', kind: 'assignment', label: 'Make-up for Quiz 3', closes: null, cap: 70, raises: [{ name: 'Quiz 3' }], needs: { more: 1, of: ['Practice A', 'Practice B'] } }], paths: { impact: ['makeupSet|x'] }, items: [] };
  assert.equal(familyPlanOf(answer).steps[0].label, 'Make-up for Quiz 3: finish 1 of Practice A or Practice B');
});

test('no plan to show: the draft is made without one, and the reason stays on the teacher\'s screen', () => {
  const card = cardOf('u-fay');
  assert.equal(card.classes.length, 0);
  const reason = outreach.teacherPlanReason(card.reason, NOTHING_TO_SHOW);
  const plan = familyPlanOf(null, { reason });
  assert.equal(plan.available, false);
  assert.equal(plan.reason, reason);
  assert.notEqual(plan.reason, card.reason, 'the teacher is not shown the student\'s sentence');
  const { body } = draft('u-fay', { plan });
  assert.ok(!body.includes(card.reason) && !body.includes(reason));
  assert.doesNotMatch(body, /grade is|district/i);
  assert.match(body, /Please have Fay see me about what to do next\./);
});

test('purposes: good news leaves the plan out unless asked; a note is a greeting for the teacher\'s own words', () => {
  const good = draft('u-ben', { purpose: 'goodNews' });
  assert.match(good.body, /Good news: Ben is doing good work in class\. Ben's grade is 90 as of Tue, Dec 1\./);
  assert.deepEqual(good.steps, []);
  assert.doesNotMatch(good.body, /\bdue\b|Tutoring/);
  assert.ok(draft('u-ben', { purpose: 'goodNews', includePlan: true }).steps.length > 0);
  // Good news never says a failing number.
  assert.doesNotMatch(draft('u-dev', { purpose: 'goodNews' }).body, /37/);
  const note = draft('u-ben', { purpose: 'note' });
  assert.equal(note.body, 'Hello from Ms. Lane (Algebra I). Please reply with any questions.');
  assert.match(draft('u-dev', { purpose: 'missingWork' }).body, /Dev has 1 missing grade\. Dev's grade is 37 as of Tue, Dec 1\. Work to do: /);
  assert.throws(() => draft('u-ben', { purpose: 'detention' }), /Choose what the message is for/);
});

test('the Parent Contact reason follows the purpose; a plan for a grade below passing is a failing-grade contact', () => {
  assert.equal(outreachContactCategory('plan', planOf('u-ada')), 'failingGrade');
  assert.equal(outreachContactCategory('plan', planOf('u-ben')), 'academics');
  assert.equal(outreachContactCategory('plan', planOf('u-fay')), 'academics');
  assert.equal(outreachContactCategory('missingWork', planOf('u-ada')), 'missingWork');
  assert.equal(outreachContactCategory('goodNews', planOf('u-ada')), 'positiveContact');
  // What the browser sends back is held to the purpose's own reasons.
  assert.equal(allowedContactCategory('plan', 'failingGrade'), 'failingGrade');
  assert.equal(allowedContactCategory('goodNews', 'academicIntegrity'), 'positiveContact');
  assert.equal(allowedContactCategory('nonsense', 'behavior'), 'behavior');
});

/* ───────────────────────── a text always fits ───────────────────────── */

test('a long plan drops steps before it is ever cut, and keeps at least one step with its day', () => {
  const long = (n) => ({ key: `assignment|a${n}|`, kind: 'assignment', label: `Lesson ${n}: Solving systems of linear equations by substitution and by elimination, part ${n}`, closes: `2026-12-1${n}`, due: `2026-12-1${n}`, cap: null, raises: [{ name: 'x' }] });
  const answer = { average: 50, moves: [1, 2, 3].map(long), paths: { impact: [1, 2, 3].map((n) => `assignment|a${n}|`) }, items: [] };
  const { body, steps } = draftFamilyMessage({ purpose: 'plan', channel: 'text', student: { id: 's1', firstName: 'Jordan', lastName: 'Avery' }, classLabel: 'Algebra II Honors', settings: SETTINGS, plan: familyPlanOf(answer), now: OUTLOOK_NOW });
  assert.ok(body.length <= FAMILY_TEXT_MAX);
  assert.ok(steps.length >= 1 && steps.length < 3, 'fewer steps, not a cut-off sentence');
  assert.ok(!body.endsWith('…'));
  assert.match(body, /part 1 \(due Fri, Dec 11\)/);
});

/* ───────────────────────── what the teacher sends is checked ───────────────────────── */

test('a message that names another student of the class by first and last name is refused; its own student is not', () => {
  const body = 'Hello. Ada and Ben Ortiz were both late.';
  assert.equal(namesAnotherStudent(body, { studentId: 'u-ada', roster }), 'u-ben');
  assert.equal(namesAnotherStudent('Ortiz, Ben was there.', { studentId: 'u-ada', roster }), 'u-ben');
  assert.equal(namesAnotherStudent('Ada Lovelace did well.', { studentId: 'u-ada', roster }), '');
  assert.throws(() => validateOutreachMessage({ channel: 'text', body, studentId: 'u-ada', roster }), /names another student/);
  assert.deepEqual(validateOutreachMessage({ channel: 'text', body: '  Ada did well this week. \r\n', studentId: 'u-ada', roster }), { subject: '', body: 'Ada did well this week.' });
});

/* ───────────────────────── another student's first name (review of #759, F2) ───────────────────────── */

// A class for the names that are hard: a classmate with the same first name,
// names that are words, a name with an accent, an apostrophe and two words,
// a classmate whose first name is this student's last.
const CLASSMATES = [
  { id: 's-jordan', firstName: 'Jordan', lastName: 'Avery' },
  { id: 's-jordan2', firstName: 'Jordan', lastName: 'Quill' },
  { id: 's-sam', firstName: 'Sam', lastName: 'Rivera' },
  { id: 's-will', firstName: 'Will', lastName: 'Okafor' },
  { id: 's-may', firstName: 'May', lastName: 'Tran' },
  { id: 's-jan', firstName: 'Jan', lastName: 'Novak' },
  { id: 's-lane', firstName: 'Lane', lastName: 'Fox' },
  { id: 's-jose', firstName: 'José', lastName: 'Marin' },
  { id: 's-dangelo', firstName: 'D\'Angelo', lastName: 'Reyes' },
  { id: 's-maryann', firstName: 'Mary Ann', lastName: 'Cole' },
  { id: 's-avery', firstName: 'Avery', lastName: 'Stone' },
];
const named = (body, options = {}) => outreach.otherStudentNamed(body, { studentId: 's-jordan', roster: CLASSMATES, ...options });

test('F2: another student\'s first name alone is found: as a whole word, in any case, with a possessive, an accent or an apostrophe', () => {
  assert.deepEqual(named('Jordan sat with Sam.'), { studentId: 's-sam', name: 'Sam Rivera', by: 'firstName' });
  ['jordan and sam talked.', 'JORDAN AND SAM TALKED', 'Jordan has Sam\'s book.', 'Jordan has Sam\u2019s book.', 'Jordan (Sam, too) was late.', 'Sam\nJordan'].forEach((body) => {
    assert.equal(named(body)?.studentId, 's-sam', body);
  });
  assert.equal(named('Jordan worked with Jose.')?.studentId, 's-jose', 'typed without the accent');
  assert.equal(named('Jordan worked with José.')?.studentId, 's-jose');
  assert.equal(named('Jordan and DAngelo.')?.studentId, 's-dangelo');
  assert.equal(named('Jordan and D\u2019Angelo\u2019s group.')?.studentId, 's-dangelo');
  assert.equal(named('Jordan and Mary Ann.')?.studentId, 's-maryann', 'a first name of two words');
  // A whole word only.
  ['Jordan had the same answer.', 'A sample of Jordan\'s work.', 'Jordan is awesome.', 'Samuel is Jordan\'s brother.'].forEach((body) => assert.equal(named(body), null, body));
  // First and last name together is still found first, and said as such.
  assert.deepEqual(named('Jordan and Rivera, Sam.'), { studentId: 's-sam', name: 'Sam Rivera', by: 'fullName' });
});

test('F2: a first name that is also a common word, this student\'s own name, or the teacher\'s is not counted alone', () => {
  // Also English words, and the short month and weekday forms a draft writes.
  ['Jordan will bring it in May.', 'Jordan\'s work is due Fri, Jan 8.', 'Jordan may still raise it.'].forEach((body) => assert.equal(named(body), null, body));
  // ...but such a classmate is still found by first and last name.
  assert.equal(named('Jordan sat with Will Okafor.')?.studentId, 's-will');
  assert.equal(named('Jordan sat with Tran, May.')?.studentId, 's-may');
  // Another Jordan in the class: the first name is this student's own.
  assert.equal(named('Jordan did well.'), null);
  assert.equal(named('Jordan Quill did well.')?.studentId, 's-jordan2', 'the other Jordan, by full name');
  // A classmate whose first name is this student's last name.
  assert.equal(named('Jordan Avery did well. The Avery family is welcome.'), null);
  assert.equal(named('Sam and Avery.', { studentId: 's-sam' })?.studentId, 's-avery', 'for another student it is a classmate\'s name');
  // The name the teacher signs with and the class label are in every draft.
  const teacher = { firstName: 'Carmen', lastName: 'Ruiz', id: 's-carmen' };
  const withTeacherNamesake = [...CLASSMATES, teacher];
  assert.equal(outreach.otherStudentNamed('Hello from Ms. Carmen (Algebra I). Jordan did well.', { studentId: 's-jordan', roster: withTeacherNamesake, ignore: ['Ms. Carmen', 'Algebra I'] }), null);
  assert.equal(outreach.otherStudentNamed('Hello from Ms. Carmen. Jordan did well.', { studentId: 's-jordan', roster: withTeacherNamesake })?.studentId, 's-carmen', 'without the teacher\'s name given, it stops');
});

test('F2: the server refuses a text that names another student by first name, and says which; every draft still passes', () => {
  assert.throws(
    () => validateOutreachMessage({ channel: 'text', body: 'Ada sat with ben, who was also late.', studentId: 'u-ada', roster }),
    (error) => error.name === 'FamilyOutreachError' && /names another student of this class \(Ben Ortiz\)/.test(error.message) && /only their own child/.test(error.message),
  );
  // An email's subject is read by the family too.
  assert.throws(() => validateOutreachMessage({ channel: 'email', subject: 'Ada and Ben', body: 'Hello.', studentId: 'u-ada', roster }), /Ben Ortiz/);
  // "I sent it": the email has already gone, so it is not refused; the answer says what was found.
  const flagged = validateOutreachMessage({ channel: 'email', subject: 'Ada', body: 'Ada sat with Ben.', studentId: 'u-ada', roster, flagOtherStudent: true });
  assert.deepEqual(flagged, { subject: 'Ada', body: 'Ada sat with Ben.', otherStudent: { studentId: 'u-ben', name: 'Ben Ortiz', by: 'firstName' } });
  // Never for a text: nothing has gone yet.
  Object.keys(OUTREACH_PURPOSES).forEach((purpose) => ['text', 'email'].forEach((channel) => roster.forEach((entry) => {
    const { subject, body } = draft(entry.id, { purpose, channel, includePlan: true });
    assert.equal(outreach.otherStudentNamed(`${subject}\n${body}`, { studentId: entry.id, roster, ignore: [SETTINGS.signName, 'Algebra I'] }), null, `${purpose}/${channel}/${entry.id}`);
  })));
});

test('F2: an email recorded after it went, and found to name another student, is marked in the record with the fields a contact has', () => {
  const contact = (namesOtherStudent) => parentContactForOutreachEmail({ teacherEmail: 't@example.org', classId: 'c1', studentId: 's1', studentName: 'Jordan Avery', purpose: 'plan', category: 'academics', subject: 'Jordan', body: 'Jordan sat with Sam.', sentAtMs: OUTLOOK_NOW, namesOtherStudent });
  const plain = contact(false);
  const marked = contact(true);
  assert.equal(plain.outcome, 'Family message sent');
  assert.equal(marked.outcome, outreach.OUTREACH_EMAIL_FLAGGED_OUTCOME);
  assert.match(marked.outcome, /check: it may name another student/);
  assert.ok(marked.notes.startsWith(`${outreach.OUTREACH_EMAIL_FLAG_NOTE} Sent from the teacher's own email`));
  assert.ok(marked.notes.endsWith('Jordan sat with Sam.'), 'the words that went are kept');
  assert.deepEqual(Object.keys(marked), Object.keys(plain), 'no field a hand-typed contact does not have');
});

test('a message longer than its channel allows, or empty, is refused', () => {
  assert.throws(() => validateOutreachMessage({ channel: 'text', body: 'x'.repeat(FAMILY_TEXT_MAX + 1) }), /481 characters\. The most is 480/);
  assert.ok(validateOutreachMessage({ channel: 'text', body: 'x'.repeat(FAMILY_TEXT_MAX) }).body.length === FAMILY_TEXT_MAX);
  assert.ok(validateOutreachMessage({ channel: 'email', body: 'x'.repeat(1500) }));
  assert.throws(() => validateOutreachMessage({ channel: 'email', body: 'x'.repeat(1501) }), /The most is 1500/);
  assert.throws(() => validateOutreachMessage({ channel: 'text', body: '  \n ' }), /empty/);
  assert.throws(() => validateOutreachMessage({ channel: 'fax', body: 'hello' }), /not available/);
});

test('the screen can warn about each internal term a teacher types', () => {
  assert.deepEqual(INTERNAL_TERMS, ['#Count', 'route', 'Recovery door', 'Sync', 'Class Points', 'ID']);
  assert.deepEqual(internalTermsIn('The #Count is 2 and the route is Not sent.'), ['#Count', 'route']);
  assert.deepEqual(internalTermsIn('Go through the Recovery door after the next sync.'), ['Recovery door', 'Sync']);
  assert.deepEqual(internalTermsIn('Unused Late Passes turn into Class Points.'), ['Class Points']);
  assert.deepEqual(internalTermsIn('Her student ID is on the card.'), ['ID']);
  assert.deepEqual(internalTermsIn('Jordan can still raise the grade en route to an A? No: on the way.'), ['route']);
  assert.deepEqual(internalTermsIn('Please reply with any questions.'), []);
});

/* ───────────────────────── the teacher's settings, the district's choices ───────────────────────── */

test('a teacher\'s name and tutoring times are settings: with none, the message still reads', () => {
  assert.deepEqual(normalizeOutreachSettings({}), { signName: '', tutoring: '', emailOpensIn: 'outlookWeb' });
  assert.equal(normalizeOutreachSettings({}, { fallbackName: 'Pat Lane' }).signName, 'Pat Lane');
  assert.equal(normalizeOutreachSettings({ emailOpensIn: 'pigeon' }).emailOpensIn, 'outlookWeb');
  assert.throws(() => validateOutreachSettingsInput({ tutoring: 'x'.repeat(161) }), /up to 160/);
  assert.throws(() => validateOutreachSettingsInput({ emailOpensIn: 'graph' }), /Outlook on the web or your default mail app/);
  const { body } = draft('u-ada', { settings: {} });
  assert.match(body, /^Hello from Ada's teacher \(Algebra I\)\./);
  assert.doesNotMatch(body, /Tutoring/);
});

test('a district\'s profile changes the wording and the limits, and a SchoolStatus text never grows past one text', () => {
  assert.equal(DEFAULT_DISTRICT_OUTREACH.channels.text.maxLength, FAMILY_TEXT_MAX);
  const district = districtOutreachProfile({
    gradebook: { familyName: 'the Family Portal', passing: 75 },
    channels: { text: { maxLength: 9000 }, email: { enabled: false } },
    plan: { stepsInText: 1, showAverage: false },
    requiredWording: { text: 'Reply STOP to opt out.' },
    purposes: ['plan', 'goodNews', 'made-up'],
    logging: { keepBody: false },
  });
  assert.equal(district.channels.text.maxLength, FAMILY_TEXT_MAX);
  assert.equal(districtOutreachProfile({ channels: { text: { maxLength: 300 } } }).channels.text.maxLength, 300);
  assert.deepEqual(district.purposes, ['plan', 'goodNews']);
  assert.deepEqual(districtOutreachForScreen(district).channels.map((channel) => channel.id), ['text']);
  const { body, steps } = draft('u-ada', { profile: district });
  assert.equal(steps.length, 1);
  assert.doesNotMatch(body, /grade is 60/);
  assert.match(body, /Reply STOP to opt out\.$/);
  assert.throws(() => draft('u-ada', { profile: district, channel: 'email' }), /not available/);
  assert.throws(() => draft('u-ada', { profile: district, purpose: 'missingWork' }), /Choose what the message is for/);
  // 72 is passing by default, failing where the district passes at 75.
  assert.equal(outreachContactCategory('plan', { average: 72 }, district), 'failingGrade');
  assert.equal(outreachContactCategory('plan', { average: 72 }), 'academics');
  // Malformed overrides fall back to the default.
  assert.deepEqual(districtOutreachProfile({ channels: 'none', plan: { stepsInText: -4 }, batchMax: 'many' }), districtOutreachProfile({}));
  // The log keeps the words, or only the subject, as the district says.
  const contact = (profile) => parentContactForOutreachEmail({ teacherEmail: 'T@Example.org', classId: 'c1', studentId: 's1', studentName: 'Jordan Avery', purpose: 'plan', category: 'failingGrade', subject: 'Jordan\'s plan', body: 'The words that went.', sentAtMs: OUTLOOK_NOW, profile });
  assert.match(contact(DEFAULT_DISTRICT_OUTREACH).notes, /Subject: Jordan's plan\nThe words that went\.$/);
  assert.doesNotMatch(contact(district).notes, /The words that went/);
  assert.deepEqual(contact(district).authorizedTeacherEmails, ['t@example.org']);
  assert.equal(contact(district).method, 'email');
});

// A DISTRICT IS DESCRIBED ONCE (priorities item 5d): what its district profile
// already says is read from it, not kept again in the outreach table.
test('the outreach table\'s own defaults are the platform\'s, and the current district\'s outreach profile is exactly what it was', () => {
  // The four things both describe: held equal, so the table cannot drift from the profile's defaults.
  assert.equal(DEFAULT_DISTRICT_OUTREACH.timeZone, PLATFORM_DEFAULT_PROFILE.settings.timeZone);
  assert.equal(DEFAULT_DISTRICT_OUTREACH.gradebook.passing, PLATFORM_DEFAULT_PROFILE.settings.passingScore);
  assert.equal(DEFAULT_DISTRICT_OUTREACH.gradebook.familyName, PLATFORM_DEFAULT_PROFILE.settings.familyGradebookName);
  assert.equal(PLATFORM_DEFAULT_PROFILE.settings.familyGradebookName, 'the gradebook', 'what a family has always been told');
  // The current district, read from its district profile as the server reads it: nothing it sees changes.
  const current = resolveDistrictProfile();
  const fromProfile = districtOutreachProfile(outreachChoicesFromDistrict(current, { messagingLabel: districtConnector('messaging', current).label }));
  // (The one thing the table no longer says for itself is the name of the district's messaging system.)
  const named = { ...DEFAULT_DISTRICT_OUTREACH, channels: { ...DEFAULT_DISTRICT_OUTREACH.channels, text: { ...DEFAULT_DISTRICT_OUTREACH.channels.text, label: 'Text (SchoolStatus)' } } };
  assert.deepEqual(fromProfile, named);
  assert.equal(DEFAULT_DISTRICT_OUTREACH.channels.text.label, 'Text', 'the table names no district\'s system');
  // What the screen is sent for the current district, in full: as it has been since "Message a family" shipped.
  assert.deepEqual(districtOutreachForScreen(fromProfile), {
    channels: [
      { id: 'text', label: 'Text (SchoolStatus)', maxLength: 480 },
      { id: 'email', label: 'Email (Outlook)', maxLength: 1500, composeUrl: 'https://outlook.office.com/mail/deeplink/compose', subjectMaxLength: 150 },
    ],
    purposes: ['plan', 'missingWork', 'goodNews', 'note'],
    timeZone: 'America/Chicago',
    passing: 70,
    batchMax: 40,
  });
});

test('another district\'s time zone, passing grade, word for the gradebook and messaging system reach its family messages from its district profile', () => {
  const north = buildDistrictProfile('north-district', {
    messaging: { adapter: 'schoolstatus' },
    settings: { timeZone: 'America/New_York', passingScore: 60, familyGradebookName: 'Family Access' },
    features: { familyMessaging: true },
  });
  const profile = districtOutreachProfile(outreachChoicesFromDistrict(north, { messagingLabel: 'ParentLink' }));
  assert.equal(profile.timeZone, 'America/New_York');
  assert.deepEqual(profile.gradebook, { familyName: 'Family Access', passing: 60 });
  assert.deepEqual([profile.channels.text.enabled, profile.channels.text.label], [true, 'Text (ParentLink)']);
  assert.equal(districtOutreachForScreen(profile).passing, 60);
  // Everything the district profile does not describe stays the outreach table's own.
  const { timeZone: _zone, gradebook: _gradebook, channels, ...rest } = profile;
  const { timeZone: _z, gradebook: _g, channels: defaultChannels, ...defaultRest } = DEFAULT_DISTRICT_OUTREACH;
  assert.deepEqual(rest, defaultRest);
  assert.deepEqual(channels.email, defaultChannels.email);
  assert.deepEqual({ ...channels.text, label: 'Text' }, defaultChannels.text);
  // The family is told the district's word, in an email (a text is too short to name it).
  const body = jordanDraft(planWith(move()), { profile, channel: 'email' }).body;
  assert.match(body, /grade in Family Access is/);
  assert.doesNotMatch(body, /the gradebook/);
  assert.match(jordanDraft(planWith(move()), { channel: 'email' }).body, /grade in the gradebook is/, 'the current district\'s families read what they always have');

  // A district with no family messaging system: email only, and no system's name anywhere.
  const plain = buildDistrictProfile('plain-district', {});
  const without = districtOutreachProfile(outreachChoicesFromDistrict(plain, { messagingLabel: 'No family messaging connector' }));
  assert.equal(without.channels.text.enabled, false);
  assert.equal(without.channels.text.label, 'Text', 'a channel that does not exist is given no system\'s name');
  assert.deepEqual(districtOutreachForScreen(without).channels.map((channel) => channel.id), ['email']);
  assert.deepEqual([without.timeZone, without.gradebook.passing, without.gradebook.familyName], [DEFAULT_DISTRICT_OUTREACH.timeZone, 70, 'the gradebook']);
  // The switch as the server finds it wins over the profile's own (a test stands in a district that way).
  assert.equal(districtOutreachProfile(outreachChoicesFromDistrict(north, { textChannel: false })).channels.text.enabled, false);
  assert.equal(districtOutreachProfile(outreachChoicesFromDistrict(plain, { textChannel: true })).channels.text.enabled, true);
  // Nothing to read (a malformed profile): the platform's choices, never a throw.
  assert.deepEqual(districtOutreachProfile(outreachChoicesFromDistrict(null, { textChannel: true })), DEFAULT_DISTRICT_OUTREACH);
  assert.deepEqual(districtOutreachProfile({}), DEFAULT_DISTRICT_OUTREACH);
});
