// THE RESTROOM PASS'S DISTRICT SETTING: settings.restroomPass, its platform
// defaults and its check (docs/plans/2026-12-16-restroom-pass-district-design.md,
// section 6.2; #775 section 11.2).
//
// Its own module, importing nothing, so that the district profile
// (districtProfile.mjs) can check the setting without loading the pass's
// timer, calendar or words (./restroomPass.mjs, which re-exports all of this).
// Pure and shared.

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isWhole = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;

/** The class periods a no-pass period may name: classSchedule.mjs's CLASS_PERIODS, restated (a test holds them equal). */
export const RESTROOM_PASS_PERIODS = Object.freeze(Array.from({ length: 8 }, (_, index) => `Period ${index + 1}`));

/**
 * The district's setting, settings.restroomPass, as the platform ships it. The
 * profile's own default for the setting is null ("this district stores none"),
 * which reads as exactly these values. They restrict nothing: a district
 * writes only what it overrides (#775 section 11.2; design 6.2).
 */
export const RESTROOM_PASS_SETTINGS_DEFAULTS = Object.freeze({
  // Which schools have the pass: a list of school ids, or 'all'. None as shipped (design 6.3).
  schoolsOn: Object.freeze([]),
  // How long pass records are kept (design 8.1): this school year, deleted on deleteOn (month-day) after it;
  // or, as a district's contract says, a number of days after each pass started.
  keepRecords: Object.freeze({ mode: 'schoolYear', deleteOn: '07-01' }),
  noPassStartMinutes: 0,
  noPassEndMinutes: 0,
  noPassPeriods: Object.freeze([]),
  weeklyLimitDefault: null,
  weeklyLimitAllowed: true,
  passTiersAllowed: false,
  maxOutAtOnceDefault: 1,
  reminderMinutes: 5,
  longAbsenceMinutes: 10,
});

export const RESTROOM_PASS_BOUNDS = Object.freeze({
  noPassMinutes: Object.freeze([0, 60]),
  weeklyLimit: Object.freeze([1, 10]),
  maxOutAtOnce: Object.freeze([1, 5]),
  reminderMinutes: Object.freeze([3, 10]),
  longAbsenceMinutes: Object.freeze([8, 20]),
  keepDays: Object.freeze([1, 365]),
});

const SCHOOL_ID = /^sch-[a-z0-9]{12}$/;
const MONTH_DAY = /^(\d{2})-(\d{2})$/;
const SETTING_KEYS = new Set(Object.keys(RESTROOM_PASS_SETTINGS_DEFAULTS));

export const validMonthDay = (value) => {
  const match = MONTH_DAY.exec(String(value ?? ''));
  if (!match) return false;
  const month = Number(match[1]);
  const day = Number(match[2]);
  // Checked against a leap year, so 02-29 is a real date; a year without it reads 03-01 (retentionCutoffMs).
  return month >= 1 && month <= 12 && day >= 1 && day <= new Date(Date.UTC(2028, month, 0)).getUTCDate();
};

/** Everything wrong with a district's settings.restroomPass, as sentences; [] when it can be used. null is "none stored". */
export const restroomPassSettingsProblems = (value) => {
  if (value === null) return [];
  if (!isRecord(value)) return ['settings.restroomPass must be an object, or null for a district that stores none.'];
  const problems = [];
  const say = (message) => problems.push(`settings.restroomPass: ${message}`);
  Object.keys(value).filter((key) => !SETTING_KEYS.has(key)).sort().forEach((key) => say(`unknown field "${key}".`));
  const has = (key) => Object.hasOwn(value, key);
  if (has('schoolsOn')) {
    const schools = value.schoolsOn;
    if (schools !== 'all' && !(Array.isArray(schools) && schools.every((id) => typeof id === 'string' && SCHOOL_ID.test(id)))) {
      say('schoolsOn must be "all" or a list of school ids (sch- and 12 letters or digits).');
    } else if (Array.isArray(schools) && new Set(schools).size !== schools.length) say('schoolsOn names a school twice.');
  }
  if (has('keepRecords')) {
    const keep = value.keepRecords;
    if (!isRecord(keep)) say('keepRecords must be { mode: "schoolYear", deleteOn: "MM-DD" } or { mode: "days", days }.');
    else if (keep.mode === 'schoolYear') {
      if (!validMonthDay(keep.deleteOn) || Object.keys(keep).some((key) => !['mode', 'deleteOn'].includes(key))) say('keepRecords in schoolYear mode is { mode, deleteOn: "MM-DD" }, a real day of the year.');
    } else if (keep.mode === 'days') {
      const [low, high] = RESTROOM_PASS_BOUNDS.keepDays;
      if (!isWhole(keep.days, low, high) || Object.keys(keep).some((key) => !['mode', 'days'].includes(key))) say(`keepRecords in days mode is { mode, days }, a whole number from ${low} to ${high}.`);
    } else say('keepRecords.mode must be "schoolYear" or "days".');
  }
  const [lowMinutes, highMinutes] = RESTROOM_PASS_BOUNDS.noPassMinutes;
  ['noPassStartMinutes', 'noPassEndMinutes'].filter(has).forEach((key) => {
    if (!isWhole(value[key], lowMinutes, highMinutes)) say(`${key} must be a whole number from ${lowMinutes} to ${highMinutes}.`);
  });
  if (has('noPassPeriods') && !(Array.isArray(value.noPassPeriods) && value.noPassPeriods.every((period) => RESTROOM_PASS_PERIODS.includes(period)) && new Set(value.noPassPeriods).size === value.noPassPeriods.length)) {
    say(`noPassPeriods must be a list of class periods without repeats (${RESTROOM_PASS_PERIODS[0]} to ${RESTROOM_PASS_PERIODS[RESTROOM_PASS_PERIODS.length - 1]}).`);
  }
  if (has('weeklyLimitDefault') && value.weeklyLimitDefault !== null && !isWhole(value.weeklyLimitDefault, ...RESTROOM_PASS_BOUNDS.weeklyLimit)) {
    say(`weeklyLimitDefault must be null or a whole number from ${RESTROOM_PASS_BOUNDS.weeklyLimit.join(' to ')}.`);
  }
  ['weeklyLimitAllowed', 'passTiersAllowed'].filter(has).forEach((key) => { if (typeof value[key] !== 'boolean') say(`${key} must be true or false.`); });
  if (has('weeklyLimitDefault') && value.weeklyLimitDefault !== null && value.weeklyLimitAllowed === false) say('weeklyLimitDefault is set but weeklyLimitAllowed is false.');
  [['maxOutAtOnceDefault', 'maxOutAtOnce'], ['reminderMinutes', 'reminderMinutes'], ['longAbsenceMinutes', 'longAbsenceMinutes']].filter(([key]) => has(key)).forEach(([key, bound]) => {
    const [low, high] = RESTROOM_PASS_BOUNDS[bound];
    if (!isWhole(value[key], low, high)) say(`${key} must be a whole number from ${low} to ${high}.`);
  });
  const reminder = has('reminderMinutes') ? value.reminderMinutes : RESTROOM_PASS_SETTINGS_DEFAULTS.reminderMinutes;
  const longer = has('longAbsenceMinutes') ? value.longAbsenceMinutes : RESTROOM_PASS_SETTINGS_DEFAULTS.longAbsenceMinutes;
  if (Number.isInteger(reminder) && Number.isInteger(longer) && longer <= reminder) say('longAbsenceMinutes must be longer than reminderMinutes.');
  return problems;
};

/** The district's setting in force: what it stores over the platform's defaults. Throws on a setting with problems. */
export const restroomPassSettings = (value = null) => {
  const problems = restroomPassSettingsProblems(value);
  if (problems.length) throw new Error(problems.join(' '));
  return Object.freeze({ ...RESTROOM_PASS_SETTINGS_DEFAULTS, ...value });
};
