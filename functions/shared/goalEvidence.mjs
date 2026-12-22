/*
 * THE TEACHER'S GOAL EVIDENCE REPORT: THE RULE (docs/plans/2026-12-22-teacher-goal-evidence-page.md on
 * claude/lane-goal-setting-build; the owner's Q140).
 *
 * One class, for its own teacher of record: the goals its students set for themselves, how those skills moved, and
 * what class work there was on them. Pure: no Firestore, no clock of its own. The reads are
 * functions/lib/goalEvidenceStore.js's; who may ask is getGoalEvidenceReport's (functions/mathPathFunctions.js).
 *
 * What it never holds: an estimate number, a percentage, an average, a grade, a rank, a student's typed words or an
 * email. Levels are the mastery rule's own words. A goal's result is worked out here with the goal's own rule
 * (studentGoals.mjs goalVerdict), so it is the one getMyGoal saves; nothing here saves it.
 *
 * It says what happened and when, never that one thing caused another. An assignment is the class's, never "the
 * teacher's own": its record does not say who gave it. Only a My Path recommendation is this teacher's, by its email.
 */

import { parseInstant, zonedDateKey } from './instructionalCalendar.mjs';
import { MASTERY_STATUS } from './masteryRule.mjs';
import { getQuestionPrimaryTeksCodes } from './questionMetadata.mjs';
import { isMergedStudentRecord } from './studentDistrictId.mjs';
import { GOAL_STATUS, goalHasEnded, goalVerdict, skillStatus } from './studentGoals.mjs';
import { studentNameForStorage } from './studentIdentity.mjs';
import { normalizeTeksCode } from './texasStandards.mjs';
import { WEEK_TIME_ZONE } from './weeklyPathGrade.mjs';

export const STUDENT_PATH_INTERVENTION_AUDIT_COLLECTION = 'studentPathInterventionAudit';

/** The most the report reads of each kind, for one class. Past `students` it refuses; the others are said on it. */
export const GOAL_EVIDENCE_LIMITS = Object.freeze({ students: 100, goals: 500, recommendations: 500, assignments: 200 });

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => String(value ?? '').trim();

/** The calendar day of an instant, in the zone the goals' weeks are counted in. */
export const evidenceDay = (instant) => zonedDateKey(instant, WEEK_TIME_ZONE);

const isRealDay = (value) => {
  if (typeof value !== 'string' || !DATE_KEY.test(value)) return false;
  const at = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === value;
};

/** The dates asked for: each a real YYYY-MM-DD day or left out (null). { ok, message } or { ok, from, to }. */
export const evidenceDates = ({ from = null, to = null } = {}) => {
  const given = [from, to].map((value) => (value === null || value === '' ? null : value));
  if (given.some((value) => value !== null && !isRealDay(value))) return { ok: false, message: 'Choose real dates.' };
  if (given[0] && given[1] && given[0] > given[1]) return { ok: false, message: 'The first date must be before the last.' };
  return { ok: true, from: given[0], to: given[1] };
};

const within = (day, { from, to }) => (!from || day >= from) && (!to || day <= to);

/** The students the report covers, of the class's records: not turned off, not combined into another account. */
export const evidenceStudents = (roster = []) => roster
  .filter((record) => record.status !== 'disabled' && !isMergedStudentRecord(record));

/** The goals the report covers: set by a student in the class now, on a day in the dates. Oldest first. */
export const evidenceGoals = ({ goals = [], students = [], dates = {} }) => {
  const inClass = new Set(students.map((student) => student.id));
  return goals
    .filter((goal) => inClass.has(goal.studentId) && within(evidenceDay(Number(goal.startsAt)), dates))
    .sort((a, b) => (Number(a.startsAt) - Number(b.startsAt)) || String(a.id).localeCompare(String(b.id)));
};

/** Which mastery records those goals need: today's profile for a running goal, the weekly history for an ended one. */
export const evidenceRecordsNeeded = ({ goals = [], now }) => {
  const of = (keep) => [...new Set(goals.filter((goal) => goal.status !== GOAL_STATUS.SWITCHED && keep(goal)).map((goal) => goal.studentId))];
  return { profiles: of((goal) => !goalHasEnded(goal, now)), histories: of((goal) => goalHasEnded(goal, now)) };
};

/**
 * One goal's result and level. Running: today's level. Ended: the level in its last whole week, and the result
 * getMyGoal saves, saved or not yet. A goal ended by a combine has neither. An ended goal whose week the history no
 * longer keeps (sixty weeks) has its saved result and no level.
 */
export const evidenceOutcome = ({ goal, profiles, history, now }) => {
  if (goal.status === GOAL_STATUS.SWITCHED) return { status: GOAL_STATUS.SWITCHED, level: null };
  if (!goalHasEnded(goal, now)) return { status: GOAL_STATUS.ACTIVE, level: skillStatus(profiles?.[goal.standard]) };
  const verdict = goalVerdict({ goal, history });
  if (goal.status === GOAL_STATUS.ACTIVE) return { status: verdict.status, level: verdict.endStatus };
  return { status: goal.status, level: verdict.status === goal.status ? verdict.endStatus : null };
};

/**
 * What the report keeps of one assignment: how many of its questions are on each skill, by the codes that move a
 * student's mastery (attemptEvidenceEvent.mjs: the declared evidence keys and the primary skills). Null for one with
 * no question on any skill, and for one the teacher has unpublished, which students cannot see. A question the teacher
 * has excluded is in neither number, as in the server's other question counts (functions/lib/assignmentRuntime.js).
 */
export const assignmentEvidence = ({ id, assignment = {} }) => {
  if (assignment.unpublished === true) return null;
  const questions = list(assignment.sections).flatMap((section) => list(section?.questions))
    .filter((question) => question?.teacherExcluded !== true);
  const bySkill = {};
  questions.forEach((question) => {
    const declared = list(question?.masteryEvidenceKeys).map((key) => text(key).replace(/^texas:/i, ''));
    new Set([...declared, ...getQuestionPrimaryTeksCodes(question || {})].map(normalizeTeksCode).filter(Boolean))
      .forEach((code) => { bySkill[code] = (bySkill[code] || 0) + 1; });
  });
  if (!Object.keys(bySkill).length) return null;
  const opened = parseInstant(assignment.releaseAt || assignment.releaseDate, { timeZone: WEEK_TIME_ZONE });
  const created = parseInstant(assignment.createdAt, { timeZone: WEEK_TIME_ZONE });
  return {
    id,
    title: text(assignment.title),
    questions: questions.length,
    bySkill,
    at: opened ?? created,
    // "Opened" or "created": never "given", which its record does not say.
    dated: opened !== null ? 'opened' : created !== null ? 'created' : null,
  };
};

/**
 * This teacher's own My Path recommendations that were not cleared. A student has one at a time, so a clear, whoever
 * made it, takes back the student's latest one before it.
 */
const standingRecommendations = ({ recommendations, students, teacherEmail }) => {
  const inClass = new Set(students.map((student) => student.id));
  const latest = new Map();
  const standing = new Set();
  recommendations
    .map((row) => ({ ...row, at: parseInstant(row.createdAt) }))
    .filter((row) => row.at !== null && inClass.has(row.studentId))
    .sort((a, b) => (a.at - b.at) || (a.action === 'clear' ? 1 : 0) - (b.action === 'clear' ? 1 : 0))
    .forEach((row) => {
      if (row.action === 'clear') {
        standing.delete(latest.get(row.studentId));
        latest.delete(row.studentId);
      } else if (row.action === 'recommend') {
        latest.set(row.studentId, row);
        standing.add(row);
      }
    });
  return [...standing].filter((row) => text(row.teacherEmail).toLowerCase() === teacherEmail);
};

/** The class work on one skill in the dates, in the order it happened. */
const classWorkOn = ({ standard, assignments, recommendations, dates, now }) => {
  const code = normalizeTeksCode(standard);
  const given = assignments
    .filter((entry) => entry.bySkill[code] && entry.at !== null && entry.at <= now && within(evidenceDay(entry.at), dates))
    .map((entry) => ({
      at: entry.at, kind: 'assignment', day: evidenceDay(entry.at), dated: entry.dated, title: entry.title, questions: entry.bySkill[code], of: entry.questions,
    }));
  const days = new Map();
  recommendations
    .filter((row) => normalizeTeksCode(row.teksCode) === code && within(evidenceDay(row.at), dates))
    .forEach((row) => {
      const day = evidenceDay(row.at);
      const entry = days.get(day) || { at: row.at, kind: 'myRecommendation', day, who: new Set() };
      entry.who.add(row.studentId);
      days.set(day, entry);
    });
  const recommended = [...days.values()].map(({ who, ...entry }) => ({ ...entry, students: who.size }));
  return [...given, ...recommended].sort((a, b) => a.at - b.at).map(({ at: _at, ...entry }) => entry);
};

const LEVELS = [
  MASTERY_STATUS.NOT_ENOUGH_EVIDENCE, MASTERY_STATUS.NEEDS_ATTENTION, MASTERY_STATUS.DEVELOPING, MASTERY_STATUS.SECURE, MASTERY_STATUS.MASTERED, null,
];
/** How many students at each level, in the levels' order; a level no longer on record is null, last. */
const byLevel = (levels) => LEVELS
  .map((level) => ({ level, students: levels.filter((entry) => entry === level).length }))
  .filter((entry) => entry.students > 0);

/**
 * The report. `goals` is what evidenceGoals chose; `profiles` and `histories` are by student id; `assignments` is what
 * assignmentEvidence kept; `recommendations` the class's rows; `tooMany` says which reads passed their limit.
 *
 * Past the goals' limit there are no totals, no skills and no students: 500 out of more would be an arbitrary 500.
 * Past the recommendations' limit none is listed. Past the assignments' limit the class work may be incomplete, as it
 * may be when an assignment on a chosen skill carries no date (`undatedClassWork`).
 */
export const buildGoalEvidence = ({
  now, dates = {}, students = [], goals = [], profiles = {}, histories = {}, assignments = [], recommendations = [], teacherEmail = '', tooMany = {},
}) => {
  const limits = { goals: tooMany.goals === true, recommendations: tooMany.recommendations === true, assignments: tooMany.assignments === true };
  const base = { studentsInClass: students.length, limits, undatedClassWork: false };
  if (limits.goals) return { ...base, dates: { from: dates.from || null, to: dates.to || evidenceDay(now) }, totals: null, skills: null, students: null };

  // With no first date asked for, the report starts where its first goal does, and its class work with it.
  const range = { from: dates.from || (goals.length ? evidenceDay(Number(goals[0].startsAt)) : null), to: dates.to || evidenceDay(now) };
  const entries = goals.map((goal) => ({
    goal, ...evidenceOutcome({ goal, profiles: profiles[goal.studentId], history: histories[goal.studentId], now }),
  }));
  // Oldest first, so the last one kept is the newest: a student with more than one goal counts once.
  const counted = entries.filter((entry) => entry.status !== GOAL_STATUS.SWITCHED);
  const newest = [...new Map(counted.map((entry) => [entry.goal.studentId, entry])).values()];
  const count = (status) => newest.filter((entry) => entry.status === status).length;

  const mine = limits.recommendations ? [] : standingRecommendations({ recommendations, students, teacherEmail });
  const skills = [...new Set(counted.map((entry) => entry.goal.standard))].map((standard) => {
    const onSkill = [...new Map(counted.filter((entry) => entry.goal.standard === standard).map((entry) => [entry.goal.studentId, entry])).values()];
    return {
      standard,
      students: onSkill.length,
      started: byLevel(onSkill.map((entry) => entry.goal.start?.status ?? null)),
      now: byLevel(onSkill.map((entry) => entry.level)),
      classWork: classWorkOn({ standard, assignments, recommendations: mine, dates: range, now }),
    };
  }).sort((a, b) => (b.students - a.students) || a.standard.localeCompare(b.standard, 'en', { numeric: true }));

  const names = new Map(students.map((student) => [student.id, studentNameForStorage({ ...student, studentId: student.id })]));
  const chosen = new Set(skills.map((skill) => normalizeTeksCode(skill.standard)));
  return {
    ...base,
    undatedClassWork: assignments.some((entry) => entry.at === null && Object.keys(entry.bySkill).some((code) => chosen.has(code))),
    dates: range,
    totals: {
      students: newest.length,
      reached: count(GOAL_STATUS.REACHED),
      movedUp: count(GOAL_STATUS.MOVED_UP),
      notYet: count(GOAL_STATUS.NOT_YET),
      running: count(GOAL_STATUS.ACTIVE),
    },
    skills,
    students: entries.map(({ goal, status, level }) => ({
      studentId: goal.studentId,
      name: names.get(goal.studentId) || null,
      standard: goal.standard,
      setOn: evidenceDay(Number(goal.startsAt)),
      started: goal.start?.status ?? null,
      now: level,
      status,
    })),
  };
};
