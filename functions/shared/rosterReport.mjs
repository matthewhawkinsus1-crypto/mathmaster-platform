// WHAT A ROSTER WOULD CHANGE: one comparison, for every rostering connector.
//
// A connector hands core a roster snapshot in the standard's terms
// (rosterContract.mjs). This compares it with MathMaster's own students,
// classes and teachers and says what would change: new students, moved
// students, missing ones, new classes, teacher changes, and everything it
// could not decide. A file, ClassLink, Clever and Edlink all get this same
// comparison, so none of them carries matching logic of its own
// (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section 3.5).
//
// IT IS A REPORT. planRosterReport is a pure function: it is handed records
// and returns data. It reads no database and writes nothing, and nothing in
// this module can. Turning a report into changes is a later, separate step.
//
// HOW A RECORD IN THE ROSTER IS MATCHED TO ONE OF OURS, in this order, and
// never by a name:
//
//   a student   a lookup entry for the user's sourcedId (outsideIds.mjs);
//               otherwise the user's `identifier` equals exactly one
//               student's district number; otherwise new
//   a teacher   a lookup entry; otherwise the user's email is a MathMaster
//               teacher's; otherwise not one of ours
//   a class     a lookup entry; otherwise, for a class one of our teachers
//               teaches, its students: more than half of the class's matched
//               students, and at least two, are in one MathMaster class
//               today; otherwise new
//
// Matching a class by its students is evidence, and the report shows it as
// evidence. It is good enough to report on. A step that applies changes acts
// only on a class a person has linked. It is asked only of a class one of
// our teachers teaches, because the same children sit together in English and
// in Algebra: who is in a class does not say which class it is, and who
// teaches it does. Two roster classes that match one of ours equally are
// left undecided, and their students are held, not reported as moved.
//
// ONE CLASS PER STUDENT IS NOT ASSUMED HERE. MathMaster's side is read
// through rosterMembership.mjs, which answers with lists; the roster's side
// is enrollments. Where the roster says more than MathMaster can hold today
// (a student in two of our classes, a class with two teachers) the report
// says so in a finding. It never picks one quietly.
//
// Pure and shared. No Firestore, no React, no Node built-ins.

import { indexOutsideIds, isOurLabel } from './outsideIds.mjs';
import { ROSTER_CONTRACT_VERSION, RosterContractError, countsOn } from './rosterContract.mjs';
import { classIdsOfStudent, teachersOfClass } from './rosterMembership.mjs';
import { canonicalDistrictStudentId, effectiveDistrictStudentId, isMergedStudentRecord, studentAccountIdOf } from './studentDistrictId.mjs';

/**
 * Which of the roster's classes are looked at. A district's feed holds every
 * class in the district and almost none are ours, so by default only classes
 * that are linked or that a MathMaster teacher teaches (`teachers`). `all`:
 * every class, for a small file a district prepared for MathMaster.
 */
export const ROSTER_REPORT_SCOPES = Object.freeze(['teachers', 'all']);

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const text = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
const lower = (value) => text(value).toLowerCase();
const fold = (value) => lower(value).replace(/\s+/g, ' ');
const inOrder = (key) => (a, b) => { const x = key(a); const y = key(b); return x < y ? -1 : x > y ? 1 : 0; };
const pushTo = (map, key, value) => { if (!map.has(key)) map.set(key, []); map.get(key).push(value); };
const deepFreeze = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
  return value;
};

/**
 * What a roster would change.
 *
 *   snapshot  a roster snapshot (rosterContract.mjs buildRosterSnapshot)
 *   problems  what the connector could not read from its source; a report
 *             made from a source with rows left out says so
 *   records   MathMaster's own, as stored: { students, classes, teachers }
 *   links     outside-id entries (outsideIds.mjs outsideIdEntry). Those of
 *             this district and this roster's system are used.
 *   district  our id for the district
 *   today     'YYYY-MM-DD': the day enrollments and terms are judged on. It
 *             is handed in, so the same inputs always give the same report.
 *   scope     one of ROSTER_REPORT_SCOPES
 */
export const planRosterReport = ({ snapshot, problems: sourceProblems = [], records = {}, links = [], district, today, scope = 'teachers' } = {}) => {
  if (!isRecord(snapshot) || snapshot.contract !== ROSTER_CONTRACT_VERSION) throw new RosterContractError(`A roster report is made from a roster snapshot of contract version ${ROSTER_CONTRACT_VERSION}.`);
  if (!isOurLabel(district)) throw new RosterContractError('A roster report is for one district: district is our id for it.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text(today))) throw new RosterContractError('A roster report is told the day it is for: today is written YYYY-MM-DD.');
  if (!ROSTER_REPORT_SCOPES.includes(scope)) throw new RosterContractError(`scope must be one of: ${ROSTER_REPORT_SCOPES.join(', ')}.`);
  const { modes, system } = snapshot.source;
  const lookup = indexOutsideIds(links, { district, system });

  const findings = [];
  const find = (code, message, detail = {}) => findings.push({ code, message, ...detail });

  /* ------------------------------------------------------- MathMaster's side */

  const students = (Array.isArray(records.students) ? records.students : []).filter(isRecord).filter((record) => !isMergedStudentRecord(record)).map((record) => ({
    id: studentAccountIdOf(record),
    number: canonicalDistrictStudentId(effectiveDistrictStudentId(record)),
    classIds: classIdsOfStudent(record),
    disabled: record.status === 'disabled',
    firstName: text(record.firstName),
    lastName: text(record.lastName),
  })).filter((student) => student.id);
  const studentById = new Map(students.map((student) => [student.id, student]));
  const studentsByNumber = new Map();
  students.filter((student) => student.number).forEach((student) => pushTo(studentsByNumber, student.number, student));
  const studentsOfOurClass = new Map();
  students.forEach((student) => student.classIds.forEach((classId) => pushTo(studentsOfOurClass, classId, student)));

  const classes = (Array.isArray(records.classes) ? records.classes : []).filter(isRecord).map((record) => ({
    classId: text(record.classId),
    name: text(record.name),
    period: text(record.period),
    archived: record.status === 'archived',
    teachers: teachersOfClass(record),
  })).filter((entry) => entry.classId);
  const classById = new Map(classes.map((entry) => [entry.classId, entry]));
  const ourTeachers = new Set((Array.isArray(records.teachers) ? records.teachers : []).map((entry) => lower(isRecord(entry) ? entry.email ?? entry.id : entry)).filter(Boolean));

  /* ----------------------------------------------------------- the roster's */

  const userById = new Map(snapshot.users.map((user) => [user.sourcedId, user]));
  const rosterClassById = new Map(snapshot.classes.map((entry) => [entry.sourcedId, entry]));
  const sessionById = new Map(snapshot.academicSessions.map((entry) => [entry.sourcedId, entry]));
  // The roster's people who are students: by an enrollment as one, or by a role. A teacher's staff number is
  // never read as a student's number, though the two may be the same digits.
  const studentUserIds = new Set([
    ...snapshot.enrollments.filter((enrollment) => enrollment.role === 'student').map((enrollment) => enrollment.userSourcedId),
    ...snapshot.users.filter((user) => user.roles.some((entry) => entry.role === 'student')).map((user) => user.sourcedId),
  ]);
  const studentUsers = snapshot.users.filter((user) => studentUserIds.has(user.sourcedId));
  // A person the roster marks for deletion is not a second claimant: a district that re-issues its ids sends
  // the old person marked for deletion beside the new one, with the same number.
  const usersByNumber = new Map();
  studentUsers.filter((user) => user.status === 'active').forEach((user) => { const number = canonicalDistrictStudentId(user.identifier); if (number) pushTo(usersByNumber, number, user); });

  /** Our student for one of the roster's students: { how, student }. */
  const studentMatches = new Map();
  const studentOf = (user) => {
    if (studentMatches.has(user.sourcedId)) return studentMatches.get(user.sourcedId);
    let match;
    const linked = lookup.recordFor('user', user.sourcedId);
    const number = canonicalDistrictStudentId(user.identifier);
    if (linked?.kind === 'student' && studentById.has(linked.id)) match = { how: 'link', student: studentById.get(linked.id) };
    else if (linked?.kind === 'student') match = { how: 'stale-link', student: null, linkedId: linked.id };
    else if (!user.identifier) match = { how: 'no-identifier', student: null };
    else if (!number) match = { how: 'identifier-not-a-number', student: null };
    else if ((usersByNumber.get(number) || []).length > 1 && user.status === 'active') match = { how: 'identifier-twice-in-roster', student: null };
    else if (!studentsByNumber.has(number)) match = { how: 'none', student: null };
    else if (studentsByNumber.get(number).length > 1) match = { how: 'number-twice-in-mathmaster', student: null };
    else match = { how: 'identifier', student: studentsByNumber.get(number)[0] };
    studentMatches.set(user.sourcedId, match);
    return match;
  };

  /** The MathMaster teacher a roster user is, by email, or ''. */
  const teacherOf = (user) => {
    const linked = lookup.recordFor('user', user.sourcedId);
    if (linked?.kind === 'teacher' && ourTeachers.has(lower(linked.id))) return lower(linked.id);
    return user.email && ourTeachers.has(user.email) ? user.email : '';
  };

  // The enrollments that count today: the row, its person and its class are all live, and its dates hold.
  const leftOut = { classesNotRunning: 0, homerooms: 0, classesWithNoMathMasterTeacher: 0, enrollmentsOfUnknownClassOrPerson: 0, enrollmentsInOtherRoles: 0 };
  const studentsOfClass = new Map();
  const teachersOfRosterClass = new Map();
  const markedForDeletion = new Set();
  for (const enrollment of snapshot.enrollments) {
    const user = userById.get(enrollment.userSourcedId);
    const rosterClass = rosterClassById.get(enrollment.classSourcedId);
    if (!user || !rosterClass) { leftOut.enrollmentsOfUnknownClassOrPerson += 1; continue; }
    if (enrollment.role !== 'student' && enrollment.role !== 'teacher') { leftOut.enrollmentsInOtherRoles += 1; continue; }
    const live = enrollment.status === 'active' && user.status === 'active' && rosterClass.status === 'active';
    if (!live && enrollment.role === 'student') markedForDeletion.add(`${enrollment.classSourcedId}\n${enrollment.userSourcedId}`);
    if (!live || !countsOn(enrollment, today)) continue;
    if (enrollment.role === 'student') pushTo(studentsOfClass, rosterClass.sourcedId, user);
    else pushTo(teachersOfRosterClass, rosterClass.sourcedId, { user, primary: enrollment.primary === true });
  }

  /** Whether a class is running: live, not a homeroom, and (when its terms are known) at least one has not ended. */
  const running = (rosterClass) => {
    if (rosterClass.status !== 'active') return 'classesNotRunning';
    if (rosterClass.classType === 'homeroom') return 'homerooms';
    const terms = rosterClass.termSourcedIds.map((id) => sessionById.get(id)).filter(Boolean);
    if (terms.length && terms.every((term) => term.endDate && term.endDate <= today)) return 'classesNotRunning';
    return '';
  };
  const runningClasses = [];
  for (const rosterClass of snapshot.classes) {
    const why = running(rosterClass);
    if (why) leftOut[why] += 1;
    else runningClasses.push(rosterClass);
  }

  /* ---------------------------------------------------------------- classes */

  // 1. By a lookup entry.
  const matchOf = new Map();
  const claimed = new Map();
  for (const rosterClass of runningClasses) {
    const linked = lookup.recordFor('class', rosterClass.sourcedId);
    if (linked?.kind !== 'class') continue;
    const ours = classById.get(linked.id);
    if (!ours) { find('link-to-a-class-we-do-not-have', `The roster class "${rosterClass.title}" is linked to a MathMaster class that no longer exists. It is treated as not linked.`, { classSourcedId: rosterClass.sourcedId, classId: linked.id }); continue; }
    if (ours.archived) find('linked-class-is-archived', `The roster class "${rosterClass.title}" is linked to "${ours.name}", which is archived in MathMaster.`, { classSourcedId: rosterClass.sourcedId, classId: ours.classId });
    matchOf.set(rosterClass.sourcedId, { how: 'link', classId: ours.classId });
    pushTo(claimed, ours.classId, rosterClass.sourcedId);
  }
  // Which running classes are looked at: the linked ones, and those one of our teachers teaches (or every one).
  const inScope = [];
  for (const rosterClass of runningClasses) {
    const taughtHere = (teachersOfRosterClass.get(rosterClass.sourcedId) || []).some(({ user }) => teacherOf(user));
    if (scope === 'all' || matchOf.has(rosterClass.sourcedId) || taughtHere) inScope.push(rosterClass);
    else leftOut.classesWithNoMathMasterTeacher += 1;
  }
  const scopeIds = new Set(inScope.map((entry) => entry.sourcedId));

  // 2. By its students: evidence, shown as evidence. Asked only of a class that is looked at.
  const proposedFor = new Map();
  for (const rosterClass of inScope) {
    if (matchOf.has(rosterClass.sourcedId)) continue;
    const tally = new Map();
    let matched = 0;
    for (const user of studentsOfClass.get(rosterClass.sourcedId) || []) {
      const { student } = studentOf(user);
      if (!student) continue;
      matched += 1;
      student.classIds.filter((classId) => classById.has(classId) && !classById.get(classId).archived).forEach((classId) => tally.set(classId, (tally.get(classId) || 0) + 1));
    }
    // A class of ours that a person has linked is that roster class's, whoever else its students sit with.
    const [best, second] = [...tally.entries()].filter(([classId]) => !claimed.has(classId)).sort((a, b) => b[1] - a[1]);
    if (!best || best[1] < 2 || best[1] * 2 <= matched || (second && second[1] === best[1])) continue;
    pushTo(proposedFor, best[0], { classSourcedId: rosterClass.sourcedId, match: { how: 'students', classId: best[0], matched: best[1], of: matched } });
  }
  // One class of ours, several roster classes: the one that holds more of its students is it. Level, nobody is.
  const undecided = new Map();
  for (const [classId, proposed] of proposedFor) {
    const most = Math.max(...proposed.map((entry) => entry.match.matched));
    const top = proposed.filter((entry) => entry.match.matched === most);
    if (top.length === 1) { matchOf.set(top[0].classSourcedId, top[0].match); pushTo(claimed, classId, top[0].classSourcedId); continue; }
    const rivals = top.map((entry) => entry.classSourcedId).sort();
    rivals.forEach((classSourcedId) => undecided.set(classSourcedId, classId));
    find('several-roster-classes-match-one-of-ours', `${rivals.length} roster classes match the MathMaster class "${classById.get(classId).name}" equally. None is matched, and their students are held, until a person links the right one.`, { classId, classSourcedIds: rivals });
  }

  /** Who teaches a roster class: the one the roster marks primary, and the rest. */
  const teachingOf = (rosterClass) => {
    const all = (teachersOfRosterClass.get(rosterClass.sourcedId) || []).map(({ user, primary }) => ({
      sourcedId: user.sourcedId, email: user.email, givenName: user.givenName, familyName: user.familyName, teacher: teacherOf(user), primary,
    })).sort(inOrder((entry) => entry.sourcedId));
    const marked = all.filter((entry) => entry.primary);
    const primary = marked.length === 1 ? marked[0] : marked.length === 0 && all.length === 1 ? all[0] : null;
    const how = marked.length === 1 ? 'marked' : primary ? 'only-teacher' : all.length === 0 ? 'no-teacher' : marked.length > 1 ? 'several-marked' : 'none-marked';
    return { primary, how, others: all.filter((entry) => entry !== primary) };
  };

  const classLines = [];
  const newClasses = [];
  const teacherChanges = [];
  for (const rosterClass of [...inScope].sort(inOrder((entry) => entry.sourcedId))) {
    const match = matchOf.get(rosterClass.sourcedId) || (undecided.has(rosterClass.sourcedId) ? { how: 'undecided', classId: null, couldBe: undecided.get(rosterClass.sourcedId) } : { how: 'none', classId: null });
    const teaching = teachingOf(rosterClass);
    const line = {
      classSourcedId: rosterClass.sourcedId,
      title: rosterClass.title,
      periods: rosterClass.periods,
      schoolSourcedId: rosterClass.schoolSourcedId,
      match,
      primaryTeacher: teaching.primary && { sourcedId: teaching.primary.sourcedId, email: teaching.primary.email, isMathMasterTeacher: Boolean(teaching.primary.teacher) },
      primaryTeacherHow: teaching.how,
      studentsEnrolled: (studentsOfClass.get(rosterClass.sourcedId) || []).length,
    };
    classLines.push(line);
    if (match.how === 'none') newClasses.push(line);
    if (teaching.others.length || teaching.how === 'several-marked' || teaching.how === 'none-marked') {
      find('class-has-several-teachers', teaching.primary
        ? `The roster class "${rosterClass.title}" has ${teaching.others.length + 1} teachers. MathMaster holds one teacher per class: the one the roster marks as primary. The others are not held.`
        : `The roster class "${rosterClass.title}" has several teachers and the roster ${teaching.how === 'several-marked' ? 'marks more than one' : 'marks none'} as primary. No teacher of record is named for it.`, {
        classSourcedId: rosterClass.sourcedId, classId: match.classId, primary: teaching.primary?.sourcedId ?? null, others: teaching.others.map((entry) => entry.sourcedId),
      });
    }
    // No teacher, said by a roster whose enrollments came in full (a list of changes only says nothing of who
    // still teaches), and news: the class is new, or ours has a teacher the roster no longer names.
    const oursHasTeacher = Boolean(match.classId && classById.get(match.classId).teachers.length);
    if (teaching.how === 'no-teacher' && modes.enrollments === 'bulk' && (!match.classId || oursHasTeacher)) {
      find('class-has-no-teacher', `The roster class "${rosterClass.title}" has no teacher in the roster today. No teacher of record can be named for it. (By default the report looks only at classes a MathMaster teacher teaches or that are linked, so a class with no teacher is found only when it is linked, or with every class looked at.)`, {
        classSourcedId: rosterClass.sourcedId, classId: match.classId,
      });
    }
    // A teacher the roster gives no email, and no link names: nothing says whether they are one of ours.
    [teaching.primary, ...teaching.others].filter((entry) => entry && !entry.teacher && !entry.email).forEach((entry) => {
      find('roster-teacher-has-no-email', `A teacher of the roster class "${rosterClass.title}" has no email in the roster and no link, so MathMaster cannot tell whether they are one of its teachers.`, {
        classSourcedId: rosterClass.sourcedId, classId: match.classId, userSourcedId: entry.sourcedId,
      });
    });
    if (match.classId && teaching.primary) {
      const ours = classById.get(match.classId).teachers.find((entry) => entry.primary)?.email || null;
      const theirs = teaching.primary.teacher || teaching.primary.email || null;
      if (theirs !== ours) {
        teacherChanges.push({
          classId: match.classId, classSourcedId: rosterClass.sourcedId, from: ours,
          to: { sourcedId: teaching.primary.sourcedId, email: teaching.primary.email, isMathMasterTeacher: Boolean(teaching.primary.teacher) },
          inferred: teaching.how === 'only-teacher',
        });
      }
    }
  }

  /* --------------------------------------------------------------- students */

  // Each roster person's classes in scope.
  const targetsOf = new Map();
  for (const rosterClass of inScope) {
    for (const user of studentsOfClass.get(rosterClass.sourcedId) || []) pushTo(targetsOf, user.sourcedId, rosterClass);
  }
  // Two live roster people who match one student of ours: neither is decided.
  const rosterPeopleOf = new Map();
  for (const user of studentUsers) { const { student } = studentOf(user); if (student) pushTo(rosterPeopleOf, student.id, user); }
  const contested = new Set();
  for (const [studentId, everyone] of rosterPeopleOf) {
    const people = everyone.filter((user) => user.status === 'active');
    if (people.length < 2) continue;
    contested.add(studentId);
    find('several-roster-people-match-one-student', `${people.length} people in the roster match one MathMaster student. Nothing is reported for them until a person says which is right.`, { studentId, userSourcedIds: people.map((user) => user.sourcedId).sort() });
  }

  const UNDECIDED = {
    'identifier-twice-in-roster': (user) => `Two people in the roster have the identifier "${user.identifier}". Neither is matched.`,
    'number-twice-in-mathmaster': (user) => `Two MathMaster students have the district number "${user.identifier}". The roster's person is matched to neither.`,
    'stale-link': () => 'A person in the roster is linked to a MathMaster student that no longer exists. They are not matched.',
  };
  const targetLine = (rosterClass) => ({ classSourcedId: rosterClass.sourcedId, title: rosterClass.title, classId: matchOf.get(rosterClass.sourcedId)?.classId ?? null });
  const newStudents = [];
  const movedStudents = [];
  const nameDifferences = [];
  const movedIds = new Set();
  let unchanged = 0;
  let held = 0;
  for (const [userSourcedId, targets] of [...targetsOf.entries()].sort(inOrder(([id]) => id))) {
    const user = userById.get(userSourcedId);
    const match = studentOf(user);
    const to = targets.map(targetLine).sort(inOrder((entry) => entry.classSourcedId));
    if (UNDECIDED[match.how]) { find(match.how, UNDECIDED[match.how](user), { userSourcedId }); continue; }
    if (to.length > 1 && !contested.has(match.student?.id)) {
      find('student-in-several-classes', `A student is in ${to.length} classes in the roster. MathMaster holds one class per student today, so only one can be held.`, { studentId: match.student?.id ?? null, userSourcedId, classes: to });
    }
    if (!match.student) {
      newStudents.push({ userSourcedId, identifier: user.identifier, givenName: user.givenName, familyName: user.familyName, classes: to });
      if (match.how !== 'none') {
        find('new-student-cannot-be-checked', match.how === 'no-identifier'
          ? 'A new person in the roster has no identifier and no link, so MathMaster cannot tell them from a student it already has.'
          : `A new person in the roster has the identifier "${user.identifier}", which is not a district student number as MathMaster keeps them (digits only). They cannot be matched by it.`, { userSourcedId });
      }
      continue;
    }
    const { student } = match;
    if (contested.has(student.id)) continue;
    if (!user.enabledUser) find('roster-person-is-disabled', 'A person the roster marks as not enabled is enrolled in a class.', { userSourcedId, studentId: student.id });
    if (student.disabled) find('student-account-is-disabled', 'A student whose MathMaster account is deactivated is enrolled in a class in the roster.', { userSourcedId, studentId: student.id });
    const ourTargets = to.filter((entry) => entry.classId);
    if (fold(user.givenName) !== fold(student.firstName) || fold(user.familyName) !== fold(student.lastName)) {
      nameDifferences.push({ studentId: student.id, userSourcedId, ours: { firstName: student.firstName, lastName: student.lastName }, roster: { givenName: user.givenName, familyName: user.familyName } });
    }
    if (ourTargets.some((entry) => student.classIds.includes(entry.classId))) { unchanged += 1; continue; }
    // One of their classes could not be told from another: where they would go is not known yet.
    if (targets.some((rosterClass) => undecided.has(rosterClass.sourcedId))) { held += 1; movedIds.add(student.id); continue; }
    movedIds.add(student.id);
    movedStudents.push({ studentId: student.id, userSourcedId, from: [...student.classIds], to, matchedBy: match.how });
  }

  // Missing: a student of ours in a matched class whom the roster no longer puts there.
  const enrollmentsAreFull = modes.enrollments === 'bulk';
  const missingStudents = [];
  const cannotBeMatched = [];
  // One class of ours may be several roster classes (two sections a person linked to it): a student in any of
  // them is still in ours.
  const rosterClassesOf = new Map();
  for (const rosterClass of inScope) { const match = matchOf.get(rosterClass.sourcedId); if (match) pushTo(rosterClassesOf, match.classId, rosterClass); }
  for (const [classId, rosterClasses] of rosterClassesOf) {
    const classSourcedIds = rosterClasses.map((rosterClass) => rosterClass.sourcedId).sort();
    const enrolled = new Set(rosterClasses.flatMap((rosterClass) => studentsOfClass.get(rosterClass.sourcedId) || []).map((user) => studentOf(user).student?.id).filter(Boolean));
    for (const student of studentsOfOurClass.get(classId) || []) {
      if (student.disabled || enrolled.has(student.id) || movedIds.has(student.id) || contested.has(student.id)) continue;
      const people = rosterPeopleOf.get(student.id) || [];
      const marked = people.some((user) => classSourcedIds.some((classSourcedId) => markedForDeletion.has(`${classSourcedId}\n${user.sourcedId}`)));
      const line = { studentId: student.id, classId, classSourcedIds };
      if (marked) missingStudents.push({ ...line, reason: 'marked-for-deletion' });
      // From a file of changes only, a student who is not mentioned is unchanged, not missing.
      else if (!enrollmentsAreFull) continue;
      else if (people.some((user) => user.status === 'active')) missingStudents.push({ ...line, reason: 'not-enrolled-in-this-class' });
      // Every roster person who was this student is marked for deletion: the roster is saying they are gone.
      else if (people.length) missingStudents.push({ ...line, reason: 'marked-for-deletion' });
      else if (!student.number && !lookup.idsOf('student', student.id).length) cannotBeMatched.push(line);
      else if (modes.users === 'bulk') missingStudents.push({ ...line, reason: 'not-in-the-roster' });
    }
  }
  cannotBeMatched.sort(inOrder((entry) => entry.studentId)).forEach((line) => find('our-student-cannot-be-matched', 'A MathMaster student has no district number and no link, so the roster cannot say whether they are still in their class.', line));

  const matchedOurs = new Set([...[...matchOf.entries()].filter(([classSourcedId]) => scopeIds.has(classSourcedId)).map(([, match]) => match.classId), ...undecided.values()]);
  const classesNotInRoster = modes.classes === 'bulk'
    ? classes.filter((entry) => !entry.archived && !matchedOurs.has(entry.classId)).map((entry) => ({ classId: entry.classId, name: entry.name, period: entry.period })).sort(inOrder((entry) => entry.classId))
    : [];

  /* ------------------------------------------------------------- the report */

  const unread = sourceProblems.filter((problem) => problem?.dropped || problem?.fatal).length;
  const cautions = [];
  if (unread) cautions.push(`${unread} row${unread === 1 ? '' : 's'} or file${unread === 1 ? '' : 's'} of the source could not be read. A student or class reported as missing may be one of them.`);
  if (!enrollmentsAreFull) cautions.push(`The roster's enrollments were sent as ${modes.enrollments === 'delta' ? 'changes only' : 'nothing at all'}, so a student is reported missing only where the roster marks them for deletion.`);
  if (modes.users !== 'bulk') cautions.push('The roster\'s people were not sent in full, so a student the roster does not mention is not reported as missing.');

  return deepFreeze({
    mode: 'report',
    writes: 0,
    contract: ROSTER_CONTRACT_VERSION,
    district,
    today,
    scope,
    source: snapshot.source,
    cautions,
    counts: {
      roster: Object.fromEntries(['orgs', 'academicSessions', 'courses', 'classes', 'users', 'enrollments'].map((name) => [name, snapshot[name].length])),
      schools: snapshot.orgs.filter((org) => org.type === 'school').length,
      classesLookedAt: inScope.length,
      studentsUnchanged: unchanged,
      studentsHeld: held,
      leftOut,
    },
    classes: classLines,
    newClasses,
    classesNotInRoster,
    newStudents,
    movedStudents: movedStudents.sort(inOrder((entry) => entry.studentId)),
    missingStudents: missingStudents.sort(inOrder((entry) => `${entry.studentId}\n${entry.classId}`)),
    teacherChanges,
    nameDifferences: nameDifferences.sort(inOrder((entry) => entry.studentId)),
    findings,
    sourceProblems: sourceProblems.map((problem) => ({ ...problem })),
  });
};

const count = (number, one, many = `${one}s`) => `${number} ${number === 1 ? one : many}`;

/**
 * A report in sentences, for a person: what would change, in the order they
 * would act on it, and what MathMaster could not decide. It names no student:
 * the lines are counts, and the report itself holds who.
 */
export const describeRosterReport = (report) => {
  const lines = [
    `Roster report for ${report.district}, as of ${report.today}. Nothing was changed.`,
    `The roster has ${count(report.counts.roster.classes, 'class', 'classes')}, ${count(report.counts.roster.users, 'person', 'people')} and ${count(report.counts.roster.enrollments, 'enrollment')}; ${count(report.counts.classesLookedAt, 'class was', 'classes were')} looked at.`,
    ...report.cautions.map((caution) => `Caution: ${caution}`),
    `${count(report.newStudents.length, 'new student')}.`,
    `${count(report.movedStudents.length, 'student')} would move to another class.`,
    `${count(report.missingStudents.length, 'student')} of ours ${report.missingStudents.length === 1 ? 'is' : 'are'} no longer in ${report.missingStudents.length === 1 ? 'their class' : 'their classes'} in the roster.`,
    `${count(report.counts.studentsUnchanged, 'student')} would not change.`,
    ...(report.counts.studentsHeld ? [`${count(report.counts.studentsHeld, 'student is', 'students are')} held until a person says which roster class is theirs.`] : []),
    `${count(report.newClasses.length, 'new class', 'new classes')}; ${count(report.classesNotInRoster.length, 'class', 'classes')} of ours ${report.classesNotInRoster.length === 1 ? 'is' : 'are'} not in the roster.`,
    `${count(report.teacherChanges.length, 'class', 'classes')} would change teacher.`,
    `${count(report.nameDifferences.length, 'student')} ${report.nameDifferences.length === 1 ? 'has' : 'have'} a different name in the roster.`,
  ];
  const byCode = new Map();
  report.findings.forEach((finding) => byCode.set(finding.code, (byCode.get(finding.code) || 0) + 1));
  if (byCode.size) lines.push(`Could not be decided, or needs a person: ${[...byCode.entries()].sort(inOrder(([code]) => code)).map(([code, number]) => `${code} (${number})`).join(', ')}.`);
  const { leftOut } = report.counts;
  lines.push(`Left out: ${count(leftOut.classesWithNoMathMasterTeacher, 'class', 'classes')} no MathMaster teacher teaches, ${count(leftOut.homerooms, 'homeroom')}, ${count(leftOut.classesNotRunning, 'class', 'classes')} not running, ${count(leftOut.enrollmentsInOtherRoles, 'enrollment')} in another role, ${count(leftOut.enrollmentsOfUnknownClassOrPerson, 'enrollment')} of a class or person the roster does not contain.`);
  return lines;
};

/**
 * MathMaster's own hand-kept roster, stated in the standard's terms: each
 * class, student and teacher, and one enrollment per student and per teacher
 * of record. Returns what buildRosterSnapshot takes, and the links that say
 * each stated record is the record it was stated from.
 *
 * Compared with the records it came from, the report must say nothing would
 * change: the check that the mapping loses nothing in either direction. It is
 * also most of what an export of a district's roster in the standard's layout
 * needs.
 */
export const statedRoster = ({ students = [], classes = [], teachers = [] } = {}, { system = 'mathmaster', district, linkedAt = '', linkedBy = 'stated from MathMaster\'s own records' } = {}) => {
  const link = (kind, id, record) => ({ district, system, kind, outsideId: id, record, status: 'active', linkedAt, linkedBy });
  const lists = { classes: [], users: [], enrollments: [] };
  const links = [];
  const teacherEmails = new Set((Array.isArray(teachers) ? teachers : []).map((entry) => lower(isRecord(entry) ? entry.email ?? entry.id : entry)).filter(Boolean));
  const liveClasses = classes.filter(isRecord).filter((entry) => text(entry.classId) && entry.status !== 'archived');
  for (const entry of liveClasses) {
    const classId = text(entry.classId);
    lists.classes.push({ sourcedId: classId, title: text(entry.name), classType: 'scheduled', periods: text(entry.period) ? [text(entry.period)] : [], termSourcedIds: [] });
    links.push(link('class', classId, { kind: 'class', id: classId }));
    teachersOfClass(entry).forEach(({ email, primary }) => {
      teacherEmails.add(email);
      lists.enrollments.push({ sourcedId: `${classId}|teacher|${email}`, classSourcedId: classId, userSourcedId: email, role: 'teacher', primary });
    });
  }
  for (const email of [...teacherEmails].sort()) {
    lists.users.push({ sourcedId: email, email, enabledUser: true, roles: [{ role: 'teacher', roleType: 'primary', orgSourcedId: '' }] });
    links.push(link('user', email, { kind: 'teacher', id: email }));
  }
  const liveClassIds = new Set(liveClasses.map((entry) => text(entry.classId)));
  for (const record of students.filter(isRecord).filter((entry) => !isMergedStudentRecord(entry))) {
    const id = studentAccountIdOf(record);
    if (!id) continue;
    lists.users.push({
      sourcedId: id, identifier: effectiveDistrictStudentId(record), givenName: text(record.firstName), familyName: text(record.lastName),
      enabledUser: record.status !== 'disabled', roles: [{ role: 'student', roleType: 'primary', orgSourcedId: '' }],
    });
    links.push(link('user', id, { kind: 'student', id }));
    classIdsOfStudent(record).filter((classId) => liveClassIds.has(classId)).forEach((classId) => {
      lists.enrollments.push({ sourcedId: `${classId}|student|${id}`, classSourcedId: classId, userSourcedId: id, role: 'student' });
    });
  }
  return { source: { system, format: 'mathmaster-records' }, ...lists, links };
};
