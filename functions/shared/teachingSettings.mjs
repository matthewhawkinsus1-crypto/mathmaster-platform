/*
 * TEACHER SETTINGS: THE LIST, AND HOW THE LEVELS COMBINE
 * (docs/plans/teacher-settings-design.md, parts 1 to 3; step 1 of part 7).
 *
 * Each entry says its name, one plain sentence, the values allowed, whether it
 * touches a grade, and today's value. The screens and the server read this one
 * list, so what a teacher reads is what the server checks. `inventory` is the
 * row of the design's table A.
 *
 * STARTING VALUES: what a NEW lesson begins with, and (steps 3 and 4, each behind
 * its own switch) the rules it is given with. Nothing here is read for a lesson that
 * exists: a rule that marks an answer is read off the lesson (lessonRules.mjs).
 *
 * WHAT NEVER GOES IN THE LIST (part 2): privacy, who may read a record and for
 * how long, what an outside AI is sent, a secure Test's protections, a
 * student's accommodations, the no-calculator rule for grades 6 and 7, "a
 * second chance never lowers a grade", what the mastery words mean, and a
 * teacher's goals. tests/platform/teachingSettings.test.mjs holds the whole
 * list, id by id.
 *
 * NOTHING CHOSEN IS TODAY: with no choice stored, resolveTeachingSettings
 * answers TODAY itself, the same object every time.
 *
 * Pure: no Firebase, no clock.
 */
import { classRulesOn, latePointsOn } from './teachingSettingsSwitch.mjs';

const SECTIONS = Object.freeze([
  // role, name, on today, questions today, version today
  ['warmup', 'Warm-Up', true, 3, 'shared'],
  ['classwork', 'Classwork', true, 6, 'shared'],
  ['practice', 'Practice', true, 8, 'personalized'],
  ['dol', 'Exit ticket (DOL)', true, 2, 'shared'],
  ['quiz', 'Quiz', false, 8, 'shared'],
  ['test', 'Test', false, 15, 'shared'],
]);
export const TEACHING_SETTING_SECTIONS = Object.freeze(SECTIONS.map(([role, label]) => Object.freeze({ role, label })));

const choice = (value, label) => Object.freeze({ value, label });
const ON_OFF = Object.freeze([choice(true, 'In a new lesson'), choice(false, 'Not in a new lesson')]);
const VERSIONS = Object.freeze([
  choice('shared', 'Same problem for everyone'),
  choice('personalized', 'Same task, different numbers'),
  choice('adaptive', 'Adaptive within the standard'),
]);
const DOORS = Object.freeze([choice('open', 'Open with the lesson'), choice('closed', 'Locked until you open it')]);
const TIPS = Object.freeze([
  choice('automatic', 'Automatic: written tips, or MathMaster’s own'),
  choice('authoredOnly', 'Only tips written in the lesson'),
  choice('off', 'Off'),
]);

const LATE_DAYS = Object.freeze([choice('school', 'School days'), choice('calendar', 'Every day, weekends too')]);

const number = (id, inventory, group, name, sentence, today, { min, max, unit, touchesGrade, zero = null }) => Object.freeze({
  id, inventory, group, name, sentence, kind: 'number', min, max, unit, zero, touchesGrade, today,
});
const pick = (id, inventory, group, name, sentence, today, options, touchesGrade) => Object.freeze({
  id, inventory, group, name, sentence, kind: 'choice', options, touchesGrade, today,
});

const RECOVERY = Object.freeze([choice(true, 'Students can earn one'), choice(false, 'Only after an excused absence')]);
const TRIES = Object.freeze([choice('three', '3 tries on each question'), choice('unlimited', 'As many tries as they need')]);

export const TEACHING_SETTING_GROUPS = Object.freeze([
  Object.freeze({ id: 'dates', title: 'Dates', note: 'Tests keep their own dates: a lesson with a Test starts with MathMaster’s usual dates and minutes.' }),
  Object.freeze({ id: 'sections', title: 'Sections and questions' }),
  Object.freeze({ id: 'opening', title: 'Classwork and Practice' }),
  Object.freeze({ id: 'minutes', title: 'Warm-Up and exit ticket minutes' }),
  ...(classRulesOn() ? [
    Object.freeze({
      id: 'chances', title: 'Second chances and tries',
      note: 'A lesson keeps the rules it was given with, so these cannot be changed on it. A second chance never lowers a grade, and an excused absence can always earn 100.',
    }),
    Object.freeze({ id: 'path', title: 'Weekly Path grade', note: 'A week keeps the mix it began with: a change counts from the next week. A student who finishes every session gets at least 80.' }),
    Object.freeze({ id: 'retest', title: 'Retests', note: 'A new Test starts with these, and you can change them on it. A retest only ever replaces a lower grade.' }),
  ] : []),
  ...(latePointsOn() ? [Object.freeze({
    id: 'late', title: 'Points off for late work',
    note: 'A lesson keeps the rules it was given with, so these cannot be changed on it. Extra time, an absence extension, a Late Pass and days school is closed never cost a student points. Warm-Ups, exit tickets and Tests are left out.',
  })] : []),
]);

export const TEACHING_SETTINGS_LIST = Object.freeze([
  number('dueDays', 'S1', 'dates', 'Days until it is due', 'A new lesson is due this many days after the day you make it, at 11:59 pm.', 1, {
    min: 0, max: 60, unit: 'days', touchesGrade: false, zero: 'the same day',
  }),
  number('lateDays', 'S2', 'dates', 'Late work is taken for', 'Late work is taken until this many days after the day you make the lesson, at 11:59 pm.', 7, {
    min: 0, max: 180, unit: 'days', touchesGrade: true, zero: 'no late work',
  }),
  ...SECTIONS.flatMap(([role, label, on, count, version]) => [
    pick(`${role}On`, 'S17', 'sections', label, `Whether a new lesson starts with ${role === 'dol' ? 'an exit ticket' : `a ${label} section`}.`, on, ON_OFF, true),
    number(`${role}Questions`, 'S18', 'sections', `${label}: questions`, `How many questions ${label} starts with.`, count, { min: 1, max: 30, unit: 'questions', touchesGrade: true }),
    pick(`${role}Version`, 'S22', 'sections', `${label}: student version`, `Whether students get the same ${label} questions or a version each.`, version, VERSIONS, false),
  ]),
  ...[['classwork', 'Classwork'], ['practice', 'Practice']].map(([role, label]) => (
    pick(`${role}Door`, 'S23', 'opening', `${label} starts`, `Whether ${label} is open when the lesson opens, or waits for you to open it in class.`, 'open', DOORS, false))),
  ...[['classwork', 'Classwork', 'automatic'], ['practice', 'Practice', 'off']].map(([role, label, today]) => (
    pick(`${role}Tips`, 'S24', 'opening', `Tips in ${label}`, `Whether students see tips beside ${label} questions.`, today, TIPS, false))),
  number('warmupOpensBefore', 'S25', 'minutes', 'Warm-Up opens before class', 'The Warm-Up opens this many minutes before class starts.', 7, { min: 0, max: 30, unit: 'minutes', touchesGrade: false, zero: 'as class starts' }),
  number('warmupClosesAfter', 'S26', 'minutes', 'Warm-Up closes after class starts', 'The Warm-Up closes this many minutes after class starts.', 10, { min: 1, max: 60, unit: 'minutes', touchesGrade: true }),
  number('exitTicketMinutes', 'S27', 'minutes', 'Time for the exit ticket', 'Students have this many minutes to work on the exit ticket.', 10, { min: 1, max: 20, unit: 'minutes', touchesGrade: true }),
  number('exitTicketClosesBefore', 'S28', 'minutes', 'Exit ticket closes before the bell', 'The exit ticket closes this many minutes before the bell.', 5, { min: 0, max: 15, unit: 'minutes', touchesGrade: true, zero: 'at the bell' }),
  // Step 3. Rules the code already had. The first four are lessonRules.mjs's, with the same ids and limits.
  ...(classRulesOn() ? [
    pick('recoveryOffered', 'S50', 'chances', 'Recovery', 'Whether a student who practices can try a missed Warm-Up or exit ticket again.', true, RECOVERY, true),
    number('recoveryWarmupMost', 'S51', 'chances', 'The most a Warm-Up Recovery can earn', 'A higher score than this counts as this.', 85, { min: 50, max: 100, unit: 'percent', touchesGrade: true }),
    number('recoveryExitTicketMost', 'S51', 'chances', 'The most an exit ticket Recovery can earn', 'A higher score than this counts as this.', 90, { min: 50, max: 100, unit: 'percent', touchesGrade: true }),
    pick('classworkPracticeTries', 'S30', 'chances', 'Tries in Classwork and Practice', 'How many tries a student has on each Classwork and Practice question. Warm-Ups, exit tickets, quizzes and Tests keep their own.', 'three', TRIES, true),
    number('weeklyPathFinishing', 'S58', 'path', 'How much of the grade is for finishing', 'The rest is for how well students do. It is at most half.', 80, { min: 50, max: 100, unit: 'percent', touchesGrade: true }),
    number('retestBelow', 'S53', 'retest', 'A retest is allowed below', 'A student whose Test grade is lower than this can take the retest. This is also the Test’s passing score: a student below it gets Corrections.', 70, { min: 1, max: 100, unit: 'percent', touchesGrade: true }),
    number('retestMost', 'S53', 'retest', 'The most a retest can earn', 'A higher retest score than this counts as this.', 70, { min: 1, max: 100, unit: 'percent', touchesGrade: true }),
  ] : []),
  // Step 4. The same ids and limits as lessonRules.mjs, which copies them onto a lesson when it is given.
  ...(latePointsOn() ? [
    number('latePointsEachDay', 'S3', 'late', 'Credit taken off for each day late', 'A late answer keeps this much less of the credit it earned for each day it is late. An answer given on time never loses any.', 0, { min: 0, max: 100, unit: 'percent', touchesGrade: true, zero: 'nothing off' }),
    number('lateLowestCredit', 'S4', 'late', 'The lowest late points can go', 'A late answer always keeps at least this percent of what it earned.', 0, { min: 0, max: 100, unit: 'percent', touchesGrade: true, zero: 'no lowest' }),
    pick('lateDaysCounted', 'S5', 'late', 'Days that count as late', 'Which days are counted after the due date.', 'school', LATE_DAYS, true),
  ] : []),
]);

const BY_ID = new Map(TEACHING_SETTINGS_LIST.map((entry) => [entry.id, entry]));
export const teachingSetting = (id) => BY_ID.get(id) || null;

/** Today's value of every setting: what a lesson starts with when nothing is chosen. */
export const TODAY = Object.freeze(Object.fromEntries(TEACHING_SETTINGS_LIST.map((entry) => [entry.id, entry.today])));

/** Is this a value the list allows? Never coerced: "7" is not 7. */
export const teachingSettingAllows = (id, value) => {
  const entry = teachingSetting(id);
  if (!entry) return false;
  if (entry.kind === 'choice') return entry.options.some((option) => option.value === value);
  return Number.isInteger(value) && value >= entry.min && value <= entry.max;
};

/** A value as a teacher reads it. */
export const teachingSettingWords = (id, value) => {
  const entry = teachingSetting(id);
  if (!entry) return '';
  if (entry.kind === 'choice') return entry.options.find((option) => option.value === value)?.label || '';
  if (value === 0 && entry.zero) return entry.zero;
  return `${value} ${value === 1 ? entry.unit.replace(/s$/, '') : entry.unit}`;
};

/** What the list allows, in a teacher's words: for a value that was refused. */
export const teachingSettingAllowedWords = (id) => {
  const entry = teachingSetting(id);
  if (!entry) return '';
  return entry.kind === 'number' ? `a whole number from ${entry.min} to ${entry.max}` : entry.options.map((option) => option.label).join(', or ');
};

/*
 * THE LEVELS, the most local first (part 3): the first with something to say
 * wins. The lesson itself comes before all of these: what the teacher sets on
 * it is on it. A school and a district go after 'teacher' when they are built
 * (step 10), and today's value stays last.
 */
export const TEACHING_SETTING_LEVELS = Object.freeze(['class', 'teacher']);

const chosen = (values, id) => (values && Object.hasOwn(values, id) && teachingSettingAllows(id, values[id]) ? values[id] : undefined);

/** Which level a value comes from: 'class', 'teacher', or 'today'. */
export const teachingSettingLevel = (id, choices = {}) => TEACHING_SETTING_LEVELS.find((level) => chosen(choices[level], id) !== undefined) || 'today';

/** The levels combined as they stand, before anything is mended: what the settings page shows. */
export const combineTeachingSettings = (choices) => {
  let result = TODAY;
  for (const { id } of TEACHING_SETTINGS_LIST) {
    const level = teachingSettingLevel(id, choices);
    if (level === 'today') continue;
    if (result === TODAY) result = { ...TODAY };
    result[id] = choices[level][id];
  }
  return result;
};

const SECTION_IDS = Object.freeze(SECTIONS.map(([role]) => `${role}On`));
const noSections = (values) => !SECTION_IDS.some((id) => values[id]);
const lateTooSoon = (values) => values.lateDays !== 0 && values.lateDays <= values.dueDays;

/**
 * Why these choices cannot be saved, in a teacher's words; null when they can.
 * `before` is what was stored: something already wrong there (a class can come
 * from another teacher) never stops a change that is not about it. `name` is
 * the class the choices are for.
 */
export const teachingSettingsProblem = (choices = {}, before = null, name = '') => {
  const values = combineTeachingSettings(choices);
  const had = before && combineTeachingSettings(before);
  if (lateTooSoon(values) && !(had && had.dueDays === values.dueDays && had.lateDays === values.lateDays)) {
    return `Late work has to end after the due date. The lesson is due after ${teachingSettingWords('dueDays', values.dueDays)}, so choose more than ${values.dueDays}, or 0 for no late work.`;
  }
  if (noSections(values) && !(had && noSections(had))) return name ? `${name} would have no sections in a new lesson. Keep at least one.` : 'Keep at least one section in a new lesson.';
  return null;
};

/** The sentence for the first of a teacher's classes that new choices for all classes would leave with no section; null for none. */
export const classLeftWithoutSections = ({ classes = [], teacher, teacherBefore }) => {
  const left = classes.find(({ values }) => noSections(combineTeachingSettings({ class: values, teacher })) && !noSections(combineTeachingSettings({ class: values, teacher: teacherBefore })));
  return left ? `${left.name} would have no sections in a new lesson, because of what you chose for that class. Keep at least one that it uses, or change that class first.` : null;
};

/** What stored choices have wrong together, and what a new lesson does about it; null when nothing is. */
export const teachingSettingsMended = (choices = {}) => {
  const values = combineTeachingSettings(choices);
  if (noSections(values)) return 'No section is on for this class, so a new lesson starts with MathMaster’s usual four. Turn on the ones you want.';
  return lateTooSoon(values) ? 'Late work would end by the due date, so a new lesson takes it until the day after it is due.' : null;
};

/**
 * What a new lesson starts with. `choices` is { class, teacher }: each the
 * `values` of that level's record, or nothing. With nothing chosen, TODAY
 * itself. A stored value the list no longer allows is passed over.
 *
 * Two levels, each right by itself, can disagree on the dates (due in ten days
 * for the class, late work for seven in all classes): the due date is kept and
 * late work ends the day after it, the earliest a lesson accepts.
 *
 * No section at all is refused when it is saved. Where it is stored anyway (a
 * class came from another teacher), a new lesson has today's sections.
 */
export const resolveTeachingSettings = (choices = {}) => {
  const values = combineTeachingSettings(choices);
  if (values === TODAY) return values;
  if (lateTooSoon(values)) values.lateDays = values.dueDays + 1;
  if (noSections(values)) SECTION_IDS.forEach((id) => { values[id] = TODAY[id]; });
  return values;
};
