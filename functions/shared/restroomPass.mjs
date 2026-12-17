// THE RESTROOM PASS: ITS RULES, AS PURE FUNCTIONS
// (docs/plans/2026-12-16-restroom-pass-district-design.md, approved by the owner
// on 2026-12-17; build step 1; #775's design, docs/plans/2026-12-10-restroom-pass-design.md,
// for the timer, the words and the tiers).
//
// NOTHING HERE READS OR WRITES A DATABASE, and nothing loads this module yet:
// no function, no screen. The server's pass functions (step 2) and the pass's
// own later-loaded screens (steps 3 and 4) will import it. Pure and shared: no
// Firestore, no React, no Node built-ins.
//
// What is here:
//   - whether the pass may be used at all (restroomPassAvailable: the switch, and
//     a district that is known rather than assumed: design 4.1), and for one
//     class (restroomPassOnForClass: design 6.1);
//   - the district's setting, settings.restroomPass, with its problems check,
//     and one class's choices within it;
//   - the timer: the open window of a class period, from the bell schedule the
//     platform already has (#775 section 10);
//   - every sentence a student reads, each ending with the in-person line
//     (#775 R1);
//   - the weekly count and the pass tiers (#775 sections 19 and 20.6);
//   - how long records are kept (design 8.1);
//   - the district administrator's counts, in fixed four-week blocks, with the
//     small-number rules (design 7.4).

import { CLASS_PERIODS, periodWindow, resolveScheduleDayType } from './classSchedule.mjs';
import { SCHOOL_YEAR_2026_27 } from './schoolYearCalendar.mjs';
import {
  RESTROOM_PASS_BOUNDS, RESTROOM_PASS_SETTINGS_DEFAULTS, restroomPassSettings, restroomPassSettingsProblems, validMonthDay,
} from './restroomPassSettings.mjs';

export const RESTROOM_PASS_FEATURE = 'restroomPass';

/** The line every student screen ends with (#775 R1): the platform is never the only way out. */
export const IN_PERSON_LINE = 'You can always ask your teacher in person.';

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isWhole = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
const DAY_MS = 86400000;
const MINUTE_MS = 60000;

/* ------------------------------------------------------------ availability */

/**
 * Whether the pass may be used in a district at all (design 4.1 and 6.1, levels
 * 1 and 2): its switch is on, and every record it writes will carry the right
 * district. The district writer adds nothing while `stampNewWrites` is off,
 * and reads the current district for a sign-in that names none unless
 * `claimRequired` is on (districtTenancy.mjs, callerDistrictId and
 * accountDistrictId). So all three must be on. `missing` names what is not, for
 * the readiness report.
 */
export const restroomPassAvailable = ({ features = {}, tenancy = {} } = {}) => {
  const missing = [];
  if (features?.[RESTROOM_PASS_FEATURE] !== true) missing.push('features.restroomPass');
  if (tenancy?.stampNewWrites !== true) missing.push('DISTRICT_TENANCY.stampNewWrites');
  if (tenancy?.claimRequired !== true) missing.push('DISTRICT_TENANCY.claimRequired');
  return Object.freeze({ available: missing.length === 0, missing: Object.freeze(missing) });
};

/* ---------------------------------------------------------- the district's setting */

// The setting itself, its defaults and its check live in ./restroomPassSettings.mjs, which imports nothing, so
// the district profile can check the setting without loading the timer, the calendar or anything else here.
export {
  RESTROOM_PASS_BOUNDS, RESTROOM_PASS_PERIODS, RESTROOM_PASS_SETTINGS_DEFAULTS, restroomPassSettings, restroomPassSettingsProblems, validMonthDay,
} from './restroomPassSettings.mjs';

/** Whether a school has the pass under the district's setting (design 6.3): a class with no school is on only under 'all'. */
export const schoolHasRestroomPass = (settings, school) => {
  const schoolsOn = restroomPassSettings(settings).schoolsOn;
  if (schoolsOn === 'all') return true;
  return typeof school === 'string' && school !== '' && schoolsOn.includes(school);
};

/* ----------------------------------------------------------------- one class */

const CLASS_POLICY_KEYS = new Set(['enabled', 'weeklyLimit', 'maxOutAtOnce', 'reminderMinutes', 'longAbsenceMinutes', 'nudgeWaiting', 'passTiers', 'today']);
const TODAY_MODES = Object.freeze(['closed', 'openNow', 'times']);
const CLOCK = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Everything wrong with one class's choices (restroomPassClassPolicies/{classId}, design 4.2), against the
 * district's setting: a teacher chooses within the district's bounds and never outside them (#775 11.2).
 */
export const classPolicyProblems = (classPolicy, districtSetting = null) => {
  if (classPolicy === null || classPolicy === undefined) return [];
  if (!isRecord(classPolicy)) return ['A class\'s pass settings are an object.'];
  const district = restroomPassSettings(districtSetting);
  const problems = [];
  const say = (message) => problems.push(message);
  const has = (key) => Object.hasOwn(classPolicy, key);
  Object.keys(classPolicy).filter((key) => !CLASS_POLICY_KEYS.has(key)).sort().forEach((key) => say(`Unknown class setting "${key}".`));
  ['enabled', 'nudgeWaiting', 'passTiers'].filter(has).forEach((key) => { if (typeof classPolicy[key] !== 'boolean') say(`${key} must be true or false.`); });
  if (has('weeklyLimit') && classPolicy.weeklyLimit !== null) {
    if (!district.weeklyLimitAllowed) say('The district does not allow a weekly limit.');
    else if (!isWhole(classPolicy.weeklyLimit, ...RESTROOM_PASS_BOUNDS.weeklyLimit)) say(`weeklyLimit must be null or a whole number from ${RESTROOM_PASS_BOUNDS.weeklyLimit.join(' to ')}.`);
  }
  if (classPolicy.passTiers === true) {
    if (!district.passTiersAllowed) say('The district does not allow pass tiers.');
    if (has('weeklyLimit') && classPolicy.weeklyLimit !== null) say('With pass tiers on, the weekly limit is not used: weeklyLimit must be null (#775 19.8).');
  }
  [['maxOutAtOnce', 'maxOutAtOnce'], ['reminderMinutes', 'reminderMinutes'], ['longAbsenceMinutes', 'longAbsenceMinutes']].filter(([key]) => has(key)).forEach(([key, bound]) => {
    const [low, high] = RESTROOM_PASS_BOUNDS[bound];
    if (!isWhole(classPolicy[key], low, high)) say(`${key} must be a whole number from ${low} to ${high}.`);
  });
  if (has('today') && classPolicy.today !== null) {
    const today = classPolicy.today;
    if (!isRecord(today) || !DATE_KEY.test(String(today.dateKey)) || !CLASS_PERIODS.includes(today.period) || !TODAY_MODES.includes(today.mode)) {
      say('today must be { dateKey, period, mode } with mode closed, openNow or times.');
    } else if (today.mode === 'times' && !(CLOCK.test(String(today.start)) && CLOCK.test(String(today.end)) && today.start < today.end)) {
      say('today in times mode needs a start and an end, as 10:05, the start first.');
    } else if (today.mode === 'openNow' && !Number.isFinite(today.atMs)) say('today in openNow mode needs the moment it was chosen (atMs).');
  }
  return problems;
};

/** The values in force for one class: the district's setting, then the teacher's choices within it (#775 11.2). */
export const resolveRestroomPassPolicy = ({ settings = null, classPolicy = null } = {}) => {
  const district = restroomPassSettings(settings);
  const problems = classPolicyProblems(classPolicy, settings);
  if (problems.length) throw new Error(problems.join(' '));
  const own = classPolicy || {};
  const pick = (key, fallback) => (Object.hasOwn(own, key) ? own[key] : fallback);
  const passTiers = district.passTiersAllowed && own.passTiers === true;
  return Object.freeze({
    enabled: own.enabled === true,
    noPassStartMinutes: district.noPassStartMinutes,
    noPassEndMinutes: district.noPassEndMinutes,
    noPassPeriods: district.noPassPeriods,
    passTiers,
    weeklyLimit: passTiers || !district.weeklyLimitAllowed ? null : pick('weeklyLimit', district.weeklyLimitDefault),
    maxOutAtOnce: pick('maxOutAtOnce', district.maxOutAtOnceDefault),
    reminderMinutes: pick('reminderMinutes', district.reminderMinutes),
    longAbsenceMinutes: pick('longAbsenceMinutes', district.longAbsenceMinutes),
    nudgeWaiting: own.nudgeWaiting === true,
    today: own.today ?? null,
  });
};

/**
 * Whether a class can use the pass (design 6.1, levels 1 to 4): the pass is available in the district, the
 * class's school is on, and its teacher turned it on. Level 5 (whether a browser may ask at all) is the
 * build's, not a district's. Every function and screen asks this, never the levels one by one.
 */
export const restroomPassOnForClass = ({ features = {}, tenancy = {}, settings = null, classRecord = null, classPolicy = null } = {}) => {
  if (!restroomPassAvailable({ features, tenancy }).available) return false;
  if (!isRecord(classRecord)) return false;
  if (!schoolHasRestroomPass(settings, classRecord.school)) return false;
  if (classPolicyProblems(classPolicy, settings).length) return false;
  return isRecord(classPolicy) && classPolicy.enabled === true;
};

/* ------------------------------------------------------------------ the timer */

const zonedParts = (ms, timeZone) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: timeZone || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(ms)).map((part) => [part.type, part.value]));
  return { dateKey: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour), minute: Number(parts.minute) };
};

/** The calendar date (YYYY-MM-DD) of a moment in a time zone. */
export const zonedDateKey = (ms, timeZone) => zonedParts(ms, timeZone).dateKey;

/** The moment a wall-clock time happens on a date in a time zone (DST-safe: checked against the zone's own clock). */
export const zonedMoment = (dateKey, clock, timeZone) => {
  const [year, month, day] = String(dateKey).split('-').map(Number);
  const [hour, minute] = String(clock).split(':').map(Number);
  const wanted = Date.UTC(year, month - 1, day, hour, minute);
  let guess = wanted;
  for (let step = 0; step < 3; step += 1) {
    const seen = zonedParts(guess, timeZone);
    const [seenYear, seenMonth, seenDay] = seen.dateKey.split('-').map(Number);
    const shown = Date.UTC(seenYear, seenMonth - 1, seenDay, seen.hour, seen.minute);
    if (shown === wanted) return guess;
    guess += wanted - shown;
  }
  return guess;
};

/**
 * Where a class period stands for the pass at a moment (#775 section 10), from the bell schedule the platform
 * already has (classSchedule.mjs's periodWindow, which is resolvePeriodWindow), the policy in force, and the teacher's "today is different".
 *
 * state:
 *   notInSession  the class does not meet now (S1)
 *   timesUnknown  today's A/B day is not chosen yet: the timer is off, the teacher decides each request (S21)
 *   noPassPeriod  a lunch period (S4)
 *   closedToday   the teacher closed passes for today (S19)
 *   tooShort      the period is shorter than the two no-pass stretches together (S5)
 *   beforeOpen    the first no-pass minutes (S2): students may get in line (#775 20.2)
 *   open          passes are open (S6, S7)
 *   afterClose    the last no-pass minutes (S3)
 */
export const passWindow = ({ schedule, period, nowValue = Date.now(), timeZone = null, policy, calendars = [SCHOOL_YEAR_2026_27] } = {}) => {
  const resolved = policy || resolveRestroomPassPolicy();
  if (resolved.noPassPeriods.includes(period)) return Object.freeze({ state: 'noPassPeriod' });
  const todayKey = zonedDateKey(nowValue, timeZone);
  // A weekend, or a day a school calendar that covers it says is closed: no class meets (#775 10.2).
  if (isWeekendKey(todayKey) || calendarSaysClosed(todayKey, calendars)) return Object.freeze({ state: 'notInSession' });
  const today = resolved.today && resolved.today.dateKey === todayKey && resolved.today.period === period ? resolved.today : null;
  if (today?.mode === 'closed') return Object.freeze({ state: 'closedToday' });
  let window;
  if (today?.mode === 'times') {
    window = { startMs: zonedMoment(todayKey, today.start, timeZone), endMs: zonedMoment(todayKey, today.end, timeZone) };
  } else {
    window = periodWindow({ schedule, period, nowValue, timeZone });
    if (!window) {
      const dayType = resolveScheduleDayType(schedule, nowValue, timeZone);
      const hasModified = Boolean(schedule?.modifiedSchedules?.[todayKey]?.periods);
      // A school weekday whose A/B type nobody has chosen yet: the bell times are not known, so the timer turns
      // off rather than locking a student out (#775 10.4).
      if (!dayType?.dayType && !hasModified && dayType?.source === 'manualRequired') return Object.freeze({ state: 'timesUnknown' });
      return Object.freeze({ state: 'notInSession' });
    }
  }
  if (nowValue < window.startMs || nowValue >= window.endMs) return Object.freeze({ state: 'notInSession' });
  let opensAtMs = window.startMs + resolved.noPassStartMinutes * MINUTE_MS;
  const closesAtMs = window.endMs - resolved.noPassEndMinutes * MINUTE_MS;
  if (today?.mode === 'openNow' && Number.isFinite(today.atMs)) opensAtMs = Math.min(opensAtMs, today.atMs);
  if (closesAtMs <= opensAtMs) return Object.freeze({ state: 'tooShort', endMs: window.endMs });
  const state = nowValue < opensAtMs ? 'beforeOpen' : nowValue < closesAtMs ? 'open' : 'afterClose';
  return Object.freeze({ state, opensAtMs, closesAtMs, endMs: window.endMs });
};

const isWeekendKey = (key) => [0, 6].includes(new Date(`${key}T00:00:00Z`).getUTCDay());
const calendarSaysClosed = (key, calendars) => calendars.some((calendar) => (
  key >= calendar.startDate && key <= calendar.endDate && closedDays(calendar).has(key)
));

/* ---------------------------------------------------------------- the words */

/**
 * What the student reads in each state (#775 section 4, 19.7 and 20), with the
 * values a screen fills in. Every state ends with IN_PERSON_LINE and every state
 * the student could need it in offers Emergency (#775 R1). No word here says
 * "denied", and nothing says why a marked student goes at once (#775 S15).
 */
const STUDENT_WORDS = Object.freeze({
  S1: { title: 'Class is not in session.', lines: ['Passes work during your class period.'], buttons: ['Emergency'] },
  S2: { title: 'Passes open in {minutes} min.', lines: ['No passes in the first {startMinutes} minutes of class. You can get in line now.'], buttons: ['Get in line', 'Emergency'] },
  S3: { title: 'Passes are closed for the rest of class.', lines: ['No passes in the last {endMinutes} minutes. Class ends in {minutesLeft} min.'], buttons: ['Emergency'] },
  S4: { title: 'No passes this period.', lines: ['This is a lunch period. Please go at lunch.'], buttons: ['Emergency'] },
  S5: { title: 'No passes this period.', lines: ['Class is short today.'], buttons: ['Emergency'] },
  S6: { title: 'Passes are open.', lines: ['No one is waiting.'], buttons: ['Ask to go', 'Emergency'] },
  S7: { title: 'Passes are open.', lines: ['{waiting} people are waiting. You would be number {place}.'], buttons: ['Ask to go', 'Emergency'] },
  S8: { title: 'You are number {place} in line.', lines: ['Stay in your seat until this says "Go now".'], buttons: ['Leave the line', 'Emergency'] },
  S9: { title: 'You are next.', lines: ['Stay in your seat until this says "Go now".'], buttons: ['Leave the line', 'Emergency'] },
  S10: { title: 'Go now.', lines: ['Your pass started at {startedAt}. Come straight back.', 'Press "I\'m back" when you sit down.'], buttons: ['I\'m back'] },
  S11: { title: 'Welcome back.', lines: ['Your teacher will clear your pass.'], buttons: [] },
  S12: { title: 'Not right now.', lines: ['Your teacher will tell you when. You are still in line.'], buttons: ['Leave the line', 'Emergency'] },
  S13: { title: 'You have used your {limit} passes this week.', lines: ['New passes start {nextDay}. If you need to go, ask your teacher.'], buttons: ['Emergency'] },
  S16: { title: 'Emergency?', lines: ['You can go now. Your teacher will be told right away.'], buttons: ['Go now', 'Cancel'] },
  S17: { title: 'Go now.', lines: ['Your teacher has been told. Press "I\'m back" when you sit down.'], buttons: ['I\'m back'] },
  S18: { title: 'Class is over.', lines: ['Your request was closed.'], buttons: [] },
  S19: { title: 'No passes on MathMaster today.', lines: ['Ask your teacher.'], buttons: ['Emergency'] },
  S20: { title: 'The pass button is not working right now.', lines: ['Ask your teacher in person.'], buttons: [] },
  S21: { title: 'Passes are open.', lines: ['Your teacher decides each request today.'], buttons: ['Ask to go', 'Emergency'] },
  S22: { title: 'Which pass?', lines: ['{choices}'], buttons: ['Use {higher}', 'Use {lower}', 'Cancel'] },
  S23: { title: 'You have no passes right now.', lines: ['Your next pass comes {nextDay}. If you need to go, ask your teacher.'], buttons: ['Emergency'] },
  S24: { title: 'You have used your pass for this week.', lines: ['You can use your {tier} pass next week. If you need to go, ask your teacher.'], buttons: ['Emergency'] },
  S25: { title: 'You are number {place} in line.', lines: ['The first {startMinutes} minutes of class are not over yet. Passes open in {minutes} min.', 'Stay in your seat until this says "Go now".'], buttons: ['Leave the line', 'Emergency'] },
  S26: { title: 'Your pass is closed.', lines: [], buttons: [] },
  S27: { title: 'Passes are closed for the rest of class.', lines: ['Your request was closed and your pass was not used. If you need to go, ask your teacher.'], buttons: ['Emergency'] },
});
export const STUDENT_STATES = Object.freeze(Object.keys(STUDENT_WORDS));

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (whole, name) => {
  if (!Object.hasOwn(values, name)) throw new Error(`The words need a value for {${name}}.`);
  return String(values[name]);
});

/** The words of one student state, filled in, ending with the in-person line. */
export const studentPassWords = (state, values = {}) => {
  const words = STUDENT_WORDS[state];
  if (!words) throw new Error(`Unknown student pass state "${state}".`);
  return Object.freeze({
    state,
    title: fill(words.title, values),
    lines: Object.freeze([...words.lines.map((line) => fill(line, values)), IN_PERSON_LINE]),
    buttons: Object.freeze(words.buttons.map((button) => fill(button, values))),
  });
};

/** The state a window's answer shows a student who is not in line (S1 to S7, S19, S21). */
export const studentStateForWindow = (window, { waiting = 0 } = {}) => {
  switch (window?.state) {
    case 'notInSession': return 'S1';
    case 'beforeOpen': return 'S2';
    case 'afterClose': return 'S3';
    case 'noPassPeriod': return 'S4';
    case 'tooShort': return 'S5';
    case 'closedToday': return 'S19';
    case 'timesUnknown': return 'S21';
    case 'open': return waiting > 0 ? 'S7' : 'S6';
    default: return 'S20';
  }
};

/* ------------------------------------------------------- weeks, limits, tiers */

const keyToUtc = (key) => {
  const [year, month, day] = String(key).split('-').map(Number);
  return Date.UTC(year, month - 1, day);
};
const utcToKey = (ms) => new Date(ms).toISOString().slice(0, 10);

/** The week a moment falls in, as the date of its Monday in the district's time zone (#775 Q4, 19.6). */
export const passWeekKey = (nowValue, timeZone) => {
  const day = keyToUtc(zonedDateKey(nowValue, timeZone));
  const weekday = (new Date(day).getUTCDay() + 6) % 7; // Monday 0 .. Sunday 6
  return utcToKey(day - weekday * DAY_MS);
};
export const nextWeekKey = (weekKey) => utcToKey(keyToUtc(weekKey) + 7 * DAY_MS);

const closedDays = (calendar) => {
  const closed = new Set();
  [...(calendar.breaks || []).map((entry) => [entry.start, entry.end ?? entry.start]), ...(calendar.nonInstructionDays || []).map((day) => [day, day])]
    .forEach(([start, end]) => { for (let time = keyToUtc(start); time <= keyToUtc(end); time += DAY_MS) closed.add(utcToKey(time)); });
  return closed;
};

/**
 * Whether a week (its Monday's key) is a school week (#775 19.6): it has at least one day students attend,
 * inside a school year's first and last day, not a weekend, a break, a holiday or a staff day. A week outside
 * every calendar given is not one, so a summer, or a year whose calendar is not in yet, gives nothing.
 */
export const isSchoolWeek = (weekKey, calendars = [SCHOOL_YEAR_2026_27]) => {
  const monday = keyToUtc(weekKey);
  return calendars.some((calendar) => {
    const closed = closedDays(calendar);
    for (let offset = 0; offset < 5; offset += 1) {
      const key = utcToKey(monday + offset * DAY_MS);
      if (key >= calendar.startDate && key <= calendar.endDate && !closed.has(key)) return true;
    }
    return false;
  });
};

/** Whether a calendar covers a week at all: the teacher's panel says so when none does (#775 19.6). */
export const calendarCoversWeek = (weekKey, calendars = [SCHOOL_YEAR_2026_27]) => {
  const sunday = utcToKey(keyToUtc(weekKey) + 6 * DAY_MS);
  return calendars.some((calendar) => sunday >= calendar.startDate && weekKey <= calendar.endDate);
};

/** Whether a student has reached a plain weekly limit (#775 decision 4). No limit, or a marked student, never reaches one. */
export const weeklyLimitReached = ({ usedThisWeek = 0, weeklyLimit = null, noLimits = false } = {}) => (
  !noLimits && weeklyLimit !== null && usedThisWeek >= weeklyLimit
);

export const PASS_TIERS = Object.freeze(['bronze', 'silver', 'gold']);
export const MAX_PASSES_HELD = 2;
const tierRank = (tier) => PASS_TIERS.indexOf(tier);

/** A student's pass standing when they start (#775 19.4, decision 19): one Bronze pass in a school week, none otherwise. */
export const initialPassStatus = (weekKey, calendars = [SCHOOL_YEAR_2026_27]) => Object.freeze({
  weekKey,
  passes: Object.freeze(isSchoolWeek(weekKey, calendars) ? ['bronze'] : []),
  usedTiersThisWeek: Object.freeze([]),
  noUpgradeThisWeek: false,
});

/**
 * The weekly step (#775 19.4), run forward from the week a status was last settled to `toWeekKey`. At the
 * end of each school week: if no pass was used and nothing barred it (an Emergency, a pause), the lowest pass
 * moves up one tier. At the start of each school week: a student holding fewer than 2 passes gets a Bronze. A
 * week with no school day gives nothing and changes nothing. Pure: the status given is not changed.
 */
export const settlePassWeeks = (status, toWeekKey, calendars = [SCHOOL_YEAR_2026_27]) => {
  let week = status.weekKey;
  let passes = [...status.passes];
  let used = [...status.usedTiersThisWeek];
  let noUpgrade = status.noUpgradeThisWeek === true;
  if (week > toWeekKey) throw new Error('A pass status cannot be settled backwards.');
  while (week < toWeekKey) {
    if (isSchoolWeek(week, calendars) && used.length === 0 && !noUpgrade && passes.length) {
      const lowest = passes.reduce((low, tier, index) => (tierRank(tier) < tierRank(passes[low]) ? index : low), 0);
      if (tierRank(passes[lowest]) < tierRank('gold')) passes[lowest] = PASS_TIERS[tierRank(passes[lowest]) + 1];
    }
    week = nextWeekKey(week);
    used = [];
    noUpgrade = false;
    if (isSchoolWeek(week, calendars) && passes.length < MAX_PASSES_HELD) passes.push('bronze');
  }
  passes.sort((left, right) => tierRank(right) - tierRank(left));
  return Object.freeze({ weekKey: week, passes: Object.freeze(passes), usedTiersThisWeek: Object.freeze(used), noUpgradeThisWeek: noUpgrade });
};

/**
 * Whether a student may use a pass of this tier now (#775 19.2): they must hold it; Bronze and Silver allow
 * one a week between them; Gold may be used even after the week's pass.
 */
export const mayUsePass = (status, tier) => {
  if (!PASS_TIERS.includes(tier)) return Object.freeze({ ok: false, reason: 'unknownTier' });
  if (!status.passes.includes(tier)) return Object.freeze({ ok: false, reason: 'notHeld' });
  if (tier !== 'gold' && status.usedTiersThisWeek.some((used) => used !== 'gold')) return Object.freeze({ ok: false, reason: 'weeklyPassUsed' });
  return Object.freeze({ ok: true, reason: null });
};

/** A status with a pass spent, on Approve only (#775 20.6). */
export const spendPass = (status, tier) => {
  const check = mayUsePass(status, tier);
  if (!check.ok) throw new Error(`That pass cannot be used: ${check.reason}.`);
  const passes = [...status.passes];
  passes.splice(passes.indexOf(tier), 1);
  return Object.freeze({ ...status, passes: Object.freeze(passes), usedTiersThisWeek: Object.freeze([...status.usedTiersThisWeek, tier]) });
};

/**
 * The line's order (#775 19.5): a higher pass first, then the order students asked; two at the same moment
 * keep the order the server gave them (`sequence`). Without tiers every entry has none and the order is the
 * order of asking.
 */
export const passLineOrder = (entries) => [...entries].sort((left, right) => (
  (tierRank(right.tier ?? 'bronze') - tierRank(left.tier ?? 'bronze'))
  || (left.requestedAtMs - right.requestedAtMs)
  || (left.sequence - right.sequence)
));

/* ---------------------------------------------------------------- retention */

const yearOfKey = (key) => Number(String(key).slice(0, 4));

/** The moment a month-day starts in a year, in the district's zone; a 02-29 in a year without it is 03-01. */
const monthDayStartMs = (year, monthDay, timeZone) => {
  const [month, day] = monthDay.split('-').map(Number);
  const real = new Date(Date.UTC(year, month - 1, day));
  return zonedMoment(utcToKey(real.getTime()), '00:00', timeZone);
};

/**
 * The cut-off for deleting pass records tonight (design 8.1): every pass that started before it is deleted.
 * In schoolYear mode, the most recent `deleteOn` that has passed, in the district's zone (the school year runs
 * from one to the next). In days mode, `days` days before now. Worked out each night from that night's
 * setting: nothing about retention is stored on a record (the audit's F13).
 */
export const retentionCutoffMs = ({ keepRecords = RESTROOM_PASS_SETTINGS_DEFAULTS.keepRecords, nowValue = Date.now(), timeZone = 'UTC' } = {}) => {
  const problems = restroomPassSettingsProblems({ keepRecords });
  if (problems.length) throw new Error(problems.join(' '));
  if (keepRecords.mode === 'days') return nowValue - keepRecords.days * DAY_MS;
  const year = yearOfKey(zonedDateKey(nowValue, timeZone));
  const thisYear = monthDayStartMs(year, keepRecords.deleteOn, timeZone);
  return thisYear <= nowValue ? thisYear : monthDayStartMs(year - 1, keepRecords.deleteOn, timeZone);
};

/* ------------------------------------------ the district administrator's counts */

/**
 * The small-number rules (design 7.4). The numbers are the pilot report's (functions/shared/pilotReport.mjs:
 * SMALL_GROUP, ROUND_TO, NOT_SHOWN), restated here so this module does not load the report's grading code; a
 * test holds them equal, so there is still one rule.
 */
export const COUNT_FLOORS = Object.freeze({ students: 10, classes: 3, teachers: 2, passesForTime: 10, schoolsForTotals: 3 });
export const COUNT_ROUND_TO = 5;
export const COUNT_NOT_SHOWN = 'not shown';
export const BLOCK_WEEKS = 4;

const roundCount = (count) => COUNT_ROUND_TO * Math.round(count / COUNT_ROUND_TO);

/**
 * The fixed four-week blocks of a school year (design 7.4, rule 3): from the first Monday on or after the
 * district's `deleteOn` in `startYear`, until the next `deleteOn`. The same blocks for every person.
 */
export const fourWeekBlocks = ({ deleteOn = '07-01', startYear } = {}) => {
  if (!validMonthDay(deleteOn) || !Number.isInteger(startYear)) throw new Error('fourWeekBlocks needs a deleteOn (MM-DD) and a start year.');
  const [month, day] = deleteOn.split('-').map(Number);
  const start = Date.UTC(startYear, month - 1, day);
  const end = Date.UTC(startYear + 1, month - 1, day);
  const firstMonday = start + ((8 - new Date(start).getUTCDay()) % 7) * DAY_MS;
  const blocks = [];
  for (let first = firstMonday; first + BLOCK_WEEKS * 7 * DAY_MS <= end; first += BLOCK_WEEKS * 7 * DAY_MS) {
    blocks.push(Object.freeze({ index: blocks.length + 1, startKey: utcToKey(first), endKey: utcToKey(first + (BLOCK_WEEKS * 7 - 1) * DAY_MS) }));
  }
  return Object.freeze(blocks);
};

/** Whether a block may be shown at all: it is over, and (in days mode) none of its passes has been deleted yet. */
export const blockMayBeShown = (block, { todayKey, retentionCutoffKey = null } = {}) => (
  block.endKey < todayKey && (retentionCutoffKey === null || block.startKey >= retentionCutoffKey)
);

const median = (values) => {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const meetsFloors = (passes) => (
  new Set(passes.map((pass) => pass.studentId)).size >= COUNT_FLOORS.students
  && new Set(passes.map((pass) => pass.classId)).size >= COUNT_FLOORS.classes
  && new Set(passes.map((pass) => pass.teacherEmail)).size >= COUNT_FLOORS.teachers
);

/** One cell's three figures, each checked against the floors on its own (design 7.4, rules 1, 2, 5 and 6). */
const cellFigures = (passes) => {
  const emergencies = passes.filter((pass) => pass.emergency === true);
  const timed = passes.filter((pass) => Number.isFinite(pass.outSeconds));
  return Object.freeze({
    passes: passes.length && meetsFloors(passes) ? roundCount(passes.length) : COUNT_NOT_SHOWN,
    // The floor counts the students the figure is about: students who took an emergency pass (rule 2).
    emergency: emergencies.length && meetsFloors(emergencies) ? roundCount(emergencies.length) : COUNT_NOT_SHOWN,
    usualMinutes: timed.length >= COUNT_FLOORS.passesForTime && meetsFloors(timed) ? Math.round(median(timed.map((pass) => pass.outSeconds)) / 60) : COUNT_NOT_SHOWN,
  });
};

/**
 * The district administrator's figures for one block (design 7.4). `passes` are the block's closed passes,
 * each { school, classId, teacherEmail, studentId, period, emergency, outSeconds }: the function never returns
 * them, only the figures. A "no limits apply" mark is not an input, so nothing can tell a marked student's
 * passes apart. Totals and period figures add only the schools that are shown, and are left out entirely
 * when fewer than 3 schools are shown (rules 7 and 8).
 */
export const districtBlockFigures = ({ passes = [], schools = [] } = {}) => {
  const bySchool = Object.fromEntries(schools.map((school) => [school, cellFigures(passes.filter((pass) => pass.school === school))]));
  const shown = schools.filter((school) => bySchool[school].passes !== COUNT_NOT_SHOWN);
  const result = { schools: bySchool, schoolsShown: shown.length, schoolsNotShown: schools.length - shown.length, total: null, periods: null };
  if (shown.length >= COUNT_FLOORS.schoolsForTotals) {
    const sum = (figure) => {
      const counted = shown.filter((school) => bySchool[school][figure] !== COUNT_NOT_SHOWN);
      return { value: counted.reduce((total, school) => total + bySchool[school][figure], 0), schools: counted.length };
    };
    const shownPasses = passes.filter((pass) => shown.includes(pass.school));
    const timed = shownPasses.filter((pass) => Number.isFinite(pass.outSeconds));
    result.total = Object.freeze({
      passes: sum('passes'),
      emergency: sum('emergency'),
      usualMinutes: timed.length >= COUNT_FLOORS.passesForTime && meetsFloors(timed) ? Math.round(median(timed.map((pass) => pass.outSeconds)) / 60) : COUNT_NOT_SHOWN,
    });
    result.periods = Object.freeze(Object.fromEntries(CLASS_PERIODS.map((period) => {
      const inPeriod = shownPasses.filter((pass) => pass.period === period);
      return [period, inPeriod.length && meetsFloors(inPeriod) ? roundCount(inPeriod.length) : COUNT_NOT_SHOWN];
    })));
  }
  return Object.freeze(result);
};

/** The school year so far (design 7.4, rule 3): the sum of each school's shown block figures, and how many blocks each covers. */
export const districtYearFigures = (blockResults = []) => {
  const schools = [...new Set(blockResults.flatMap((result) => Object.keys(result.schools)))];
  return Object.freeze(Object.fromEntries(schools.map((school) => {
    const shownBlocks = blockResults.map((result) => result.schools[school]).filter((cell) => cell && cell.passes !== COUNT_NOT_SHOWN);
    return [school, Object.freeze({ passes: shownBlocks.reduce((total, cell) => total + cell.passes, 0), blocks: shownBlocks.length })];
  })));
};
