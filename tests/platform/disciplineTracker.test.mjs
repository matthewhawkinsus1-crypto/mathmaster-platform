// The discipline tracker's shared rules (functions/shared/disciplineTracker.mjs):
// the violation catalog, the district Google Form (read, checked, filled in),
// when a class's batch goes out, repeat offenders, and the wording a family
// and the principal receive.

import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  DisciplineInputError,
  FAMILY_TEXT_MAX,
  VIOLATION_TYPES,
  checkDistrictForm,
  classifyFormReply,
  disciplineDateKey,
  districtFormPeriod,
  districtFormResponseUrl,
  districtFormViewUrl,
  formOptionsFor,
  formResponseBody,
  formStudentName,
  normalizeViolationInput,
  outlookComposeUrl,
  parentMessage,
  parseGoogleFormDefinition,
  pendingFormSubmissions,
  principalReport,
  repeatOffenders,
  schoolDaysEndingOn,
  submissionDueAtMs,
  violationLabel,
} from '../../functions/shared/disciplineTracker.mjs';
import { districtSetting, disciplineFormProblems } from '../../functions/shared/districtProfile.mjs';

// The current district's own conduct form: data in its profile, handed to every function that fills it in.
const FORM = districtSetting('disciplineForm');

const FORM_PAGE = readFileSync(new URL('./fixtures/campusViolationTrackerForm.html', import.meta.url), 'utf8');
// Monday, November 30, 2026, in Central time (UTC-6).
const at = (hhmm, day = '2026-11-30') => Date.parse(`${day}T${hhmm}:00-06:00`);
let next = 0;
const incident = (overrides = {}) => {
  const occurredAtMs = overrides.occurredAtMs ?? at('08:05');
  return {
    id: `i${(next += 1)}`,
    classId: 'alg1-p1',
    classPeriod: 'Period 1',
    studentId: 'u-ada',
    type: 'tardy',
    detail: '',
    occurredAtMs,
    dateKey: disciplineDateKey(occurredAtMs),
    form: { state: 'pending' },
    ...overrides,
  };
};
const students = new Map([
  ['u-ada', { firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101' }],
  ['u-ben', { displayName: 'Ortiz, Ben', sisStudentId: '1500102' }],
  ['1500103', { firstName: 'Cal', lastName: 'Reyes' }], // legacy: the account id is the district id
  ['u-dee', { firstName: 'Dee', lastName: 'Park' }], // no district id on file
]);

test('the catalog: four violations, one per district form checkbox, with ID and dress code details', () => {
  assert.deepEqual(VIOLATION_TYPES.map((entry) => FORM.optionByViolation[entry.id]), ['Tardy', 'Dress Code', 'ID Violation', 'Electronic Device Collected']);
  assert.deepEqual(Object.keys(FORM.optionByViolation).sort(), VIOLATION_TYPES.map((entry) => entry.id).sort(), 'the form names a checkbox for every violation the tracker records, and for nothing else');
  assert.equal(VIOLATION_TYPES.some((entry) => 'formOption' in entry), false, 'the catalog holds no district\'s checkbox');
  assert.deepEqual(VIOLATION_TYPES.find((entry) => entry.id === 'idViolation').details.map((entry) => entry.label), [
    'ID removed', 'ID not displayed (no lanyard)', 'ID not on and visible all day',
  ]);
  assert.deepEqual(VIOLATION_TYPES.find((entry) => entry.id === 'dressCode').details.map((entry) => entry.label), ['Swapping in and out of dress code']);
  assert.deepEqual(normalizeViolationInput({ type: 'idViolation', detail: 'noLanyard' }), { type: 'idViolation', detail: 'noLanyard' });
  assert.deepEqual(normalizeViolationInput({ type: 'tardy' }), { type: 'tardy', detail: '' });
  assert.throws(() => normalizeViolationInput({ type: 'fighting' }), DisciplineInputError);
  assert.throws(() => normalizeViolationInput({ type: 'tardy', detail: 'noLanyard' }), /Tardy has no detail/);
  assert.equal(violationLabel({ type: 'idViolation', detail: 'noLanyard' }), 'ID Violation · ID not displayed (no lanyard)');
});

test('the current district\'s form is in its profile, and is exactly the form the program held before it moved there', () => {
  // Item 14 (decision D5): these values were DISTRICT_VIOLATION_FORM and each
  // violation's `formOption` in program code until 2026-12-10. Nothing the
  // current district's tracker posts may change, so they are pinned here.
  assert.deepEqual(FORM, {
    formId: '1FAIpQLSfYSd6Z_xOg2btdwGG3RqzjZnQ0QTE0r2BkYcC77gbIQg2ZAw',
    title: 'Campus Violation Tracker',
    fields: {
      studentId: { title: 'Student ID', entry: '53561676' },
      firstName: { title: 'First Name', entry: '1778257346' },
      lastName: { title: 'Last Name', entry: '516660125' },
      classPeriod: { title: 'Class Period', entry: '601474741' },
      violations: { title: 'Violation Assigned', entry: '420745546' },
    },
    options: ['Dress Code', 'Tardy', 'ID Violation', 'Electronic Device Collected'],
    periodOptions: ['1st period', '2nd period', '3rd period', '4th period', '5th period', '6th period', '7th period', '8th period'],
    optionByViolation: { tardy: 'Tardy', dressCode: 'Dress Code', idViolation: 'ID Violation', deviceCollected: 'Electronic Device Collected' },
  });
  assert.deepEqual(disciplineFormProblems(FORM), []);
  assert.equal(districtFormViewUrl(FORM), 'https://docs.google.com/forms/d/e/1FAIpQLSfYSd6Z_xOg2btdwGG3RqzjZnQ0QTE0r2BkYcC77gbIQg2ZAw/viewform');
  assert.equal(districtFormResponseUrl(FORM), 'https://docs.google.com/forms/d/e/1FAIpQLSfYSd6Z_xOg2btdwGG3RqzjZnQ0QTE0r2BkYcC77gbIQg2ZAw/formResponse');
  // The checkboxes for a set of violations, in the form's own order, each once.
  assert.deepEqual(formOptionsFor(['idViolation', 'tardy', 'tardy'], FORM), ['Tardy', 'ID Violation']);
  assert.deepEqual(formOptionsFor(['deviceCollected', 'dressCode'], FORM), ['Dress Code', 'Electronic Device Collected']);
  assert.deepEqual(formOptionsFor([], FORM), []);
});

test('the form is data: another district\'s form, with its own id, checkboxes and periods, is filled in by the same code', () => {
  const other = {
    formId: 'OTHER_district_form_id_0123456789',
    title: 'Conduct referral',
    fields: {
      studentId: { title: 'ID number', entry: '11' }, firstName: { title: 'Given name', entry: '12' }, lastName: { title: 'Family name', entry: '13' },
      classPeriod: { title: 'Block', entry: '14' }, violations: { title: 'What happened', entry: '15' },
    },
    options: ['Late', 'Uniform', 'Phone'],
    periodOptions: ['Block A', 'Block B', 'Block C', 'Block D', 'Block E', 'Block F', 'Block G', 'Block H', 'Block I', 'Block J'],
    // This district's form has no box for an ID violation.
    optionByViolation: { tardy: 'Late', dressCode: 'Uniform', deviceCollected: 'Phone' },
  };
  assert.deepEqual(disciplineFormProblems(other), []);
  assert.equal(districtFormResponseUrl(other), 'https://docs.google.com/forms/d/e/OTHER_district_form_id_0123456789/formResponse');
  assert.deepEqual(['Period 1', 'Period 9', 'Period 10', 'Period 11'].map((period) => districtFormPeriod(period, other)), ['Block A', 'Block I', 'Block J', ''], 'as many periods as the form has answers for');
  assert.deepEqual(formOptionsFor(['deviceCollected', 'idViolation', 'tardy'], other), ['Late', 'Phone']);
  const { submissions, blocked } = pendingFormSubmissions({
    form: other,
    studentsById: students,
    incidents: [incident({ type: 'deviceCollected', classPeriod: 'Period 9' }), incident({ type: 'tardy', classPeriod: 'Period 9' }), incident({ studentId: 'u-ben', classPeriod: 'Period 12' })],
  });
  assert.deepEqual(submissions.map((entry) => [entry.studentId, entry.classPeriod, entry.options]), [['u-ada', 'Block I', ['Late', 'Phone']]]);
  assert.deepEqual(blocked.map((entry) => entry.reason), ['No class period (1-10) on file for this class']);
  const live = { title: 'Conduct referral', questions: [
    { title: 'ID number', entry: '11', required: true, options: [] }, { title: 'Given name', entry: '12', required: true, options: [] },
    { title: 'Family name', entry: '13', required: true, options: [] }, { title: 'Block', entry: '14', required: true, options: other.periodOptions },
    { title: 'What happened', entry: '15', required: true, options: other.options },
  ] };
  assert.deepEqual(checkDistrictForm(live, other), { ok: true, entries: { studentId: '11', firstName: '12', lastName: '13', classPeriod: '14', violations: '15' } });
  assert.equal(checkDistrictForm(live, FORM).ok, false, 'and it is not the current district\'s form');
});

test('nothing fills in a form that is not handed to it: with no form there is no address, no answer and no submission', () => {
  for (const noForm of [null, undefined]) {
    assert.throws(() => districtFormViewUrl(noForm), /district form is required/);
    assert.throws(() => districtFormResponseUrl(noForm), /district form is required/);
    assert.throws(() => districtFormPeriod('Period 1', noForm), /district form is required/);
    assert.throws(() => formOptionsFor(['tardy'], noForm), /district form is required/);
    assert.throws(() => checkDistrictForm({ title: 'x', questions: [] }, noForm), /district form is required/);
    assert.throws(() => pendingFormSubmissions({ incidents: [incident()], studentsById: students, form: noForm }), /district form is required/);
  }
});

test('a district\'s form is checked when its profile is: every part is required, and a form with no tracker is refused', () => {
  const copy = (change) => { const form = structuredClone(FORM); change(form); return disciplineFormProblems(form).join(' '); };
  assert.deepEqual(disciplineFormProblems(null), [], 'no form is a valid answer');
  assert.match(disciplineFormProblems('a form').join(' '), /must be an object, or null/);
  assert.match(copy((form) => { form.formId = 'https://docs.google.com/forms/d/e/abc/viewform'; }), /formId must be the form's public id/);
  assert.match(copy((form) => { delete form.fields.lastName; }), /fields\.lastName must be \{ title, entry \}/);
  assert.match(copy((form) => { form.fields.classPeriod.entry = 'entry.601474741'; }), /fields\.classPeriod must be/);
  assert.match(copy((form) => { form.fields.location = { title: 'Location', entry: '9' }; }), /unknown field "location"/);
  assert.match(copy((form) => { form.options = []; }), /options must be a list/);
  assert.match(copy((form) => { form.options.push('Tardy'); }), /options must be a list/);
  assert.match(copy((form) => { form.periodOptions = '1st period'; }), /periodOptions must be a list/);
  assert.match(copy((form) => { form.optionByViolation.tardy = 'Late'; }), /optionByViolation\.tardy is "Late", which is not one of the form's options/);
  assert.match(copy((form) => { form.optionByViolation = {}; }), /optionByViolation must say/);
  assert.match(copy((form) => { form.responseUrl = 'https://example.org'; }), /unknown key "responseUrl"/);
});

test('the live district form is read and checked before anything is sent to it', () => {
  const definition = parseGoogleFormDefinition(FORM_PAGE);
  assert.equal(definition.title, 'Campus Violation Tracker');
  const ENTRIES = { studentId: '53561676', firstName: '1778257346', lastName: '516660125', classPeriod: '601474741', violations: '420745546' };
  assert.deepEqual(checkDistrictForm(definition, FORM), { ok: true, entries: ENTRIES });

  const edited = (change) => {
    const copy = structuredClone(definition);
    change(copy);
    return checkDistrictForm(copy, FORM);
  };
  const question = (form, title) => form.questions.find((entry) => entry.title.trim() === title);
  assert.match(edited((form) => { question(form, 'First Name').title = 'Student Name'; }).problems[0], /no "First Name" question/);
  assert.match(edited((form) => { question(form, 'Violation Assigned').options.pop(); }).problems[0], /no longer offers: Electronic Device Collected/);
  assert.match(edited((form) => { question(form, 'Class Period').options.pop(); }).problems[0], /no longer offers: 8th period/);
  assert.match(edited((form) => { form.questions.push({ title: 'Location', entry: '9', required: true, options: [] }); }).problems[0], /new required question: "Location"/);
  // The form as it was on 2026-11-27 (no Last Name or Class Period) is not the form any more.
  const before = edited((form) => { form.questions = form.questions.filter((entry) => !['Last Name', 'Class Period'].includes(entry.title)); });
  assert.deepEqual(before.problems, ['The district form has no "Last Name" question.', 'The district form has no "Class Period" question.']);
  // Questions found by title: a re-ordered form still works, with the live ids.
  const moved = edited((form) => { form.questions.reverse(); form.questions[0].entry = '777'; });
  assert.deepEqual(moved, { ok: true, entries: { ...ENTRIES, violations: '777' } });
  assert.equal(parseGoogleFormDefinition('<html>Sign in to continue</html>'), null);
  assert.equal(checkDistrictForm(null, FORM).ok, false);
});

test('one response per student per class per day, every category they had, in the form\'s order', () => {
  const { submissions, blocked } = pendingFormSubmissions({
    form: FORM,
    studentsById: students,
    incidents: [
      incident({ type: 'idViolation', detail: 'noLanyard', occurredAtMs: at('08:30') }),
      incident({ type: 'tardy', occurredAtMs: at('08:05') }),
      incident({ type: 'tardy', occurredAtMs: at('08:06'), voidedAt: '2026-11-30T14:07:00Z' }), // undone
      incident({ type: 'dressCode', form: { state: 'submitted' } }), // already sent
      incident({ studentId: 'u-ben', type: 'deviceCollected' }),
      incident({ studentId: '1500103', type: 'dressCode', detail: 'swapping' }),
      incident({ studentId: 'u-dee', type: 'tardy' }),
      incident({ classId: 'alg1-p5', classPeriod: 'Period 5', type: 'tardy', occurredAtMs: at('13:05') }), // another class
    ],
  });
  const ada = submissions.find((entry) => entry.key === 'alg1-p1|2026-11-30|u-ada');
  assert.deepEqual([ada.sisStudentId, ada.firstName, ada.lastName, ada.classPeriod, ada.options, ada.incidentIds.length], ['1500101', 'Ada', 'Lovelace', '1st period', ['Tardy', 'ID Violation'], 2]);
  const ben = submissions.find((entry) => entry.studentId === 'u-ben');
  assert.deepEqual([ben.firstName, ben.lastName], ['Ben', 'Ortiz'], 'a "Last, First" name is split the right way round');
  assert.deepEqual(submissions.find((entry) => entry.studentId === '1500103').sisStudentId, '1500103');
  assert.equal(submissions.find((entry) => entry.key === 'alg1-p5|2026-11-30|u-ada').classPeriod, '5th period', 'each class is its own response, with its own period');
  assert.deepEqual(blocked.map((entry) => [entry.studentId, entry.reason]), [['u-dee', 'Missing or invalid district student ID']]);
  assert.equal(formStudentName({ id: 'x', firstName: 'Ada', lastName: 'Lovelace' }), 'Ada Lovelace');
});

test('the form requires every answer, so a missing last name or class period waits instead of being guessed', () => {
  const studentsById = new Map([...students, ['u-one', { displayName: 'Prince', sisStudentId: '1500105' }]]);
  const { submissions, blocked } = pendingFormSubmissions({
    form: FORM,
    studentsById,
    incidents: [
      incident({ studentId: 'u-one' }),
      incident({ classId: 'advisory', classPeriod: '', studentId: 'u-ben' }),
      incident({ classId: 'lunch', classPeriod: 'Advisory', studentId: 'u-ben' }),
      // A period changed during the day: the earliest tap's period is the one on record.
      incident({ classId: 'alg1-p7', classPeriod: 'Period 8', occurredAtMs: at('14:20') }),
      incident({ classId: 'alg1-p7', classPeriod: 'Period 7', occurredAtMs: at('13:50') }),
    ],
  });
  assert.deepEqual(blocked.map((entry) => [entry.key, entry.reason]), [
    ['alg1-p1|2026-11-30|u-one', 'No first and last name on file'],
    ['advisory|2026-11-30|u-ben', 'No class period (1-8) on file for this class'],
    ['lunch|2026-11-30|u-ben', 'No class period (1-8) on file for this class'],
  ]);
  assert.deepEqual(submissions.map((entry) => [entry.key, entry.classPeriod]), [['alg1-p7|2026-11-30|u-ada', '7th period']]);
  assert.deepEqual(['Period 1', 'Period 8', 'period 3', ' Period 2 ', 'Period 9', 'Period 0', '', 'Advisory', '5'].map((period) => districtFormPeriod(period, FORM)),
    ['1st period', '8th period', '3rd period', '2nd period', '', '', '', '', '']);
});

test('the response body is exactly the form\'s fields, one value per checked box', () => {
  const body = formResponseBody({
    entries: { studentId: '53561676', firstName: '1778257346', lastName: '516660125', classPeriod: '601474741', violations: '420745546' },
    sisStudentId: '1500101', firstName: 'Ada', lastName: 'Lovelace', classPeriod: '1st period', options: ['Tardy', 'ID Violation'],
  });
  assert.equal(body, 'entry.53561676=1500101&entry.1778257346=Ada&entry.516660125=Lovelace&entry.601474741=1st+period&entry.420745546=Tardy&entry.420745546=ID+Violation&fvv=1&pageHistory=0');
});

test('a reply that never came is never sent again on its own: it could double a student\'s record', () => {
  assert.equal(classifyFormReply({ status: 200 }).state, 'submitted');
  assert.equal(classifyFormReply({ status: 400 }).state, 'failed');
  assert.match(classifyFormReply({ status: 403 }).reason, /requires a sign-in/);
  assert.equal(classifyFormReply({ status: 503 }).state, 'retry');
  assert.equal(classifyFormReply({ status: 429 }).state, 'retry');
  assert.equal(classifyFormReply({ networkError: 'getaddrinfo ENOTFOUND docs.google.com' }).state, 'retry', 'never reached Google');
  assert.equal(classifyFormReply({ networkError: 'The operation was aborted due to timeout' }).state, 'unknown');
  assert.equal(classifyFormReply({ networkError: 'socket hang up' }).state, 'unknown');
});

const schedule = {
  version: 2,
  daySchedules: { A: { periods: { 'Period 1': { enabled: true, start: '08:00', end: '09:30' } } }, B: { periods: {} } },
  weeklyDayTypes: { 1: 'A', 2: 'B', 3: 'A', 4: 'B', 5: null },
};

test('a class\'s batch goes out ten minutes after its period ends, or at 4:30 pm with no bell window', () => {
  const submission = { dateKey: '2026-11-30', firstOccurredAtMs: at('08:05'), lastRecordedAtMs: at('08:30') };
  assert.equal(submissionDueAtMs({ submission, classPeriod: 'Period 1', schedule }), at('09:40'));
  // A tap near the end keeps the batch open five more minutes for an undo.
  assert.equal(submissionDueAtMs({ submission: { ...submission, lastRecordedAtMs: at('09:38') }, classPeriod: 'Period 1', schedule }), at('09:43'));
  // Tuesday is a B day: Period 1 has no window, so the end of the day.
  const tuesday = { dateKey: '2026-12-01', firstOccurredAtMs: at('08:05', '2026-12-01'), lastRecordedAtMs: at('08:05', '2026-12-01') };
  assert.equal(submissionDueAtMs({ submission: tuesday, classPeriod: 'Period 1', schedule }), at('16:30', '2026-12-01'));
  assert.equal(submissionDueAtMs({ submission, classPeriod: '', schedule: null }), at('16:30'));
});

test('school days skip weekends and Thanksgiving break', () => {
  assert.deepEqual(schoolDaysEndingOn('2026-12-01', 5), ['2026-11-18', '2026-11-19', '2026-11-20', '2026-11-30', '2026-12-01']);
});

test('repeat offenders: 3 in 10 school days, or the same violation twice in 5', () => {
  const day = (key, hhmm = '08:05') => at(hhmm, key);
  const list = [
    // Ada: three different violations across the window.
    incident({ type: 'tardy', occurredAtMs: day('2026-11-18') }),
    incident({ type: 'dressCode', occurredAtMs: day('2026-11-20') }),
    incident({ type: 'idViolation', detail: 'idRemoved', occurredAtMs: day('2026-12-01', '10:15') }),
    // Ben: the same violation twice in five school days.
    incident({ studentId: 'u-ben', type: 'deviceCollected', occurredAtMs: day('2026-11-30') }),
    incident({ studentId: 'u-ben', type: 'deviceCollected', occurredAtMs: day('2026-12-01') }),
    // Cal: two different violations; one more was undone.
    incident({ studentId: '1500103', type: 'tardy', occurredAtMs: day('2026-11-30') }),
    incident({ studentId: '1500103', type: 'dressCode', occurredAtMs: day('2026-12-01') }),
    incident({ studentId: '1500103', type: 'dressCode', occurredAtMs: day('2026-12-01', '09:00'), voidedAt: 'x' }),
    // Dee: the same violation twice, but the first was 6 school days ago.
    incident({ studentId: 'u-dee', type: 'tardy', occurredAtMs: day('2026-11-17') }),
    incident({ studentId: 'u-dee', type: 'tardy', occurredAtMs: day('2026-12-01') }),
  ];
  const offenders = repeatOffenders({ incidents: list, asOfDateKey: '2026-12-01' });
  assert.deepEqual(offenders.map((entry) => entry.studentId), ['u-ada', 'u-ben']);
  assert.deepEqual(offenders[0].reasons, ['3 violations in 10 school days']);
  assert.deepEqual(offenders[1].reasons, ['Device Collected 2 times in 5 school days']);
  assert.deepEqual(offenders[0].incidents.map((entry) => entry.dateKey), ['2026-11-18', '2026-11-20', '2026-12-01'], 'oldest first');
});

test('the family message is factual, courteous, about one student, and covers the whole day', () => {
  const message = parentMessage({
    student: { id: 'u-ada', firstName: 'Ada', lastName: 'Lovelace' },
    dateKey: '2026-11-30',
    teacherName: 'Mr. Hawkins',
    classLabel: 'Algebra I',
    incidents: [
      incident({ type: 'idViolation', detail: 'noLanyard', occurredAtMs: at('08:30') }),
      incident({ type: 'tardy', occurredAtMs: at('08:05') }),
      incident({ type: 'tardy', occurredAtMs: at('08:06'), voidedAt: 'x' }),
    ],
  });
  assert.equal(message.subject, 'Ada: Tardy and ID Violation on Mon, 11/30');
  // One SchoolStatus text (the owner's short form, 2026-11-27): who and which
  // class, what was observed and when, the expectations, an invitation to reply.
  assert.equal(message.body, "Mr. Hawkins (Algebra I): On Mon, 11/30, Ada arrived late to class at 8:05 AM and was not displaying their student ID on a lanyard at 8:30 AM. Students are expected to be in class when the bell rings and wear their student ID on a lanyard, visible, all day. Please review this with Ada. Reply here with any questions.");
  assert.ok(message.body.length <= FAMILY_TEXT_MAX);
  assert.doesNotMatch(message.body, /Lovelace|1500101/, 'a first name only, no ID');
  const swapping = parentMessage({ student: { firstName: 'Cal', lastName: 'Reyes' }, dateKey: '2026-11-30', incidents: [incident({ type: 'dressCode', detail: 'swapping', occurredAtMs: at('11:00') })] });
  assert.match(swapping.body, /Cal was changing in and out of dress code during the school day at 11:00 AM\./);
  assert.match(swapping.body, /stay in dress code all day, including between classes/);
  assert.match(swapping.body, /^Cal's teacher: On Mon, 11\/30, /, 'no teacher name saved: still says who is writing');
});

test('a family message always fits one SchoolStatus text, however long the day', () => {
  const kinds = [['tardy', ''], ['dressCode', 'swapping'], ['idViolation', 'notVisibleAllDay'], ['deviceCollected', ''], ['dressCode', ''], ['idViolation', 'idRemoved']];
  const day = kinds.flatMap(([type, detail], index) => [0, 1, 2].map((k) => incident({ type, detail, occurredAtMs: at(`${String(8 + index).padStart(2, '0')}:${String(5 + k * 20).padStart(2, '0')}`) })));
  const long = { student: { firstName: 'Maximiliana-Josefina', lastName: 'Featherstonehaugh' }, dateKey: '2026-11-30', teacherName: 'Mrs. Alexandria Hawkins-Montgomery', classLabel: 'Algebra II Honors Period 7 (Inclusion)' };
  const worst = parentMessage({ ...long, incidents: day });
  assert.ok(worst.body.length <= FAMILY_TEXT_MAX, `${worst.body.length} characters`);
  assert.doesNotMatch(worst.body, /…$/, 'shortened by leaving parts out, never cut mid-sentence');
  assert.match(worst.body, /Reply here with any questions\.$/);
  // A busy day loses the class name first, and keeps every observation.
  const busy = parentMessage({ ...long, incidents: day.slice(0, 8) });
  assert.ok(busy.body.length <= FAMILY_TEXT_MAX);
  assert.doesNotMatch(busy.body, /Algebra II Honors/);
  assert.match(busy.body, /arrived late to class at 8:05 AM, 8:25 AM and 8:45 AM/, 'one kind, every time it happened');
  // An ordinary day keeps everything.
  const ordinary = parentMessage({ ...long, incidents: day.slice(0, 1) });
  assert.match(ordinary.body, /\(Algebra II Honors Period 7 \(Inclusion\)\)/);
  assert.match(ordinary.body, /Students are expected to be in class when the bell rings\./);
  assert.match(ordinary.body, /Please review this with Maximiliana-Josefina\./);
});

test('the principal report lists each repeat offender with ID, every date and time, and the family contact', () => {
  const submitted = { form: { state: 'submitted' } };
  const list = [
    incident({ type: 'tardy', occurredAtMs: at('08:05', '2026-11-18'), ...submitted }),
    incident({ type: 'dressCode', occurredAtMs: at('08:10', '2026-11-20'), ...submitted }),
    incident({ type: 'idViolation', detail: 'idRemoved', occurredAtMs: at('10:15', '2026-12-01'), ...submitted }),
  ];
  const offenders = repeatOffenders({ incidents: list, asOfDateKey: '2026-12-01' });
  const report = principalReport({
    offenders,
    studentsById: students,
    classLabelsById: new Map([['alg1-p1', 'Algebra I (Period 1)']]),
    contactsByStudentId: new Map([['u-ada', [{ method: 'text', occurredAt: '2026-11-20T21:40:00Z', outcome: 'Sent through SchoolStatus' }]]]),
    asOfDateKey: '2026-12-01',
    teacherName: 'Mr. Hawkins',
    principalName: 'Dr. Smith',
    formTitle: FORM.title,
  });
  assert.equal(report.subject, 'Repeat student violations: Wed, 11/11 to Tue, 12/1 (Mr. Hawkins)', 'ten school days back, skipping Thanksgiving week');
  assert.match(report.body, /^Dr\. Smith,/);
  assert.match(report.body, /1\. Ada Lovelace \(ID 1500101\), Algebra I \(Period 1\): 3 violations in 10 school days/);
  assert.match(report.body, /- Wed, 11\/18 8:05 AM: Tardy\n {3}- Fri, 11\/20 8:10 AM: Dress Code\n {3}- Tue, 12\/1 10:15 AM: ID Violation · ID removed/);
  assert.match(report.body, /Parent contact: Text message on Fri, 11\/20 3:40 PM \(Sent through SchoolStatus\)/);
  assert.match(report.body, /Each was also submitted to the Campus Violation Tracker form\./, 'every one was');
  const none = principalReport({ offenders: [], asOfDateKey: '2026-12-01' });
  assert.match(none.body, /No student has repeated violations/);
});

test('the principal report says which violations are not on the district form yet, and never claims they all are', () => {
  const list = [
    incident({ type: 'tardy', occurredAtMs: at('08:05', '2026-11-30'), form: { state: 'submitted' } }),
    incident({ type: 'dressCode', occurredAtMs: at('08:10', '2026-11-30'), form: { state: 'unknown' } }),
    incident({ type: 'deviceCollected', occurredAtMs: at('09:15', '2026-12-01'), form: { state: 'failed', reason: 'No district ID on file' } }),
    incident({ type: 'tardy', occurredAtMs: at('10:15', '2026-12-01'), form: { state: 'pending' } }),
  ];
  const report = principalReport({ offenders: repeatOffenders({ incidents: list, asOfDateKey: '2026-12-01' }), studentsById: students, asOfDateKey: '2026-12-01', formTitle: FORM.title });
  assert.doesNotMatch(report.body, /Each was also submitted/);
  assert.match(report.body, /Each violation was submitted to the Campus Violation Tracker form unless its line says otherwise\./);
  assert.match(report.body, /- Mon, 11\/30 8:05 AM: Tardy\n/, 'a submitted one has no note');
  assert.match(report.body, /- Mon, 11\/30 8:10 AM: Dress Code \(may not be on the district form: its send got no answer\)/);
  assert.match(report.body, /- Tue, 12\/1 9:15 AM: Device Collected \(not on the district form: the send failed\)/);
  assert.match(report.body, /- Tue, 12\/1 10:15 AM: Tardy \(not yet on the district form\)/);
  // A SchoolStatus test student's violations are never posted (testOnly).
  const test = principalReport({ offenders: repeatOffenders({ incidents: list.map((entry) => ({ ...entry, form: { state: 'testOnly' } })), asOfDateKey: '2026-12-01' }), studentsById: students, asOfDateKey: '2026-12-01' , formTitle: FORM.title });
  assert.match(test.body, /Tardy \(a SchoolStatus test student: never sent to the district form\)/);
  assert.doesNotMatch(test.body, /not yet on the district form/);
});

test('the Outlook link opens a filled-in message for the teacher to review and send', () => {
  const url = outlookComposeUrl({ to: 'principal@desotoisd.org', subject: 'Repeat violations', body: 'Line one\nLine two' });
  assert.equal(url, 'https://outlook.office.com/mail/deeplink/compose?to=principal%40desotoisd.org&subject=Repeat%20violations&body=Line%20one%0ALine%20two');
});

test('a tap undone the way the backend marks it (voidedAtMs) is gone everywhere', () => {
  const undone = incident({ type: 'dressCode', voidedAtMs: at('08:06') });
  assert.equal(pendingFormSubmissions({ incidents: [undone], studentsById: students, form: FORM }).submissions.length, 0, 'not sent');
  assert.deepEqual(repeatOffenders({
    incidents: [undone, incident({ type: 'dressCode', occurredAtMs: at('09:00') })],
    asOfDateKey: '2026-11-30',
  }), [], 'not counted');
  assert.doesNotMatch(parentMessage({ student: { firstName: 'Ada' }, dateKey: '2026-11-30', incidents: [undone, incident()] }).body, /dress code/, 'not written to the family');
});

test('the principal report names the district\'s own form, and for a district with no form says nothing about one', () => {
  const day = (hhmm, date) => at(hhmm, date);
  const list = [
    incident({ type: 'tardy', occurredAtMs: day('08:05', '2026-11-30'), form: { state: 'none' } }),
    incident({ type: 'dressCode', occurredAtMs: day('08:10', '2026-11-30'), form: { state: 'none' } }),
    incident({ type: 'tardy', occurredAtMs: day('10:15', '2026-12-01'), form: { state: 'none' } }),
  ];
  const offenders = repeatOffenders({ incidents: list, asOfDateKey: '2026-12-01' });
  assert.equal(offenders.length, 1);
  // No form: no sentence about a form, and no note on any line.
  const plain = principalReport({ offenders, studentsById: students, asOfDateKey: '2026-12-01' });
  assert.doesNotMatch(plain.body, /form/i);
  assert.match(plain.body, /school days\)\.\n/, 'the opening sentence ends where the form sentence used to begin');
  assert.match(plain.body, /- Mon, 11\/30 8:05 AM: Tardy\n/);
  // Even a violation still marked as waiting says nothing where there is no form to wait for.
  const waiting = principalReport({ offenders: repeatOffenders({ incidents: list.map((entry) => ({ ...entry, form: { state: 'pending' } })), asOfDateKey: '2026-12-01' }), studentsById: students, asOfDateKey: '2026-12-01' });
  assert.doesNotMatch(waiting.body, /form/i);
  // Another district's form is named as that district names it.
  const named = principalReport({ offenders: repeatOffenders({ incidents: list.map((entry) => ({ ...entry, form: { state: 'submitted' } })), asOfDateKey: '2026-12-01' }), studentsById: students, asOfDateKey: '2026-12-01', formTitle: 'Conduct referral' });
  assert.match(named.body, /Each was also submitted to the Conduct referral form\./);
  assert.doesNotMatch(named.body, /Campus Violation Tracker/);
});
