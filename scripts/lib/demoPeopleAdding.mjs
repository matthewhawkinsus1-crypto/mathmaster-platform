// ADDING PEOPLE TO THE DEMO DISTRICT LATER (scripts/write-demo-people.mjs --add; demoPeopleWriter.mjs writes them).
//
// The first run numbers its classes and students from the start of their ranges, so a second one met the first and was
// refused. With --add the input holds ONLY WHAT IS NEW, and the tool numbers on from what is there:
//   - a new class, for a new teacher or one already on the demo district's staff;
//   - more students in a class that is there ({ "addTo": "<class id>", "students": <count> }).
// Nobody who is there is changed: every write is still a create, and a teacher already on staff is not written again.
//
// The numbers are read before the plan is made, and they are in the plan (its paths), so its fingerprint changes when
// anyone was added since the dry run. They are kept in the run's journal, so --resume makes the same plan.
//
// Its undo is scripts/undo-demo-people.mjs, for people nobody has used yet.

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';

/** The audit action undo-demo-people.mjs writes for each class it takes back. */
export const ADD_UNDONE_ACTION = 'demo_people_add_undone';

const textOf = (value) => String(value ?? '').trim();
const sameClass = (left, right) => ['name', 'period', 'teacherOfRecord'].every((field) => textOf(left[field]).toLowerCase() === textOf(right[field]).toLowerCase());

/**
 * What is there, read from the project: the last class number and student id used, the demo district's classes with
 * their student counts, how many staff records it holds, and the staff records of the teachers the input names
 * (whatever their district: one account belongs to one district).
 */
export const readAddFacts = async ({ db, district, teachers, range }) => {
  const own = (name) => db.collection(name).where(DISTRICT_FIELD, '==', district);
  const inRange = (name) => db.collection(name).orderBy('__name__').startAt(String(range.first)).endAt(String(range.last)).select().get();
  const [classes, staff, roster, idsUsed, keysUsed, undone, named] = await Promise.all([
    db.collection('classes').get(), own('teacherDirectory').select().get(), own('grades').select('classId').get(),
    inRange('grades'), inRange('studentAliases'), own('adminAuditLog').where('action', '==', ADD_UNDONE_ACTION).select().get(),
    Promise.all(teachers.map((email) => db.doc(`teacherDirectory/${email}`).get())),
  ]);
  const numbered = `${district}-class-`;
  const students = roster.docs.map((doc) => doc.data().classId ?? null);
  return {
    lastClass: Math.max(0, ...classes.docs.filter((doc) => doc.id.startsWith(numbered) && /^\d+$/.test(doc.id.slice(numbered.length))).map((doc) => Number(doc.id.slice(numbered.length)))),
    lastStudent: Math.max(range.first - 1, ...[...idsUsed.docs, ...keysUsed.docs].filter((doc) => /^\d{9}$/.test(doc.id)).map((doc) => Number(doc.id))),
    // An undone run's audit entries stay, under its fingerprint; counting them gives the same people a new plan.
    undone: undone.size,
    held: { teachers: staff.size, students: students.length },
    classes: classes.docs.filter((doc) => doc.data()[DISTRICT_FIELD] === district).map((doc) => {
      const { name = '', period = '', status = '', teacherOfRecord = '' } = doc.data();
      return { classId: doc.id, name, period, status, teacherOfRecord, students: students.filter((classId) => classId === doc.id).length };
    }),
    teachers: Object.fromEntries(named.filter((snapshot) => snapshot.exists).map((snapshot) => {
      const { active, accessLevel } = snapshot.data();
      return [snapshot.id, { own: snapshot.data()[DISTRICT_FIELD] === district, active: active === true, accessLevel: accessLevel ?? null }];
    })),
  };
};

/** Why this input cannot be added to what is there. Pure; every reason at once. */
export const addingProblems = ({ input, facts, limits }) => {
  const problems = [];
  if (!facts.classes.length) problems.push('The demo district holds no class yet: make its first people without --add.');
  const fresh = input.classes.filter((entry) => !entry.addTo);
  const adding = input.classes.filter((entry) => entry.addTo);
  if (!input.classes.length) problems.push('The input names no class: nothing to add.');
  adding.forEach(({ addTo, students }, index) => {
    const there = facts.classes.find((entry) => entry.classId === addTo);
    if (!there) problems.push(`addTo "${addTo}" is not a class of the demo district.`);
    else if (there.status !== 'active') problems.push(`The class "${addTo}" is "${there.status}", not active.`);
    else if (!there.teacherOfRecord) problems.push(`The class "${addTo}" has no teacher of record.`);
    else if (there.students + students > limits.studentsPerClass) problems.push(`The class "${addTo}" would have ${there.students + students} students: at most ${limits.studentsPerClass} a class.`);
    if (adding.findIndex((entry) => entry.addTo === addTo) !== index) problems.push(`addTo "${addTo}" is there twice: give one count.`);
  });
  fresh.forEach((entry) => {
    const same = facts.classes.find((there) => sameClass(there, entry));
    if (same) problems.push(`A class with this name, period and teacher is there already ("${same.classId}"): with --add the input holds only what is new. To put more students in it, use addTo.`);
  });
  input.teachers.filter((email) => !fresh.some((entry) => entry.teacherOfRecord === email)).forEach((email) => {
    problems.push(`teachers[${input.teachers.indexOf(email)}] has no new class in the input, so nothing would be written for them.`);
  });
  const known = input.teachers.filter((email) => facts.teachers[email]);
  const elsewhere = known.filter((email) => !facts.teachers[email].own).length;
  const stopped = known.filter((email) => facts.teachers[email].own && !(facts.teachers[email].active && facts.teachers[email].accessLevel === 'teacher')).length;
  if (elsewhere) problems.push(`${elsewhere} teacher(s) have a staff record that is not the demo district's: one account belongs to one district, and nothing moves it (guard 11).`);
  if (stopped) problems.push(`${stopped} teacher(s) are on the demo district's staff but not as an active teacher.`);
  const total = (kind, held, added) => { if (held + added > limits[kind]) problems.push(`The demo district would have ${held + added} ${kind}: at most ${limits[kind]}, those there included.`); };
  total('teachers', facts.held.teachers, input.teachers.length - known.length);
  total('classes', facts.classes.length, fresh.length);
  total('students', facts.held.students, input.classes.reduce((sum, entry) => sum + entry.students, 0));
  return problems;
};
