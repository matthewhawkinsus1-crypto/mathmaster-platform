/*
 * A CLASS'S GRADE RECORDS, WITHOUT THE STUDENT WHO HAS JUST LEFT.
 *
 * The assignment hub reads one document per student on the teacher's roster. A
 * student moved to another teacher after the roster loaded is refused to this
 * one, and that one refusal used to fail the whole class. Such a student is
 * left out and COUNTED, so the screen can say so; any other failure, or a
 * refusal of every student, is still an error. Read-only screens only: a grade
 * change stays all or nothing.
 */
export const readClassGradeRecords = async (roster = [], readStudent) => {
  const results = await Promise.all(roster.map(async (student) => {
    try {
      return { record: await readStudent(student) };
    } catch (error) {
      if (error?.code !== 'permission-denied') throw error;
      return { refusal: error };
    }
  }));
  const refusals = results.filter((result) => result.refusal);
  if (refusals.length && refusals.length === results.length) throw refusals[0].refusal;
  return { students: results.map((result) => result.record).filter(Boolean), notOpened: refusals.length };
};

/** What the screen says about the students left out; empty when there are none. */
export const notOpenedSentence = (count = 0) => {
  if (!count) return '';
  return count === 1
    ? 'Not counted: 1 student whose record could not be opened. They may have moved to another teacher.'
    : `Not counted: ${count} students whose records could not be opened. They may have moved to another teacher.`;
};
