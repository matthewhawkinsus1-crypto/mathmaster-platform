// CLOSING MATHMASTER FOR MAINTENANCE: what the tool looks at, decides and
// writes (docs/plans/2026-12-28-maintenance-mode.md, section 6; the owner's
// answers Q661 to Q669). The command is scripts/maintenance-mode.mjs. What the
// flag means is functions/shared/maintenance.mjs, the server's own file.
//
//   readFacts(db, { fromMs, toMs, nowMs })   everything looked at; reads only
//   findingsIn(facts, { fromMs, toMs, nowMs }) { running, inside, notes }
//   planClosing / planConfirm / planExtend / planReopen / planLetIn
//                                            { reasons, before, after, fingerprint, ... }; [] reasons means it may be written
//   applyPlan(...)                           the one write, with the update time read as its precondition, and a receipt
//   guardClosing(...)                        beside a restore: puts today's closing back if an older record replaces it
//
// A RUNNING TIMED TEST IS NEVER PASSED OVER. Everything else inside the
// closing (from 10 minutes before it to 10 minutes after it) is passed over
// only in an emergency, with the reason typed out.
//
// A CLOSING TAKES TWO WRITES. The first puts the notice up. The second
// (planConfirm) is made in the last 15 minutes, after looking again: without
// it nothing closes.
//
// Nothing printed or kept names a student: a finding is a kind, a record's own
// place and a count.

import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { CLASS_PERIODS, resolvePeriodWindow } from '../../functions/shared/classSchedule.mjs';
import { parseInstant, zonedDateKey, zonedInstant, zonedParts } from '../../functions/shared/instructionalCalendar.mjs';
import {
  LAST_CALL_MS, LONGEST_CLOSING_MS, MAINTENANCE_ACCESS_PATH, MAINTENANCE_FLAG_PATH, MAINTENANCE_KINDS, MAX_LET_IN, PHASE,
  clockText, databaseTimeMs, maintenanceFlagProblems, maintenanceStateOf,
} from '../../functions/shared/maintenance.mjs';
import { schoolYearClosedDateKeys } from '../../functions/shared/schoolYearCalendar.mjs';
import { SCHOOL_TIME_ZONE } from '../../functions/shared/sectionDeadline.mjs';
import { resolveStudentDeadlines, resolveStudentOverride } from '../../functions/shared/studentAssignmentOverrides.mjs';
import { withStudentSupportDates } from '../../functions/shared/supportDeadline.mjs';
import { resolveClassWindows } from '../../functions/shared/testCycleAvailability.mjs';

const require = createRequire(import.meta.url);
const secureExam = require('../../functions/lib/secureExam.js');

export { MAINTENANCE_ACCESS_PATH, MAINTENANCE_FLAG_PATH, MAINTENANCE_KINDS };
export const MAINTENANCE_RECEIPT_FILE = 'maintenance-receipt.json';
export const MAINTENANCE_RECEIPT_KIND = 'mathmaster-maintenance';
export const ACTIONS = Object.freeze(['close', 'confirm', 'extend', 'reopen', 'let-in']);

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
export const MARGIN_MS = 10 * MINUTE;
export const PLANNED_NOTICE_MS = 24 * HOUR;
export const EMERGENCY_NOTICE_MS = 30 * MINUTE;
/** The last look is written at least this long before closing, so every server program has read it. */
export const CONFIRM_BEFORE_MS = MINUTE;
export const SEEN_LATELY_MS = 15 * MINUTE;
/** An untimed Test touched this lately is somebody at work. */
export const UNTIMED_RECENT_MS = 2 * HOUR;
/** What is open now matters to a closing this near. A day ahead it is only a number; the last look asks again. */
export const SOON_MS = 3 * HOUR;
/** The first school week of January 2027: nothing planned; an emergency on the owner's word. */
export const NOTHING_PLANNED = Object.freeze({ from: '2027-01-05', to: '2027-01-08' });

export class MaintenanceRefused extends Error {
  constructor(reasons) {
    super(`Refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
    this.name = 'MaintenanceRefused';
    this.reasons = reasons;
  }
}
/** The write answered an error; `known` says whether reading again settled that it was written. */
export class MaintenanceWriteUncertain extends Error {
  constructor(message, { written }) {
    super(message);
    this.name = 'MaintenanceWriteUncertain';
    this.written = written;
  }
}

const text = (value) => String(value ?? '').trim();
const isMap = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/* ------------------------------------------------------------------ times */

/** "2027-01-12 22:30" in the school's zone, in milliseconds, or null (a time the clock skips in March is null too). */
export const schoolTimeMs = (value, timeZone = SCHOOL_TIME_ZONE) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/.exec(text(value));
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const ms = zonedInstant({ year, month, day, hour, minute }, timeZone);
  const back = zonedParts(ms, timeZone);
  return back && back.year === year && back.month === month && back.day === day && back.hour === hour && back.minute === minute ? ms : null;
};
export const schoolTimeText = (ms, timeZone = SCHOOL_TIME_ZONE) => `${zonedDateKey(ms, timeZone)} ${clockText(ms, ms, timeZone)}`;

/** Whether a day has no classes: a weekend or a day the district is closed, and no period with times on it either. */
export const isDayWithoutClasses = (dateKey, schedules, timeZone = SCHOOL_TIME_ZONE) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  if (weekday !== 0 && weekday !== 6 && !schoolYearClosedDateKeys().has(dateKey)) return false;
  const noon = zonedInstant({ year, month, day, hour: 12 }, timeZone);
  // A special timetable set for that very day means classes meet; the weekly pattern alone does not (it repeats through every break).
  return !schedules.some((schedule) => schedule?.modifiedSchedules?.[dateKey]
    && CLASS_PERIODS.some((classPeriod) => resolvePeriodWindow({ schedule, classPeriod, nowValue: noon, timeZone })));
};

/** Why a planned closing may not be at this time; [] when it may: 22:05 to 05:00, or any hour on a day without classes. */
export const plannedHoursProblems = ({ closesAtMs, reopensAtMs, schedules = [], timeZone = SCHOOL_TIME_ZONE }) => {
  const problems = [];
  const free = new Map();
  for (let ms = closesAtMs; ms < reopensAtMs; ms += MINUTE) {
    const dateKey = zonedDateKey(ms, timeZone);
    if (!free.has(dateKey)) free.set(dateKey, isDayWithoutClasses(dateKey, schedules, timeZone));
    const { hour, minute } = zonedParts(ms, timeZone);
    const clock = hour * 60 + minute;
    if (!free.get(dateKey) && clock >= 5 * 60 && clock < 22 * 60 + 5) {
      problems.push(`A planned closing is between 22:05 and 05:00, or on a day without classes. At ${schoolTimeText(ms, timeZone)} it is neither.`);
      break;
    }
  }
  const [first, last] = [zonedDateKey(closesAtMs, timeZone), zonedDateKey(reopensAtMs - 1, timeZone)];
  if (last >= NOTHING_PLANNED.from && first <= NOTHING_PLANNED.to) problems.push('Nothing planned from 5 to 8 January 2027 (Q666): only an emergency, on the owner\'s word.');
  return problems;
};

/* ---------------------------------------------------------------- looking */

const START_KEY = /^(release|open|start|created|updated|changed|published|saved|synced|noticeFrom)/i;
const END_KEY = /due|clos|deadline|until|end|expir|cutoff|final/i;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Every time in a record that lies inside the closing, by where it is in the
 * record. It reads ANY field, not a list of known ones, so a new kind of
 * deadline is found without changing this file. A field that only says when
 * something began or was changed is passed over; a date alone counts as its
 * end of day, and only where the field's name says an end.
 */
export const timesInside = (record, { fromMs, toMs, timeZone = SCHOOL_TIME_ZONE }) => {
  const found = [];
  const add = (where, ms) => { if (ms !== null && ms >= fromMs && ms <= toMs) found.push({ where, ms }); };
  const walk = (value, where, key) => {
    if (value === null || value === undefined || typeof value === 'boolean') return;
    if (typeof value === 'object') {
      const time = databaseTimeMs(value) ?? (value instanceof Date ? value.getTime() : null);
      if (time !== null) {
        if (!START_KEY.test(key)) add(where, time);
        return;
      }
      if (Array.isArray(value)) value.forEach((entry) => walk(entry, `${where}[]`, key));
      else {
        // A window with an opening and a close: any part of it inside counts.
        const [opens, closes] = [parseInstant(value.opensAt ?? null, { timeZone }), parseInstant(value.closesAt ?? null, { timeZone })];
        if (opens !== null && closes !== null && opens < fromMs && closes > toMs) found.push({ where: `${where}.closesAt`, ms: closes });
        else if (opens !== null && closes !== null && opens >= fromMs && opens <= toMs) found.push({ where: `${where}.opensAt`, ms: opens });
        for (const [name, entry] of Object.entries(value)) walk(entry, where ? `${where}.${name}` : name, name);
      }
      return;
    }
    if (START_KEY.test(key)) return;
    if (typeof value === 'number') add(where, value);
    else if (typeof value === 'string' && DATE_ONLY.test(value)) { if (END_KEY.test(key)) add(where, parseInstant(value, { endOfDay: true, timeZone })); }
    else if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) add(where, parseInstant(value, { timeZone }));
  };
  walk(record, '', '');
  return found;
};

const PAGE = 300;
const readAll = async (query, FieldPath) => {
  const docs = [];
  let last = null;
  for (;;) {
    let page = query.orderBy(FieldPath.documentId()).limit(PAGE);
    if (last) page = page.startAfter(last);
    const snapshot = await page.get(); // eslint-disable-line no-await-in-loop
    snapshot.docs.forEach((entry) => docs.push({ id: entry.id, data: entry.data() }));
    if (snapshot.docs.length < PAGE) return docs;
    last = snapshot.docs.at(-1);
  }
};

const SCANNED = Object.freeze(['assignments', 'studentAssignmentOverrides', 'testCycleRecords', 'testCycleCorrectionPlans', 'testCycleRetestPlans']);

/** Everything the look needs, read once. Nothing is written. */
export const readFacts = async (db, { FieldPath, nowMs }) => {
  const everyStudent = db.collection('grades').select('classId', 'classPeriod', 'profile', 'status');
  const [scanned, classes, students, sessions, rooms, settings, seen] = await Promise.all([
    Promise.all(SCANNED.map(async (name) => [name, await readAll(db.collection(name), FieldPath)])),
    readAll(db.collection('classes').select('period', 'classPeriod', 'status'), FieldPath),
    readAll(everyStudent, FieldPath),
    db.collection('examSessions').where('status', 'in', ['in_progress', ...secureExam.LOCKED_STATES]).get(),
    db.collection('liveChallengeRooms').where('status', 'in', ['lobby', 'running']).select('status').get(),
    (async () => {
      const districts = await db.collection('districts').listDocuments();
      const places = ['settings/classSchedule', ...districts.map((ref) => `districts/${ref.id}/settings/classSchedule`)];
      return (await Promise.all(places.map((place) => db.doc(place).get()))).filter((entry) => entry.exists).map((entry) => entry.data());
    })(),
    db.collection('presence').where('updatedAt', '>=', nowMs - SEEN_LATELY_MS).count().get(),
  ]);
  return {
    records: Object.fromEntries(scanned), classes, students,
    sessions: sessions.docs.map((entry) => ({ id: entry.id, data: entry.data() })),
    rooms: rooms.docs.map((entry) => entry.id), schedules: settings, seenLately: seen.data().count,
  };
};

const isActive = (data) => !['archived', 'disabled', 'inactive'].includes(text(data?.status).toLowerCase());

/** Per student, as the finalizer works it out: their own extension, their extra time, their Test's days. */
const deadlinesOfStudents = (facts, { fromMs, toMs, timeZone }) => {
  const overrides = new Map((facts.records.studentAssignmentOverrides ?? []).map(({ data }) => [`${text(data.assignmentId)}\u0000${text(data.studentId)}`, data]));
  const found = new Map();
  for (const { id: assignmentId, data: assignment } of facts.records.assignments ?? []) {
    const classIds = Array.isArray(assignment.assignedClassIds) ? assignment.assignedClassIds.map(text).filter(Boolean) : [];
    for (const { id: studentId, data: student } of facts.students) {
      const privateOverride = overrides.get(`${assignmentId}\u0000${studentId}`) ?? null;
      const theirs = privateOverride !== null || !classIds.length || classIds.includes(text(student.classId));
      if (!theirs || !isActive(student)) continue; // eslint-disable-line no-continue
      const withSupport = withStudentSupportDates(assignment, studentId, student.profile ?? null, { timeZone });
      const times = resolveStudentDeadlines({ assignment: withSupport, override: resolveStudentOverride({ assignment: withSupport, studentId, privateOverride }), timeZone });
      if ([times.classDueAtMs, times.dueAtMs, times.classFinalAtMs, times.finalCloseAtMs].some((ms) => ms !== null && ms >= fromMs && ms <= toMs)) {
        found.set(assignmentId, (found.get(assignmentId) ?? 0) + 1);
      }
    }
  }
  return found;
};

/**
 * What lies in the closing. `running`: a timed Test whose clock would run
 * while closed (never passed over). `inside`: what only an emergency's typed
 * reason passes over. `notes`: numbers to look at, never a stop.
 */
export const findingsIn = (facts, { closesAtMs, reopensAtMs, nowMs, timeZone = SCHOOL_TIME_ZONE }) => {
  const [fromMs, toMs] = [closesAtMs - MARGIN_MS, reopensAtMs + MARGIN_MS];
  const window = { fromMs, toMs, timeZone };
  const running = [];
  const inside = [];
  const notes = [];

  const soon = closesAtMs - nowMs <= SOON_MS;
  const openNow = (entry) => (soon ? inside : notes).push(entry);

  let paused = 0;
  let old = 0;
  for (const { id, data } of facts.sessions) {
    const deadline = secureExam.deadlineFor(data, nowMs);
    if (deadline === null) {
      if (nowMs - (Number(data.updatedAt) || 0) <= UNTIMED_RECENT_MS) openNow(`A Test without a clock was worked on in the last 2 hours (examSessions/${id}).`);
      else old += 1;
    } else if (secureExam.isExpired(data, nowMs)) old += 1;
    else if (secureExam.clockPausedSince(data) !== null) paused += 1;
    else if (deadline + secureExam.AUTO_FINALIZE_GRACE_MS >= fromMs) running.push(`A timed Test is running until ${schoolTimeText(deadline, timeZone)} (examSessions/${id}).`);
  }
  if (paused) notes.push(`${paused} timed Test(s) are paused by a teacher: their clock is stopped, and stays stopped.`);
  if (old) notes.push(`${old} unfinished Test(s) are not running (time over, or no clock and untouched for 2 hours).`);
  facts.rooms.forEach((id) => openNow(`A Live Challenge room is open (liveChallengeRooms/${id}).`));

  for (const [assignmentId, students] of deadlinesOfStudents(facts, window)) inside.push(`A deadline of ${students} student(s) is inside it (assignments/${assignmentId}).`);
  for (const [collection, docs] of Object.entries(facts.records)) {
    for (const { id, data } of docs) {
      const times = timesInside(data, window);
      if (times.length) inside.push(`${collection}/${id} has a time inside it: ${[...new Set(times.map(({ where, ms }) => `${where} ${schoolTimeText(ms, timeZone)}`))].slice(0, 3).join(', ')}.`);
    }
  }
  const periodOf = new Map(facts.classes.map(({ id, data }) => [id, text(data.period || data.classPeriod)]));
  for (const { id, data } of facts.records.assignments ?? []) {
    if (!isMap(data.testAvailability)) continue; // eslint-disable-line no-continue
    const overlaps = Object.keys(data.testAvailability.classWindows ?? {}).some((classId) => facts.schedules.some((schedule) => resolveClassWindows({
      availability: data.testAvailability, classId, classPeriod: periodOf.get(classId), schedule, timeZone,
    }).some((entry) => Number(entry.opensAt) <= toMs && Number(entry.closesAt) >= fromMs)));
    if (overlaps) inside.push(`A class's Test time is inside it (assignments/${id}).`);
  }

  for (let ms = fromMs, day = null; ms <= toMs + 24 * HOUR; ms += HOUR) {
    const dateKey = zonedDateKey(ms, timeZone);
    if (dateKey === day) continue; // eslint-disable-line no-continue
    day = dateKey;
    const weekend = [0, 6].includes(new Date(`${dateKey}T00:00:00Z`).getUTCDay());
    // eslint-disable-next-line no-loop-func
    const meets = facts.schedules.some((schedule) => CLASS_PERIODS.some((classPeriod) => {
      if ((weekend || schoolYearClosedDateKeys().has(dateKey)) && !schedule?.modifiedSchedules?.[dateKey]) return false;
      const period = resolvePeriodWindow({ schedule, classPeriod, nowValue: ms, timeZone });
      return period && period.startMs <= toMs && period.endMs >= fromMs;
    }));
    if (meets) inside.push(`A class period meets during it, on ${dateKey}.`);
    const [year, month, date] = dateKey.split('-').map(Number);
    if (new Date(`${dateKey}T00:00:00Z`).getUTCDay() === 1) {
      const midnight = zonedInstant({ year, month, day: date }, timeZone);
      const sends = zonedInstant({ year, month, day: date, hour: 7 }, timeZone);
      if (midnight >= fromMs && midnight <= toMs) inside.push('The My Path week ends during it (Sunday midnight).');
      if (sends >= fromMs && sends <= toMs) inside.push('The weekly My Path grades are sent during it (Monday 07:00).');
    }
  }
  if (!facts.schedules.length) inside.push('No timetable could be read, so class periods could not be checked.');
  notes.push(`${facts.seenLately} student(s) were seen in the last 15 minutes.`);
  return { running, inside, notes };
};

/* ---------------------------------------------------------------- planning */

const updateTimeText = (stamp) => (stamp ? `${stamp.seconds}.${String(stamp.nanoseconds).padStart(9, '0')}` : null);
export const readRecord = async (db, place) => {
  const snapshot = await db.doc(place).get();
  return snapshot.exists ? { exists: true, data: snapshot.data(), updateTime: updateTimeText(snapshot.updateTime) } : { exists: false, data: null, updateTime: null };
};

/** Values as a receipt keeps them: a database time is written { time: "<seconds>.<nanoseconds>" }. */
const toReceipt = (value) => {
  if (databaseTimeMs(value) !== null) return { time: updateTimeText(value) };
  if (Array.isArray(value)) return value.map(toReceipt);
  if (isMap(value)) return Object.fromEntries(Object.keys(value).sort().map((key) => [key, toReceipt(value[key])]));
  return value ?? null;
};
const fromReceipt = (value, Timestamp) => {
  if (isMap(value) && Object.keys(value).length === 1 && typeof value.time === 'string') return new Timestamp(...value.time.split('.').map(Number));
  if (isMap(value)) return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, fromReceipt(entry, Timestamp)]));
  return Array.isArray(value) ? value.map((entry) => fromReceipt(entry, Timestamp)) : value;
};
const stateText = (state) => JSON.stringify(state.exists ? toReceipt(state.data) : null);

const finish = ({ action, project, place, found, after = undefined, reasons, findings = null, terms = {} }) => ({
  action, project, place, reasons, before: found, after, findings, terms,
  fingerprint: reasons.length ? null : crypto.createHash('sha256').update(JSON.stringify({
    action, project, place, before: [stateText(found), found.updateTime], terms, passedOver: findings?.inside ?? [],
  })).digest('hex').slice(0, 16),
});

const findingReasons = (findings, emergency) => [
  ...findings.running.map((entry) => `${entry} Nothing passes over a running Test.`),
  ...(emergency ? [] : findings.inside.map((entry) => `${entry} Choose another time, or, in a real emergency, type the reason (--emergency).`)),
];
/** A closing for data work stays closed until somebody opens it: what it would then run into, for the person to see. Never a stop. */
const ifNotOpened = (facts, { kind, closesAtMs, reopensAtMs, nowMs, findings }) => {
  if (kind !== MAINTENANCE_KINDS.DATA) return findings;
  const until = closesAtMs + LONGEST_CLOSING_MS.data;
  const seen = new Set(findings.inside);
  const more = findingsIn(facts, { closesAtMs, reopensAtMs: until, nowMs }).inside.filter((entry) => !seen.has(entry));
  if (!more.length) return findings;
  return { ...findings, notes: [...findings.notes, `It stays closed after ${schoolTimeText(reopensAtMs)} until somebody opens it, to ${schoolTimeText(until)} at the latest. By then it would also run into ${more.length} more: ${more.slice(0, 3).join(' ')}`] };
};
const emergencyProblems = (emergency) => (emergency && text(emergency).length < 15 ? ['The reason for an emergency is a sentence, not a word (--emergency "<reason>").'] : []);

/** The notice, and the time it closes. `emergency` is the typed reason, or ''. `stamp(ms)` makes a database time. */
export const planClosing = ({ project, kind, closesAtMs, reopensAtMs, emergency = '', found, facts, nowMs, stamp }) => {
  const reasons = [...emergencyProblems(emergency)];
  if (!Object.values(MAINTENANCE_KINDS).includes(kind)) reasons.push('Say what it is for: --kind release, or --kind data (a purge, a restore, a labelling).');
  if (!Number.isFinite(closesAtMs)) reasons.push('--closes-at is a school time, "YYYY-MM-DD HH:MM".');
  if (!Number.isFinite(reopensAtMs)) reasons.push('--reopens-at is a school time, "YYYY-MM-DD HH:MM".');
  if (reasons.length) return finish({ action: 'close', project, place: MAINTENANCE_FLAG_PATH, found, reasons });
  if (reopensAtMs <= closesAtMs) reasons.push('It would reopen before it closes.');
  else if (reopensAtMs - closesAtMs > LONGEST_CLOSING_MS[kind]) reasons.push(`A closing of this kind is at most ${LONGEST_CLOSING_MS[kind] / HOUR} hours.`);
  if (reasons.length) return finish({ action: 'close', project, place: MAINTENANCE_FLAG_PATH, found, reasons });
  const notice = emergency ? EMERGENCY_NOTICE_MS : PLANNED_NOTICE_MS;
  if (closesAtMs - nowMs < notice) reasons.push(emergency ? 'Even an emergency gets 30 minutes of notice.' : 'A planned closing gets a full day of notice.');
  if (!emergency) reasons.push(...plannedHoursProblems({ closesAtMs, reopensAtMs, schedules: facts.schedules }));
  if (maintenanceStateOf(found.data, nowMs).phase !== PHASE.OPEN) reasons.push('A closing is already announced or running. Extend it (--extend) or open MathMaster (--reopen) first.');
  const findings = ifNotOpened(facts, { kind, closesAtMs, reopensAtMs, nowMs, findings: findingsIn(facts, { closesAtMs, reopensAtMs, nowMs }) });
  reasons.push(...findingReasons(findings, emergency));
  const now = stamp(nowMs);
  return finish({
    action: 'close', project, place: MAINTENANCE_FLAG_PATH, found, reasons, findings,
    terms: { kind, closesAtMs, reopensAtMs, emergency },
    after: { exists: true, data: { closed: true, kind, noticeFrom: now, setAt: now, closesAt: stamp(closesAtMs), reopensAt: stamp(reopensAtMs) } },
  });
};

const runningClosing = (found, nowMs) => (maintenanceFlagProblems(found.data).length ? null : maintenanceStateOf(found.data, nowMs));

/** The last look, in the last 15 minutes: only this makes it close. */
export const planConfirm = ({ project, emergency = '', found, facts, nowMs, stamp }) => {
  const state = runningClosing(found, nowMs);
  const reasons = [...emergencyProblems(emergency)];
  if (!state || state.phase !== PHASE.LAST_CALL) {
    reasons.push(state?.phase === PHASE.ANNOUNCED
      ? `The last look is made in the last ${LAST_CALL_MS / MINUTE} minutes: from ${schoolTimeText(state.closesAtMs - LAST_CALL_MS)}.`
      : 'No closing is about to begin.');
    return finish({ action: 'confirm', project, place: MAINTENANCE_FLAG_PATH, found, reasons });
  }
  if (state.closesAtMs - nowMs < CONFIRM_BEFORE_MS) reasons.push('It closes in less than a minute: too late for every server program to hear of it. Nothing will close. Announce it again.');
  const { closesAtMs, reopensAtMs, kind } = state;
  const findings = ifNotOpened(facts, { kind, closesAtMs, reopensAtMs, nowMs, findings: findingsIn(facts, { closesAtMs, reopensAtMs, nowMs }) });
  reasons.push(...findingReasons(findings, emergency));
  return finish({
    action: 'confirm', project, place: MAINTENANCE_FLAG_PATH, found, reasons, findings, terms: { closesAtMs: state.closesAtMs, reopensAtMs: state.reopensAtMs, emergency },
    after: { exists: true, data: { ...found.data, confirmedAt: stamp(nowMs) } },
  });
};

/** A later return time for a closing that is announced or running, after looking at the time it adds. */
export const planExtend = ({ project, reopensAtMs, emergency = '', found, facts, nowMs, stamp }) => {
  const state = runningClosing(found, nowMs);
  const reasons = [...emergencyProblems(emergency)];
  if (!state || state.phase === PHASE.OPEN) reasons.push('No closing is announced or running.');
  if (!Number.isFinite(reopensAtMs)) reasons.push('--reopens-at is a school time, "YYYY-MM-DD HH:MM".');
  if (reasons.length) return finish({ action: 'extend', project, place: MAINTENANCE_FLAG_PATH, found, reasons });
  if (reopensAtMs <= state.reopensAtMs) reasons.push(`It already reopens at ${schoolTimeText(state.reopensAtMs)}. To open earlier: --reopen.`);
  if (reopensAtMs - state.closesAtMs > LONGEST_CLOSING_MS[state.kind]) reasons.push(`A closing of this kind is at most ${LONGEST_CLOSING_MS[state.kind] / HOUR} hours, counted from when it closed.`);
  const from = Math.max(nowMs, state.closesAtMs);
  if (!reasons.length && !emergency) reasons.push(...plannedHoursProblems({ closesAtMs: from, reopensAtMs, schedules: facts.schedules }));
  const findings = findingsIn(facts, { closesAtMs: from, reopensAtMs, nowMs });
  reasons.push(...findingReasons(findings, emergency));
  return finish({
    action: 'extend', project, place: MAINTENANCE_FLAG_PATH, found, reasons, findings, terms: { reopensAtMs, emergency },
    after: { exists: true, data: { ...found.data, reopensAt: stamp(reopensAtMs) } },
  });
};

/** Open MathMaster, call a closing off, or clear away an old record. Always allowed: the record is deleted. */
export const planReopen = ({ project, found }) => finish({
  action: 'reopen', project, place: MAINTENANCE_FLAG_PATH, found, after: { exists: false, data: null },
  reasons: found.exists ? [] : ['There is no closing: MathMaster is open.'],
});

/** The private list of made-up accounts let in while closed (Q668); an empty list removes it. */
export const planLetIn = ({ project, uids, found }) => {
  const list = [...new Set((uids ?? []).map(text).filter(Boolean))].sort();
  const reasons = [];
  if (list.length > MAX_LET_IN) reasons.push(`At most ${MAX_LET_IN} made-up accounts.`);
  if (!list.length && !found.exists) reasons.push('There is no list.');
  return finish({
    action: 'let-in', project, place: MAINTENANCE_ACCESS_PATH, found, reasons, terms: { uids: list },
    after: list.length ? { exists: true, data: { uids: list } } : { exists: false, data: null },
  });
};

/* ----------------------------------------------------------------- writing */

const write = async ({ db, plan, values: { FieldPath, FieldValue, Timestamp } }) => {
  const ref = db.doc(plan.place);
  if (!plan.before.exists) return ref.create(plan.after.data);
  const [seconds, nanoseconds] = plan.before.updateTime.split('.').map(Number);
  const precondition = { lastUpdateTime: new Timestamp(seconds, nanoseconds) };
  if (!plan.after.exists) return ref.delete(precondition);
  // An update naming every field, and removing each one the new record does not have.
  const pairs = [
    ...Object.entries(plan.after.data).flatMap(([key, value]) => [new FieldPath(key), value]),
    ...Object.keys(plan.before.data).filter((key) => !Object.hasOwn(plan.after.data, key)).flatMap((key) => [new FieldPath(key), FieldValue.delete()]),
  ];
  return ref.update(...pairs, precondition);
};

/** Write a plan that has no reasons against it, whose fingerprint is the one typed. Leaves a receipt in a new directory. */
export const applyPlan = async ({ db, values, plan, fingerprint, operator, ownerYes, outDir, confirmWrites = false, now = () => new Date(), tool = {} }) => {
  const reasons = [...plan.reasons];
  if (!confirmWrites) reasons.push('It writes only with --i-understand-this-writes typed out.');
  if (!text(operator)) reasons.push('The name of the person running it is needed (--operator).');
  if (plan.action !== 'reopen' && !text(ownerYes)) reasons.push('The owner\'s yes to this very closing is needed: their words, and when (--owner-yes "<words, date, time>").');
  if (!text(outDir)) reasons.push('A new directory for the receipt is needed (--out).');
  else if (fs.existsSync(outDir) && fs.readdirSync(outDir).length) reasons.push(`"${outDir}" is not empty. The receipt is written to a new directory.`);
  if (!plan.reasons.length && fingerprint !== plan.fingerprint) reasons.push(`The plan is now ${plan.fingerprint}, not ${fingerprint || 'given'}: something changed since the dry run. Run the dry run again and read it.`);
  if (reasons.length) throw new MaintenanceRefused(reasons);

  const file = path.join(outDir, MAINTENANCE_RECEIPT_FILE);
  const receiptOf = (status, extra = {}) => ({
    kind: MAINTENANCE_RECEIPT_KIND, schemaVersion: 1, status, action: plan.action, project: plan.project, place: plan.place, operator, ownerYes: text(ownerYes), tool,
    at: now().toISOString(), fingerprint: plan.fingerprint, terms: plan.terms, passedOver: plan.findings?.inside ?? [], notes: plan.findings?.notes ?? [],
    before: { ...plan.before, data: toReceipt(plan.before.data) }, after: { ...plan.after, data: toReceipt(plan.after.data) }, ...extra,
  });
  fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, `${JSON.stringify(receiptOf('pending'), null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  try {
    await write({ db, plan, values });
  } catch (error) {
    // An error is not proof that nothing was written: the record is read again.
    const again = await readRecord(db, plan.place).catch(() => null);
    const status = !again ? 'unknown' : again.updateTime === plan.before.updateTime && again.exists === plan.before.exists ? 'not-written' : stateText(again) === stateText(plan.after) ? 'written' : 'unknown';
    fs.writeFileSync(file, `${JSON.stringify(receiptOf(status, { failure: error.message }), null, 2)}\n`, { mode: 0o600 });
    if (status === 'not-written') throw new MaintenanceRefused([`Nothing was written: "${error.message}". If something else changed the record, run the dry run again.`]);
    throw new MaintenanceWriteUncertain(status === 'written' ? `It WAS written: the write answered "${error.message}", and the record, read again, shows it.` : `It is not known whether it was written: "${error.message}". Look at the record (--status).`, { written: status === 'written' });
  }
  const written = receiptOf('written');
  fs.writeFileSync(file, `${JSON.stringify(written, null, 2)}\n`, { mode: 0o600 });
  return written;
};

/**
 * One look of the guard that runs beside a restore. `receipt` is the last one
 * written for this closing. An older closing in its place, or a record that
 * says nothing, is replaced by today's; a record that is gone, or changed by
 * hand with this closing's own time, is a person's decision and ends the guard.
 */
export const guardOnce = async ({ db, values, receipt, nowMs }) => {
  const ours = fromReceipt(receipt.after.data, values.Timestamp);
  const state = maintenanceStateOf(ours, nowMs);
  if (state.phase === PHASE.OPEN) return { done: true, wrote: false, why: 'This closing is over.' };
  const found = await readRecord(db, MAINTENANCE_FLAG_PATH);
  if (!found.exists) return { done: true, wrote: false, why: 'The record was removed: MathMaster was opened by hand.' };
  if (stateText(found) === stateText(receipt.after)) return { done: false, wrote: false, why: 'as it should be' };
  const setMs = databaseTimeMs(found.data.setAt);
  if (setMs !== null && setMs >= databaseTimeMs(ours.setAt)) return { done: true, wrote: false, why: 'The record was changed by hand. Start the guard again with the newest receipt.' };
  await write({ db, plan: { place: MAINTENANCE_FLAG_PATH, before: found, after: { exists: true, data: ours } }, values });
  return { done: false, wrote: true, why: 'An older record had taken its place; today\'s closing is back.' };
};

/** Why a receipt cannot be guarded; [] when it can. */
export const guardReceiptProblems = (receipt, project) => {
  if (receipt?.kind !== MAINTENANCE_RECEIPT_KIND || !['confirm', 'extend'].includes(receipt.action) || !['written', 'unknown'].includes(receipt.status)) return ['--receipt is the receipt of the --confirm (or the last --extend) of the closing that is running.'];
  return receipt.project === project ? [] : [`The receipt is for the project "${receipt.project}", not "${project}".`];
};
