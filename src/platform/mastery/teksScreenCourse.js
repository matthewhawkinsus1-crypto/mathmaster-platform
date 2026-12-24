/*
 * WHICH COURSE THE TEKS & MASTERY SCREEN OPENS ON.
 *
 * It opened on Algebra I whatever class was chosen, so an Algebra II teacher
 * met another course's standards. It opens on the course of the class (or
 * classes) it is showing. Several classes: Algebra I if any
 * of them teaches it, as before, otherwise the first one's course. A class
 * with no course on file, or one with no standards loaded, says nothing, and
 * the screen opens on Algebra I as it did.
 */
import { TEXAS_MATH_ACTIVE_COURSES, getTexasStandardsForCourse } from '../../texasStandards.js';

const DEFAULT_COURSE = 'algebra1';

export const teksCourseForClasses = (classes) => {
  const taught = (Array.isArray(classes) ? classes : [])
    .map((entry) => entry?.course)
    .filter((course) => TEXAS_MATH_ACTIVE_COURSES.some((active) => active.id === course));
  return !taught.length || taught.includes(DEFAULT_COURSE) ? DEFAULT_COURSE : taught[0];
};

// The standard the TEKS Pathway traces before the teacher picks one: of the course on the screen.
export const teksPathwayStart = (courseId) => {
  const standards = getTexasStandardsForCourse(courseId);
  return (standards.find((standard) => standard.code === 'A2.4F') || standards[0])?.code || '';
};
