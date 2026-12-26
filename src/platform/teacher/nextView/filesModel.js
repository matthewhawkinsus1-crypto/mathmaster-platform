/*
 * TEAMS → Files (CSV): which lessons the sync already has in TEAMS, so a
 * lesson no file was ever made for is not called "Not exported" as if its
 * grades were nowhere. From each class's own sync state: `columnMap` names the
 * lesson sections ("<lesson key>@<TEAMS section>") the sync writes to.
 *
 * A class may be linked to two TEAMS sections. Its lesson counts only when every
 * one of them has it: which student sits in which section is not in the answer,
 * so a lesson in one of two is still offered as a file.
 */
const NONE = Object.freeze(new Set());

export const lessonsSynced = (states = []) => {
  const lessons = new Set();
  states.forEach((state) => {
    const columns = state?.columnMap || {};
    const linked = (state?.sections || []).map((section) => section.sectionRef);
    Object.keys(columns).forEach((key) => {
      const lesson = key.slice(0, key.lastIndexOf('@'));
      if (linked.length && linked.every((ref) => columns[`${lesson}@${ref}`])) lessons.add(lesson);
    });
  });
  return lessons.size ? lessons : NONE;
};

/** Every part of the lesson that has a grade to send is in TEAMS (one part missing: the file is still wanted). */
export const unitSynced = (unit, lessons) => {
  const parts = (unit.sectionUnits?.length ? unit.sectionUnits : [unit]).filter((part) => (part.rows || []).length > 0);
  return parts.length > 0 && parts.every((part) => lessons.has(part.key));
};

/** The lessons to call "in the gradebook": those the sync has that are still to export. One already exported keeps its own words. */
export const lessonsToRelabel = ({ units = [], toExport, lessons }) => (
  lessons.size ? new Set(units.filter((unit) => toExport(unit) && unitSynced(unit, lessons)).map((unit) => unit.key)) : lessons
);

/** The words for it, with the district's own name for its gradebook. */
export const syncedWords = (gradebook) => ({
  group: { id: 'synced', label: `In ${gradebook} by the sync`, statuses: [] },
  row: { label: `In ${gradebook}`, tone: 'success', detail: `The sync has this lesson in ${gradebook}. A file is only needed if you stopped sending it.` },
});
