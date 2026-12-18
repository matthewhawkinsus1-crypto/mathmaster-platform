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
