/*
 * A SAVED TIME, AS THE TEACHER'S OWN DATE AND TIME.
 *
 * Saved times come in two forms: milliseconds, and the text a server writes
 * ("2026-12-22T11:07:44.865Z"). Both read the same on the screen. Anything
 * else is not a time, and is null: the caller says what it shows then.
 */
const WRITTEN_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

export const savedTimeText = (value) => {
  const saved = typeof value === 'number' ? value : typeof value === 'string' && WRITTEN_TIME.test(value) ? Date.parse(value) : NaN;
  return Number.isFinite(saved) && saved > 0 ? new Date(saved).toLocaleString() : null;
};
