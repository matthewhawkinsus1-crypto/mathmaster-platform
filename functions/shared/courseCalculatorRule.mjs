/**
 * THE NO-CALCULATOR RULE FOR GRADES 6 AND 7 (the owner's rule; STAAR grades 6
 * and 7 are no-calculator).
 *
 * A class whose course is Grade 6 or Grade 7 gets no calculator on anything: no
 * teacher setting, assignment setting, question setting or exam preset can turn
 * one on. The one way past it is a calculator accommodation on the student's
 * support profile; on an item that measures the computation (the fluency
 * standards below, or an item marked `computation`) the accommodation also
 * needs `calculator-override-computation`.
 *
 * Keyed by COURSE, not age: a grade 8 student in an Algebra I class follows
 * Algebra I. The course passed in is the course of the class the work is given
 * for; where there is none (no class, or only a period's legacy course profile)
 * nothing is passed and the rule does not apply, exactly as before.
 *
 * Pure and light, in a module of its own: only the two calculator resolvers
 * import it, so it never rides with classModel.mjs on the first load. The
 * resolvers apply it behind one constant the build folds
 * (src/platform/policies/courseCalculatorSwitch.js).
 */

export const NO_CALCULATOR_COURSES = Object.freeze(['grade6', 'grade7']);

export const courseHasNoCalculator = (course) => NO_CALCULATOR_COURSES.includes(String(course ?? '').trim());

// The fluency standards ("fluently" in the TEKS): operations with integers and
// rational numbers. Every bank item holds its TEKS code in `assessedConstruct`,
// so no item says "computation" itself; this list is how the three readers of
// "is this a computation item?" agree. (8.2C is the owner's to add.)
export const COMPUTATION_FLUENCY_STANDARDS = Object.freeze(['6.3D', '6.3E', '7.3A']);

export const isComputationItem = (item) => {
  const construct = String(item?.assessedConstruct ?? '').trim();
  return construct === 'computation' || COMPUTATION_FLUENCY_STANDARDS.includes(construct);
};

/**
 * The course the rule reads for a student's work (the owner, 2026-12-18): the
 * course of the class the student is in, which the session's profile already
 * holds (a class wins over any legacy period profile); for a student with no
 * class, the one course on record, the period's legacy course profile, which
 * the profile holds then. No course on record: nothing (no rule), and nothing
 * is guessed from anything else. `assignment.classIds`, where the work names
 * its classes, must include the student's class.
 */
export const ruleCourseFor = ({ user = null, assignment = null } = {}) => {
  const classId = user?.classId || null;
  const course = user?.profile?.course || null;
  if (!course) return null;
  const named = Array.isArray(assignment?.classIds) ? assignment.classIds : null;
  if (named && named.length && !named.includes(classId)) return null;
  return course;
};
