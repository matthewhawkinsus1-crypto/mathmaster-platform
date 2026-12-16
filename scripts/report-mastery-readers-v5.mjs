#!/usr/bin/env node
/*
 * WHAT WOULD MOVE IF THE READERS WERE GIVEN A V5 LESSON'S CURRENT QUESTIONS.
 * A READ-ONLY MEASUREMENT. (The owner's yes, 2026-12-15, through the lead;
 * docs/plans/2026-12-15-stale-flat-questions-finding.md; the runbook is
 * docs/plans/2026-12-15-mastery-readers-measurement-runbook.md.)
 *
 *   node scripts/report-mastery-readers-v5.mjs --project <id> [--class <classId>]... [--out <new directory>]
 *
 * A lesson saved in today's editors is stored with `sections` only. Readers in
 * the app read `assignment.questions` and nothing else, so they see no
 * questions on such a lesson. This tool measures, per class and for the
 * district, what the screens built on those readers draw today and what they
 * would draw if each V5 lesson carried its current questions. Every figure is
 * the product's own code path, end to end, run twice; "after" is the same run
 * with `questions = getStoredAssignmentQuestions(assignment)` on every V5
 * lesson (pre-V5 lessons are unchanged).
 *
 *   (a) The badge on the Students roster and the Weekly Path table
 *       (StudentsRoster.jsx, useTeacherLearningPaths.js; StudentPerformanceBadge):
 *       the Student Learning Profile, buildStudentLearningProfile on
 *       evidenceRowsToEvents(collectStudentEvidence(...)) and
 *       adaptLegacyMasteryToPhase5(buildStudentMasteryProfile(...)), its course
 *       from resolveStudentCourseContext (the class's `course`, else the
 *       period's course setting). The badge drawn is the band label, and the
 *       projection label once baseline is established; before that it reads
 *       "Establishing Baseline" (12 pieces of evidence, 3 skills, 2 sources).
 *       The course is passed as the screens pass it; the profile records it,
 *       and no figure here depends on it today.
 *   (a2) The older profile, buildStudentMasteryProfile on its own: its overall
 *       level is the TEKS & Mastery level, and its adaptiveInstruction band is
 *       what My Math Path uses to pick the difficulty band of a student's
 *       generated questions (App.jsx adaptiveStudentProfile;
 *       differentiationEngine.js resolveAdaptiveTargetBand).
 *   (b) collectStudentEvidence: the evidence rows behind (a) and (a2).
 *   (c) collectAssignmentSkillIds: My Path's skills from a student's lessons
 *       (studentPathOptions.js; the lessons assignmentIsForStudent gives them).
 *   (d) summarizeRigorSequence on the Course & rigor by class screen
 *       (ClassCourseSettings.jsx): for each period whose course setting
 *       (`settings/courseProfiles`) says Honors, every lesson given to that
 *       period, the 10 most recent counted, as the screen does.
 *
 * Students are placed in a class as the app places them (classModel's
 * studentsInClass): by their class, else by their period when one active class
 * has it. Without --class, the students no class can claim are counted.
 *
 * ON SCREEN: counts and distributions only. No student name, id or email, no
 * teacher email, and no answer is printed (tests/platform/masteryReadersReport.test.mjs
 * asserts it). Classes are named by their id. With --out <directory> (a new
 * directory, outside this repository, created private: 0700, its one file
 * 0600), per-student rows keyed by student id are written for the owner's own
 * reading: see --help.
 *
 * READS: the course setting; the class list; every grade record (with --class,
 * only those of the named classes: by `classId`, and by `classPeriod` where the
 * period is the class's alone); per class, the lessons assigned to it
 * (`assignedClassIds` array-contains); per Honors period, the lessons given to
 * it (`assignedClassPeriods`, and the older `classPeriods`, array-contains);
 * and, by id, any other lesson a student has a grade on. Each query has one
 * filter: no composite index. Nothing is written to Firestore. A query the
 * project refuses for want of an index stops the run with what was measured
 * so far marked INCOMPLETE (exit code 3); any other failure stops with no
 * figures.
 *
 * The backend is the one opener's (scripts/lib/districtDataCli.mjs): with no
 * emulator variable, the live project, with the operator's own credentials;
 * with one, the emulator only, and a `demo-` project. Any mix is refused
 * before anything opens.
 */

import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildStudentMasteryProfile, collectStudentEvidence } from '../src/masteryEngine.js';
import { evidenceRowsToEvents } from '../src/platform/profile/legacyEvidenceAdapter.js';
import { buildStudentLearningProfile } from '../src/platform/profile/studentLearningProfile.js';
import { adaptLegacyMasteryToPhase5 } from '../src/platform/profile/legacyMasteryAdapter.js';
import { collectAssignmentSkillIds } from '../src/platform/path/masteryAdapter.js';
import { summarizeRigorSequence } from '../src/platform/rigor/courseRigor.js';
import { normalizeCourseProfiles } from '../src/platform/rigor/courseProfiles.js';
import { getStoredAssignmentQuestions } from '../src/platform/contract/storedAssignmentV5.js';
import { CLASS_PERIODS, assignmentIsForStudent } from '../src/assignmentLifecycle.js';
import { resolveStudentCourseContext, studentsInClass, unplaceableStudents } from '../functions/shared/classModel.mjs';
import { sharedSettingsPath } from '../functions/shared/sharedSettingsDocs.mjs';
import { keepOutputPrivate, openDatabase, outputPlaceProblem, readArguments } from './lib/districtDataCli.mjs';

export const REPORT_VERSION = 2;
export const PAGE_SIZE = 200;
/** The fields read from a class: what placement (studentsInClass) and the course (resolveStudentCourseContext) read. */
export const CLASS_FIELDS = Object.freeze(['period', 'course', 'courseLevel', 'status']);
/** The older profile's overall level, lowest first: `insufficient` is "not enough evidence to rate". */
export const PERFORMANCE_ORDER = Object.freeze(['insufficient', 'didNotMeet', 'approaches', 'meets', 'masters']);
export const OUT_FILE = 'mastery-readers-per-student.json';
/** What the badge reads before baseline: StudentPerformanceBadge draws only the band label then. */
export const ESTABLISHING_BASELINE = 'Establishing Baseline';

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();
const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** The shape a stored lesson is in, as the readers meet it. */
export const LESSON_SHAPE = Object.freeze({
  V5_NO_COPY: 'v5NoCopy',
  V5_STALE_COPY: 'v5StaleCopy',
  PRE_V5: 'preV5',
});

export const lessonShape = (assignment) => {
  if (Number(assignment?.schemaVersion) !== 5) return LESSON_SHAPE.PRE_V5;
  return list(assignment?.questions).length ? LESSON_SHAPE.V5_STALE_COPY : LESSON_SHAPE.V5_NO_COPY;
};

/** "After": a V5 lesson given its current questions, exactly as the measurement in the finding did. Pre-V5 unchanged. */
export const withCurrentQuestions = (assignment) => (Number(assignment?.schemaVersion) === 5
  ? { ...assignment, questions: getStoredAssignmentQuestions(assignment) }
  : assignment);

const levelOf = (profile) => clean(profile?.overall?.performance?.key) || 'insufficient';
const rank = (level) => {
  const at = PERFORMANCE_ORDER.indexOf(level);
  return at < 0 ? 0 : at;
};

/** How the older profile's overall level moved: unchanged, up, down, newly rated (from insufficient), or no longer rated. */
export const badgeMove = (before, after) => {
  if (before === after) return 'unchanged';
  if (before === 'insufficient') return 'newlyRated';
  if (after === 'insufficient') return 'noLongerRated';
  return rank(after) > rank(before) ? 'up' : 'down';
};

/**
 * One student's profiles on one set of lessons, as the Students roster and the
 * Weekly Path table build them (StudentsRoster.jsx learningProfiles;
 * useTeacherLearningPaths.js teacherLearningProfiles), and the older profile
 * they adapt.
 */
export const profilesFor = ({ student, assignments, classesById, courseProfiles }) => {
  const rows = collectStudentEvidence({ student, assignments });
  const { events } = evidenceRowsToEvents(rows);
  const legacyProfile = buildStudentMasteryProfile({ student, assignments });
  const learning = buildStudentLearningProfile({
    courseId: resolveStudentCourseContext({ student, classesById, courseProfiles }).courseId,
    evidenceEvents: events,
    masteryProfilesByTeks: adaptLegacyMasteryToPhase5({ legacyProfile, evidenceRows: rows }),
  });
  return { rows, legacyProfile, learning };
};

/** The badge as StudentPerformanceBadge draws it: the band label, and the projection label once baseline is established. */
export const drawnBadge = (learning) => (learning?.baseline?.established
  ? `${learning.instructionalBandLabel} / ${learning.performanceProjectionLabel}`
  : clean(learning?.instructionalBandLabel) || ESTABLISHING_BASELINE);

const generatorBandOf = (legacyProfile) => Number(legacyProfile?.adaptiveInstruction?.generatorBand) || null;
const teksBandsOf = (legacyProfile) => Object.fromEntries(Object.entries(legacyProfile?.adaptiveInstruction?.byTeks || {})
  .map(([code, entry]) => [code, Number(entry?.generatorBand) || null]));
const sameTeksBands = (a, b) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => a[key] === b[key]);
};
const sameSet = (a, b) => a.length === b.length && a.every((item) => b.includes(item));
const tally = (counts, key) => { counts[key] = (counts[key] || 0) + 1; };

const emptyStudentFigures = () => ({
  students: 0,
  roster: {
    baseline: { stayIn: 0, leave: 0, enter: 0, establishedBoth: 0 },
    badgeChanged: 0,
    badgeCounts: { before: {}, after: {} },
  },
  legacy: {
    level: { unchanged: 0, up: 0, down: 0, newlyRated: 0, noLongerRated: 0 },
    generatorBand: { unchanged: 0, lower: 0, higher: 0 },
    studentsWhoseSkillBandsDiffer: 0,
  },
  evidence: { before: 0, after: 0, studentsWithMore: 0, studentsWithFewer: 0 },
  studentsWhoseSkillsDiffer: 0,
});

/**
 * Students, measured. Pure: `students` are grade records as the app holds them
 * ({ id, ...grade }); `assignments` every lesson they have a grade on or are
 * given. Returns the figures and one row per student.
 */
export const measureStudents = ({ students = [], assignments = [], classesById = {}, courseProfiles = {}, classId = null }) => {
  const after = assignments.map(withCurrentQuestions);
  const figures = emptyStudentFigures();
  const rows = students.map((student) => {
    const was = profilesFor({ student, assignments, classesById, courseProfiles });
    const now = profilesFor({ student, assignments: after, classesById, courseProfiles });
    figures.students += 1;

    const establishedBefore = Boolean(was.learning.baseline?.established);
    const establishedAfter = Boolean(now.learning.baseline?.established);
    const baseline = figures.roster.baseline;
    if (!establishedBefore && !establishedAfter) baseline.stayIn += 1;
    else if (!establishedBefore) baseline.leave += 1;
    else if (!establishedAfter) baseline.enter += 1;
    else baseline.establishedBoth += 1;
    const badgeBefore = drawnBadge(was.learning);
    const badgeAfter = drawnBadge(now.learning);
    if (badgeBefore !== badgeAfter) figures.roster.badgeChanged += 1;
    tally(figures.roster.badgeCounts.before, badgeBefore);
    tally(figures.roster.badgeCounts.after, badgeAfter);

    const levelBefore = levelOf(was.legacyProfile);
    const levelAfter = levelOf(now.legacyProfile);
    figures.legacy.level[badgeMove(levelBefore, levelAfter)] += 1;
    const bandBefore = generatorBandOf(was.legacyProfile);
    const bandAfter = generatorBandOf(now.legacyProfile);
    if (bandBefore === bandAfter) figures.legacy.generatorBand.unchanged += 1;
    else if ((bandAfter ?? 0) < (bandBefore ?? 0)) figures.legacy.generatorBand.lower += 1;
    else figures.legacy.generatorBand.higher += 1;
    if (!sameTeksBands(teksBandsOf(was.legacyProfile), teksBandsOf(now.legacyProfile))) figures.legacy.studentsWhoseSkillBandsDiffer += 1;

    figures.evidence.before += was.rows.length;
    figures.evidence.after += now.rows.length;
    if (now.rows.length > was.rows.length) figures.evidence.studentsWithMore += 1;
    if (now.rows.length < was.rows.length) figures.evidence.studentsWithFewer += 1;

    // My Path: the student's own lessons, as App.jsx picks them.
    const context = { classId: clean(student.classId) || null, classPeriod: student.classPeriod };
    const skillsBefore = collectAssignmentSkillIds(assignments.filter((assignment) => assignmentIsForStudent(assignment, context)));
    const skillsAfter = collectAssignmentSkillIds(after.filter((assignment) => assignmentIsForStudent(assignment, context)));
    if (!sameSet(skillsBefore, skillsAfter)) figures.studentsWhoseSkillsDiffer += 1;
    return {
      studentId: student.id,
      classId,
      badgeBefore,
      badgeAfter,
      baselineEstablishedBefore: establishedBefore,
      baselineEstablishedAfter: establishedAfter,
      masteryLevelBefore: levelBefore,
      masteryLevelAfter: levelAfter,
      questionBandBefore: bandBefore,
      questionBandAfter: bandAfter,
      evidenceRowsBefore: was.rows.length,
      evidenceRowsAfter: now.rows.length,
      skillsBefore: skillsBefore.length,
      skillsAfter: skillsAfter.length,
    };
  });
  return { figures, rows };
};

/**
 * One class, measured. Pure: `students` are the class's students as the app
 * places them; `assignments` every lesson they have a grade on or the class is
 * given. Returns the class's figures and its per-student rows.
 */
export const measureClass = ({ classId, classRecord = {}, students = [], assignments = [], classesById = {}, courseProfiles = {} }) => {
  const classAssignments = assignments.filter((assignment) => assignmentIsForStudent(assignment, { classId, classPeriod: classRecord.period }));
  const lessons = { assigned: classAssignments.length, [LESSON_SHAPE.V5_NO_COPY]: 0, [LESSON_SHAPE.V5_STALE_COPY]: 0, [LESSON_SHAPE.PRE_V5]: 0 };
  classAssignments.forEach((assignment) => { lessons[lessonShape(assignment)] += 1; });
  const measured = measureStudents({ students, assignments, classesById, courseProfiles, classId });
  const lessonSkills = classAssignments.map((assignment) => ({
    before: collectAssignmentSkillIds([assignment]).length,
    after: collectAssignmentSkillIds([withCurrentQuestions(assignment)]).length,
  }));
  const { studentsWhoseSkillsDiffer, ...studentFigures } = measured.figures;
  return {
    figures: {
      classId,
      ...studentFigures,
      lessons,
      skills: {
        lessonsWithMoreSkills: lessonSkills.filter((entry) => entry.after > entry.before).length,
        skillsPerLessonBefore: lessonSkills.reduce((sum, entry) => sum + entry.before, 0),
        skillsPerLessonAfter: lessonSkills.reduce((sum, entry) => sum + entry.after, 0),
        studentsWhoseSkillsDiffer,
      },
    },
    rows: measured.rows,
  };
};

/**
 * The Course & rigor by class screen for one Honors period (ClassCourseSettings.jsx):
 * summarizeRigorSequence over every lesson given to the period. Pure.
 */
export const measureHonorsPeriod = ({ period, assignments = [] }) => {
  const side = (set) => {
    const summary = summarizeRigorSequence(set, period);
    return { totalQuestions: summary.totalQuestions, ...summary.counts };
  };
  return { period, lessons: assignments.length, before: side(assignments), after: side(assignments.map(withCurrentQuestions)) };
};

/** The periods whose course setting says Honors: the rows of the screen that show a balance. */
export const honorsPeriods = (courseProfiles, periods = CLASS_PERIODS) => periods
  .filter((period) => courseProfiles?.[period]?.courseLevel === 'honors');

/** Firestore's answer to a query it wants an index for (the Admin SDK's FAILED_PRECONDITION). */
export const isMissingIndexError = (error) => Number(error?.code) === 9
  || /FAILED_PRECONDITION/.test(String(error?.code ?? ''))
  || /requires an index/i.test(String(error?.message ?? ''));

const addTo = (total, figures) => {
  total.classes += 1;
  total.students += figures.students;
  const add = (into, from) => Object.entries(from).forEach(([key, value]) => {
    if (value && typeof value === 'object') add(into[key] ??= {}, value);
    else into[key] = (into[key] || 0) + value;
  });
  add(total.lessons, figures.lessons);
  add(total.roster, figures.roster);
  add(total.legacy, figures.legacy);
  add(total.evidence, figures.evidence);
  add(total.skills, figures.skills);
};

/**
 * The measurement. `db` is a Firestore (Admin SDK); only collection/doc/where/
 * orderBy/select/limit/startAfter/get and getAll are used. Nothing is written.
 * `reads` counts what Firestore bills: each document returned, and at least
 * one for every query, even one that returns nothing.
 */
export const runMasteryReadersReport = async ({
  db, classIds = [], pageSize = PAGE_SIZE, documentIdField = '__name__',
} = {}) => {
  let reads = 0;
  const allOf = async (query) => {
    const found = [];
    let last = null;
    for (;;) {
      let page = query.limit(pageSize);
      if (last) page = page.startAfter(last);
      // eslint-disable-next-line no-await-in-loop
      const snapshot = await page.get();
      reads += Math.max(1, snapshot.docs.length);
      found.push(...snapshot.docs);
      if (snapshot.docs.length < pageSize) return found;
      last = snapshot.docs[snapshot.docs.length - 1];
    }
  };
  const byIds = async (collection, ids) => {
    if (!ids.length) return [];
    const snapshots = await db.getAll(...ids.map((id) => db.collection(collection).doc(id)));
    reads += snapshots.length;
    return snapshots.filter((snapshot) => snapshot.exists);
  };
  const asStudent = (doc) => ({ id: doc.id, ...doc.data() });
  const asAssignment = (doc) => ({ id: doc.id, ...doc.data() });

  // The period course setting, as the app reads it (App.jsx fetchCourseProfiles).
  const [settingCollection, settingId] = sharedSettingsPath('courseProfiles');
  const [setting] = await db.getAll(db.collection(settingCollection).doc(settingId));
  reads += 1;
  const courseProfiles = normalizeCourseProfiles(setting?.exists ? setting.data()?.profiles : {}, CLASS_PERIODS);

  // Every class: placement asks whether a period is one active class's alone.
  const classes = (await allOf(db.collection('classes').orderBy(documentIdField).select(...CLASS_FIELDS)))
    .map((doc) => ({ classId: doc.id, ...doc.data() }))
    .sort((a, b) => (a.classId < b.classId ? -1 : a.classId > b.classId ? 1 : 0));
  const classesById = Object.fromEntries(classes.map((entry) => [entry.classId, entry]));
  const missingClasses = classIds.filter((id) => !Object.hasOwn(classesById, id));
  const measuredClasses = classIds.length ? classes.filter((entry) => classIds.includes(entry.classId)) : classes;
  const activePeriodCount = {};
  classes.filter((entry) => entry.status !== 'archived' && entry.period).forEach((entry) => tally(activePeriodCount, entry.period));

  const total = {
    classes: 0, students: 0, lessons: {}, roster: {}, legacy: {}, evidence: {}, skills: {},
  };
  const perClass = [];
  const honors = [];
  const rows = [];
  const assignmentCache = {};
  const remember = (docs) => docs.forEach((doc) => { assignmentCache[doc.id] = asAssignment(doc); });
  let stopped = null;
  let unplaced = null;
  const stage = { at: 'grades' };
  try {
    /* eslint-disable no-await-in-loop */
    // The students, as the app holds them; without --class, every one.
    let students = [];
    if (!classIds.length) {
      students = (await allOf(db.collection('grades').orderBy(documentIdField))).map(asStudent);
    } else {
      const seen = {};
      for (const entry of measuredClasses) {
        stage.at = `class ${entry.classId}`;
        const found = [...await allOf(db.collection('grades').where('classId', '==', entry.classId).orderBy(documentIdField))];
        if (entry.period && activePeriodCount[entry.period] === 1) {
          found.push(...await allOf(db.collection('grades').where('classPeriod', '==', entry.period).orderBy(documentIdField)));
        }
        found.forEach((doc) => { seen[doc.id] = asStudent(doc); });
      }
      students = Object.values(seen).sort(byId);
    }
    students = students.filter((student) => student.id !== 'test_connection');

    const placedIds = [];
    for (const entry of measuredClasses) {
      stage.at = `class ${entry.classId}`;
      const classStudents = studentsInClass({ students, classes, classId: entry.classId });
      placedIds.push(...classStudents.map((student) => student.id));
      remember(await allOf(db.collection('assignments').where('assignedClassIds', 'array-contains', entry.classId).orderBy(documentIdField)));
      const graded = [...new Set(classStudents.flatMap((student) => Object.keys(student.gradesByAssignment || {})))]
        .filter((id) => id && !Object.hasOwn(assignmentCache, id));
      remember(await byIds('assignments', graded));
      const wanted = new Set([
        ...Object.values(assignmentCache).filter((assignment) => list(assignment.assignedClassIds).includes(entry.classId)).map((assignment) => assignment.id),
        ...classStudents.flatMap((student) => Object.keys(student.gradesByAssignment || {})),
      ]);
      const assignments = [...wanted].filter((id) => Object.hasOwn(assignmentCache, id)).map((id) => assignmentCache[id]).sort(byId);
      const measured = measureClass({ classId: entry.classId, classRecord: entry, students: classStudents, assignments, classesById, courseProfiles });
      perClass.push(measured.figures);
      rows.push(...measured.rows);
      addTo(total, measured.figures);
    }
    if (!classIds.length) {
      const placed = new Set(placedIds);
      const nobody = students.filter((student) => !placed.has(student.id));
      const shared = new Set(unplaceableStudents({ students: nobody, classes }).map((student) => student.id));
      unplaced = { students: nobody.length, periodShared: shared.size, noClassForPeriod: nobody.length - shared.size };
    }

    // The Honors rows of Course & rigor by class: every lesson given to the period.
    const periods = honorsPeriods(courseProfiles, classIds.length
      ? CLASS_PERIODS.filter((period) => measuredClasses.some((entry) => entry.period === period))
      : CLASS_PERIODS);
    for (const period of periods) {
      stage.at = `Honors ${period}`;
      const given = {};
      for (const field of ['assignedClassPeriods', 'classPeriods']) {
        (await allOf(db.collection('assignments').where(field, 'array-contains', period).orderBy(documentIdField)))
          .forEach((doc) => { given[doc.id] = asAssignment(doc); });
      }
      honors.push(measureHonorsPeriod({ period, assignments: Object.values(given).sort(byId) }));
    }
    /* eslint-enable no-await-in-loop */
  } catch (error) {
    if (!isMissingIndexError(error)) throw error;
    stopped = { at: stage.at, message: String(error?.message || error) };
  }
  return {
    tool: 'report-mastery-readers-v5',
    version: REPORT_VERSION,
    readOnly: true,
    complete: !stopped,
    stopped,
    classesListed: classes.length,
    missingClasses,
    honorsPeriods: honorsPeriods(courseProfiles),
    reads,
    total,
    unplaced,
    perClass,
    honors,
    rows,
  };
};

const fmt = (counts) => Object.entries(counts || {}).map(([key, value]) => `${key} ${value}`).join(', ') || 'none';
const plural = (count, one, many = `${one}es`) => `${count} ${count === 1 ? one : many}`;

export const INCOMPLETE_HEADING = 'INCOMPLETE: the project refused a query (it asks for an index). What is below was measured; the rest was not. Nothing was deployed or changed; see --help.';

/** The report in lines, for a person: counts only, never a student's name, id or email. */
export const describeMasteryReadersReport = (report) => {
  const lines = [];
  if (report.complete === false) {
    lines.push(INCOMPLETE_HEADING);
    lines.push(`  Stopped at: ${report.stopped?.at ?? '(unknown)'}. The project said: ${report.stopped?.message ?? '(no message)'}`);
  }
  if (report.missingClasses.length) lines.push(`Named but not found: ${plural(report.missingClasses.length, 'class')}.`);
  const block = (title, figures) => {
    lines.push('');
    lines.push(title);
    lines.push(`  students: ${figures.students}`);
    lines.push(`  lessons: ${figures.lessons.v5NoCopy || 0} saved today with sections only (the readers see no questions), ${figures.lessons.v5StaleCopy || 0} with an old flat copy (read in its old form), ${figures.lessons.preV5 || 0} older flat lessons (read as they are)`);
    const baseline = figures.roster.baseline || {};
    lines.push(`  (a) Students roster and Weekly Path badge: ${figures.roster.badgeChanged || 0} students' badge would change; "${ESTABLISHING_BASELINE}": ${baseline.stayIn || 0} stay in it, ${baseline.leave || 0} leave it, ${baseline.enter || 0} enter it, ${baseline.establishedBoth || 0} past it before and after`);
    lines.push(`  (a2) TEKS & Mastery level (older profile): ${fmt(figures.legacy.level)}; My Math Path question difficulty band: ${fmt(figures.legacy.generatorBand)}; ${figures.legacy.studentsWhoseSkillBandsDiffer || 0} students' per-skill bands differ`);
    lines.push(`  (b) evidence rows: ${figures.evidence.before} before, ${figures.evidence.after} after; ${figures.evidence.studentsWithMore} students with more, ${figures.evidence.studentsWithFewer} with fewer`);
    lines.push(`  (c) My Path skills from lessons: ${figures.skills.skillsPerLessonBefore} before, ${figures.skills.skillsPerLessonAfter} after (summed over lessons); ${figures.skills.lessonsWithMoreSkills} lessons gain skills; ${figures.skills.studentsWhoseSkillsDiffer} students' skill lists differ`);
  };
  block(`District (${plural(report.total.classes, 'class')} measured)`, report.total);
  if (report.unplaced) {
    lines.push(`  students in no class (no class of their own, and their period is not one active class's alone): ${report.unplaced.students}; ${report.unplaced.periodShared} share a period with two or more classes, ${report.unplaced.noClassForPeriod} have a period no active class has (or none). The class screens show them in no class; they are not measured above.`);
  } else {
    lines.push('  students in no class: not counted with --class (it reads only the named classes\' students)');
  }
  lines.push(`  (d) Honors balance (Course & rigor by class): ${plural(report.honors.length, 'Honors period')} measured, below`);
  report.perClass.forEach((figures) => {
    block(`Class ${figures.classId}`, figures);
    lines.push(`  (a) badges before: ${fmt(figures.roster.badgeCounts.before)}; after: ${fmt(figures.roster.badgeCounts.after)}`);
  });
  const side = (r) => `${r.totalQuestions} questions (core ${r.core}, prerequisite ${r.prerequisite}, CCMR ${r.ccmr})`;
  report.honors.forEach((entry) => {
    lines.push('');
    lines.push(`Honors period ${entry.period} (its course setting says Honors; ${plural(entry.lessons, 'lesson', 'lessons')} given to it, the 10 most recent counted)`);
    lines.push(`  (d) Honors balance: ${side(entry.before)} before; ${side(entry.after)} after`);
  });
  lines.push('');
  lines.push('Approximation, (a2) only: the question difficulty band is computed here from every lesson the student has a grade on; the student\'s own app computes it from the lessons it has loaded. Every other figure is the product\'s own code on the stored records.');
  if (report.complete === false) {
    lines.push('');
    lines.push(INCOMPLETE_HEADING);
  }
  return lines;
};

/** 0 for a whole measurement; 3 for one the project stopped: an incomplete report never exits as a whole one. */
export const exitCodeFor = (report) => (report?.complete === false ? 3 : 0);

// --- the command ----------------------------------------------------------------

const USAGE = `Usage: node scripts/report-mastery-readers-v5.mjs --project <id> [options]

Read-only. Measures five figures the app draws today: (a) the Students roster
and Weekly Path badge, (a2) the TEKS & Mastery level and My Math Path's
question difficulty band, (b) the mastery evidence, (c) My Path's skills from
lessons, (d) the Honors balance; and what they would draw if each lesson
saved in today's editors carried its current questions. Counts and
distributions only: no student's name, id or email is printed. It writes
nothing to the database.

  --project <id>     Firebase project (your own Google credentials; a viewer role is enough)
  --class <id>       only this class (repeatable): try one class first
  --out <dir>        a NEW directory, outside this repository, created private
                     (0700); it gets one file, ${OUT_FILE} (0600), holding one
                     row per student, keyed by student id: the class id, the
                     badge before and after, the TEKS & Mastery level and
                     question band before and after, evidence rows and My Path
                     skill counts before and after. No names, emails or
                     answers. For your own reading; do not share it.
  --page-size <n>    records per read (default ${PAGE_SIZE})

Reads (Firestore bills each document returned, and at least 1 for every query,
even an empty one):
  1 for the course setting;
  the class list: one per class (at least 1 per page);
  without --class, every student's grade record: one per student (at least 1
  per page); with --class, per named class, its students (at least 1), and its
  period's students (at least 1) when the period is that class's alone;
  per class, the lessons assigned to it (at least 1), and once for the whole
  run any other lesson a student has a grade on;
  per Honors period, the lessons given to it, two queries (at least 1 each).
So a district of 40 classes and 1,000 students with 400 lessons is about
1 + 40 + 1,000 + 40 + 400 + a few: roughly 1,500 reads. One class of 30
students with 40 lessons, with --class, is about 1 + 40 + 2 + 30 + 40: about
115.

No composite index is needed (each query has one filter). If the project
still answers "The query requires an index": what was measured so far is
printed, INCOMPLETE is the first and last line, and it exits with code 3. It
deploys nothing and creates no index; that is the owner's decision.`;

export const parseMasteryReadersArgs = (argv) => {
  if (argv.includes('--help') || argv.includes('-h')) return { help: true, problems: [] };
  const found = readArguments(argv, { values: ['--project', '--page-size', '--out'], repeated: ['--class'] });
  const problems = [...found.problems];
  const project = found.values['--project'];
  if (!project) problems.push('--project is required: the project is always typed out.');
  const pageSize = found.values['--page-size'] === undefined ? PAGE_SIZE : Number(found.values['--page-size']);
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 500) problems.push('--page-size must be a whole number from 1 to 500.');
  const out = found.values['--out'];
  if (out !== undefined) {
    if (fs.existsSync(out)) problems.push(`--out ${out} exists: name a new directory, so nothing already there is written over.`);
    const place = outputPlaceProblem(out);
    if (place) problems.push(place);
  }
  return { help: false, problems, project, pageSize, out, classIds: [...new Set(found.lists['--class'])] };
};

/** The private file of per-student rows: a new directory (0700), one file (0600). */
export const writePerStudentRows = (out, report) => {
  keepOutputPrivate();
  fs.mkdirSync(out, { recursive: false, mode: 0o700 });
  const file = path.join(out, OUT_FILE);
  fs.writeFileSync(file, `${JSON.stringify({ tool: report.tool, version: report.version, complete: report.complete, rows: report.rows }, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  return file;
};

const main = async () => {
  const options = parseMasteryReadersArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);
    return;
  }
  if (options.problems.length) {
    console.error(`${options.problems.join('\n')}\n\n${USAGE}`);
    process.exitCode = 2;
    return;
  }
  const { db } = openDatabase(options.project);
  console.log('What figures (a), (a2), (b), (c) and (d) would show if today\'s lessons carried their questions — READ ONLY: nothing is written to the database.');
  const report = await runMasteryReadersReport({ db, classIds: options.classIds, pageSize: options.pageSize });
  console.log(describeMasteryReadersReport(report).join('\n'));
  console.log(`\nReads made: about ${report.reads}.`);
  if (options.out) console.log(`Per-student rows (private, keyed by student id): ${writePerStudentRows(options.out, report)}`);
  console.log('Nothing was written to the database.');
  process.exitCode = exitCodeFor(report);
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`report-mastery-readers-v5: ${error?.message || error}`);
    process.exitCode = 1;
  });
}

export const SCRIPT_PATH = fileURLToPath(import.meta.url);
