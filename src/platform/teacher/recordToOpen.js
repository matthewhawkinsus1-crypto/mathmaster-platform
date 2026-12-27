/*
 * WHICH STUDENT'S FULL RECORD STUDENTS OPENS NEXT.
 *
 * Asked for from outside that screen (a student's panel, "Open full student
 * record") and answered by StudentsRoster, which clears it once the record is
 * drawn, so coming back to Students later shows the list. Kept here and not in
 * App, whose code a student's Chromebook downloads too. TeacherWorkspace alone
 * imports this and hands it to StudentsRoster: a second importer would make it
 * a file of its own in the build, which every page's list of files names.
 */
let asked = null;
const listeners = new Set();

export const recordToOpenStore = {
  read: () => asked,
  ask: (student) => {
    asked = student;
    listeners.forEach((listener) => listener());
  },
  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
