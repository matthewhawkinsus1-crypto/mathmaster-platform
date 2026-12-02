// What Grade Export shows of the TEAMS gradebook copy
// (functions/shared/teamsGradebookCopy.mjs): every TEAMS assignment and grade
// of a section, as TEAMS had it when the extension last read it, with TEAMS's
// own average. The screen (components/teacher/TeamsGradebookMirror.jsx) only
// renders this.
//
// Pure: no Firestore, no clock.

const text = (value) => String(value ?? '').trim();

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-11-04" → "Nov 4"; '' for anything else. */
export const copyDueLabel = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
  return match ? `${MONTHS[Number(match[2]) - 1]} ${Number(match[3])}` : '';
};

/** A grade or code as TEAMS showed it; '' for a blank. */
export const copyCellText = (value) => (value === undefined || value === null ? '' : String(value));

/**
 * One view per linked section.
 *
 *   sections         getTeamsSyncMirror's sections (each with `copy`)
 *   targets          the class's sync targets, to name the lessons
 *   studentIdFor     (sisStudentId) => the MathMaster student id, or ''
 *   labelFor         ({ studentId, sisStudentId }) => the student's name
 *
 * A section TEAMS has not been read for (or whose copy was too large) says
 * so. Rows are students in TEAMS by name; one MathMaster does not know is
 * named by district ID, so the teacher can find them in TEAMS.
 */
export const buildTeamsCopyView = ({ sections = [], targets = [], studentIdFor = () => '', labelFor = (row) => row.sisStudentId || '' } = {}) => {
  const lessonName = new Map((targets || []).map((target) => [text(target.key), text(target.name)]));
  return (sections || []).map((section) => {
    const sectionRef = text(section?.sectionRef);
    const gradebook = section?.copy?.gradebook || null;
    if (!gradebook) return { sectionRef, read: false, tooLarge: section?.copy?.tooLarge === true };
    const columns = gradebook.columns.map((column) => ({
      id: column.id,
      name: text(column.name),
      category: text(column.category),
      due: copyDueLabel(column.dueDate),
      max: column.max,
      count: column.count,
      source: column.source,
      lesson: lessonName.get(text(column.lessonKey)) || '',
    }));
    const rows = gradebook.students.map((student) => {
      const sis = text(student.sis);
      const studentId = text(studentIdFor(sis));
      return {
        sis,
        studentId,
        inMathMaster: Boolean(studentId),
        label: studentId ? (labelFor({ studentId, sisStudentId: sis }) || sis) : `Not in MathMaster · ID ${sis}`,
        average: copyCellText(student.average),
        cells: columns.map((column) => copyCellText(student.grades?.[column.id])),
      };
    }).sort((left, right) => Number(right.inMathMaster) - Number(left.inMathMaster) || left.label.localeCompare(right.label));
    const count = (source) => columns.filter((column) => column.source === source).length;
    return {
      sectionRef,
      read: true,
      readAt: section.copy.readAt || gradebook.readAt || null,
      preview: section.copy.preview === true,
      markingPeriod: text(gradebook.markingPeriod),
      averagesRead: gradebook.averagesRead === true,
      columns,
      rows,
      counts: { created: count('created'), matched: count('matched'), teams: count('teams'), students: rows.length, notInMathMaster: rows.filter((row) => !row.inMathMaster).length },
    };
  });
};

/**
 * district ID → MathMaster student id, from the roster Grade Export already
 * holds. A district ID two students carry maps to '' (it cannot name one).
 */
export const studentIdsBySis = (students = [], sisOf = () => '') => {
  const found = new Map();
  (students || []).forEach((student) => {
    const sis = text(sisOf(student));
    const id = text(student?.id);
    if (!sis || !id) return;
    found.set(sis, found.has(sis) && found.get(sis) !== id ? '' : id);
  });
  return found;
};
