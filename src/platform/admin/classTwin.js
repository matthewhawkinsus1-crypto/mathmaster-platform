const plain = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

/**
 * The class already here with this name in this period, or null.
 *
 * Asked about, never refused: two teachers may each have a class of one name
 * in one period. An archived class is out of every list, so it is no twin.
 */
export const classTwin = (draft, classes = []) => classes.find((entry) => entry.status !== 'archived'
  && entry.classId !== draft?.classId
  && plain(entry.name) && plain(entry.name) === plain(draft?.name)
  && plain(entry.period) === plain(draft?.period)) || null;

/** What is asked before a second one is saved. */
export const classTwinQuestion = (twin) => ({
  title: 'There is already a class like this',
  message: `“${twin.name}” is already here in ${twin.period || 'no period'}, ${twin.teacherOfRecord ? `taught by ${twin.teacherOfRecord}` : 'with no teacher yet'}. Save a second class with the same name and period?`,
  confirmLabel: 'Save a second class',
});
