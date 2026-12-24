/*
 * GRADE EXPORT AT A REAL TEACHER'S SIZE (gradeExportPerfProbe.mjs, and the
 * unit tests through tests/platform/helpers/gradeExportSchool.mjs). Opt-in,
 * `&gradeExport=scale`, synthetic.
 *
 * The school the other journeys read is small on purpose. How fast Grade
 * Export answers depends on its size, so the probe asks for one teacher's
 * real load, a little over (owner, 2026-12-02: 7 classes, 9 TEAMS sections,
 * about 165 students, 30 to 40 lessons a class, about 18 TEAMS assignments a
 * section):
 *
 *   7 classes     the 4 above and 3 more (Periods 2, 4 and 6)
 *   165 students  each class topped up; every one has graded work on every
 *                 lesson of their class
 *   36 lessons    for each class: 4 Algebra I classes share one set, the 3
 *                 Algebra II classes another. One every 2 days going back;
 *                 the newest 28 in the current marking period, 2 still open
 *
 * The TEAMS side (9 linked sections, 18 teacher-made assignments in each,
 * every grade and average) is read in through the real callables by the
 * script that asks for this, as the extension would send it: GRADE_EXPORT_SCALE
 * says which classes are linked to which sections.
 *
 * Nothing else in the school changes, and without the parameter nothing does.
 *
 * `&load=full` with it is the load the teacher view was planned for
 * (docs/plans/2026-12-07-teacher-view-redesign.md, section 8): 8 classes,
 * 170 students and 110 lessons, 55 a course.
 */
const DAY = 24 * 60 * 60 * 1000;
const pad = (value) => String(value).padStart(2, '0');

const ALGEBRA_1 = ['c-alg1-p1', 'c-alg1-p5', 'c-alg1-p2', 'c-alg1-p6'];
const ALGEBRA_2 = ['c-alg2-p3', 'c-lab-p3', 'c-alg2-p4'];

export const GRADE_EXPORT_SCALE = Object.freeze({
  lessonsPerClass: 36,
  currentPeriodLessons: 28,
  teamsColumnsPerSection: 18,
  // Students in each class once topped up: 165 in all.
  classSizes: Object.freeze({
    'c-alg2-p3': 26, 'c-lab-p3': 14, 'c-alg1-p1': 25, 'c-alg1-p5': 25, 'c-alg1-p2': 25, 'c-alg2-p4': 25, 'c-alg1-p6': 25,
  }),
  // 9 TEAMS sections: two classes keep their inclusion students in a second one.
  teamsSections: Object.freeze({
    'c-alg2-p3': ['15003/03', '15003/53'],
    'c-lab-p3': ['15013/03'],
    'c-alg1-p1': ['15001/01', '15001/51'],
    'c-alg1-p5': ['15001/05'],
    'c-alg1-p2': ['15001/02'],
    'c-alg2-p4': ['15003/04'],
    'c-alg1-p6': ['15001/06'],
  }),
  lessonId: (course, index) => `a-ge-${course}-${pad(index + 1)}`,
});

/** The planned load on top of the scale school: an eighth class, and 55 lessons a course. */
export const FULL_LOAD = Object.freeze({
  classId: 'c-alg2-p8', name: 'Algebra II — Period 8', period: 'Period 8', course: 'algebra2', students: 5, lessonsPerClass: 55,
});

export const gradeExportScaleClasses = ({ full = false } = {}) => [
  { classId: 'c-alg1-p2', name: 'Algebra I — Period 2', period: 'Period 2', course: 'algebra1' },
  { classId: 'c-alg2-p4', name: 'Algebra II — Period 4', period: 'Period 4', course: 'algebra2' },
  { classId: 'c-alg1-p6', name: 'Algebra I — Period 6', period: 'Period 6', course: 'algebra1' },
  ...(full ? [{ classId: FULL_LOAD.classId, name: FULL_LOAD.name, period: FULL_LOAD.period, course: FULL_LOAD.course }] : []),
];

const UNITS = {
  alg1: ['Solving Equations', 'Literal Equations', 'Inequalities', 'Slope', 'Linear Functions', 'Writing Linear Equations', 'Scatter Plots', 'Systems by Graphing', 'Systems by Elimination'],
  alg2: ['Nth Roots', 'Rational Exponents', 'Radical Equations', 'Function Operations', 'Inverse Functions', 'Square Root Graphs', 'Cube Root Graphs', 'Matrices', 'Matrix Equations'],
};
/** "Slope (M2 T1 L3)": nine units of four lessons, the newest first. */
export const gradeExportScaleTitle = (course, index) => {
  // Past the 36 of the scale school (`&load=full`): review lessons.
  if (index >= GRADE_EXPORT_SCALE.lessonsPerClass) return `${UNITS[course][index % UNITS[course].length]} Review ${index - GRADE_EXPORT_SCALE.lessonsPerClass + 1}`;
  const unit = Math.floor(index / 4);
  return `${UNITS[course][unit]} (M${3 - Math.floor(unit / 3)} T${3 - (unit % 3)} L${4 - (index % 4)})`;
};

/** The lessons, newest first: index 0 and 1 are still open. */
export const gradeExportScaleLessons = ({ lesson, now, mp1, full = false }) => [['alg1', ALGEBRA_1, 'Algebra I'], ['alg2', full ? [...ALGEBRA_2, FULL_LOAD.classId] : ALGEBRA_2, 'Algebra II']]
  .flatMap(([course, classIds, folder]) => Array.from({ length: full ? FULL_LOAD.lessonsPerClass : GRADE_EXPORT_SCALE.lessonsPerClass }, (_, index) => {
    const releaseMs = now - (2 * index) * DAY;
    return lesson({
      id: GRADE_EXPORT_SCALE.lessonId(course, index),
      title: gradeExportScaleTitle(course, index),
      classIds,
      releaseMs,
      dueMs: releaseMs + 3 * DAY,
      lateMs: releaseMs + 5 * DAY,
      instructionMs: releaseMs,
      folder,
      ...(index >= GRADE_EXPORT_SCALE.currentPeriodLessons ? { period: mp1 } : {}),
    });
  }));

const KINDS = ['strong', 'solid', 'strong', 'struggling', 'solid', 'strong', 'partial', 'solid', 'strong'];
const FIRST = ['Arden', 'Bellamy', 'Corin', 'Darcy', 'Ellis', 'Farrow', 'Greer', 'Hollis', 'Ira', 'Jules', 'Kit', 'Lane', 'Marlow', 'Nico', 'Oren', 'Perry', 'Remy', 'Shay', 'Teagan', 'Vesper'];
const LAST = ['Ashdown', 'Birchfield', 'Coldwater', 'Dovecote', 'Eastmere', 'Fernhill', 'Glenrock', 'Hartwell', 'Ivybridge', 'Kestrel', 'Larkspur', 'Marrow', 'Northam', 'Oakhurst', 'Pellham', 'Quillfeather', 'Redfern'];

/** Tops every class up to its size, and gives every student work on each lesson. */
export const addGradeExportScaleStudents = ({ students, classes, trackers, teacherEmail, full = false }) => {
  const lessonsFor = (classId, offset) => {
    const course = ALGEBRA_1.includes(classId) ? 'alg1' : 'alg2';
    return Object.fromEntries(Array.from({ length: full ? FULL_LOAD.lessonsPerClass : GRADE_EXPORT_SCALE.lessonsPerClass }, (_, index) => [
      GRADE_EXPORT_SCALE.lessonId(course, index),
      // The two open lessons are part-done; the rest are finished.
      trackers[index < 2 ? ['partial', 'warmupOnly', 'solid'][(offset + index) % 3] : KINDS[(offset + index) % KINDS.length]],
    ]));
  };
  let serial = 0;
  classes.forEach((classRecord) => {
    const own = students.filter((student) => student.classId === classRecord.classId);
    own.forEach((student, index) => { student.gradesByAssignment = { ...lessonsFor(classRecord.classId, index), ...student.gradesByAssignment }; });
    for (let index = own.length; index < (GRADE_EXPORT_SCALE.classSizes[classRecord.classId] || (classRecord.classId === FULL_LOAD.classId ? FULL_LOAD.students : 0)); index += 1) {
      const first = FIRST[(serial * 7 + 3) % FIRST.length];
      const last = LAST[(serial * 5 + 1) % LAST.length];
      students.push({
        id: String(920001 + serial),
        firstName: first,
        lastName: last,
        displayName: `${first} ${last}`,
        classId: classRecord.classId,
        classPeriod: classRecord.period,
        assignedTeacherEmail: teacherEmail,
        status: 'active',
        profile: {},
        gradesByAssignment: lessonsFor(classRecord.classId, index),
        assignmentActivity: {},
      });
      serial += 1;
    }
  });
};

/*
 * One TEAMS section as the extension reads it: the class's students (every
 * other one in the second section of an inclusion class), 18 assignments the
 * teacher made by hand under their own names for the newest lessons, every
 * grade, and TEAMS's average.
 */
export const gradeExportScaleReadback = ({ classId, sectionRef, studentIds = [] }) => {
  const course = ALGEBRA_1.includes(classId) ? 'alg1' : 'alg2';
  const refs = GRADE_EXPORT_SCALE.teamsSections[classId] || [];
  const digits = studentIds.filter((id) => /^\d+$/.test(id));
  const mine = refs.length < 2 ? digits : digits.filter((_, index) => (index % 4 === 3) === (refs.indexOf(sectionRef) === 1));
  const parts = [['Warm-up', 'Daily'], ['Classwork', 'Daily'], ['Practice', 'Daily'], ['DOL/ET', 'Test']];
  const columns = Array.from({ length: GRADE_EXPORT_SCALE.teamsColumnsPerSection }, (_, index) => {
    const lessonIndex = 4 + Math.floor(index / 4);
    const [part, category] = parts[index % 4];
    const title = gradeExportScaleTitle(course, lessonIndex).replace(/\s*\(.*$/, '');
    const day = new Date(Date.UTC(2026, 10, 30 - lessonIndex * 2)).toISOString().slice(0, 10);
    // The teacher's own names: numbered, the part first, no lesson code.
    // TEAMS numbers every assignment of every section on its own.
    return { id: `T${sectionRef.replace(/\D/g, '')}${pad(index + 1)}`, name: `${index + 1}. ${part}: ${title}`, category, markingPeriod: 'MP2', assignedDate: day, dueDate: day, weight: 1, max: 100 };
  });
  const cells = Object.fromEntries(columns.map((column, columnIndex) => [
    column.id,
    Object.fromEntries(mine.map((sis, row) => [sis, 55 + ((row * 7 + columnIndex * 13) % 46)])),
  ]));
  return {
    markingPeriods: [{ id: 'MP2', start: '2026-01-01', end: '2027-06-30' }],
    roster: mine.map((sisStudentId) => ({ sisStudentId, enteredOn: '2026-01-01' })),
    columns,
    cells,
    averages: Object.fromEntries(mine.map((sis, row) => [sis, 62 + ((row * 11) % 37)])),
  };
};
