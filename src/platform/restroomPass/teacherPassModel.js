/*
 * WHAT A TEACHER'S RESTROOM PASS STRIP SHOWS (docs/plans/2026-12-16-restroom-pass-district-design.md, 2.1; build
 * step 4). Pure: the same inputs give the same strip.
 *
 *   teacherStrip({ open, namesById, namesOn, nowMs })
 *
 *   open       the open passes of the teacher's classes, as the rules let the class's current teacher read them
 *              (restroomPassRequests where classId == the class and open == true): { id, classId, studentId, status,
 *              kind, sequence, approvedAt, backClaimedAt }
 *   namesById  { [studentId]: { firstName, lastName } } from the roster the teacher's screen already holds
 *   namesOn    the strip's Names switch: off for a projector, so no name is drawn anywhere on the strip
 *   nowMs      the time now
 *   closing    classes the server answers nothing for (R-CLOSE: the district's switch off, or the class turned
 *              off): only who is out is shown for them, to be marked back; never their line
 *   closingOnly every class is such a class: the strip says the pass is off
 *
 * Answers { tone, summary, out, waiting, next, title }:
 *   tone     'quiet' (nobody out, nobody waiting), 'out', 'line' (someone waiting: amber) or 'emergency' (red)
 *   summary  the strip's one line
 *   out      who is out, oldest first: { id, classId, name, startedAt, minutes, clock, emergency, backClaimed }
 *   waiting  the line, in the order students asked: { id, classId, name, notNow }
 *   title    the words for the browser tab: numbers only, never a name, whatever the Names switch says
 *
 * Loaded only by the strip's own chunk: never by a file in any first load (the closure test).
 */

const MINUTE_MS = 60_000;
const msOf = (value) => (value ? Date.parse(value) : NaN);

/** "Ada L.": a first name and a last initial (design 2.1), or "A student" when the roster has no name. */
export const shortName = (parts) => {
  const first = String(parts?.firstName ?? '').trim();
  const last = String(parts?.lastName ?? '').trim();
  if (!first && !last) return 'A student';
  if (!first) return `${last.charAt(0).toUpperCase()}.`;
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
};

/** The time out as the strip shows it: m:ss, counting up from the approval. */
export const clockOf = (startedAtMs, nowMs) => {
  const seconds = Math.max(0, Math.floor((nowMs - startedAtMs) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

export const teacherStrip = ({ open = [], namesById = {}, namesOn = true, nowMs = Date.now(), closing = [], closingOnly = false } = {}) => {
  const list = Array.isArray(open) ? open.filter((entry) => entry && entry.open !== false) : [];
  const closingSet = new Set(closing);
  const nameOf = (entry) => (namesOn ? shortName(namesById[entry.studentId]) : null);
  const out = list
    .filter((entry) => entry.status === 'out' || entry.status === 'backClaimed')
    .map((entry) => {
      const startedAt = Number.isFinite(msOf(entry.approvedAt)) ? msOf(entry.approvedAt) : nowMs;
      return Object.freeze({
        id: entry.id, classId: entry.classId, name: nameOf(entry), startedAt,
        minutes: Math.max(0, Math.floor((nowMs - startedAt) / MINUTE_MS)), clock: clockOf(startedAt, nowMs),
        emergency: entry.kind === 'emergency', backClaimed: entry.status === 'backClaimed',
      });
    })
    .sort((left, right) => left.startedAt - right.startedAt);
  const waiting = list
    .filter((entry) => (entry.status === 'waiting' || entry.status === 'notNow') && !closingSet.has(entry.classId))
    .sort((left, right) => (Number(left.sequence) || 0) - (Number(right.sequence) || 0))
    .map((entry) => Object.freeze({ id: entry.id, classId: entry.classId, name: nameOf(entry), notNow: entry.status === 'notNow' }));
  const emergency = out.some((entry) => entry.emergency);
  const next = waiting.find((entry) => !entry.notNow) || null;
  let tone = 'quiet';
  if (emergency) tone = 'emergency';
  else if (waiting.length) tone = 'line';
  else if (out.length) tone = 'out';

  const counts = [out.length ? `${out.length} out` : null, waiting.length ? `${waiting.length} waiting` : null].filter(Boolean).join(' · ');
  let summary;
  if (closingOnly) {
    const still = namesOn ? out.map((entry) => entry.name).join(', ') : `${out.length}`;
    summary = out.length ? `The restroom pass is off. Still out: ${still}${still.endsWith('.') ? '' : '.'}` : 'The restroom pass is off. Nobody is out.';
  } else if (tone === 'quiet') summary = 'Nobody is out.';
  else if (!namesOn) summary = counts;
  else if (emergency) {
    const first = out.find((entry) => entry.emergency);
    summary = `Emergency: ${first.name} went at once.${waiting.length ? ` ${plural(waiting.length, 'student', 'students')} waiting.` : ''}`;
  } else if (waiting.length) summary = `${counts}${next ? ` · next: ${next.name}` : ''}`;
  else summary = out.length === 1 ? `${out[0].name} is out.` : `${out.map((entry) => entry.name).join(', ')} are out.`;
  const title = tone === 'quiet' ? '' : counts;
  return Object.freeze({ tone, summary, out: Object.freeze(out), waiting: Object.freeze(waiting), next, title });
};

/** The words of a refusal the teacher's action met, from the server; never a guess. */
export const refusalWords = (error) => {
  const details = error?.details || {};
  if (Number.isFinite(details.restroomPassOverMax)) return { overMax: details.restroomPassOverMax, words: error.message };
  if (details.restroomPassLimit) return { overLimit: true, words: error.message };
  return { words: error?.message || 'That did not go through. Try again.' };
};

/*
 * THE CLASS SETTINGS FORM (T1 to T3, the owner's yes of 2026-12-18). What the form offers comes only from the
 * teacher's answer: the class's own state (`classStates[i]`: enabled, mayTurnOn, why, policy) and the district's pass
 * rules (`allowed`). Every choice it offers is one saveRestroomPassClassPolicy accepts (restroomPassStep4.test.mjs
 * checks every one against the server's own check), so the form never offers what will be refused.
 */
const CLASS_PERIOD = /^Period [1-8]$/;
const range = ([low, high] = []) => (Number.isInteger(low) && Number.isInteger(high) && low <= high ? Array.from({ length: high - low + 1 }, (_, index) => low + index) : []);

/** The device's calendar date (YYYY-MM-DD) at a moment: the day "today is different" is for. */
export const localDateKey = (ms) => new Date(ms).toLocaleDateString('en-CA');

/** Which "today" a stored `today` is: 'usual' unless it is for this date and this period. */
export const todayChoiceOf = (today, { dateKey, period }) => (
  today && today.dateKey === dateKey && today.period === period && (today.mode === 'closed' || today.mode === 'openNow') ? today.mode : 'usual'
);

/**
 * The form for one class: { mayTurnOn, why, weeklyLimits, maxOut, reminder, longAbsence, tiers, today }.
 *   weeklyLimits  null (none offered: the district allows none), or the numbers within the district's bounds
 *   tiers         whether passes (tiers) may be chosen
 *   today         whether "today is different" may be chosen (the class meets in a numbered period)
 */
export const classSettingsForm = ({ state, allowed, period }) => ({
  mayTurnOn: state?.mayTurnOn === true,
  why: typeof state?.why === 'string' ? state.why : null,
  weeklyLimits: allowed?.weeklyLimitAllowed === true ? range(allowed.bounds?.weeklyLimit) : null,
  maxOut: range(allowed?.bounds?.maxOutAtOnce),
  reminder: range(allowed?.bounds?.reminderMinutes),
  longAbsence: range(allowed?.bounds?.longAbsenceMinutes),
  tiers: allowed?.passTiersAllowed === true,
  today: CLASS_PERIOD.test(String(period ?? '')),
});

/**
 * The settings to save, from the form's draft: only the fields the server accepts, each within what the form offered.
 * A "today" the teacher did not change is kept as stored (an "open now" keeps the moment it was chosen).
 */
export const policyFromForm = ({ draft, form, stored = null, todayChoice = 'usual', dateKey, period, nowMs }) => {
  const passTiers = form.tiers && draft.passTiers === true;
  const keepToday = stored && todayChoiceOf(stored, { dateKey, period }) === todayChoice && todayChoice !== 'usual';
  let today = null;
  if (form.today && todayChoice === 'closed') today = keepToday ? stored : { dateKey, period, mode: 'closed' };
  if (form.today && todayChoice === 'openNow') today = keepToday ? stored : { dateKey, period, mode: 'openNow', atMs: nowMs };
  return {
    enabled: form.mayTurnOn && draft.enabled === true,
    weeklyLimit: !passTiers && form.weeklyLimits && form.weeklyLimits.includes(draft.weeklyLimit) ? draft.weeklyLimit : null,
    maxOutAtOnce: form.maxOut.includes(draft.maxOutAtOnce) ? draft.maxOutAtOnce : form.maxOut[0],
    reminderMinutes: form.reminder.includes(draft.reminderMinutes) ? draft.reminderMinutes : form.reminder[0],
    longAbsenceMinutes: form.longAbsence.includes(draft.longAbsenceMinutes) ? draft.longAbsenceMinutes : form.longAbsence[0],
    nudgeWaiting: draft.nudgeWaiting === true,
    passTiers,
    today,
  };
};

/** The server's clock from the device's (T3): how far the device's clock is from the answer's `at`. */
export const skewOf = (answer, deviceNowMs = Date.now()) => {
  const serverMs = Date.parse(answer?.at ?? '');
  return Number.isFinite(serverMs) ? serverMs - deviceNowMs : 0;
};
