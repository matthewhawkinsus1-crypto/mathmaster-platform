// Reading one day's attendance from TEAMS for the linked sections, and handing
// each posted one to MathMaster (window.mathmasterTeamsAttendance). Plain
// module: the tab calls are passed in, so node tests run it with fakes.

import { PAGE_TIMEOUT_MS } from './teamsAdapter.js';

const text = (value) => String(value ?? '').trim();
const CODE_PART = /^[A-Z0-9]{0,4}$/;

/**
 * A roster row's mark as MathMaster's code table names it: the mark and its
 * reason together ("ABS-EXC", "TDY-TA"), '' for a plain Present. A reason on
 * its own means nothing: the same letters could sit beside another mark.
 * Anything not shaped like a TEAMS mark is refused, not cleaned up.
 */
export const attendanceCodeOf = ({ type, reason } = {}) => {
  const mark = text(type).toUpperCase();
  const why = text(reason).toUpperCase();
  if (!/^[A-Z]{3}$/.test(mark) || !CODE_PART.test(why)) throw new Error('TEAMS shows an attendance mark MathMaster cannot read. Nothing was recorded for that section.');
  if (mark === 'PRS' && !why) return '';
  return why ? `${mark}-${why}` : mark;
};

/** TEAMS's attendance pages as steps, waiting through page loads (teamsAdapter.js's rule). */
export const createAttendanceAdapter = ({ run, wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), timeoutMs = PAGE_TIMEOUT_MS }) => {
  const until = async (action, args = {}) => {
    const started = Date.now();
    for (;;) {
      let result;
      try {
        result = await run(action, args);
      } catch (error) {
        if (!error?.navigating) throw error;
        result = { waiting: true };
      }
      if (!result?.waiting) return result;
      if (Date.now() - started > timeoutMs) throw new Error(`TEAMS did not finish loading (${action}). Check the TEAMS tab: are you still signed in?`);
      await wait(400);
    }
  };
  return {
    /** The day's sections; `all`: the ADA periods' too. Refuses to touch a page the teacher is working on. */
    async list(dateKey, { all = false } = {}) {
      const here = await until('where');
      if (here.page === 'signin') throw new Error('TEAMS is signed out. Sign in to TEAMS in that tab first.');
      if (here.unsaved) throw new Error('TEAMS has unsaved changes. Post or cancel them in TEAMS first.');
      if (here.page === 'roster') throw new Error('A class roster is open in TEAMS. Post or cancel it first, so nothing you are doing there is disturbed.');
      if (here.page !== 'list') throw new Error('Open "Take Classroom Attendance" in TEAMS first.');
      return until('readList', { dateKey, all });
    },
    /** One posted section's marks. The roster is always left: read or not, and whichever one TEAMS opened. */
    async readSection(sectionRef, dateKey) {
      let marks;
      let failure = null;
      try {
        await until('openRoster', { sectionRef, dateKey });
        ({ marks } = await until('readRoster', { sectionRef, dateKey }));
      } catch (error) {
        failure = error;
      }
      try {
        await until('leaveRoster');
      } catch (error) {
        throw new Error(`The TEAMS roster for ${sectionRef} is still open. Press Cancel there. (${error.message})`);
      }
      if (failure) throw failure;
      return marks;
    },
  };
};

/**
 * Read `dateKey` for every linked class and hand it to MathMaster.
 *   classes  the bridge's listClasses()
 *   teams    createAttendanceAdapter's
 *   mirror   (report) => the bridge's mirror(); report.dryRun records nothing
 * Returns one line per class and section. A section that fails stops nothing
 * else, except a roster that could not be left: then nothing more is opened.
 */
export const readAttendance = async ({ classes = [], teams, mirror, dateKey, dryRun = true, log = () => {} }) => {
  const linked = classes.filter((entry) => (entry.sections || []).length);
  const dayRows = async (options) => {
    const { rows, dateKey: shown } = await teams.list(dateKey, options);
    if (shown !== dateKey) throw new Error('TEAMS did not show the day that was asked for. Nothing was read.');
    return rows;
  };
  let rows = await dayRows();
  // TEAMS lists the ADA periods' sections only under View All.
  const listed = new Set(rows.map((row) => row.sectionRef));
  if (linked.some((entry) => entry.sections.some(({ sectionRef }) => !listed.has(sectionRef)))) rows = await dayRows({ all: true });
  const results = [];
  for (const entry of linked) {
    for (const { sectionRef } of entry.sections) {
      const line = { classId: entry.classId, label: entry.label, sectionRef };
      const found = rows.filter((row) => row.sectionRef === sectionRef);
      if (found.length !== 1) { results.push({ ...line, status: found.length ? 'listedTwice' : 'notListed' }); continue; }
      if (!found[0].posted) { results.push({ ...line, status: 'notTaken' }); continue; }
      try {
        log(`Reading ${entry.label} (${sectionRef})…`);
        const marks = (await teams.readSection(sectionRef, dateKey)).map((mark) => ({ districtId: mark.districtId, code: attendanceCodeOf(mark) }));
        const result = await mirror({ classId: entry.classId, sectionRef, dateKey, taken: true, marks, dryRun });
        if (dryRun && result?.dryRun !== true) throw new Error('MathMaster did not treat this as a preview. Stop and reload MathMaster before trying again.');
        results.push({ ...line, status: dryRun ? 'preview' : 'recorded', students: marks.length, result });
      } catch (error) {
        results.push({ ...line, status: 'failed', error: String(error?.message || error) });
        if (/is still open|did not treat this as a preview/.test(String(error?.message))) return results;
      }
    }
  }
  return results;
};
