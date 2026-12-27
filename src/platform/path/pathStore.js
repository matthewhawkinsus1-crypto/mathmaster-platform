// Persistence for the three path inputs that are NOT the skill graph:
// class pacing position, teacher overrides, and route history.
//
// They are stored apart from the graph on purpose (§30 of the brief). A
// teacher moving their class to module 3, or opening one skill early for one
// period, must never mutate global curriculum metadata — otherwise one
// teacher's local decision silently becomes every teacher's.
//
// Normalisation is pure and exported separately from the Firestore calls, so
// the rules can be tested without a network and the Teacher Path Simulator can
// reuse them against synthetic data.

import { doc, getDoc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../../firebase.js';
import { normalizeClassPacing } from './curriculumPacing.js';
import { normalizeWeeklyGoalConfig } from './weeklyPathGoal.js';
import { createStudentWeeklyPath } from './studentWeeklyPath.js';
import { readSharedSetting, writeSharedSetting } from '../district/districtSettings.js';

export const PACING_DOC = 'classPacing';
export const WEEKLY_GOAL_DOC = 'weeklyPathGoals';
export const OVERRIDES_DOC = 'skillOverrides';
export const HISTORY_COLLECTION = 'pathHistory';
export const STUDENT_PATH_INTERVENTION_COLLECTION = 'studentPathInterventions';

// A student's route history is a rolling window, not an archive. It exists to
// explain the last few decisions to a teacher and to replay them in the
// simulator; long-term analytics belong in the evidence timeline.
export const MAX_HISTORY_EVENTS = 100;

export const OVERRIDE_ACTIONS = Object.freeze(['open', 'recommend', 'priority', 'hide']);

// ---------------------------------------------------------------- pure layer

/**
 * Pacing is stored per class period, so one teacher's Algebra I sections can
 * legitimately sit in different modules.
 */
export const normalizePacingByClass = (raw) => {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return Object.fromEntries(
    Object.entries(source)
      .filter(([classId]) => classId)
      .map(([classId, pacing]) => [classId, normalizeClassPacing(pacing)]),
  );
};

export const getPacingForClass = (pacingByClass, classId) => (
  normalizePacingByClass(pacingByClass)[classId] || normalizeClassPacing({})
);

/**
 * Resolve a student's saved pacing without making the legacy period key the
 * source of truth. New controls save by real classId; old deployments saved by
 * period, so the period remains a read-only compatibility fallback until those
 * records are naturally replaced.
 */
export const storedPacingForClassContext = (pacingByClass, { classId = '', classPeriod = '' } = {}) => {
  const normalized = normalizePacingByClass(pacingByClass);
  return (classId && normalized[classId]) || (classPeriod && normalized[classPeriod]) || null;
};

/**
 * Weekly goal settings, stored per class for the same reason pacing is: one
 * teacher's Algebra I section and their Algebra II Honors section want
 * different weeks, and a setting saved for one must never silently become the
 * setting for the other.
 *
 * Normalisation runs on both read and write. A settings document written by an
 * older build, or hand-edited in the Firebase console, has to produce a working
 * week rather than an exception — the whole design rests on a teacher who
 * configures nothing still getting a functioning Path.
 */
export const normalizeWeeklyGoalsByClass = (raw) => {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return Object.fromEntries(
    Object.entries(source)
      .filter(([classId]) => classId)
      .map(([classId, config]) => [
        classId,
        normalizeWeeklyGoalConfig(config, { honors: Boolean(config?.honors) }),
      ]),
  );
};

/**
 * The settings that apply to one student, with the same classId-then-period
 * fallback pacing uses. Returns null when nothing is stored, so the caller can
 * tell "the teacher chose the defaults" from "the teacher chose nothing" — the
 * difference matters when deciding whether to show a configuration prompt.
 */
export const storedWeeklyGoalForClassContext = (goalsByClass, { classId = '', classPeriod = '' } = {}) => {
  const normalized = normalizeWeeklyGoalsByClass(goalsByClass);
  return (classId && normalized[classId]) || (classPeriod && normalized[classPeriod]) || null;
};

export const normalizeOverride = (raw) => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const action = String(raw.action || '');
  if (!OVERRIDE_ACTIONS.includes(action)) return null;
  if (!raw.skillId) return null;
  return {
    classId: String(raw.classId || ''),
    skillId: String(raw.skillId),
    action,
    // An override with no expiry is permanent until removed, which is a real
    // teacher intention ("this class always gets this early").
    expiresAt: raw.expiresAt ? String(raw.expiresAt) : null,
    note: raw.note ? String(raw.note).slice(0, 200) : '',
    createdAt: raw.createdAt || new Date().toISOString(),
  };
};

export const normalizeOverrides = (raw) => (Array.isArray(raw) ? raw : [])
  .map(normalizeOverride)
  .filter(Boolean);

export const overridesForClass = (overrides, classId) => normalizeOverrides(overrides)
  .filter((entry) => !entry.classId || entry.classId === classId);


/**
 * Class-scoped overrides with legacy period compatibility. If the same skill
 * exists at more than one scope, the real classId wins over the old period key
 * and either wins over a global override.
 */
export const overridesForClassContext = (overrides, { classId = '', classPeriod = '' } = {}) => {
  const ranked = new Map();
  const rankFor = (entry) => {
    if (classId && entry.classId === classId) return 3;
    if (classPeriod && entry.classId === classPeriod) return 2;
    if (!entry.classId) return 1;
    return 0;
  };
  normalizeOverrides(overrides).forEach((entry) => {
    const rank = rankFor(entry);
    if (!rank) return;
    const current = ranked.get(entry.skillId);
    if (!current || rank >= current.rank) ranked.set(entry.skillId, { entry, rank });
  });
  return [...ranked.values()].map(({ entry }) => entry);
};

/**
 * Add or replace an override. One action per (class, skill): a teacher who
 * hides a skill after recommending it means the hide, not both.
 */
export const upsertOverride = (overrides, next) => {
  const entry = normalizeOverride(next);
  if (!entry) return normalizeOverrides(overrides);
  return [
    ...normalizeOverrides(overrides).filter((item) => !(item.classId === entry.classId && item.skillId === entry.skillId)),
    entry,
  ];
};

export const removeOverride = (overrides, { classId = '', skillId }) => normalizeOverrides(overrides)
  .filter((item) => !(item.classId === classId && item.skillId === skillId));

export const pruneExpiredOverrides = (overrides, nowValue = Date.now()) => normalizeOverrides(overrides)
  .filter((entry) => !entry.expiresAt || new Date(entry.expiresAt).getTime() >= nowValue);

/**
 * One temporary, student-specific teacher recommendation.
 *
 * This is deliberately separate from class-wide overrides. A live intervention
 * for one student must never change the recommendation wheel for the other 24
 * students in the same class. The document is student-readable, so it contains
 * only the instructional action — never private concern notes.
 */
export const normalizeStudentPathIntervention = (raw, nowValue = Date.now()) => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const studentId = String(raw.studentId || '').trim();
  const skillId = String(raw.skillId || '').trim();
  const expiresAt = Number(raw.expiresAt) || 0;
  if (!studentId || !skillId || !expiresAt || expiresAt <= nowValue) return null;
  return {
    studentId,
    classId: String(raw.classId || '').trim() || null,
    skillId,
    action: 'recommend',
    expiresAt,
    createdAt: Number(raw.createdAt) || null,
    updatedAt: Number(raw.updatedAt) || null,
    source: String(raw.source || 'teacher-live').slice(0, 60),
  };
};

export const interventionAsOverride = (intervention, nowValue = Date.now()) => {
  const normalized = normalizeStudentPathIntervention(intervention, nowValue);
  if (!normalized) return null;
  return {
    classId: '',
    skillId: normalized.skillId,
    action: 'recommend',
    expiresAt: new Date(normalized.expiresAt).toISOString(),
    note: 'Teacher recommended this practice.',
    createdAt: normalized.createdAt
      ? new Date(normalized.createdAt).toISOString()
      : new Date(nowValue).toISOString(),
  };
};

export const setStudentPathIntervention = async ({
  studentId,
  teksCode = null,
  durationHours = 48,
  clear = false,
} = {}) => {
  const id = String(studentId || '').trim();
  if (!id) throw new Error('Choose a student before changing a personal Path recommendation.');
  const call = httpsCallable(functions, 'setStudentPathIntervention');
  const result = await call({
    studentId: id,
    teksCode: teksCode ? String(teksCode).trim() : null,
    durationHours: Math.max(1, Math.min(168, Number(durationHours) || 48)),
    clear: clear === true,
  });
  return result?.data || {};
};

export const subscribeStudentPathIntervention = ({
  studentId,
  onChange,
  onError = null,
  nowValue = () => Date.now(),
} = {}) => {
  const id = String(studentId || '').trim();
  if (!id || typeof onChange !== 'function') return () => {};
  return onSnapshot(
    doc(db, STUDENT_PATH_INTERVENTION_COLLECTION, id),
    (snapshot) => {
      onChange(snapshot.exists()
        ? normalizeStudentPathIntervention(snapshot.data(), nowValue())
        : null);
    },
    (error) => {
      if (typeof onError === 'function') onError(error);
    },
  );
};

// ------------------------------------------------------------- route history

export const ROUTE_EVENTS = Object.freeze({
  GENERATED: 'recommendation-generated',
  CHOSEN: 'skill-chosen',
  REMEDIATION_STARTED: 'remediation-started',
  REMEDIATION_RETURNED: 'remediation-returned',
  OVERRIDE_APPLIED: 'teacher-override-applied',
  PACING_MOVED: 'class-pacing-moved',
});

/**
 * One routing decision, in the shape §35 asks for. Reason codes rather than
 * prose, so teacher explanations, QA and simulator playback all read the same
 * record instead of parsing sentences.
 */
export const buildRouteEvent = ({
  studentId,
  event,
  originSkillId = null,
  selectedSkillId = null,
  decisionType = null,
  reasons = [],
  context = null,
  nowValue = Date.now(),
} = {}) => ({
  studentId: String(studentId || ''),
  timestamp: new Date(nowValue).toISOString(),
  event: String(event || ROUTE_EVENTS.GENERATED),
  originSkillId,
  selectedSkillId,
  decisionType,
  reasons: (Array.isArray(reasons) ? reasons : []).map(String).slice(0, 20),
  context: context && typeof context === 'object' ? context : null,
});

export const appendRouteEvent = (history, event, max = MAX_HISTORY_EVENTS) => {
  const list = Array.isArray(history) ? history : [];
  return [...list, event].slice(-Math.max(1, max));
};

// ----------------------------------------------------------- firestore layer


/**
 * Teacher-only weekly Path completion summary for one real class.
 *
 * Path sessions are server-owned and intentionally unreadable from Firestore,
 * so the teacher workspace cannot infer completion from client-visible grades.
 * This callable returns only the progress facts the teacher needs — no answers,
 * grading keys, or private question payloads.
 */
export const fetchTeacherWeeklyPathCompletions = async ({ classId, weekKey } = {}) => {
  if (!classId) return { byStudentId: {}, goalsByStudentId: {}, truncated: false };
  const call = httpsCallable(functions, 'getTeacherWeeklyPathCompletions');
  // `weekStartsOn` used to be sent and was never read: the server derives the
  // whole window from `weekKey`, which the caller has already computed with the
  // class's own week start. Sending it implied the server honoured it.
  const result = await call({ classId, weekKey });
  return {
    byStudentId: result?.data?.byStudentId || {},
    goalsByStudentId: result?.data?.goalsByStudentId || {},
    // The moment each student's week is graded at (F5): pass it to buildTeacherWeeklyView as `gradedAsOf`.
    gradedAsOfByStudentId: result?.data?.gradedAsOfByStudentId || {},
    // True only if the server hit its page ceiling, meaning the counts below it
    // are incomplete. A screen showing a grade must be able to say so.
    truncated: result?.data?.truncated === true,
  };
};

/** Read the signed-in student's frozen weekly commitment, if one exists. */
export const fetchStudentWeeklyPathGoalSnapshot = async ({ weekKey } = {}) => {
  if (!weekKey) return null;
  const call = httpsCallable(functions, 'getStudentWeeklyPathGoalSnapshot');
  const result = await call({ weekKey });
  return result?.data?.goal || null;
};

/**
 * The signed-in student's weekly completions, counted on the server by the
 * same rule the teacher table and the Classroom publisher use (only sessions
 * the server marked "completed"), plus unfinished weekly sessions to resume.
 */
export const fetchMyWeeklyPathCompletions = async ({ weekKey } = {}) => {
  if (!weekKey) return { completions: [], inProgress: [], truncated: false };
  const call = httpsCallable(functions, 'getMyWeeklyPathCompletions');
  const result = await call({ weekKey });
  return {
    completions: Array.isArray(result?.data?.completions) ? result.data.completions : [],
    inProgress: Array.isArray(result?.data?.inProgress) ? result.data.inProgress : [],
    truncated: result?.data?.truncated === true,
  };
};

/**
 * The signed-in student's recent weeks of Path — each frozen weekly goal with
 * the grade the Classroom publisher computes for it — and the "weeks hit"
 * streak (functions/shared/weeklyPathHistory.mjs). The server reads only the
 * caller's own records, so this takes no student or week.
 */
export const fetchMyWeeklyPathHistory = async () => {
  const call = httpsCallable(functions, 'getMyWeeklyPathHistory');
  const result = await call({});
  const data = result?.data || {};
  return {
    currentWeekKey: data.currentWeekKey || null,
    weeks: Array.isArray(data.weeks) ? data.weeks : [],
    streak: data.streak || { weeks: 0, includesOpenWeek: false, atLeast: false, endedBy: null },
    weeksHit: Number(data.weeksHit) || 0,
    weeksWithGoal: Number(data.weeksWithGoal) || 0,
    weeksCounted: Number(data.weeksCounted ?? data.weeksWithGoal) || 0,
    truncated: data.truncated === true,
  };
};

/** Freeze or retrieve this student's server-owned weekly commitment. */
export const resolveWeeklyPathGoalSnapshot = async (goal) => {
  if (!goal?.weekKey) return null;
  const call = httpsCallable(functions, 'resolveWeeklyPathGoalSnapshot');
  const result = await call({ goal });
  return result?.data?.goal || null;
};

/**
 * This page's answers about the signed-in student's week, shared by Home and
 * My Math Path (studentWeeklyPath.js): App.jsx binds the student and class,
 * the live Path session runtime notes the student's Path work.
 */
export const studentWeeklyPath = createStudentWeeklyPath({
  client: {
    goal: fetchStudentWeeklyPathGoalSnapshot,
    resolve: resolveWeeklyPathGoalSnapshot,
    completions: fetchMyWeeklyPathCompletions,
    history: fetchMyWeeklyPathHistory,
  },
});

export const fetchClassPacing = async () => {
  const snapshot = await readSharedSetting(db, PACING_DOC);
  return snapshot.exists() ? normalizePacingByClass(snapshot.data()?.byClass) : {};
};

/** One class's part, through the server, which lets only that class's teacher change it (functions/shared/classChoicesStore.mjs). */
const saveClassChoice = (kind, classId, value) => httpsCallable(functions, 'teachingSettings')({ action: 'classChoice', kind, classId, value: value ?? null });

export const saveClassPacing = async (pacingByClass, classId) => {
  if (globalThis.__OWN_CLASS_CHOICES__) return saveClassChoice('pacing', classId, normalizePacingByClass(pacingByClass)[classId]);
  await writeSharedSetting(db, PACING_DOC, { byClass: normalizePacingByClass(pacingByClass) });
};

export const fetchWeeklyGoalSettings = async () => {
  const snapshot = await readSharedSetting(db, WEEKLY_GOAL_DOC);
  return snapshot.exists() ? normalizeWeeklyGoalsByClass(snapshot.data()?.byClass) : {};
};

export const saveWeeklyGoalSettings = async (goalsByClass, classId) => {
  if (globalThis.__OWN_CLASS_CHOICES__) return saveClassChoice('weeklyGoal', classId, normalizeWeeklyGoalsByClass(goalsByClass)[classId]);
  await writeSharedSetting(db, WEEKLY_GOAL_DOC, { byClass: normalizeWeeklyGoalsByClass(goalsByClass) });
};

export const fetchSkillOverrides = async () => {
  const snapshot = await readSharedSetting(db, OVERRIDES_DOC);
  return snapshot.exists() ? normalizeOverrides(snapshot.data()?.overrides) : [];
};

export const saveSkillOverrides = async (overrides, classId) => {
  if (globalThis.__OWN_CLASS_CHOICES__) return saveClassChoice('skills', classId, pruneExpiredOverrides(overrides).filter((entry) => entry.classId === classId));
  // Expired entries are dropped on write rather than accumulating forever.
  await writeSharedSetting(db, OVERRIDES_DOC, { overrides: pruneExpiredOverrides(overrides) });
};

export const fetchRouteHistory = async (studentId) => {
  if (!studentId) return [];
  const snapshot = await getDoc(doc(db, HISTORY_COLLECTION, studentId));
  return snapshot.exists() ? (snapshot.data()?.events || []) : [];
};

/**
 * Route history is best-effort. A failed log must never block a student from
 * moving on, so this resolves either way and reports what happened.
 */
export const logRouteEvent = async ({ studentId, event }) => {
  if (!studentId || !event) return { logged: false, reason: 'missing studentId or event' };
  try {
    const existing = await fetchRouteHistory(studentId);
    const events = appendRouteEvent(existing, event);
    if (globalThis.__BROWSER_CARRIES_DISTRICT__) await db.callerDistrictReady();
    await setDoc(doc(db, HISTORY_COLLECTION, studentId), { studentId, events, ...(globalThis.__BROWSER_CARRIES_DISTRICT__ ? db.callerDistrictField() : null) }, { merge: true });
    return { logged: true, count: events.length };
  } catch (error) {
    return { logged: false, reason: error?.message || 'write failed' };
  }
};

export const clearRouteHistory = async (studentId) => {
  if (!studentId) return;
  await updateDoc(doc(db, HISTORY_COLLECTION, studentId), { events: [] });
};
