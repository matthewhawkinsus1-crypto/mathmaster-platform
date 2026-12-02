// Reading attendance by itself after the teacher posts it (owner 2026-11-30).
// This decides WHEN; attendanceReader.js is the only thing that reads. Plain
// module: storage, the clock and the run are passed in, so node tests run it.
//
// It acts only on the attendance LIST, for today, after the teacher has been
// still for a few seconds (attendanceWatch.js counts it down on the page). It
// does not look for TEAMS's Post button: a section is read when the list shows
// it posted and it was not read yet, or when the teacher has had its roster
// open since it was read, which is how a later correction is picked up.

import { markReading } from './teamsLock.js';

const text = (value) => String(value ?? '').trim();
export const MAX_TRIES = 2;

/** The day's state; another day's is dropped. */
export const dayState = (stored, dateKey) => (stored?.dateKey === dateKey
  ? { dateKey, read: { ...stored.read }, dirty: { ...stored.dirty }, skipped: { ...stored.skipped }, tries: { ...stored.tries } }
  : { dateKey, read: {}, dirty: {}, skipped: {}, tries: {} });

/** The teacher had this section's roster open: what was read may have changed. */
export const rosterOpened = (state, sectionRef) => {
  const ref = text(sectionRef);
  if (!ref) return state;
  const next = { ...state, dirty: { ...state.dirty, [ref]: true }, skipped: { ...state.skipped }, tries: { ...state.tries } };
  delete next.skipped[ref];
  delete next.tries[ref];
  return next;
};

/** The sections to read now: linked, posted, today's, and new or opened since. */
export const pendingSections = ({ state, rows = [], dateKey, todayKey, links = {} }) => {
  if (!dateKey || dateKey !== todayKey || state.dateKey !== todayKey) return [];
  const counts = rows.reduce((seen, row) => seen.set(row.sectionRef, (seen.get(row.sectionRef) || 0) + 1), new Map());
  return rows
    .filter((row) => row.posted === true && counts.get(row.sectionRef) === 1 && links[row.sectionRef])
    .map((row) => row.sectionRef)
    .filter((ref) => (!state.read[ref] || state.dirty[ref]) && !state.skipped[ref] && (state.tries[ref] || 0) < MAX_TRIES);
};

/**
 * An ADA period's section is not on the list TEAMS comes back to after Post, so
 * the list cannot say it is posted. It is asked about once, after the teacher
 * had its roster open and did not leave it with Cancel; the read presses View
 * All, and records only one it finds posted.
 */
export const unlistedSections = ({ state, rows = [], dateKey, todayKey, links = {}, all = false, cancelled = false }) => {
  if (all || cancelled || dateKey !== todayKey || state.dateKey !== todayKey) return [];
  const listed = new Set(rows.map((row) => row.sectionRef));
  return Object.keys(state.dirty).filter((ref) => links[ref] && !listed.has(ref) && !state.skipped[ref] && (state.tries[ref] || 0) < MAX_TRIES);
};

/** "Not now": not offered again until the teacher opens that roster. */
export const skipSections = (state, refs) => ({ ...state, skipped: { ...state.skipped, ...Object.fromEntries(refs.map((ref) => [ref, true])) } });

/** What one run leaves: only a section fully recorded counts as read. */
export const afterRun = (state, results, at) => {
  const next = { ...state, read: { ...state.read }, dirty: { ...state.dirty }, tries: { ...state.tries } };
  results.forEach((line) => {
    if (line.status === 'recorded' && !line.result?.failed) {
      next.read[line.sectionRef] = at;
      delete next.dirty[line.sectionRef];
      delete next.tries[line.sectionRef];
    // Opened and not posted, or not today's: nothing to read until it is opened again.
    } else if (line.status === 'notTaken' || line.status === 'notListed') {
      delete next.dirty[line.sectionRef];
    // Nothing was opened (MathMaster not open, TEAMS signed out): not the
    // section's failure, so it is offered again the next time the list opens.
    } else if (!line.notStarted) {
      next.tries[line.sectionRef] = (next.tries[line.sectionRef] || 0) + 1;
    }
  });
  return next;
};

/** { sectionRef: class label } for the linked sections. */
export const linksOf = (classes = []) => Object.fromEntries(classes.flatMap((entry) => (entry.sections || []).map((section) => [section.sectionRef, entry.label])));

const KIND_WORDS = { present: 'back', tardy: 'tardy', tardyExcused: 'excused tardy', absent: 'absent', absentExcused: 'excused', absentUnexcused: 'unexcused' };

/** What the banner says afterwards: counts only, never a student. */
export const resultText = (results = []) => results.map((line) => {
  if (line.status === 'notTaken') return `${line.label}: not posted in TEAMS yet, so nothing was read.`;
  if (line.status !== 'recorded') return `${line.label}: not read. ${line.error || 'Use Preview attendance in the extension.'}`;
  const kinds = Object.entries(line.result?.kinds || {}).map(([kind, n]) => `${n} ${KIND_WORDS[kind] || kind}`);
  const tardies = (line.result?.tardiesNew || 0) + (line.result?.tardiesRestored || 0);
  return [
    `${line.label}: ${kinds.length ? `recorded ${kinds.join(', ')}` : 'nothing new'}.`,
    tardies ? `${tardies} ${tardies === 1 ? 'tardy is' : 'tardies are'} in the Discipline Tracker; undo one there before the period ends if it is wrong.` : '',
    line.result?.unknownCodes?.length ? `Left alone, code not known: ${line.result.unknownCodes.join(', ')}.` : '',
    line.result?.notOnRoster ? `${line.result.notOnRoster} in TEAMS not matched to this class.` : '',
    line.result?.tardiesOnForm ? `${line.result.tardiesOnForm} no longer tardy in TEAMS but already on the district form: yours to correct.` : '',
    line.result?.failed ? `${line.result.failed} not saved; it will be read again.` : '',
  ].filter(Boolean).join(' ');
}).join(' ');

/**
 * Answers the watcher on the TEAMS pages.
 *   local, session   get(key) / set(key, value) / remove(key)
 *   lock             teamsLock.js: take(), held()
 *   run              ({ tabId, refs, dateKey }) => { results, classes }
 */
export const createAttendanceAuto = ({ local, session, lock, run, now = () => Date.now(), today }) => {
  const enabled = async () => (await local.get('attendanceAuto')) === true && (await local.get('attendanceRecordedOnce')) === true;
  const load = async () => dayState(await session.get('attendanceDay'), today());
  const save = (state) => session.set('attendanceDay', state);
  // A read is running while its marker stands and somebody holds TEAMS. With
  // nobody holding it, the read was cut off (its page closed): no page waits
  // for it, and the roster it may have left open is the teacher's to cancel.
  const reading = async () => {
    const value = await session.get('attendanceReading');
    return value && await lock.held() ? value : null;
  };
  const cutOff = async (tabId) => {
    const value = await session.get('attendanceReading');
    if (!value || value.tabId !== tabId || await lock.held()) return false;
    await session.remove('attendanceReading');
    return true;
  };

  // Two messages can arrive before either has stored anything.
  let starting = false;
  const due = async (message) => {
    const asked = { state: await load(), rows: message.rows, dateKey: message.dateKey, todayKey: today(), links: (await local.get('attendanceLinks')) || {} };
    return [...pendingSections(asked), ...unlistedSections({ ...asked, all: message.all === true, cancelled: message.cancelled === true })];
  };
  const start = async (tabId, refs) => {
    const links = (await local.get('attendanceLinks')) || {};
    const release = await lock.take();
    if (!release) return { action: 'notice', text: 'MathMaster is using TEAMS for something else. Attendance will be read the next time you open this list.' };
    try {
      return await read(tabId, refs, links);
    } finally {
      release();
    }
  };
  const read = async (tabId, refs, links) => {
    const unmark = await markReading({ session, tabId, text: refs.map((ref) => links[ref]).join(', ') });
    await session.remove('attendanceNotice');
    let results;
    try {
      const done = await run({ tabId, refs, dateKey: today() });
      results = done.results;
      await local.set('attendanceLinks', linksOf(done.classes));
    } catch (error) {
      results = refs.map((sectionRef) => ({ sectionRef, label: links[sectionRef] || sectionRef, status: 'failed', notStarted: true, error: String(error?.message || error) }));
    }
    await save(afterRun(await load(), results, now()));
    const notice = { tabId, text: resultText(results), bad: results.some((line) => !['recorded', 'notTaken'].includes(line.status) || line.result?.failed > 0) };
    // For the page TEAMS is on by now. A read that opened nothing is still on the
    // page that asked, which is told below.
    if (!results.some((line) => line.notStarted)) await session.set('attendanceNotice', notice);
    // Last: a page asking before this is still told it is being read, so it can
    // never find neither the read nor its result.
    await unmark();
    return { action: 'notice', ...notice };
  };

  return {
    /** One message from attendanceWatch.js in tab `tabId`. */
    async handle(message, tabId) {
      const busy = await reading();
      // A read by hand too: its pages are held the same, whether or not this is on.
      if (busy && message.type === 'page') return busy.tabId === tabId ? { action: 'reading', text: busy.text } : { action: 'none' };
      if (message.page === 'roster' && await cutOff(tabId)) {
        return { action: 'notice', bad: true, text: 'A read of attendance was cut off, and it had opened this roster. Nothing was changed. Press Cancel in TEAMS.' };
      }
      if (!await enabled()) return { action: 'none' };
      if (message.type === 'start') {
        if (busy || starting) return { action: 'none' };
        starting = true;
        try {
          // Checked again here: the page's list is what is offered, never what the message claims.
          const refs = await due(message);
          return refs.length ? await start(tabId, refs) : { action: 'none' };
        } finally {
          starting = false;
        }
      }
      if (message.type === 'skip') {
        await save(skipSections(await load(), message.refs || []));
        return { action: 'none' };
      }
      // A page loaded, and nothing is being read: a roster here is the teacher's.
      if (message.page === 'roster') {
        await save(rosterOpened(await load(), message.sectionRef));
        return { action: 'none' };
      }
      if (message.page !== 'list') return { action: 'none' };
      const notice = await session.get('attendanceNotice');
      if (notice && notice.tabId === tabId) {
        await session.remove('attendanceNotice');
        return { action: 'notice', text: notice.text, bad: notice.bad };
      }
      const links = (await local.get('attendanceLinks')) || {};
      const refs = await due(message);
      return refs.length ? { action: 'offer', refs, text: refs.map((ref) => links[ref]).join(', ') } : { action: 'none' };
    },
  };
};
