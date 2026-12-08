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
import { DEFAULT_DISTRICT_OUTREACH, districtOutreachForScreen, districtOutreachProfile } from '../../functions/shared/familyOutreachDistrict.mjs';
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

test('a text names the first three steps of the card, each with the day it closes', () => {
  const answer = cardOf('u-ada').classes[0];
  const first = answer.paths.impact.slice(0, 3).map((key) => answer.moves.find((move) => move.key === key));
  const { body, steps } = draft('u-ada');
  assert.deepEqual(steps.map((step) => step.closes), first.map((move) => move.closes));
  let at = -1;
  first.forEach((move) => {
    const line = `${move.label} (closes ${familyDayWords(move.closes)})`;
    assert.ok(body.includes(line), `the text says: ${line}`);
    assert.ok(body.indexOf(line) > at, 'in the card\'s order');
    at = body.indexOf(line);
  });
  assert.match(body, /^Hello from Ms\. Lane \(Algebra I\)\. Ada's grade is 60 right now\. Ada can still raise it\./);
  assert.match(body, /Tutoring: Tuesday and Thursday, 4:15 to 5:00\./);
  assert.ok(body.length <= FAMILY_TEXT_MAX);
});

test('an email carries up to five steps, says what a make-up counts up to, and when the grade was read', () => {
  const { subject, body, steps } = draft('u-ada', { channel: 'email' });
  assert.equal(subject, 'Ada\'s plan for Algebra I');
  assert.equal(steps.length, 4, 'every step of this card');
  assert.match(body, /Ada's grade in the gradebook is 60 right now \(as of Dec 1\)\./);
  assert.match(body, /- Unit 3 make-up: closes Wed, Dec 9\. It counts up to 70\./);
  // A second try is said plainly, by the grade it raises; it has no closing day on the card.
  assert.match(body, /- Second try: 1\. Warm-Up: Two-step equations\. It counts up to 85\./);
  assert.match(body, /Thank you,\nMs\. Lane$/);
});

test('a step that closes today says so', () => {
  const plan = { ...planOf('u-ada') };
  const { body } = draft('u-ada', { plan, now: Date.parse('2026-12-04T15:00:00Z') });
  assert.match(body, /1\. Practice: Two-step equations \(closes today\)/);
});

test('the grade in a message is never the projected or the best possible number', () => {
  // Dev's card: TEAMS average 37, projected 30, best 66.
  const answer = cardOf('u-dev').classes[0];
  assert.notEqual(answer.projected.value, answer.average);
  ['text', 'email'].forEach((channel) => {
    const { body } = draft('u-dev', { channel });
    assert.ok(body.includes(`is ${answer.average} right now`));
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
  assert.match(body, /- Use a Late Pass to reopen Lesson 4\.3: closes Fri, Dec 18\./);
  assert.doesNotMatch(body, /points/i);
});

test('a make-up with several options says how many to finish, of which', () => {
  const answer = { average: 55, moves: [{ key: 'makeupSet|x', kind: 'assignment', label: 'Make-up for Quiz 3', closes: null, cap: 70, raises: [{ name: 'Quiz 3' }], needs: { more: 1, of: ['Practice A', 'Practice B'] } }], paths: { impact: ['makeupSet|x'] }, items: [] };
  assert.equal(familyPlanOf(answer).steps[0].label, 'Make-up for Quiz 3: finish 1 of Practice A or Practice B');
});

test('no plan to show: the draft is made without one, and the reason stays on the teacher\'s screen', () => {
  const card = cardOf('u-fay');
  assert.equal(card.classes.length, 0);
  const plan = familyPlanOf(null, { reason: card.reason });
  assert.equal(plan.available, false);
  assert.equal(plan.reason, card.reason);
  const { body } = draft('u-fay', { plan });
  assert.ok(!body.includes(card.reason));
  assert.doesNotMatch(body, /grade is|district/i);
  assert.match(body, /Please have Fay see me about what to do next\./);
});

test('purposes: good news leaves the plan out unless asked; a note is a greeting for the teacher\'s own words', () => {
  const good = draft('u-ben', { purpose: 'goodNews' });
  assert.match(good.body, /Good news: Ben is doing good work in class\. Ben's grade is 90 right now\./);
  assert.deepEqual(good.steps, []);
  assert.doesNotMatch(good.body, /closes|Tutoring/);
  assert.ok(draft('u-ben', { purpose: 'goodNews', includePlan: true }).steps.length > 0);
  // Good news never says a failing number.
  assert.doesNotMatch(draft('u-dev', { purpose: 'goodNews' }).body, /37/);
  const note = draft('u-ben', { purpose: 'note' });
  assert.equal(note.body, 'Hello from Ms. Lane (Algebra I).\nPlease reply with any questions.');
  assert.match(draft('u-dev', { purpose: 'missingWork' }).body, /Dev has 1 missing grade\. Dev's grade is 37 right now\.\nWork to do:\n- /);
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
  const long = (n) => ({ key: `assignment|a${n}|`, kind: 'assignment', label: `Lesson ${n}: Solving systems of linear equations by substitution and by elimination, part ${n}`, closes: `2026-12-1${n}`, cap: null, raises: [{ name: 'x' }] });
  const answer = { average: 50, moves: [1, 2, 3].map(long), paths: { impact: [1, 2, 3].map((n) => `assignment|a${n}|`) }, items: [] };
  const { body, steps } = draftFamilyMessage({ purpose: 'plan', channel: 'text', student: { id: 's1', firstName: 'Jordan', lastName: 'Avery' }, classLabel: 'Algebra II Honors', settings: SETTINGS, plan: familyPlanOf(answer), now: OUTLOOK_NOW });
  assert.ok(body.length <= FAMILY_TEXT_MAX);
  assert.ok(steps.length >= 1 && steps.length < 3, 'fewer steps, not a cut-off sentence');
  assert.ok(!body.endsWith('…'));
  assert.match(body, /part 1 \(closes Fri, Dec 11\)/);
});

/* ───────────────────────── what the teacher sends is checked ───────────────────────── */

test('a message that names another student of the class is refused; its own student and first names are not', () => {
  const body = 'Hello. Ada and Ben Ortiz were both late.';
  assert.equal(namesAnotherStudent(body, { studentId: 'u-ada', roster }), 'u-ben');
  assert.equal(namesAnotherStudent('Ortiz, Ben was there.', { studentId: 'u-ada', roster }), 'u-ben');
  assert.equal(namesAnotherStudent('Ada Lovelace did well. Ben helped.', { studentId: 'u-ada', roster }), '');
  assert.throws(() => validateOutreachMessage({ channel: 'text', body, studentId: 'u-ada', roster }), /names another student/);
  assert.deepEqual(validateOutreachMessage({ channel: 'text', body: '  Ada did well today. \r\n', studentId: 'u-ada', roster }), { subject: '', body: 'Ada did well today.' });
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
