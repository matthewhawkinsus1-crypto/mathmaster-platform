/*
 * "SET UP YOUR DISTRICT": what is done, from the lists the Classes tab already holds
 * (docs/plans/2026-12-29-new-district-setup.md, section 3.1). Pure: nothing is read or stored. Reached only with
 * DISTRICT_SETUP_SCREENS on (districtSetupScreens.js).
 */
const list = (value) => (Array.isArray(value) ? value : []);

/**
 * `teachers` as listSignInAccess answers them (email, active, accessLevel). Returns null once the first three steps
 * are done. A step that cannot be done yet carries `waits`, the sentence shown in place of its button.
 */
export const districtSetupSteps = ({ teachers = [], classes = [], students = [] } = {}) => {
  const taught = list(classes).some((entry) => entry?.status !== 'archived' && Boolean(entry?.teacherOfRecord));
  // An administrator may teach: a class with a teacher answers the first step too.
  const hasTeacher = taught || list(teachers).some((entry) => entry?.active !== false && entry?.accessLevel !== 'districtAdmin');
  const hasStudent = list(students).length > 0;
  if (hasTeacher && taught && hasStudent) return null;
  return [
    { id: 'teacher', done: hasTeacher, title: 'Add your teachers.', text: 'They sign in with the Google address you enter.', action: 'Add teachers', waits: null },
    { id: 'class', done: taught, title: 'Create a class for each teacher.', text: 'A class needs its teacher first.', action: 'Create a class', waits: hasTeacher ? null : 'Add a teacher first.' },
    { id: 'student', done: hasStudent, title: 'Add students to their classes.', text: 'Each needs their district student ID and their name.', action: 'Add students', waits: taught ? null : 'Create a class first.' },
  ];
};

/** What the last line says: the part that is each teacher's own. */
export const TEACHERS_DO_THE_REST = {
  title: 'Teachers do the rest.',
  text: 'Each teacher finds their class code under Student Access. Students use it once, the first time they sign in.',
};
