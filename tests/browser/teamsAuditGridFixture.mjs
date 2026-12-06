// A synthetic class for the TEAMS audit grid and routing screen journeys:
// 35 students and 40 TEAMS assignments in section 15001/01, and an inclusion
// section 15001/51 with 4 students. Every reason a cell can give appears at
// least once. Shapes are getTeamsSyncMirror's and getTeamsSyncState's answers.
// No real student or grade.

const FIRST = ['Ada', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hana', 'Ivo', 'Jo', 'Kai', 'Lea', 'Max', 'Nia', 'Oz', 'Pia', 'Quin', 'Rae', 'Sol', 'Tia', 'Uma', 'Vic', 'Wes', 'Xia', 'Yan', 'Zoe', 'Ari', 'Bo', 'Cass', 'Dev', 'Emi', 'Finn', 'Gia', 'Hal', 'Isla'];
const LAST = ['Abara', 'Brooks', 'Castillo', 'Dunn', 'Ellis', 'Flores', 'Garza', 'Hughes', 'Ibarra', 'Jensen', 'Kim', 'Lopez', 'Moreno', 'Nguyen', 'Ortiz', 'Patel', 'Quintero', 'Reyes', 'Santos', 'Tran', 'Underwood', 'Vargas', 'Walker', 'Xu', 'Young', 'Zamora', 'Alvarez', 'Bennett', 'Cruz', 'Diaz', 'Evans', 'Fischer', 'Gomez', 'Hill', 'Ito'];
const LESSONS = ['Literal Equations', 'Nth Roots', 'Rational Exponents', 'Slope', 'Point-Slope Form', 'Standard Form', 'Systems by Graphing', 'Systems by Substitution', 'Systems by Elimination', 'Linear Inequalities'];
const PARTS = ['Warm-Up', 'Classwork', 'Practice', 'DOL'];

export const auditFixture = () => {
  const classId = 'alg1p1';
  const A = '15001/01';
  const B = '15001/51';
  const students = FIRST.map((first, index) => ({ id: `u${index}`, sis: String(1501000 + index), name: `${first} ${LAST[index]}` }));
  // Students 31..34 are in the inclusion section B; 30 is in MathMaster only (on no TEAMS roster).
  const inA = students.slice(0, 30);
  const inB = students.slice(31, 35);
  const loner = students[30];
  const dueOf = (index) => `2026-11-${String(3 + Math.floor(index / 2)).padStart(2, '0')}`;
  // 32 lesson sections (8 lessons × 4 parts); 30 are in TEAMS, made by MathMaster or matched.
  const lessonSections = LESSONS.slice(0, 8).flatMap((lesson, li) => PARTS.map((part, pi) => ({
    key: `${classId}__l${li}${pi === 0 ? '__warmup' : pi === 1 ? '__classwork' : pi === 2 ? '__practice' : '__dol'}`,
    name: `${lesson} - ${part}`, part, li, pi, dueDate: dueOf(li * 4 + pi),
  })));
  const targets = lessonSections.map((lesson, index) => ({
    key: lesson.key, name: lesson.name, dueDate: lesson.dueDate, assignedDate: lesson.dueDate, category: lesson.part === 'DOL' ? 'Test' : 'Daily', closed: index < 28,
    rows: students.filter((student, si) => si !== 30 || index % 3 === 0).map((student, si) => ({ studentId: student.id, sisStudentId: student.sis, grade: 55 + ((si * 7 + index * 11) % 46) })),
  }));
  const gradeOf = (targetIndex, studentIndex) => targets[targetIndex].rows.find((row) => row.studentId === `u${studentIndex}`)?.grade ?? null;

  // Section A's TEAMS columns, in TEAMS's order: teacher's own between MathMaster's.
  const columnsA = [];
  const mirrorA = [];
  const teachersOwn = ['District Benchmark 1', 'Notebook Check', 'Unit 3 Quiz (paper)', 'Participation Wk 10', 'District Benchmark 2', 'Notebook Check 2', 'Participation Wk 11', 'Extra Practice Packet', 'Calculator Check'];
  let teacherIndex = 0;
  lessonSections.forEach((lesson, index) => {
    if (index >= 30) return; // the last two are not in TEAMS yet
    const id = `A${100 + index}`;
    const matched = index === 1 || index === 5;
    columnsA.push({ id, name: matched ? `${index + 1}. ${lesson.part}: ${LESSONS[lesson.li]}` : lesson.name, category: targets[index].category, markingPeriod: 'MP3', assignedDate: lesson.dueDate, dueDate: lesson.dueDate, count: index >= 28 ? 0 : 1, max: 100, source: matched ? 'matched' : 'created', lessonKey: lesson.key });
    if (index % 4 === 3 && teacherIndex < teachersOwn.length) {
      const own = `T${teacherIndex}`;
      columnsA.push({ id: own, name: teachersOwn[teacherIndex], category: teacherIndex % 2 ? 'Daily' : 'Test', markingPeriod: 'MP3', assignedDate: lesson.dueDate, dueDate: lesson.dueDate, count: 1, max: 100, source: 'teams', lessonKey: '' });
      teacherIndex += 1;
    }
  });
  // The rest of the teacher's own, at the end, as TEAMS lists what was added last.
  teachersOwn.slice(teacherIndex).forEach((name, offset) => {
    columnsA.push({ id: `T${teacherIndex + offset}`, name, category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-20', dueDate: '2026-11-20', count: 1, max: 100, source: 'teams', lessonKey: '' });
  });
  // The paper quiz carries a make-up rule (raise only).
  const paperQuiz = columnsA.find((column) => column.name === 'Unit 3 Quiz (paper)');
  paperQuiz.lessonKey = `${classId}__makeup:${A}:${paperQuiz.id}`;
  paperQuiz.source = 'matched';

  const gradesA = new Map(inA.map((student) => [student.sis, {}]));
  const cellsOf = new Map();
  lessonSections.forEach((lesson, index) => {
    const cells = [];
    inA.forEach((student, si) => {
      const mm = gradeOf(index, si);
      let teams = mm;
      let status = 'verified';
      let detail = '';
      const pick = (si * 31 + index * 17) % 97;
      if (index >= 30) { status = 'queued'; teams = null; detail = 'Waiting for the TEAMS assignment'; }
      else if (index >= 28) { status = 'held'; teams = null; detail = 'Not final yet'; }
      else if (pick === 3) { status = 'queued'; teams = null; detail = 'New grade'; }
      else if (pick === 7) { status = 'preserved'; teams = Math.min(100, mm + 12); detail = `TEAMS keeps ${teams}; MathMaster has ${mm}`; }
      else if (pick === 11) { status = 'preserved'; teams = Math.max(0, mm - 15); detail = `TEAMS keeps ${teams}; MathMaster has ${mm}, waiting for your integrity review`; }
      else if (pick === 13) { status = 'queued'; teams = 40; detail = `Correction 40 → ${Math.max(mm, 70)}. Raised by make-up rule, from 40`; }
      else if (pick === 17) { status = 'preserved'; teams = 'EX'; detail = 'TEAMS code EX kept'; }
      else if ((pick === 19 && lesson.part === 'Practice') || (index === 2 && si === 6)) { status = 'excused'; teams = 100; detail = 'Practice Pass'; }
      else if (pick === 23) { status = 'delivered'; teams = null; detail = 'Awaiting read-back'; }
      else if (pick === 29) { status = 'queued'; teams = 85; detail = 'Integrity decision 85 → 0'; }
      const desired = status === 'excused' || detail === 'Not final yet' ? null : (detail.startsWith('Integrity') ? 0 : detail.includes('make-up rule') ? Math.max(mm, 70) : mm);
      cells.push([student.sis, student.id, status, teams ?? '', desired, detail]);
      if (index < 30 && teams !== null && teams !== '') gradesA.get(student.sis)[`A${100 + index}`] = teams;
    });
    if (index % 3 === 0) cells.push([loner.sis, loner.id, 'blocked', '', gradeOf(index, 30), 'Not on any linked TEAMS section for the due date']);
    cellsOf.set(lesson.key, cells);
    mirrorA.push({ key: lesson.key, targetKey: lesson.key, name: lesson.name, dueDate: lesson.dueDate, category: targets[index].category, columnId: index < 30 ? `A${100 + index}` : '', columnName: index < 30 ? lesson.name : '', own: index === 1 || index === 5, ops: {}, exceptions: [], cells });
  });
  // The class's current targets agree with the reading (a confirmed 0 is 0
  // there too), except one grade changed in MathMaster since.
  mirrorA.forEach((lesson, index) => lesson.cells.forEach(([sis, , , , desired, detail]) => {
    const row = targets[index].rows.find((entry) => entry.sisStudentId === sis);
    if (row && desired !== null && !detail.includes('make-up rule')) row.grade = desired;
    // Excused or not final: no row to send (gradeTransferModel.js puts them in excused/withheld).
    if (row && desired === null && !detail.startsWith('Waiting for the TEAMS')) targets[index].rows = targets[index].rows.filter((entry) => entry !== row);
  }));
  targets[0].rows.find((row) => row.studentId === 'u4').grade += 5;
  // The teacher's own columns' grades, and the paper quiz's raise.
  columnsA.filter((column) => column.id.startsWith('T')).forEach((column, ci) => {
    inA.forEach((student, si) => { if ((si + ci) % 9 !== 0) gradesA.get(student.sis)[column.id] = 50 + ((si * 13 + ci * 7) % 51); });
  });
  gradesA.get(inA[2].sis)[paperQuiz.id] = 48;
  mirrorA.push({ key: paperQuiz.lessonKey, targetKey: paperQuiz.lessonKey, name: 'Unit 3 Quiz (paper)', columnId: paperQuiz.id, own: true, ops: {}, exceptions: [], cells: [[inA[2].sis, inA[2].id, 'queued', 48, 70, 'Raised by make-up rule 48 → 70']] });
  // A student on the TEAMS roster MathMaster does not know.
  const stranger = '1509999';
  gradesA.set(stranger, { T0: 77 });

  const copyA = {
    version: 1, sectionRef: A, readAt: '2026-12-05T14:40:00.000Z', markingPeriod: 'MP3', averagesRead: true, columns: columnsA,
    students: [...gradesA].map(([sis, grades]) => ({ sis, average: 60 + (Number(sis) % 37), grades })),
  };
  // Section B: the inclusion students, the same lessons in their own TEAMS columns.
  const columnsB = lessonSections.slice(0, 30).map((lesson, index) => ({ id: `B${100 + index}`, name: lesson.name, category: targets[index].category, markingPeriod: 'MP3', assignedDate: lesson.dueDate, dueDate: lesson.dueDate, count: 1, max: 100, source: 'created', lessonKey: lesson.key }));
  const copyB = {
    version: 1, sectionRef: B, readAt: '2026-12-05T14:41:00.000Z', markingPeriod: 'MP3', averagesRead: true, columns: columnsB,
    students: inB.map((student, si) => ({ sis: student.sis, average: 72 + si, grades: Object.fromEntries(columnsB.map((column, index) => [column.id, gradeOf(index, 31 + si)])) })),
  };
  const mirrorB = lessonSections.slice(0, 30).map((lesson, index) => ({ key: lesson.key, targetKey: lesson.key, name: lesson.name, columnId: `B${100 + index}`, ops: {}, exceptions: [], cells: inB.map((student, si) => [student.sis, student.id, 'verified', gradeOf(index, 31 + si), gradeOf(index, 31 + si), '']) }));

  const assignments = [
    { id: 'm-retake3', title: 'Unit 3 Quiz Retake' },
    { id: 'm-roots', title: 'Nth Roots Make-Up' },
    { id: 'l0', title: 'Literal Equations' },
    { id: 'l1', title: 'Nth Roots' },
  ];
  const makeupRules = {
    // Several options, "all" of them (make-up rules phase 3): the routing
    // screen shows it read-only, and "where from" describes it whole.
    [`${A}|${paperQuiz.id}`]: { options: [{ assignmentId: 'm-retake3', section: '', title: 'Unit 3 Quiz Retake' }, { assignmentId: 'm-roots', section: '', title: 'Nth Roots Make-Up' }], need: 'all', cap: 70, effect: 'raise' },
  };
  const routes = { [lessonSections[30].key]: { post: 'zero' }, [lessonSections[31].key]: { post: 'none' } };
  const answer = {
    classId, selection: { mode: 'all', targetKeys: [] }, sendOnce: null, makeups: {}, makeupRules, routes,
    sections: [
      { sectionRef: A, readAt: copyA.readAt, preview: true, tooLarge: false, mirror: { version: 1, sectionRef: A, readAt: copyA.readAt, lessons: mirrorA }, copy: { readAt: copyA.readAt, preview: true, tooLarge: false, gradebook: copyA } },
      { sectionRef: B, readAt: copyB.readAt, preview: true, tooLarge: false, mirror: { version: 1, sectionRef: B, readAt: copyB.readAt, lessons: mirrorB }, copy: { readAt: copyB.readAt, preview: true, tooLarge: false, gradebook: copyB } },
    ],
  };
  // getTeamsSyncState: what Match lessons uses (the sync's own columns, and the teacher's matches).
  const columnMap = {};
  lessonSections.slice(0, 30).forEach((lesson, index) => {
    if (index !== 1 && index !== 5) columnMap[`${lesson.key}@${A}`] = `A${100 + index}`;
    columnMap[`${lesson.key}@${B}`] = `B${100 + index}`;
  });
  const state = {
    classId, sections: [{ sectionRef: A }, { sectionRef: B }], routes, columnMap,
    matches: { [`${lessonSections[1].key}@${A}`]: { columnId: 'A101' }, [`${lessonSections[5].key}@${A}`]: { columnId: 'A105' } },
    matchesReviewedAt: '2026-12-01T15:00:00Z',
    teamsColumns: {
      [A]: { readAt: copyA.readAt, columns: columnsA.map(({ id, name, category, dueDate, assignedDate, markingPeriod }) => ({ id, name, category, dueDate, assignedDate, markingPeriod })) },
      [B]: { readAt: copyB.readAt, columns: columnsB.map(({ id, name, category, dueDate, assignedDate, markingPeriod }) => ({ id, name, category, dueDate, assignedDate, markingPeriod })) },
    },
  };
  const byId = new Map(students.map((student) => [student.id, student]));
  const bySis = new Map(students.map((student) => [student.sis, student.id]));
  return {
    classId, answer, state, targets, assignments,
    labelFor: ({ studentId }) => byId.get(studentId)?.name || '',
    studentIdFor: (sis) => bySis.get(sis) || '',
  };
};
