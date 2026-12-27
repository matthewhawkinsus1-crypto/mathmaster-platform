"use strict";

/*
 * WHAT A BATCH OF DELETIONS DOES TO THE RECORDS ITS STUDENTS SHARE.
 *
 * A dry run previews one student at a time and writes nothing, so each student sees every
 * shared document as it is now. For most shared documents that is enough: they are rewritten
 * whoever is taken out. For two kinds it is not, because the last student out decides:
 *
 *   liveChallengeAchievementJobs   rewritten while an award of anyone is left, deleted when none is;
 *   teamsSyncClasses copies        (gradebook, reportCard, mirror) rewritten without the named rows,
 *                                  deleted when the text still names one of them afterwards.
 *
 * So the plan said 1 deleted and 32 rewritten where the run deleted 33 (the scratch rehearsal of
 * 2026-12-23). The deletion reports every such document it changes here, and after the last student
 * settle() works out what the run, taking them all out, leaves: with the very functions the run uses
 * (jobWithoutStudent, teamsCopyWithout), never a second rule.
 *
 * It also holds the sign-in accounts a dry run has already counted (two rows linked to one address
 * share one account, which the run deletes once), and, in a real run, who held an award in each
 * shared record it deleted, for the receipt: numbers, never a name.
 */

const JOB = "liveChallengeAchievementJobs";

/** `planned`: every student of the batch, whom a dry run previews one at a time: none of them is somebody who stays. */
function newSharedRecords(planned = []) {
  const accounts = new Set();
  const jobs = new Map();
  const copies = new Map();
  const entryOf = (map, path) => {
    if (!map.has(path)) map.set(path, { touched: [], holders: new Set(), deleted: false });
    return map.get(path);
  };
  return {
    accounts,
    planned: [...planned],
    /** One student taken out of a rewards job. `data` is the job as it was read; `deleted` whether it went. */
    job({ path, data, studentId, deleted }) {
      const entry = entryOf(jobs, path);
      entry.data = data;
      entry.touched.push(studentId);
      entry.deleted = deleted;
      (Array.isArray(data?.awards) ? data.awards : []).forEach((award) => entry.holders.add(String(award?.studentId ?? "")));
    },
    /** Students taken out of a copy of TEAMS's page in one write. `rows` is { before, left }, or null when it could not be read. */
    copy({ path, stored, students, deleted, rows }) {
      const entry = entryOf(copies, path);
      entry.stored = stored;
      entry.touched.push(...students);
      entry.deleted = deleted;
      entry.rows = rows;
    },
    /**
     * A dry run's writes with each document two or more of the planned students share given the one
     * outcome the run gives it. `jobWithoutStudent` and `teamsCopyWithout` are the run's own.
     */
    settle(writes, { planned, jobWithoutStudent, teamsCopyWithout }) {
      const outcome = new Map();
      for (const [path, { data, touched }] of jobs) {
        const students = touched.filter((studentId) => planned.has(studentId));
        if (students.length < 2) continue;
        let left = data;
        for (const studentId of students) {
          const change = left && jobWithoutStudent(left, studentId);
          if (change) left = change.deleted ? null : { ...left, ...change.patch };
        }
        outcome.set(path, left ? "update" : "delete");
      }
      for (const [path, { stored, touched }] of copies) {
        const students = touched.filter((student) => planned.has(student.id));
        if (students.length < 2) continue;
        outcome.set(path, teamsCopyWithout(stored, students).deleted ? "delete" : "update");
      }
      return [
        ...writes.filter(({ path }) => !outcome.has(path)),
        ...[...outcome].map(([path, kind]) => ({ kind, path })),
      ];
    },
    /**
     * Each shared record a real run deleted: { collection, holders, holdersOutsideThePlan }. For a rewards
     * job the holders are the students (and any award with none) seen in it by any of the run's changes. For a
     * copy of TEAMS's page they are its rows, null when it could not be read: TEAMS's page is read again.
     */
    deletedRecords(planned) {
      const rows = [];
      // In the records' own order: several are changed at a time, so the order they went in says nothing.
      const inOrder = (records) => [...records].sort(([left], [right]) => (left < right ? -1 : 1));
      for (const [, { holders, deleted }] of inOrder(jobs)) {
        if (deleted) rows.push({ collection: JOB, holders: holders.size, holdersOutsideThePlan: [...holders].filter((id) => !planned.has(id)).length });
      }
      for (const [path, { deleted, rows: seen }] of inOrder(copies)) {
        if (deleted) rows.push({ collection: path.split("/").filter((part, index) => index % 2 === 0).join("/"), holders: seen?.before ?? null, holdersOutsideThePlan: seen?.left ?? null });
      }
      return rows;
    },
  };
}

module.exports = { newSharedRecords };
