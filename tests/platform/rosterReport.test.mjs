// WHAT A ROSTER WOULD CHANGE (functions/shared/rosterReport.mjs): the one
// comparison every rostering connector gets
// (docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, sections 3.4
// and 3.5).
//
// A made-up school's roster, read from made-up files, is compared with
// made-up MathMaster records. The report says who is new, who moved, who is
// missing, which classes are new and which teachers changed, and it says so
// plainly when it could not decide. It is a report: it writes nothing.
//
// The gap it must not deepen: MathMaster holds one class per student and one
// teacher per class; a roster holds enrollments. Where the roster says more,
// the report says so and never picks one quietly.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { districtConnectors } from '../../functions/shared/districtConnectorCatalog.mjs';
import { buildDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { outsideIdEntry } from '../../functions/shared/outsideIds.mjs';
import { RosterContractError, buildRosterSnapshot } from '../../functions/shared/rosterContract.mjs';
import { readRosterFiles } from '../../functions/shared/rosterFile.mjs';
import { classIdsOfStudent, teachersOfClass, teachersOfStudent } from '../../functions/shared/rosterMembership.mjs';
import { ROSTER_REPORT_SCOPES, describeRosterReport, planRosterReport, statedRoster } from '../../functions/shared/rosterReport.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { enrolled, northMiddleSchool, northMiddleSchoolRecords, oneRosterBundle, rosterClass, student, teacher, teaches } from './helpers/rosterFixtures.mjs';

const DISTRICT = 'made-up-district';
const SYSTEM = 'made-up-sis';
const TODAY = '2026-12-10';

/** A report for the made-up school: the roster as files, read by the reader, compared with the records. */
const reportOf = (school = northMiddleSchool(), { records = northMiddleSchoolRecords(), links = [], bundle = {}, ...options } = {}) => {
  const read = readRosterFiles({ files: oneRosterBundle({ ...school, ...bundle }), system: SYSTEM });
  return planRosterReport({ snapshot: read.snapshot, problems: read.problems, records, links, district: DISTRICT, today: TODAY, ...options });
};
const link = (kind, id, record) => outsideIdEntry({ district: DISTRICT, system: SYSTEM, kind, id, record, linkedAt: '2026-12-01T00:00:00.000Z', linkedBy: 'an administrator' });
const codes = (report) => report.findings.map((finding) => finding.code);
/** The school with some enrollments changed. */
const school = (change) => { const made = northMiddleSchool(); change(made); return made; };
const without = (list, ...sourcedIds) => list.filter((record) => !sourcedIds.includes(record.sourcedId));
const NOTHING_CHANGES = { newStudents: [], movedStudents: [], missingStudents: [], newClasses: [], classesNotInRoster: [], teacherChanges: [], nameDifferences: [] };
const changesOf = (report) => Object.fromEntries(Object.keys(NOTHING_CHANGES).map((key) => [key, report[key]]));

/* ------------------------------------------------------- nothing to change */

test('a roster that agrees with MathMaster changes nothing, and the report says how each class was matched and what it left out', () => {
  const report = reportOf();
  assert.deepEqual(changesOf(report), NOTHING_CHANGES);
  assert.deepEqual(report.findings, []);
  assert.deepEqual(report.cautions, []);
  assert.equal(report.counts.studentsUnchanged, 6);
  assert.deepEqual(report.classes.map((line) => [line.classSourcedId, line.match]), [
    ['class-alg1-3', { how: 'students', classId: 'mm-alg1-p3', matched: 3, of: 3 }],
    ['class-alg1-5', { how: 'students', classId: 'mm-alg1-p5', matched: 3, of: 3 }],
  ], 'matched by their students, and the evidence is shown');
  assert.deepEqual(report.classes[0].primaryTeacher, { sourcedId: 't-rivera', email: 'pat.rivera@example.test', isMathMasterTeacher: true });
  // The English class is in the feed, and is not ours.
  assert.deepEqual(report.counts.leftOut, { classesNotRunning: 0, homerooms: 0, classesWithNoMathMasterTeacher: 1, enrollmentsOfUnknownClassOrPerson: 0, enrollmentsInOtherRoles: 0 });
  assert.deepEqual(report.counts.roster, { orgs: 2, academicSessions: 3, courses: 2, classes: 3, users: 9, enrollments: 15 });
  assert.equal(report.counts.schools, 1);
});

test('it is a report: it says so, the same inputs give the same report, nothing handed in is changed, and the module can reach no database', () => {
  const read = readRosterFiles({ files: oneRosterBundle(northMiddleSchool()), system: SYSTEM });
  const records = northMiddleSchoolRecords();
  const before = JSON.stringify(records);
  const input = { snapshot: read.snapshot, problems: read.problems, records, links: [], district: DISTRICT, today: TODAY };
  const report = planRosterReport(input);
  assert.deepEqual([report.mode, report.writes, report.contract, report.district, report.today, report.scope], ['report', 0, 2, DISTRICT, TODAY, 'teachers']);
  assert.deepEqual(planRosterReport(input), report);
  assert.equal(JSON.stringify(records), before);
  assert.ok(Object.isFrozen(report) && Object.isFrozen(report.classes) && Object.isFrozen(report.counts.leftOut));
  // Nothing in the comparison, the reader or the contract can write. A module reaches a database by importing
  // one or being handed one: these, and everything they import, import only their neighbours in
  // functions/shared, and none of them names a database, a network call or a package.
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const source = executableSource(readFileSync(new URL(`../../functions/shared/${file}`, import.meta.url), 'utf8'));
    assert.doesNotMatch(source, /firebase|firestore|getFirestore|\.collection\(|\.doc\(|\bfetch\(|XMLHttpRequest|\brequire\(|\bimport\(/i, file);
    for (const [, from] of source.matchAll(/\bfrom\s+'([^']+)'/g)) {
      assert.match(from, /^\.\/[A-Za-z]+\.mjs$/, `${file} imports only its neighbours (${from})`);
      walk(from.slice(2));
    }
  };
  ['rosterReport.mjs', 'rosterFile.mjs', 'rosterContract.mjs', 'rosterMembership.mjs'].forEach(walk);
  // classModel.mjs: rosterMembership asks it for the teacher a student's record names (teachersOfStudent); it is
  // walked and held to the same rule as the others above.
  assert.deepEqual([...seen].sort(), ['classModel.mjs', 'csvText.mjs', 'outsideIds.mjs', 'rosterContract.mjs', 'rosterFile.mjs', 'rosterMembership.mjs', 'rosterReport.mjs', 'studentDistrictId.mjs']);
});

test('a report is refused for anything that is not a snapshot, a district, a day or a known scope', () => {
  const { snapshot } = readRosterFiles({ files: oneRosterBundle(northMiddleSchool()), system: SYSTEM });
  const good = { snapshot, records: northMiddleSchoolRecords(), district: DISTRICT, today: TODAY };
  assert.doesNotThrow(() => planRosterReport(good));
  for (const [what, change, expected] of [
    ['no snapshot', { snapshot: null }, /made from a roster snapshot of contract version 2/],
    ['another contract', { snapshot: { ...snapshot, contract: 1 } }, /contract version 2/],
    ['no district', { district: '' }, /for one district/],
    ['no day', { today: undefined }, /today is written YYYY-MM-DD/],
    ['a day written another way', { today: '12/10/2026' }, /today is written YYYY-MM-DD/],
    ['an unknown scope', { scope: 'everything' }, /scope must be one of: teachers, all/],
  ]) assert.throws(() => planRosterReport({ ...good, ...change }), (error) => error instanceof RosterContractError && expected.test(error.message), what);
  assert.deepEqual(ROSTER_REPORT_SCOPES, ['teachers', 'all']);
});

/* ----------------------------------------------------- new, moved, missing */

test('new students: in a class in scope and matched to no student of ours, each with the class they would join', () => {
  const report = reportOf(school((made) => {
    made.users.push(student('u-1007', '1007', 'Dorothy', 'Vaughan'), student('u-1008', '1008', 'Mary', 'Jackson'));
    made.enrollments.push(enrolled('u-1007', 'class-alg1-3'), enrolled('u-1008', 'class-eng8-2'));
  }));
  assert.deepEqual(report.newStudents, [{
    userSourcedId: 'u-1007', identifier: '1007', givenName: 'Dorothy', familyName: 'Vaughan', classes: [{ classSourcedId: 'class-alg1-3', title: 'Algebra I - 3', classId: 'mm-alg1-p3' }],
  }], 'the student who only takes English is not ours to add');
  assert.deepEqual({ ...changesOf(report), newStudents: [] }, NOTHING_CHANGES);
  assert.equal(report.counts.studentsUnchanged, 6);
});

test('moved students: one of ours whom the roster puts in a different class, reported once as a move and not also as missing', () => {
  const report = reportOf(school((made) => {
    made.enrollments = [...without(made.enrollments, 'e-class-alg1-3-u-1003'), enrolled('u-1003', 'class-alg1-5')];
  }));
  assert.deepEqual(report.movedStudents, [{
    studentId: '1003', userSourcedId: 'u-1003', from: ['mm-alg1-p3'], to: [{ classSourcedId: 'class-alg1-5', title: 'Algebra I - 5', classId: 'mm-alg1-p5' }], matchedBy: 'identifier',
  }]);
  assert.deepEqual(report.missingStudents, []);
  assert.equal(report.counts.studentsUnchanged, 5);
  assert.deepEqual(report.classes.map((line) => line.match), [{ how: 'students', classId: 'mm-alg1-p3', matched: 2, of: 2 }, { how: 'students', classId: 'mm-alg1-p5', matched: 3, of: 4 }]);
});

test('missing students: one of ours in a matched class whom the roster no longer puts there, with why', () => {
  const report = reportOf(school((made) => {
    // Grace is still in the roster (in English) but no longer in Algebra; Katherine is not in the roster at all.
    made.enrollments = without(made.enrollments, 'e-class-alg1-3-u-1002', 'e-class-alg1-5-u-1005', 'e-class-eng8-2-u-1005');
    made.users = without(made.users, 'u-1005');
  }));
  assert.deepEqual(report.missingStudents, [
    { studentId: '1002', classId: 'mm-alg1-p3', classSourcedIds: ['class-alg1-3'], reason: 'not-enrolled-in-this-class' },
    { studentId: '1005', classId: 'mm-alg1-p5', classSourcedIds: ['class-alg1-5'], reason: 'not-in-the-roster' },
  ]);
  assert.deepEqual({ ...changesOf(report), missingStudents: [] }, NOTHING_CHANGES);
  assert.equal(report.counts.studentsUnchanged, 4);
  // A student whose MathMaster account is deactivated is not "missing" from anywhere.
  const records = northMiddleSchoolRecords();
  records.students[1].status = 'disabled';
  assert.deepEqual(reportOf(school((made) => { made.enrollments = without(made.enrollments, 'e-class-alg1-3-u-1002'); }), { records }).missingStudents, []);
});

test('an enrollment counts only on its days: one that has ended is gone, one that has not begun is not here yet', () => {
  const dated = (endDate, beginDate = '') => reportOf(school((made) => {
    made.users.push(student('u-1007', '1007', 'Dorothy', 'Vaughan'));
    made.enrollments = [...without(made.enrollments, 'e-class-alg1-3-u-1002'), enrolled('u-1002', 'class-alg1-3', { endDate }), enrolled('u-1007', 'class-alg1-3', { beginDate })];
  }));
  const ended = dated('2026-12-10', '2027-01-06');
  assert.deepEqual(ended.missingStudents.map((entry) => [entry.studentId, entry.reason]), [['1002', 'not-enrolled-in-this-class']], 'the end date is exclusive: an enrollment that ends today is over');
  assert.deepEqual(ended.newStudents, [], 'and one that begins in January is not a new student in December');
  const running = dated('2026-12-11', '2026-12-10');
  assert.deepEqual(running.missingStudents, []);
  assert.deepEqual(running.newStudents.map((entry) => entry.userSourcedId), ['u-1007']);
});

test('a class is looked at only while it runs: a homeroom, a class marked for deletion, or one whose terms have ended is left out and counted', () => {
  const report = reportOf(school((made) => {
    made.classes.push(
      rosterClass('class-homeroom', 'Homeroom 8B', '0', { classType: 'homeroom' }),
      rosterClass('class-last-spring', 'Algebra I - 3 (last year)', '3', { termSourcedIds: ['term-old'] }),
    );
    made.academicSessions.push({ sourcedId: 'term-old', title: 'Spring 2026', type: 'semester', startDate: '2026-01-06', endDate: '2026-05-28', schoolYear: '2026' });
    made.enrollments.push(teaches('t-rivera', 'class-homeroom'), teaches('t-rivera', 'class-last-spring'), enrolled('u-1001', 'class-homeroom'), enrolled('u-1004', 'class-last-spring'));
  }));
  assert.deepEqual(changesOf(report), NOTHING_CHANGES);
  assert.deepEqual([report.counts.leftOut.homerooms, report.counts.leftOut.classesNotRunning], [1, 1]);
  assert.deepEqual(report.classes.map((line) => line.classSourcedId), ['class-alg1-3', 'class-alg1-5']);
});

/* ----------------------------------------------- full files and change files */

test('from a file of changes, "missing" is only what the file marks for deletion; what it does not mention is unchanged', () => {
  const classLinks = [link('class', 'class-alg1-3', { kind: 'class', id: 'mm-alg1-p3' }), link('class', 'class-alg1-5', { kind: 'class', id: 'mm-alg1-p5' })];
  const changes = {
    classes: [rosterClass('class-alg1-3', 'Algebra I - 3', '3'), rosterClass('class-alg1-5', 'Algebra I - 5', '5')],
    users: [student('u-1002', '1002', 'Grace', 'Hopper'), student('u-1007', '1007', 'Dorothy', 'Vaughan')],
    enrollments: [enrolled('u-1002', 'class-alg1-3', { status: 'tobedeleted' }), enrolled('u-1007', 'class-alg1-5')],
  };
  const report = reportOf(changes, { links: classLinks, bundle: { mode: 'delta' } });
  assert.deepEqual(report.missingStudents, [{ studentId: '1002', classId: 'mm-alg1-p3', classSourcedIds: ['class-alg1-3'], reason: 'marked-for-deletion' }]);
  assert.deepEqual(report.newStudents.map((entry) => [entry.userSourcedId, entry.classes[0].classId]), [['u-1007', 'mm-alg1-p5']]);
  assert.deepEqual(report.classesNotInRoster, [], 'a class the changes do not mention is not "gone"');
  assert.equal(report.cautions.length, 2);
  assert.match(report.cautions[0], /sent as changes only, so a student is reported missing only where the roster marks them for deletion/);
  // The same rows as a FULL file say something else entirely: everyone not listed is gone.
  const full = reportOf(changes, { links: classLinks });
  assert.deepEqual(full.missingStudents.map((entry) => entry.studentId), ['1001', '1002', '1003', '1004', '1005', '1006']);
});

test('a district that re-issues its ids sends the old person marked for deletion beside the new one: one student, not two claimants', () => {
  const classLinks = [link('class', 'class-alg1-3', { kind: 'class', id: 'mm-alg1-p3' }), link('class', 'class-alg1-5', { kind: 'class', id: 'mm-alg1-p5' })];
  const reissued = {
    classes: [rosterClass('class-alg1-3', 'Algebra I - 3', '3')],
    users: [student('u-1001', '1001', 'Ada', 'Lovelace', { status: 'tobedeleted' }), student('u-1001-v2', '1001', 'Ada', 'Lovelace')],
    enrollments: [enrolled('u-1001', 'class-alg1-3', { status: 'tobedeleted' }), enrolled('u-1001-v2', 'class-alg1-3')],
  };
  const report = reportOf(reissued, { links: classLinks, bundle: { mode: 'delta' } });
  assert.deepEqual(report.findings, [], 'not two people with one identifier, and not two people who match one student');
  assert.deepEqual([report.newStudents, report.movedStudents, report.missingStudents, report.counts.studentsUnchanged], [[], [], [], 1]);
  // Only the old person, marked for deletion and with nobody in their place: the roster is saying the student is gone.
  const gone = reportOf({ ...reissued, users: reissued.users.slice(0, 1), enrollments: reissued.enrollments.slice(0, 1) }, { links: classLinks, bundle: { mode: 'delta' } });
  assert.deepEqual(gone.missingStudents, [{ studentId: '1001', classId: 'mm-alg1-p3', classSourcedIds: ['class-alg1-3'], reason: 'marked-for-deletion' }]);
  // The person marked for deletion, their enrollment not mentioned, in a full list of enrollments: still marked, not "not enrolled".
  const full = reportOf(school((made) => { made.users = [...without(made.users, 'u-1002'), student('u-1002', '1002', 'Grace', 'Hopper', { status: 'tobedeleted' })]; }), {
    links: classLinks, bundle: { modes: { users: 'delta' } },
  });
  assert.deepEqual(full.missingStudents.map((entry) => [entry.studentId, entry.reason]), [['1002', 'marked-for-deletion']]);
  // The same, with her enrollment row left out of the full list altogether: she is marked, so she is "marked for
  // deletion", not merely "not enrolled in this class".
  const rowGone = reportOf(school((made) => {
    made.users = [...without(made.users, 'u-1002'), student('u-1002', '1002', 'Grace', 'Hopper', { status: 'tobedeleted' })];
    made.enrollments = without(made.enrollments, 'e-class-alg1-3-u-1002', 'e-class-eng8-2-u-1002');
  }), { links: classLinks, bundle: { modes: { users: 'delta' } } });
  assert.deepEqual(rowGone.missingStudents.map((entry) => [entry.studentId, entry.reason]), [['1002', 'marked-for-deletion']]);
});

test('each list is judged by how IT was sent: enrollments as changes, people as changes, classes as changes', () => {
  // Enrollments as changes, everything else in full: a student the changes do not mention is unchanged, though they are in the roster.
  const enrollmentChanges = reportOf(school((made) => { made.enrollments = [...made.enrollments.filter((entry) => entry.role === 'teacher'), enrolled('u-1001', 'class-alg1-3')]; }), {
    bundle: { modes: { enrollments: 'delta' } },
    links: [link('class', 'class-alg1-3', { kind: 'class', id: 'mm-alg1-p3' }), link('class', 'class-alg1-5', { kind: 'class', id: 'mm-alg1-p5' })],
  });
  assert.deepEqual(enrollmentChanges.missingStudents, []);
  assert.equal(enrollmentChanges.cautions.length, 1);

  // People as changes (only Ada is sent), enrollments in full: the others' enrollments point at people the file
  // does not hold, so nothing can be said about them. They are not "not in the roster".
  const peopleChanges = reportOf(school((made) => { made.users = made.users.filter((user) => user.sourcedId.startsWith('t-') || user.sourcedId === 'u-1001'); }), {
    bundle: { modes: { users: 'delta' } },
    links: [link('class', 'class-alg1-3', { kind: 'class', id: 'mm-alg1-p3' }), link('class', 'class-alg1-5', { kind: 'class', id: 'mm-alg1-p5' })],
  });
  assert.deepEqual(peopleChanges.missingStudents, []);
  assert.equal(peopleChanges.counts.leftOut.enrollmentsOfUnknownClassOrPerson, 10);
  assert.match(peopleChanges.cautions.join(' '), /people were not sent in full, so a student the roster does not mention is not reported as missing/);

  // Classes as changes (only period 3 is sent): period 5 is not "not in the roster".
  const classChanges = reportOf(school((made) => { made.classes = made.classes.filter((entry) => entry.sourcedId === 'class-alg1-3'); }), { bundle: { modes: { classes: 'delta' } } });
  assert.deepEqual(classChanges.classesNotInRoster, []);
  assert.deepEqual(classChanges.classes.map((line) => line.classSourcedId), ['class-alg1-3']);
  // Sent in full, the same list says period 5 is gone from the roster.
  assert.deepEqual(reportOf(school((made) => { made.classes = made.classes.filter((entry) => entry.sourcedId === 'class-alg1-3'); })).classesNotInRoster.map((entry) => entry.classId), ['mm-alg1-p5']);
});

test('a source with rows that could not be read says so before anything else, since a "missing" student may be one of them', () => {
  const files = oneRosterBundle(northMiddleSchool());
  const lines = files['enrollments.csv'].split('\r\n');
  lines[4] = lines[4].replace('student', 'stu"dent');
  const read = readRosterFiles({ files: { ...files, 'enrollments.csv': lines.join('\r\n') }, system: SYSTEM });
  const report = planRosterReport({ snapshot: read.snapshot, problems: read.problems, records: northMiddleSchoolRecords(), district: DISTRICT, today: TODAY });
  assert.deepEqual(report.missingStudents.map((entry) => entry.studentId), ['1001']);
  assert.match(report.cautions[0], /^1 row or file of the source could not be read\. A student or class reported as missing may be one of them\.$/);
  assert.deepEqual(report.sourceProblems.map((problem) => [problem.file, problem.row, problem.dropped]), [['enrollments.csv', 5, true]]);
  assert.match(describeRosterReport(report)[2], /^Caution: 1 row or file of the source could not be read/);
});

/* -------------------------------------------------------------------- links */

test('a lookup entry beats every other way of matching: a linked class, and a linked student whose number changed', () => {
  const changed = school((made) => {
    // The district re-issued Ada's number, and moved most of period 3 into a new section.
    made.users = [...without(made.users, 'u-1001'), student('u-1001', '77001', 'Ada', 'Lovelace')];
    made.classes.push(rosterClass('class-alg1-7', 'Algebra I - 7', '7'));
    made.enrollments = [...without(made.enrollments, 'e-class-alg1-3-u-1002', 'e-class-alg1-3-u-1003'), enrolled('u-1002', 'class-alg1-7'), enrolled('u-1003', 'class-alg1-7'), teaches('t-rivera', 'class-alg1-7')];
  });
  const unlinked = reportOf(changed);
  assert.deepEqual(unlinked.newStudents.map((entry) => entry.userSourcedId), ['u-1001'], 'without a link, a changed number is a new student');
  assert.equal(unlinked.classes.find((line) => line.classSourcedId === 'class-alg1-7').match.classId, 'mm-alg1-p3', 'and the new section looks like the old class');

  const linked = reportOf(changed, { links: [link('user', 'u-1001', { kind: 'student', id: '1001' }), link('class', 'class-alg1-3', { kind: 'class', id: 'mm-alg1-p3' })] });
  assert.deepEqual(linked.newStudents, []);
  assert.deepEqual(linked.classes.map((line) => [line.classSourcedId, line.match.how, line.match.classId]), [
    ['class-alg1-3', 'link', 'mm-alg1-p3'], ['class-alg1-5', 'students', 'mm-alg1-p5'], ['class-alg1-7', 'none', null],
  ], 'a class of ours that a person linked is not offered to another roster class');
  assert.deepEqual(linked.newClasses.map((line) => line.classSourcedId), ['class-alg1-7']);
  assert.deepEqual(linked.movedStudents.map((entry) => [entry.studentId, entry.from, entry.to[0].classSourcedId, entry.to[0].classId]), [
    ['1002', ['mm-alg1-p3'], 'class-alg1-7', null], ['1003', ['mm-alg1-p3'], 'class-alg1-7', null],
  ]);
  assert.equal(linked.counts.studentsUnchanged, 4, 'Ada, matched by her link, has not moved');
  // Entries of another district or another system are not this roster's.
  const foreign = [
    outsideIdEntry({ district: 'another-district', system: SYSTEM, kind: 'user', id: 'u-1001', record: { kind: 'student', id: '1001' }, linkedAt: 'x', linkedBy: 'x' }),
    outsideIdEntry({ district: DISTRICT, system: 'another-system', kind: 'user', id: 'u-1001', record: { kind: 'student', id: '1001' }, linkedAt: 'x', linkedBy: 'x' }),
  ];
  assert.deepEqual(reportOf(changed, { links: foreign }).newStudents.map((entry) => entry.userSourcedId), ['u-1001']);
});

test('a link to a record MathMaster no longer has is told, and nothing is matched through it', () => {
  const report = reportOf(northMiddleSchool(), { links: [link('user', 'u-1001', { kind: 'student', id: 'deleted-account' }), link('class', 'class-alg1-5', { kind: 'class', id: 'deleted-class' })] });
  assert.deepEqual(codes(report), ['link-to-a-class-we-do-not-have', 'stale-link']);
  assert.deepEqual(report.newStudents, [], 'the person is not reported as new: nobody knows who they are');
  assert.deepEqual(report.missingStudents.map((entry) => [entry.studentId, entry.reason]), [['1001', 'not-in-the-roster']]);
  assert.equal(report.classes.find((line) => line.classSourcedId === 'class-alg1-5').match.how, 'students', 'the class falls back to its students');
});

/* -------------------------------- the gap: one class, one teacher, and more */

test('MathMaster\'s side is read through two functions that answer with a list, of at most one today', () => {
  assert.deepEqual(classIdsOfStudent({ classId: 'mm-alg1-p3', classPeriod: 'Period 3' }), ['mm-alg1-p3']);
  assert.deepEqual(classIdsOfStudent({ classId: null, classPeriod: 'Period 3' }), []);
  assert.deepEqual(classIdsOfStudent(null), []);
  assert.deepEqual(teachersOfClass({ teacherOfRecord: 'Pat.Rivera@Example.Test' }), [{ email: 'pat.rivera@example.test', primary: true }]);
  assert.deepEqual(teachersOfClass({ teacherOfRecord: null }), []);
  assert.deepEqual(teachersOfClass(undefined), []);
  // A student's own record's teacher, asked the same way (studentRecordFromClass trusts a class only when it is the row's).
  assert.deepEqual(teachersOfStudent({ classId: 'mm-alg1-p3', assignedTeacherEmail: ' Pat.Rivera@Example.Test ' }), [{ email: 'pat.rivera@example.test', primary: true }]);
  assert.deepEqual(teachersOfStudent({ classId: 'mm-alg1-p3', assignedTeacherEmail: null }), []);
  assert.deepEqual(teachersOfStudent({ assignedTeacherEmail: '' }), []);
  assert.deepEqual(teachersOfStudent(undefined), []);
});

test('a student the roster puts in two classes is told, and is not moved out of the class they are already in', () => {
  const report = reportOf(school((made) => {
    // An algebra lab that Rivera also teaches, with two of her period-3 students in it.
    made.classes.push(rosterClass('class-alg1-lab', 'Algebra I Lab', '8'));
    made.enrollments.push(teaches('t-rivera', 'class-alg1-lab'), enrolled('u-1001', 'class-alg1-lab'), enrolled('u-1002', 'class-alg1-lab'), enrolled('u-1004', 'class-alg1-3'));
  }));
  assert.deepEqual(report.movedStudents, [], 'nobody is quietly moved');
  assert.deepEqual(report.missingStudents, []);
  assert.deepEqual(report.newClasses.map((line) => [line.classSourcedId, line.studentsEnrolled]), [['class-alg1-lab', 2]]);
  const several = report.findings.filter((finding) => finding.code === 'student-in-several-classes');
  assert.deepEqual(several.map((finding) => [finding.studentId, finding.classes.map((entry) => entry.classId)]), [
    ['1001', ['mm-alg1-p3', null]], ['1002', ['mm-alg1-p3', null]], ['1004', ['mm-alg1-p3', 'mm-alg1-p5']],
  ]);
  assert.match(several[0].message, /is in 2 classes in the roster\. MathMaster holds one class per student today, so only one can be held\./);
  assert.equal(report.counts.studentsUnchanged, 6);
});

test('a class with two teachers: the one the roster marks primary is the teacher of record, and the other is told, not dropped', () => {
  const coTaught = reportOf(school((made) => { made.enrollments.push(teaches('t-okafor', 'class-alg1-3', 'false')); }));
  assert.deepEqual(coTaught.teacherChanges, []);
  assert.deepEqual(coTaught.classes[0].primaryTeacher.sourcedId, 't-rivera');
  assert.equal(coTaught.classes[0].primaryTeacherHow, 'marked');
  assert.deepEqual(coTaught.findings.map((finding) => [finding.code, finding.classId, finding.primary, finding.others]), [['class-has-several-teachers', 'mm-alg1-p3', 't-rivera', ['t-okafor']]]);
  assert.match(coTaught.findings[0].message, /has 2 teachers\. MathMaster holds one teacher per class: the one the roster marks as primary\. The others are not held\./);

  // Several teachers and none, or two, marked primary: the report names no teacher of record.
  for (const [marks, how, said] of [[['false', 'false'], 'none-marked', /marks none as primary/], [['true', 'true'], 'several-marked', /marks more than one as primary/]]) {
    const report = reportOf(school((made) => {
      made.enrollments = [...without(made.enrollments, 'e-class-alg1-3-t-rivera'), teaches('t-rivera', 'class-alg1-3', marks[0]), teaches('t-okafor', 'class-alg1-3', marks[1])];
    }));
    assert.equal(report.classes[0].primaryTeacher, null, how);
    assert.equal(report.classes[0].primaryTeacherHow, how);
    assert.deepEqual(report.teacherChanges, [], 'no change of teacher is proposed from a guess');
    assert.match(report.findings.find((finding) => finding.code === 'class-has-several-teachers').message, said);
  }
});

test('a teacher change: the roster\'s primary teacher is not our teacher of record, whether or not they are a MathMaster teacher', () => {
  const swapped = reportOf(school((made) => {
    made.enrollments = [...without(made.enrollments, 'e-class-alg1-3-t-rivera'), teaches('t-okafor', 'class-alg1-3')];
  }));
  assert.deepEqual(swapped.teacherChanges, [{
    classId: 'mm-alg1-p3', classSourcedId: 'class-alg1-3', from: 'pat.rivera@example.test', to: { sourcedId: 't-okafor', email: 'sam.okafor@example.test', isMathMasterTeacher: true }, inferred: false,
  }]);
  // A class handed to a teacher MathMaster does not know. One teacher with no mark is taken, and the report says it was inferred.
  const handedOver = school((made) => {
    made.users.push(teacher('t-new', 'new.teacher@example.test', 'New', 'Teacher'));
    made.enrollments = [...without(made.enrollments, 'e-class-alg1-5-t-okafor'), teaches('t-new', 'class-alg1-5', '')];
  });
  const linked = reportOf(handedOver, { links: [link('class', 'class-alg1-5', { kind: 'class', id: 'mm-alg1-p5' })] });
  assert.deepEqual(linked.teacherChanges, [{
    classId: 'mm-alg1-p5', classSourcedId: 'class-alg1-5', from: 'sam.okafor@example.test', to: { sourcedId: 't-new', email: 'new.teacher@example.test', isMathMasterTeacher: false }, inferred: true,
  }]);
  assert.equal(linked.classes[1].primaryTeacherHow, 'only-teacher');
  // Not linked, that class is no longer one of our teachers' and is not looked at: who is in a class does not
  // say which class it is. The report does not guess; it says our class is not in the roster, which a person sees.
  const unlinked = reportOf(handedOver);
  assert.deepEqual([unlinked.teacherChanges, unlinked.missingStudents, unlinked.movedStudents], [[], [], []]);
  assert.deepEqual(unlinked.classesNotInRoster.map((entry) => entry.classId), ['mm-alg1-p5']);
  assert.equal(unlinked.counts.leftOut.classesWithNoMathMasterTeacher, 2);
});

/* ------------------------------------------------ what it will not guess at */

test('what cannot be decided is told and left alone: a number two students share, an identifier two people share, no identifier, a number that is not one', () => {
  const records = northMiddleSchoolRecords();
  records.students.push({ id: 's-twin', firstName: 'Ada', lastName: 'Twin', sisStudentId: '01001', classId: 'mm-alg1-p5', status: 'active' });
  const twins = reportOf(northMiddleSchool(), { records });
  assert.deepEqual(twins.findings.map((finding) => [finding.code, finding.userSourcedId]), [['number-twice-in-mathmaster', 'u-1001']], 'leading zeros are ignored, as everywhere else');
  assert.deepEqual(twins.newStudents, [], 'she is neither matched nor called new');
  assert.deepEqual(twins.movedStudents, []);

  const report = reportOf(school((made) => {
    made.users.push(student('u-dup', '1004', 'Alan', 'Other'), student('u-none', '', 'No', 'Number'), student('u-letters', 'S-1009', 'Lettered', 'Number'));
    made.enrollments.push(enrolled('u-dup', 'class-alg1-3'), enrolled('u-none', 'class-alg1-3'), enrolled('u-letters', 'class-alg1-3'));
  }));
  assert.deepEqual(report.findings.map((finding) => [finding.code, finding.userSourcedId]).sort(), [
    ['identifier-twice-in-roster', 'u-1004'], ['identifier-twice-in-roster', 'u-dup'], ['new-student-cannot-be-checked', 'u-letters'], ['new-student-cannot-be-checked', 'u-none'],
  ]);
  assert.deepEqual(report.newStudents.map((entry) => entry.userSourcedId), ['u-letters', 'u-none'], 'new as far as MathMaster can tell, and told that it could not check');
  assert.deepEqual(report.movedStudents, []);
  assert.match(report.findings.find((finding) => finding.userSourcedId === 'u-letters').message, /"S-1009", which is not a district student number as MathMaster keeps them/);
});

test('two people in the roster who match one student of ours are told, and nothing is reported for either until a person decides', () => {
  // The district re-issued Ada's id: the old person (linked) is still in the file beside the new one (same number).
  const report = reportOf(school((made) => {
    made.users.push(student('u-1001-new', '1001', 'Ada', 'Lovelace'));
    made.users = [...without(made.users, 'u-1001'), student('u-1001', '', 'Ada', 'Lovelace')];
    made.enrollments = [...without(made.enrollments, 'e-class-alg1-3-u-1001'), enrolled('u-1001-new', 'class-alg1-5')];
  }), { links: [link('user', 'u-1001', { kind: 'student', id: '1001' })] });
  assert.deepEqual(report.findings.map((finding) => [finding.code, finding.studentId, finding.userSourcedIds]), [['several-roster-people-match-one-student', '1001', ['u-1001', 'u-1001-new']]]);
  assert.deepEqual([report.newStudents, report.movedStudents, report.missingStudents], [[], [], []], 'she is not moved to period 5 on the word of one of two records');
  assert.equal(report.counts.studentsUnchanged, 5);
});

test('nobody is matched by name, and a teacher\'s staff number is never read as a student\'s number', () => {
  const report = reportOf(school((made) => {
    // The same name as one of ours, another number. And a teacher whose staff number is a student's number.
    made.users = [...without(made.users, 't-rivera'), teacher('t-rivera', 'pat.rivera@example.test', 'Pat', 'Rivera', { identifier: '1004' }), student('u-9001', '9001', 'Ada', 'Lovelace')];
    made.enrollments.push(enrolled('u-9001', 'class-alg1-5'));
  }));
  assert.deepEqual(report.newStudents.map((entry) => [entry.userSourcedId, entry.givenName]), [['u-9001', 'Ada']]);
  assert.deepEqual(report.findings, [], 'the teacher and the student with one number are not two people sharing an identifier');
  assert.equal(report.counts.studentsUnchanged, 6);
});

test('a student of ours with no district number and no link cannot be matched, and is told as that, not as missing', () => {
  const records = northMiddleSchoolRecords();
  records.students.push({ id: 'ada.byron@students.example.test', firstName: 'Ada', lastName: 'Byron', classId: 'mm-alg1-p3', status: 'active' });
  const report = reportOf(northMiddleSchool(), { records });
  assert.deepEqual(report.missingStudents, []);
  assert.deepEqual(report.findings.map((finding) => [finding.code, finding.studentId, finding.classId]), [['our-student-cannot-be-matched', 'ada.byron@students.example.test', 'mm-alg1-p3']]);
  // With a link, the same student is matched like any other.
  const linked = reportOf(school((made) => { made.users.push(student('u-byron', '', 'Ada', 'Byron')); made.enrollments.push(enrolled('u-byron', 'class-alg1-3')); }), {
    records, links: [link('user', 'u-byron', { kind: 'student', id: 'ada.byron@students.example.test' })],
  });
  assert.deepEqual([linked.findings, linked.newStudents, linked.counts.studentsUnchanged], [[], [], 7]);
});

test('two roster classes that match one of ours equally are left undecided and their students are held; a person links the right one', () => {
  const duplicated = school((made) => {
    // Period 5 appears twice in the feed (a duplicate section), with the same students.
    made.classes.push(rosterClass('class-alg1-5b', 'Algebra I - 5 (B)', '5'));
    made.enrollments.push(teaches('t-okafor', 'class-alg1-5b'), enrolled('u-1004', 'class-alg1-5b'), enrolled('u-1005', 'class-alg1-5b'), enrolled('u-1006', 'class-alg1-5b'));
  });
  const report = reportOf(duplicated);
  assert.deepEqual(report.findings.filter((finding) => finding.code === 'several-roster-classes-match-one-of-ours').map((finding) => [finding.classId, finding.classSourcedIds]), [
    ['mm-alg1-p5', ['class-alg1-5', 'class-alg1-5b']],
  ]);
  assert.deepEqual(report.classes.map((line) => [line.classSourcedId, line.match]), [
    ['class-alg1-3', { how: 'students', classId: 'mm-alg1-p3', matched: 3, of: 3 }],
    ['class-alg1-5', { how: 'undecided', classId: null, couldBe: 'mm-alg1-p5' }],
    ['class-alg1-5b', { how: 'undecided', classId: null, couldBe: 'mm-alg1-p5' }],
  ]);
  // Undecided is not new, not gone, and nobody in it is moved or missing.
  assert.deepEqual([report.newClasses, report.classesNotInRoster, report.movedStudents, report.missingStudents, report.newStudents], [[], [], [], [], []]);
  assert.deepEqual([report.counts.studentsUnchanged, report.counts.studentsHeld], [3, 3]);
  // A person links one, and the other is then simply a new class those students are also in.
  const linked = reportOf(duplicated, { links: [link('class', 'class-alg1-5', { kind: 'class', id: 'mm-alg1-p5' })] });
  assert.deepEqual(linked.classes.map((line) => line.match.how), ['students', 'link', 'none']);
  assert.deepEqual([linked.counts.studentsUnchanged, linked.counts.studentsHeld, linked.movedStudents], [6, 0, []]);

  // Not level: the roster class that holds more of our class's students is it, and the smaller one is new.
  const lab = reportOf(school((made) => {
    made.classes.push(rosterClass('class-alg1-lab', 'Algebra I Lab', '8'));
    made.enrollments.push(teaches('t-rivera', 'class-alg1-lab'), enrolled('u-1001', 'class-alg1-lab'), enrolled('u-1002', 'class-alg1-lab'));
  }));
  assert.deepEqual(lab.classes.map((line) => [line.classSourcedId, line.match.how, line.match.classId]), [
    ['class-alg1-3', 'students', 'mm-alg1-p3'], ['class-alg1-5', 'students', 'mm-alg1-p5'], ['class-alg1-lab', 'none', null],
  ]);
});

test('a roster class is matched to one of ours by its students only on real evidence: more than half, and at least two', () => {
  // One student in common is not evidence.
  const one = reportOf(school((made) => {
    made.enrollments = without(made.enrollments, 'e-class-alg1-3-u-1002', 'e-class-alg1-3-u-1003');
  }));
  assert.deepEqual(one.classes[0].match, { how: 'none', classId: null });
  // Half is not more than half: two of period 3's and two of period 5's in one new section.
  const half = reportOf(school((made) => {
    made.classes.push(rosterClass('class-mixed', 'Algebra I - mixed', '6'));
    made.enrollments.push(teaches('t-rivera', 'class-mixed'), ...['u-1001', 'u-1002', 'u-1004', 'u-1005'].map((id) => enrolled(id, 'class-mixed')));
  }));
  assert.deepEqual(half.classes.find((line) => line.classSourcedId === 'class-mixed').match, { how: 'none', classId: null });
  // Exactly half, with no other class level with it: two of period 3's among four matched students.
  const records = northMiddleSchoolRecords();
  records.students.push({ id: '1060', firstName: 'Sofia', lastName: 'Kovalevskaya', sisStudentId: '1060', classId: null, status: 'active' });
  const exactlyHalf = reportOf(school((made) => {
    made.users.push(student('u-1060', '1060', 'Sofia', 'Kovalevskaya'));
    made.classes.push(rosterClass('class-mixed', 'Algebra I - mixed', '6'));
    made.enrollments.push(teaches('t-rivera', 'class-mixed'), ...['u-1001', 'u-1002', 'u-1004', 'u-1060'].map((id) => enrolled(id, 'class-mixed')));
    made.enrollments = without(made.enrollments, 'e-class-alg1-3-u-1001', 'e-class-alg1-3-u-1002', 'e-class-alg1-3-u-1003', 'e-class-alg1-3-t-rivera');
  }), { records });
  assert.deepEqual(exactlyHalf.classes.find((line) => line.classSourcedId === 'class-mixed').match, { how: 'none', classId: null });
});

/* ------------------------------------------------------------------- scope */

test('with every class in scope the English class is looked at too; by default it is counted and left out', () => {
  const all = reportOf(northMiddleSchool(), { scope: 'all' });
  assert.deepEqual(all.newClasses.map((line) => [line.classSourcedId, line.studentsEnrolled, line.primaryTeacher.isMathMasterTeacher]), [['class-eng8-2', 6, false]]);
  assert.equal(all.counts.leftOut.classesWithNoMathMasterTeacher, 0);
  assert.equal(all.findings.filter((finding) => finding.code === 'student-in-several-classes').length, 6);
  assert.deepEqual([all.movedStudents, all.missingStudents, all.counts.studentsUnchanged], [[], [], 6]);
  assert.equal(reportOf().counts.classesLookedAt, 2);
});

test('a district with nothing in MathMaster yet: its teachers bring their classes into scope, and everything in them is new', () => {
  const empty = { students: [], classes: [], teachers: [] };
  const nobody = reportOf(northMiddleSchool(), { records: empty });
  assert.deepEqual([nobody.counts.classesLookedAt, nobody.counts.leftOut.classesWithNoMathMasterTeacher, nobody.newStudents.length], [0, 3, 0], 'no MathMaster teacher, so no class is ours yet');
  const withTeacher = reportOf(northMiddleSchool(), { records: { ...empty, teachers: ['Pat.Rivera@example.test'] } });
  assert.deepEqual(withTeacher.newClasses.map((line) => line.classSourcedId), ['class-alg1-3']);
  assert.deepEqual(withTeacher.newStudents.map((entry) => entry.identifier), ['1001', '1002', '1003']);
  assert.deepEqual(withTeacher.findings, []);
});

test('one class of ours that a person linked to two roster classes: a student in either is still in ours', () => {
  // Period 3 is split into two sections in the district's system; MathMaster teaches them as one class.
  const split = school((made) => {
    made.classes.push(rosterClass('class-alg1-3b', 'Algebra I - 3 (B)', '3'));
    made.enrollments = [...without(made.enrollments, 'e-class-alg1-3-u-1002', 'e-class-alg1-3-u-1003'), teaches('t-rivera', 'class-alg1-3b'), enrolled('u-1002', 'class-alg1-3b')];
  });
  const links = [link('class', 'class-alg1-3', { kind: 'class', id: 'mm-alg1-p3' }), link('class', 'class-alg1-3b', { kind: 'class', id: 'mm-alg1-p3' })];
  const report = reportOf(split, { links });
  assert.deepEqual(report.classes.map((line) => [line.classSourcedId, line.match.how, line.match.classId]), [
    ['class-alg1-3', 'link', 'mm-alg1-p3'], ['class-alg1-3b', 'link', 'mm-alg1-p3'], ['class-alg1-5', 'students', 'mm-alg1-p5'],
  ]);
  // Ada is in the first section and Grace in the second: neither is missing. Mae is in neither, and is told once, with both.
  assert.deepEqual(report.missingStudents, [{ studentId: '1003', classId: 'mm-alg1-p3', classSourcedIds: ['class-alg1-3', 'class-alg1-3b'], reason: 'not-enrolled-in-this-class' }]);
  assert.deepEqual([report.movedStudents, report.newStudents, report.counts.studentsUnchanged], [[], [], 5]);
});

test('a class of ours the full roster does not have is listed, with no claim about its students', () => {
  const records = northMiddleSchoolRecords();
  records.classes.push({ classId: 'mm-alg2-p7', name: 'Algebra II — 7th Period', period: 'Period 7', teacherOfRecord: 'pat.rivera@example.test', status: 'active' }, { classId: 'mm-old', name: 'Old class', period: 'Period 1', status: 'archived' });
  records.students.push({ id: '1050', firstName: 'Emmy', lastName: 'Noether', sisStudentId: '1050', classId: 'mm-alg2-p7', status: 'active' });
  const report = reportOf(northMiddleSchool(), { records });
  assert.deepEqual(report.classesNotInRoster, [{ classId: 'mm-alg2-p7', name: 'Algebra II — 7th Period', period: 'Period 7' }], 'an archived class is not expected in a roster');
  assert.deepEqual(report.missingStudents, []);
});

/* --------------------------------------------------- the other direction */

test('MathMaster\'s own roster, stated in the standard\'s terms and compared with the records it came from, changes nothing', () => {
  const records = northMiddleSchoolRecords();
  // A student with no district number, a student in no class, a class with no teacher, an archived class and a combined account.
  records.students.push(
    { id: 'ada.byron@students.example.test', firstName: 'Ada', lastName: 'Byron', classId: 'mm-alg1-p3', status: 'active' },
    { id: '1060', firstName: 'Sofia', lastName: 'Kovalevskaya', sisStudentId: '1060', classId: null, status: 'active' },
    { id: '1061', firstName: 'Merged', lastName: 'Away', classId: 'mm-alg1-p3', mergedInto: '1001' },
  );
  records.classes.push({ classId: 'mm-no-teacher', name: 'Algebra I — unstaffed', period: 'Period 6', teacherOfRecord: null, status: 'active' }, { classId: 'mm-old', name: 'Old class', period: 'Period 1', status: 'archived' });
  const { links, ...stated } = statedRoster(records, { district: DISTRICT, linkedAt: '2026-12-10T00:00:00.000Z' });
  const { snapshot, problems } = buildRosterSnapshot(stated);
  assert.deepEqual(problems, []);
  assert.deepEqual([snapshot.classes.length, snapshot.users.length, snapshot.enrollments.length], [3, 10, 9]);
  assert.equal(snapshot.users.some((user) => user.sourcedId === '1061'), false, 'a combined account holds nothing');

  const report = planRosterReport({ snapshot, records, links: links.map((entry) => outsideIdEntry({ ...entry, id: entry.outsideId })), district: DISTRICT, today: TODAY, scope: 'all' });
  assert.deepEqual(changesOf(report), NOTHING_CHANGES);
  assert.deepEqual(report.findings, []);
  assert.equal(report.counts.studentsUnchanged, 7);
  assert.ok(report.classes.every((line) => line.match.how === 'link'));

  // The gap, seen in the data and not in the contract: stated this way, nobody is in two classes and no class has two teachers.
  const perStudent = new Map();
  const perClass = new Map();
  snapshot.enrollments.forEach((entry) => {
    const [tally, key] = entry.role === 'student' ? [perStudent, entry.userSourcedId] : [perClass, entry.classSourcedId];
    tally.set(key, (tally.get(key) || 0) + 1);
  });
  assert.equal(Math.max(...perStudent.values()), 1);
  assert.equal(Math.max(...perClass.values()), 1);
  assert.ok(snapshot.enrollments.filter((entry) => entry.role === 'teacher').every((entry) => entry.primary === true));

  // With no links at all, the district's numbers and the classes' own students still match everyone who has a number.
  const unlinked = planRosterReport({ snapshot, records, district: DISTRICT, today: TODAY, scope: 'all' });
  assert.deepEqual(unlinked.movedStudents, []);
  assert.deepEqual(unlinked.newStudents.map((entry) => entry.userSourcedId), ['ada.byron@students.example.test'], 'the one student with no number cannot be told from a new one');
});

/* ------------------------------------------------------------ in sentences */

test('the report in sentences: counts a person can act on, with no student\'s name in them', () => {
  const report = reportOf(school((made) => {
    // Dorothy is new in period 5; Edsger moves from period 5 to period 3; Grace is no longer in Algebra; Rivera helps in period 5.
    made.users.push(student('u-1007', '1007', 'Dorothy', 'Vaughan'));
    made.enrollments = [
      ...without(made.enrollments, 'e-class-alg1-3-u-1002', 'e-class-alg1-5-u-1006'), enrolled('u-1006', 'class-alg1-3'), enrolled('u-1007', 'class-alg1-5'), teaches('t-rivera', 'class-alg1-5', 'false'),
    ];
  }));
  const lines = describeRosterReport(report);
  assert.deepEqual(lines, [
    'Roster report for made-up-district, as of 2026-12-10. Nothing was changed.',
    'The roster has 3 classes, 10 people and 16 enrollments; 2 classes were looked at.',
    '1 new student.',
    '1 student would move to another class.',
    '1 student of ours is no longer in their class in the roster.',
    '4 students would not change.',
    '0 new classes; 0 classes of ours are not in the roster.',
    '0 classes would change teacher.',
    '0 students have a different name in the roster.',
    'Could not be decided, or needs a person: class-has-several-teachers (1).',
    'Left out: 1 class no MathMaster teacher teaches, 0 homerooms, 0 classes not running, 0 enrollments in another role, 0 enrollments of a class or person the roster does not contain.',
  ]);
  assert.doesNotMatch(lines.join(' '), /Dorothy|Vaughan|Hopper|Dijkstra|1007|1002|1006/);
  // Students of a class that could not be decided are said to be held, in their own line.
  const undecided = reportOf(school((made) => {
    made.classes.push(rosterClass('class-alg1-5b', 'Algebra I - 5 (B)', '5'));
    made.enrollments.push(teaches('t-okafor', 'class-alg1-5b'), enrolled('u-1004', 'class-alg1-5b'), enrolled('u-1005', 'class-alg1-5b'), enrolled('u-1006', 'class-alg1-5b'));
  }));
  assert.ok(describeRosterReport(undecided).includes('3 students are held until a person says which roster class is theirs.'));
  assert.equal(lines.some((line) => /held/.test(line)), false, 'and the line is not there when nobody is');
});

test('a name the roster spells differently is told, and capitals and spacing are not a difference', () => {
  const report = reportOf(school((made) => {
    made.users = [...without(made.users, 'u-1001', 'u-1002'), student('u-1001', '1001', 'ADA', ' Lovelace '), student('u-1002', '1002', 'Grace', 'Hopper-Murray')];
  }));
  assert.deepEqual(report.nameDifferences, [{ studentId: '1002', userSourcedId: 'u-1002', ours: { firstName: 'Grace', lastName: 'Hopper' }, roster: { givenName: 'Grace', familyName: 'Hopper-Murray' } }]);
  assert.equal(report.counts.studentsUnchanged, 6, 'a different spelling is not a different student');
});

/* ---------------------------------------------------------------- at size */

test('a district-sized roster is read and compared in seconds, not minutes', () => {
  // 40 schools' worth: 400 classes of 30, each student also in five classes that are not ours. 12,000 students,
  // 72,000 student enrollments. Work that grows with the square of that would not finish in this test's lifetime.
  const classes = [];
  const users = [];
  const enrollments = [];
  const records = { teachers: [], classes: [], students: [] };
  for (let c = 0; c < 400; c += 1) {
    const teacherId = `t-${c}`;
    users.push(teacher(teacherId, `teacher${c}@example.test`));
    classes.push(rosterClass(`math-${c}`, `Algebra I - ${c}`, String(c % 8)));
    enrollments.push(teaches(teacherId, `math-${c}`));
    records.teachers.push({ email: `teacher${c}@example.test` });
    records.classes.push({ classId: `mm-${c}`, name: `Algebra I ${c}`, period: `Period ${c % 8}`, teacherOfRecord: `teacher${c}@example.test`, status: 'active' });
    for (let other = 0; other < 5; other += 1) classes.push(rosterClass(`other-${c}-${other}`, `Not ours ${c}-${other}`, String(other)));
    for (let n = 0; n < 30; n += 1) {
      const number = String(100000 + c * 30 + n);
      users.push(student(`u-${number}`, number, 'Given', `Family${number}`));
      enrollments.push(enrolled(`u-${number}`, `math-${c}`));
      for (let other = 0; other < 5; other += 1) enrollments.push(enrolled(`u-${number}`, `other-${c}-${other}`));
      records.students.push({ id: number, firstName: 'Given', lastName: `Family${number}`, sisStudentId: number, classId: `mm-${c}`, status: 'active' });
    }
  }
  const started = Date.now();
  const read = readRosterFiles({ files: oneRosterBundle({ ...northMiddleSchool(), classes, users, enrollments }), system: SYSTEM });
  const report = planRosterReport({ snapshot: read.snapshot, problems: read.problems, records, district: DISTRICT, today: TODAY });
  const took = Date.now() - started;
  assert.deepEqual(read.problems, []);
  assert.deepEqual([report.counts.roster.users, report.counts.roster.enrollments, report.counts.classesLookedAt], [12400, 72400, 400]);
  assert.deepEqual([report.counts.studentsUnchanged, report.newStudents.length, report.movedStudents.length, report.missingStudents.length, report.findings.length], [12000, 0, 0, 0, 0]);
  assert.equal(report.counts.leftOut.classesWithNoMathMasterTeacher, 2000);
  assert.ok(took < 20000, `reading and comparing took ${took} ms`);
});

/* ------------------------------------------- through the connector, end to end */

test('end to end through the connector: a made-up district on `roster-file` hands over one simple spreadsheet and gets a report', () => {
  const profile = buildDistrictProfile(DISTRICT, { rostering: { source: 'roster-file', system: SYSTEM } });
  assert.deepEqual(districtConnectors.districtProblems(profile), []);
  const spreadsheet = [
    'Student ID,Last Name,First Name,Class,Period,Teacher Email',
    '1001,Lovelace,Ada,Algebra I,3,pat.rivera@example.test',
    '1002,Hopper,Grace,Algebra I,3,pat.rivera@example.test',
    '1004,Turing,Alan,Algebra I,3,pat.rivera@example.test',
    '1007,Vaughan,Dorothy,Algebra I,3,pat.rivera@example.test',
    '',
  ].join('\r\n');
  const read = districtConnectors.forDistrict('rostering', profile).operations.readRoster({ files: { 'period-3.csv': spreadsheet } }, profile.rostering);
  const report = planRosterReport({ snapshot: read.snapshot, problems: read.problems, records: northMiddleSchoolRecords(), district: profile.id, today: TODAY, scope: 'all' });
  assert.equal(report.source.format, 'simple-csv');
  assert.deepEqual(report.classes.map((line) => line.match), [{ how: 'students', classId: 'mm-alg1-p3', matched: 2, of: 3 }]);
  assert.deepEqual(report.newStudents.map((entry) => entry.identifier), ['1007']);
  assert.deepEqual(report.movedStudents.map((entry) => [entry.studentId, entry.from, entry.to[0].classId]), [['1004', ['mm-alg1-p5'], 'mm-alg1-p3']]);
  assert.deepEqual(report.missingStudents, [{ studentId: '1003', classId: 'mm-alg1-p3', classSourcedIds: ['class:pat.rivera@example.test|algebra i|3'], reason: 'not-in-the-roster' }]);
  assert.deepEqual(report.classesNotInRoster.map((entry) => entry.classId), ['mm-alg1-p5']);
  assert.deepEqual([report.mode, report.writes], ['report', 0]);
});

// Two things that need a person (the lead, 2026-12-11): a class the roster gives no teacher, and a teacher
// the roster gives no email. Each is a finding that names the class, never the person. Invented people only.
const ALG1_5_LINK = () => link('class', 'class-alg1-5', { kind: 'class', id: 'mm-alg1-p5' });
const withoutTeacherOf = (classSourcedId) => school((made) => { made.enrollments = made.enrollments.filter((entry) => !(entry.classSourcedId === classSourcedId && entry.role === 'teacher')); });

test('a class the roster gives no teacher is a finding, on the class, when the class is looked at', () => {
  const linked = reportOf(withoutTeacherOf('class-alg1-5'), { links: [ALG1_5_LINK()] });
  const found = linked.findings.filter((finding) => finding.code === 'class-has-no-teacher');
  assert.deepEqual(found.map(({ classSourcedId, classId }) => ({ classSourcedId, classId })), [{ classSourcedId: 'class-alg1-5', classId: 'mm-alg1-p5' }]);
  assert.match(found[0].message, /"Algebra I - 5" has no teacher in the roster today/);
  assert.match(found[0].message, /only when it is linked, or with every class looked at/, 'the finding says the default scope does not look at an unlinked class');
  assert.equal(linked.classes.find((line) => line.classSourcedId === 'class-alg1-5').primaryTeacherHow, 'no-teacher');
  assert.deepEqual(linked.teacherChanges.filter((change) => change.classSourcedId === 'class-alg1-5'), [], 'no teacher is not a change of teacher');
  // Every class has one today, so nothing is found.
  assert.ok(!codes(reportOf(northMiddleSchool(), { scope: 'all' })).includes('class-has-no-teacher'));
  // By default only the classes our teachers teach, or that are linked, are looked at: an unlinked class with
  // no teacher is left out, and counted as left out.
  const unlinked = reportOf(withoutTeacherOf('class-alg1-5'));
  assert.ok(!codes(unlinked).includes('class-has-no-teacher'));
  assert.equal(unlinked.counts.leftOut.classesWithNoMathMasterTeacher, reportOf().counts.leftOut.classesWithNoMathMasterTeacher + 1);
  assert.deepEqual(reportOf(withoutTeacherOf('class-alg1-5'), { scope: 'all' }).findings.filter((finding) => finding.code === 'class-has-no-teacher').map((finding) => finding.classSourcedId), ['class-alg1-5']);
  // A roster of changes only says nothing of who still teaches: no finding.
  assert.ok(!codes(reportOf(withoutTeacherOf('class-alg1-5'), { links: [ALG1_5_LINK()], bundle: { modes: { enrollments: 'delta' } } })).includes('class-has-no-teacher'));
  // Not news: our class has no teacher either.
  const unstaffed = northMiddleSchoolRecords();
  unstaffed.classes.find((entry) => entry.classId === 'mm-alg1-p5').teacherOfRecord = null;
  assert.ok(!codes(reportOf(withoutTeacherOf('class-alg1-5'), { links: [ALG1_5_LINK()], records: unstaffed })).includes('class-has-no-teacher'));
  // A new class with no teacher is news.
  const newClass = reportOf(school((made) => {
    made.classes.push(rosterClass('class-geo-7', 'Geometry - 7', '7'));
    made.users.push(student('u-2001', '2001', 'Tamsin', 'Orrel'));
    made.enrollments.push(enrolled('u-2001', 'class-geo-7'));
  }), { scope: 'all' });
  assert.deepEqual(newClass.findings.filter((finding) => finding.code === 'class-has-no-teacher').map(({ classSourcedId, classId }) => [classSourcedId, classId]), [['class-geo-7', null]]);
});

test('a teacher the roster gives no email, and no link names, is a finding on each class they teach', () => {
  const made = school((roster) => {
    roster.users.push(teacher('t-noemail', '', 'Quill', 'Varden'));
    roster.enrollments = roster.enrollments.filter((entry) => !(entry.classSourcedId === 'class-alg1-5' && entry.role === 'teacher'));
    roster.enrollments.push(teaches('t-noemail', 'class-alg1-5'));
  });
  const report = reportOf(made, { links: [ALG1_5_LINK()] });
  const found = report.findings.filter((finding) => finding.code === 'roster-teacher-has-no-email');
  assert.deepEqual(found.map(({ classSourcedId, classId, userSourcedId }) => ({ classSourcedId, classId, userSourcedId })), [{ classSourcedId: 'class-alg1-5', classId: 'mm-alg1-p5', userSourcedId: 't-noemail' }]);
  assert.doesNotMatch(found[0].message, /Quill|Varden/, 'the finding names the class, never the person');
  // The same teacher as a second, not primary, teacher of a class is found too.
  const second = reportOf(school((roster) => {
    roster.users.push(teacher('t-noemail', '', 'Quill', 'Varden'));
    roster.enrollments.push(teaches('t-noemail', 'class-alg1-3', 'false'));
  }));
  assert.deepEqual(second.findings.filter((finding) => finding.code === 'roster-teacher-has-no-email').map((finding) => [finding.classSourcedId, finding.userSourcedId]), [['class-alg1-3', 't-noemail']]);
  // A teacher with no email whom a link names is one of ours: nothing to decide.
  const linkedTeacher = reportOf(made, { links: [ALG1_5_LINK(), link('user', 't-noemail', { kind: 'teacher', id: 'sam.okafor@example.test' })] });
  assert.ok(!codes(linkedTeacher).includes('roster-teacher-has-no-email'));
  // Every teacher has an email today.
  assert.ok(!codes(reportOf(northMiddleSchool(), { scope: 'all' })).includes('roster-teacher-has-no-email'));
});
