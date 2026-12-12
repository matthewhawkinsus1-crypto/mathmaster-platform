/*
 * THE DEMO SCHOOL: `&demo=1` (docs/plans/2026-12-12-demo-school.md).
 *
 * The same synthetic school as every other journey of this harness, shown as
 * the owner records it for a demo video: an invented teacher and school that
 * look real, no student whose name is an edge case for a test ("Name
 * unavailable", a name equal to its id, two students with one name), no id
 * that is not a number, and the weekly Path answering as it does in
 * production. Nothing here reaches a Firebase project: the harness's fakes
 * are unchanged. Without `&demo=1` nothing changes, so no journey moves.
 *
 * Every name is invented. Bluebonnet Ridge is not a real school, and the
 * teacher's address is not a real mailbox.
 */
const params = typeof window !== 'undefined' && window.location
  ? new URLSearchParams(window.location.search)
  : new URLSearchParams();

/** Whether this page is the demo school. */
export const DEMO_SCHOOL = params.get('demo') === '1';

/** The invented teacher the demo school is signed in as. */
export const DEMO_TEACHER = Object.freeze({
  name: 'Elena Navarro',
  email: 'enavarro@bluebonnetridge-hs.org',
});

/** The invented school (named in the video script, not drawn by the app). */
export const DEMO_SCHOOL_NAME = 'Bluebonnet Ridge High School';

/** Today's schedule as the teacher reads it: an ordinary school day. */
export const DEMO_SCHEDULE_LABEL = 'Regular schedule';

/**
 * Every student a different full name, as in a real class: the generated
 * classes repeat a first and last name now and then (two "Parker Adler"s),
 * which a viewer reads as a mistake. A repeated name takes the next first
 * name from `firstNames` that no one in the school has with that last name.
 * Changes `students` in place; ids, classes and work are untouched.
 */
export const giveUniqueNames = (students, firstNames) => {
  const taken = new Set();
  students.forEach((student) => {
    let first = student.firstName;
    for (let step = 1; taken.has(`${first} ${student.lastName}`) && step <= firstNames.length; step += 1) {
      first = firstNames[(firstNames.indexOf(student.firstName) + step) % firstNames.length];
    }
    taken.add(`${first} ${student.lastName}`);
    if (first !== student.firstName) {
      student.firstName = first;
      student.displayName = `${first} ${student.lastName}`;
    }
  });
  return students;
};
