// A TEACHER'S STARTING VALUES FOR A NEW LESSON
// (docs/plans/teacher-settings-design.md, step 1): off as shipped, every
// default is today's, and the list holds nothing part 2 forbids.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TEACHING_SETTINGS, teachingSettingsOn } from '../../functions/shared/teachingSettingsSwitch.mjs';
import {
  TEACHING_SETTINGS_LIST, TEACHING_SETTING_GROUPS, TEACHING_SETTING_LEVELS, TEACHING_SETTING_SECTIONS, TODAY,
  resolveTeachingSettings, teachingSetting, teachingSettingAllows, teachingSettingLevel, teachingSettingWords, teachingSettingsProblem,
} from '../../functions/shared/teachingSettings.mjs';
import { resolveDolWindow, resolveWarmupClose } from '../../functions/shared/sectionDeadline.mjs';
import { CREATOR_SECTION_DEFAULTS } from '../../src/components/teacher/assignmentCreatorPlan.js';
import { defaultAssignmentDateInputs } from '../../src/platform/assignments/assignmentDateDefaults.js';
import { startingCreatorSections, startingDateInputs } from '../../src/platform/assignments/startingValues.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const NOW = new Date(2026, 9, 7, 10, 15).getTime();

test('it ships off, for the server and for the build', () => {
  assert.equal(TEACHING_SETTINGS, false, "turning it on is the owner's decision");
  assert.equal(teachingSettingsOn(), false);
  const config = read('vite.config.js');
  assert.match(config, /^import \{ TEACHING_SETTINGS \} from '\.\/functions\/shared\/teachingSettingsSwitch\.mjs'$/m);
  assert.match(config, /^\s*'globalThis\.__TEACHING_SETTINGS__': JSON\.stringify\(TEACHING_SETTINGS\),$/m);
});

test('every default is the value the code uses today', () => {
  for (const [role, section] of Object.entries(CREATOR_SECTION_DEFAULTS)) {
    assert.deepEqual([TODAY[`${role}On`], TODAY[`${role}Questions`], TODAY[`${role}Version`]], [section.enabled, section.count, section.mode], role);
  }
  assert.deepEqual(TEACHING_SETTING_SECTIONS.map(({ role }) => role), Object.keys(CREATOR_SECTION_DEFAULTS));

  // The dates, worked out from the two numbers and by the code of today.
  const day = (offset) => { const at = new Date(NOW); at.setDate(at.getDate() + offset); at.setHours(23, 59, 0, 0); return at.getTime(); };
  const today = defaultAssignmentDateInputs(NOW);
  assert.equal(new Date(today.dueAt).getTime(), day(TODAY.dueDays));
  assert.equal(new Date(today.lateDueAt).getTime(), day(TODAY.lateDays));

  // The review a new lesson opens in: both places its draft is written (neither module loads in node).
  for (const file of ['src/app/teacher/controls/assignmentPreflightControls.js', 'src/components/teacher/LessonPreflightModal.jsx']) {
    const source = read(file);
    assert.ok(source.includes(`sectionAccessDefaults: { classwork: '${TODAY.classworkDoor}', practice: '${TODAY.practiceDoor}' },`), file);
    assert.ok(source.includes(`guidedNotesBySection: { classwork: '${TODAY.classworkTips}', practice: '${TODAY.practiceTips}' },`), file);
    assert.ok(source.includes(`    warmupMinutesBeforeStart: ${TODAY.warmupOpensBefore},`), file);
    assert.ok(source.includes(`    dolMinutesBeforeEnd: ${TODAY.exitTicketMinutes},`), file);
    assert.ok(source.includes(`    dolCloseMinutesBeforeEnd: ${TODAY.exitTicketClosesBefore},`), file);
    assert.match(source, /dueAt: defaultDates\.dueAt,\s+lateDueAt: defaultDates\.lateDueAt,/, file);
  }

  // The minutes, as the server closes a lesson that names none.
  const window = { startMs: 0, endMs: 90 * 60_000 };
  const warmup = resolveWarmupClose({ assignment: {}, window });
  assert.deepEqual([warmup.minutesBeforeStart, warmup.closeMinutesAfterStart], [TODAY.warmupOpensBefore, TODAY.warmupClosesAfter]);
  const exitTicket = resolveDolWindow({ assignment: {}, window });
  assert.deepEqual([exitTicket.durationMinutes, exitTicket.closeMinutesBeforeEnd], [TODAY.exitTicketMinutes, TODAY.exitTicketClosesBefore]);
  // ... and as a new lesson is saved with the switch off.
  assert.match(read('src/app/teacher/workspaceAssignmentActions.js'), new RegExp(`closeMinutesAfterStart: ${TODAY.warmupClosesAfter},\\n`));
});

test("nothing chosen is the very same object the code uses today", () => {
  for (const choices of [undefined, {}, { class: null, teacher: undefined }, { class: {}, teacher: {} }, { class: { nonsense: 1, dueDays: '3' } }]) {
    assert.equal(resolveTeachingSettings(choices), TODAY);
  }
  assert.equal(startingCreatorSections(TODAY), CREATOR_SECTION_DEFAULTS);
  assert.deepEqual(startingDateInputs(TODAY, NOW), defaultAssignmentDateInputs(NOW));
  assert.ok(Object.isFrozen(TODAY));
});

test('the list is step 1, and nothing that must never be a setting', () => {
  assert.deepEqual([...new Set(TEACHING_SETTINGS_LIST.map(({ inventory }) => inventory))], ['S1', 'S2', 'S17', 'S18', 'S22', 'S23', 'S24', 'S25', 'S26', 'S27', 'S28']);
  // Named one by one, so adding a setting is a decision (part 2 of the design: privacy, records, outside AI,
  // a secure Test, accommodations, the calculator rule, second chances, mastery words, and a teacher's goals).
  assert.deepEqual(TEACHING_SETTINGS_LIST.map(({ id }) => id), [
    'dueDays', 'lateDays',
    ...['warmup', 'classwork', 'practice', 'dol', 'quiz', 'test'].flatMap((role) => [`${role}On`, `${role}Questions`, `${role}Version`]),
    'classworkDoor', 'practiceDoor', 'classworkTips', 'practiceTips',
    'warmupOpensBefore', 'warmupClosesAfter', 'exitTicketMinutes', 'exitTicketClosesBefore',
  ]);
  assert.doesNotMatch(JSON.stringify(TEACHING_SETTINGS_LIST), /goal|calculator|accommodat|mastery|privacy|secure/i);
});

test('every entry says its name, one plain sentence, what is allowed, and whether it touches a grade', () => {
  const groups = TEACHING_SETTING_GROUPS.map(({ id }) => id);
  const names = new Set();
  for (const entry of TEACHING_SETTINGS_LIST) {
    assert.ok(entry.name && !names.has(entry.name), `${entry.id} has a name of its own`);
    names.add(entry.name);
    assert.match(entry.sentence, /^[A-Z][^.]*\.$/, `${entry.id}: one sentence`);
    assert.equal(typeof entry.touchesGrade, 'boolean', entry.id);
    assert.ok(groups.includes(entry.group), entry.id);
    assert.ok(teachingSettingAllows(entry.id, entry.today), `${entry.id}: today's value is allowed`);
    assert.ok(teachingSettingWords(entry.id, entry.today), `${entry.id}: today's value has words`);
  }
  // The design's table A says which can change a grade.
  const touching = new Set(TEACHING_SETTINGS_LIST.filter(({ touchesGrade }) => touchesGrade).map(({ inventory }) => inventory));
  assert.deepEqual([...touching].sort(), ['S17', 'S18', 'S2', 'S26', 'S27', 'S28']);
});

test('a value is allowed or it is not: nothing is read into it', () => {
  assert.ok(teachingSettingAllows('dueDays', 0));
  for (const value of [-1, 61, 1.5, '1', null, undefined, NaN, true]) assert.equal(teachingSettingAllows('dueDays', value), false, String(value));
  assert.ok(teachingSettingAllows('quizOn', true));
  assert.equal(teachingSettingAllows('quizOn', 'true'), false);
  assert.equal(teachingSettingAllows('toString', 1), false);
  assert.equal(teachingSetting('passingScore'), null);
  assert.equal(teachingSettingWords('dueDays', 1), '1 day');
  assert.equal(teachingSettingWords('lateDays', 0), 'no late work');
});

test('the class wins over all classes, and today is last', () => {
  assert.deepEqual([...TEACHING_SETTING_LEVELS], ['class', 'teacher']);
  const choices = { class: { dueDays: 3 }, teacher: { dueDays: 2, exitTicketMinutes: 8 } };
  const values = resolveTeachingSettings(choices);
  assert.deepEqual(values, { ...TODAY, dueDays: 3, exitTicketMinutes: 8 });
  assert.deepEqual(['dueDays', 'exitTicketMinutes', 'lateDays'].map((id) => teachingSettingLevel(id, choices)), ['class', 'teacher', 'today']);
  // A choice equal to today's value is still a choice: it holds against "all my classes".
  assert.equal(resolveTeachingSettings({ class: { dueDays: 1 }, teacher: { dueDays: 5 } }).dueDays, 1);
  // A stored value the list no longer allows is passed over, not used.
  assert.equal(resolveTeachingSettings({ class: { dueDays: 900 }, teacher: { dueDays: 2 } }).dueDays, 2);
});

test('late work never ends on or before the due date', () => {
  assert.match(teachingSettingsProblem({ class: { dueDays: 9 } }), /Late work has to end after the due date/);
  assert.equal(teachingSettingsProblem({ class: { dueDays: 9, lateDays: 10 } }), null);
  assert.equal(teachingSettingsProblem({ class: { dueDays: 9, lateDays: 0 } }), null, 'no late work');
  assert.equal(teachingSettingsProblem({}), null);
  // Two levels, each right by itself, that disagree: the due date is kept.
  assert.deepEqual((({ dueDays, lateDays }) => [dueDays, lateDays])(resolveTeachingSettings({ class: { dueDays: 6 }, teacher: { lateDays: 4 } })), [6, 7]);
  assert.match(teachingSettingsProblem({ teacher: { warmupOn: false, classworkOn: false, practiceOn: false, dolOn: false } }), /at least one section/);
});

const sectionsOn = (choices) => { const values = resolveTeachingSettings(choices); return TEACHING_SETTING_SECTIONS.map(({ role }) => role).filter((role) => values[`${role}On`]); };
const OTHERS_OFF = { warmupOn: false, practiceOn: false, dolOn: false };

test('two levels that together leave no section: a new lesson still has one, and the class keeps what it chose', () => {
  assert.deepEqual(sectionsOn({ class: { classworkOn: false }, teacher: OTHERS_OFF }), ['warmup', 'practice', 'dol']);
  assert.deepEqual(sectionsOn({ class: { ...OTHERS_OFF }, teacher: { classworkOn: false } }), ['classwork']);
  // The class turned off all of today's, beside a quiz for all classes that is then taken away.
  const none = { ...OTHERS_OFF, classworkOn: false };
  assert.deepEqual(sectionsOn({ class: none, teacher: { quizOn: true } }), ['quiz']);
  assert.deepEqual(sectionsOn({ class: none, teacher: {} }), ['warmup', 'classwork', 'practice', 'dol']);
  // One level alone, or two that do go together, are left as chosen.
  assert.deepEqual(sectionsOn({ teacher: OTHERS_OFF }), ['classwork']);
  assert.deepEqual(sectionsOn({ class: { classworkOn: false, testOn: true }, teacher: OTHERS_OFF }), ['test']);
});

test('a clash that was already there stops no other change, and a new one is refused', () => {
  const teacher = OTHERS_OFF;
  const before = { class: { classworkOn: false }, teacher };
  const change = (values, was = before) => teachingSettingsProblem({ class: { ...was.class, ...values }, teacher: was.teacher }, was);
  assert.equal(change({ dueDays: 3 }), null);
  // The class now starts with Warm-Up, Practice and an exit ticket: it may turn one off, and not all three.
  assert.equal(change({ dolOn: false }), null);
  assert.match(change({ warmupOn: false, practiceOn: false, dolOn: false }), /at least one section/);
  assert.match(change({ classworkOn: false }, { class: {}, teacher }), /at least one section/, 'made by this change');
  assert.match(change({ dueDays: 9 }), /Late work has to end/, 'another clash is a new one');
  const dates = { class: { dueDays: 6 }, teacher: { lateDays: 4 } };
  assert.equal(change({ quizOn: true }, dates), null);
  assert.match(change({ dueDays: 5 }, dates), /Late work has to end/);
});
