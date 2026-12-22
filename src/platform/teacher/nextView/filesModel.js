/*
 * TEAMS → Files (CSV): which lessons the sync already has in TEAMS, so a
 * lesson no file was ever made for is not called "Not exported" as if its
 * grades were nowhere. From each class's own sync state: `columnMap` names the
 * lesson sections ("<lesson key>@<TEAMS section>") the sync writes to.
 */
const NONE = Object.freeze(new Set());

export const lessonsSynced = (states = []) => {
  const keys = states.flatMap((state) => Object.keys(state?.columnMap || {}));
  return keys.length ? new Set(keys.map((key) => key.slice(0, key.lastIndexOf('@')))) : NONE;
};

/** Every part of the lesson that has a grade to send is in TEAMS (one part missing: the file is still wanted). */
export const unitSynced = (unit, lessons) => {
  const parts = (unit.sectionUnits?.length ? unit.sectionUnits : [unit]).filter((part) => (part.rows || []).length > 0);
  return parts.length > 0 && parts.every((part) => lessons.has(part.key));
};

/** The words for it, with the district's own name for its gradebook. */
export const syncedWords = (gradebook) => ({
  group: { id: 'synced', label: `In ${gradebook} by the sync`, statuses: [] },
  row: { label: `In ${gradebook}`, tone: 'success', detail: `The sync has this lesson in ${gradebook}. A file is only needed if you stopped sending it.` },
});
