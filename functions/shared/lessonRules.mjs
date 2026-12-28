/*
 * THE RULES ON THE LESSON (docs/plans/teacher-settings-design.md, part 4 and
 * step 2 of part 7; the owner's yes to build it: Q576, 26 December 2026).
 *
 * Most grades are worked out again each time they are shown. A grade that
 * looked up a class's rule then would change the day its teacher changed the
 * rule. So when a lesson is given to a class, the server writes that class's
 * rules onto it, and everything that marks or shows work reads that copy:
 *
 *   assignments/{id}.lessonRules.byClassId.{classId} = { version, givenAt, rules }
 *
 * NO COPY IS TODAY'S RULES, FOR GOOD. A lesson given before this existed, or to
 * a class whose teacher has chosen no rule, has none, and lessonRulesFor
 * answers TODAY_RULES itself, the same object every time.
 *
 * NOBODY READS A CLASS'S LIVE CHOICE TO MARK WORK. The one reader of the
 * settings is lessonRulesInForce, asked by the server's writer
 * (lessonRulesStore.mjs) when a lesson is given.
 *
 * A LESSON WITH A TEST HAS NO COPY, and one that reached it is not read: a
 * secure Test, its Corrections and its Retest keep their own rules (part 2).
 *
 * Each rule is acted on by the step that adds it (steps 3, 4 and 5 of the plan),
 * behind that step's own switch. Until then the copy is written and read, and
 * changes nothing. Pure: no Firebase, no clock.
 */
import { lessonRulesOn } from './teachingSettingsSwitch.mjs';
import { isTestCycleAssignment } from './testCyclePolicy.mjs';

export const LESSON_RULES_FIELD = 'lessonRules';
export const LESSON_RULES_VERSION = 1;

const between = (min, max) => (value) => Number.isInteger(value) && value >= min && value <= max;
const oneOf = (...values) => (value) => values.includes(value);
/** id, the row of the design's table A, today's value, and what is allowed. */
const rule = (id, inventory, today, allows) => Object.freeze({ id, inventory, today, allows });

export const LESSON_RULES_LIST = Object.freeze([
  rule('latePointsEachDay', 'S3', 0, between(0, 100)),
  rule('lateLowestCredit', 'S4', 0, between(0, 100)),
  rule('lateDaysCounted', 'S5', 'school', oneOf('school', 'calendar')),
  rule('latePassDoes', 'S9', 'reopen', oneOf('reopen', 'fullCredit', 'both')),
  rule('latePassHours', 'S10', 24, oneOf(24, 48, 72)),
  // Step 3: rules the code already had (classRules.mjs acts on them).
  rule('recoveryOffered', 'S50', true, oneOf(true, false)),
  rule('recoveryWarmupMost', 'S51', 85, between(50, 100)),
  rule('recoveryExitTicketMost', 'S51', 90, between(50, 100)),
  rule('classworkPracticeTries', 'S30', 'three', oneOf('three', 'unlimited')),
  rule('latePassSections', 'S11', 'both', oneOf('both', 'classwork', 'practice')),
]);

/** Today's rules: what every lesson without a copy has. */
export const TODAY_RULES = Object.freeze(Object.fromEntries(LESSON_RULES_LIST.map(({ id, today }) => [id, today])));

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const said = (values, { id, allows }) => (isObject(values) && Object.hasOwn(values, id) && allows(values[id]) ? values[id] : undefined);

/** Values over today's rules, the first that speaks winning. TODAY_RULES itself when none differs. */
const combined = (...levels) => {
  const rules = Object.fromEntries(LESSON_RULES_LIST.map((entry) => [
    entry.id, levels.map((values) => said(values, entry)).find((value) => value !== undefined) ?? entry.today,
  ]));
  return LESSON_RULES_LIST.some(({ id, today }) => rules[id] !== today) ? Object.freeze(rules) : TODAY_RULES;
};

/** The rules a class has now: its own choices, then its teacher's for all their classes, then today's. Only for a lesson being given. */
export const lessonRulesInForce = ({ classValues = null, teacherValues = null } = {}) => combined(classValues, teacherValues);

/** Does this lesson hold a Test? It then keeps today's rules, whatever its class has chosen. */
export const lessonKeepsTodaysRules = (assignment) => isTestCycleAssignment(assignment)
  || (Array.isArray(assignment?.sections) && assignment.sections.some((section) => String(section?.role || '').trim().toLowerCase() === 'test'));

/** The copy as it is stored for one class, or null. */
export const storedLessonRules = (assignment, classId) => {
  const held = assignment?.[LESSON_RULES_FIELD]?.byClassId;
  const copy = classId && isObject(held) ? held[classId] : null;
  return isObject(copy) && copy.version === LESSON_RULES_VERSION && isObject(copy.rules) ? copy : null;
};

/** THE ONE READER: the rules this lesson was given to this class with. */
export const lessonRulesFor = (assignment, classId) => {
  if (!lessonRulesOn()) return TODAY_RULES;
  const copy = storedLessonRules(assignment, classId);
  return copy && !lessonKeepsTodaysRules(assignment) ? combined(copy.rules) : TODAY_RULES;
};
