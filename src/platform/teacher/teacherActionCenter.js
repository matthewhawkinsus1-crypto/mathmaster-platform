import { SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE } from './studentSupportSignals.js';
import { TRANSFER_STATE } from '../gradeTransfer/gradeTransferModel.js';
import { localDateKeyOf } from '../attendance/classMeetings.js';
import { resolveRosterStudentName, studentIdentityIndexFor } from '../studentName.js';

// THE GRADE-EXPORT PROJECTION RIDES WITH THIS MODEL. Only the Action Center
// asks for the list of grade exports outside Grade Export itself, and this
// model loads when the Action Center first opens
// (app/teacher/useTeacherActionCenterData.js), so the projection is handed on
// from here and is not in a teacher's first load
// (scripts/check-first-load-budget.mjs).
export { projectGradeTransferUnits } from '../gradeTransfer/gradeTransferProjection.js';

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => String(value ?? '').trim();
const instant = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const parsed = Date.parse(value || '');
  return Number.isFinite(parsed) ? parsed : 0;
};
const day = (value) => {
  const moment = instant(value);
  return moment ? new Date(moment).toISOString().slice(0, 10) : text(value).slice(0, 10);
};
const idOf = (record) => text(record?.id || record?.eventId || record?.key);
const classIdOf = (record) => text(record?.classId || record?.classRecordId);
const studentIdOf = (record) => text(record?.studentId);

export const TEACHER_ACTION_KIND = Object.freeze({
  PARENT_FOLLOW_UP: 'parentFollowUp',
  RETURN_FROM_ABSENCE: 'returnFromAbsence',
  EXTENSION_RECONCILIATION: 'extensionReconciliation',
  GRADE_UPLOAD: 'gradeUpload',
  RETEST_RECOVERY: 'retestRecovery',
  // The Discipline Tracker's (disciplineActionItems.js).
  DISCIPLINE_FORM: 'disciplineForm',
  FAMILY_MESSAGE: 'familyMessage',
  PRINCIPAL_REPORT: 'principalReport',
});

const resolutionReferences = (event) => new Set([
  event?.resolvesEventId, event?.sourceEventId, event?.parentEventId,
  event?.evidence?.resolvesEventId, event?.evidence?.sourceEventId,
  event?.evidence?.parentFollowUpId, event?.evidence?.incidentId,
].map(text).filter(Boolean));

// The roster name by studentId (structured, Google and legacy names all
// count), else the record's stored copy if it is really a name, else
// "Name unavailable". Never the id: the row shows it separately, as an id.
const canonicalStudentName = (studentById, studentId, fallback = '') => resolveRosterStudentName({
  studentId, index: studentById, historicalName: fallback,
});

const statusForDueDate = (dueAt, status, todayDateKey) => {
  if (status === 'completed') return 90;
  const dueKey = /^\d{4}-\d{2}-\d{2}$/.test(text(dueAt)) ? text(dueAt) : localDateKeyOf(dueAt);
  if (dueKey && dueKey < todayDateKey) return 0;
  if (dueKey && dueKey === todayDateKey) return 1;
  return null;
};

const priorityRank = (item, todayDateKey) => {
  const dueRank = statusForDueDate(item.dueAt, item.status, todayDateKey);
  if (dueRank !== null) return dueRank;
  if (item.priority === 'high') return 2;
  if (item.kind === TEACHER_ACTION_KIND.RETURN_FROM_ABSENCE || item.kind === TEACHER_ACTION_KIND.EXTENSION_RECONCILIATION) return 3;
  if (item.kind === TEACHER_ACTION_KIND.GRADE_UPLOAD) return 4;
  return 5;
};

/**
 * A read-only projection over existing authorities. It intentionally accepts
 * already-authorized records and never manufactures a mutable todo record.
 * The returned allow-list also prevents answer/evidence payloads from leaking
 * into an operational queue row.
 *
 * `extraItems` are rows another workflow built in this shape (the Discipline
 * Tracker's, disciplineActionItems.js). They are kept only for the classes
 * given here, their students are named from the roster by id, and they sort
 * with the rest.
 */
// The grade-export units that make an Action Center row.
const GRADE_UPLOAD_STATES = Object.freeze([TRANSFER_STATE.EXPORTED, TRANSFER_STATE.READY_TO_EXPORT, TRANSFER_STATE.UPDATE_REQUIRED]);

/**
 * What the Action Center keeps of a grade-export projection once it is
 * closed, to show the next time it opens while it checks again
 * (useTeacherActionCenterData): only the units that make a row, and only
 * what a row reads from one. Not the students or their grades.
 */
export const gradeUploadRowUnits = (units) => list(units)
  .filter((unit) => GRADE_UPLOAD_STATES.includes(unit?.state))
  .map((unit) => ({
    key: unit.key, classId: unit.classId, classRecordId: unit.classRecordId, classLabel: unit.classLabel,
    assignmentId: unit.assignmentId, state: unit.state, createdAt: unit.createdAt, ordinaryDeadline: unit.ordinaryDeadline,
  }));

export const buildTeacherActionItems = ({
  students = [], classes = [], supportEvents = [], parentContacts = [],
  returnCheckIns = [], gradeTransferUnits = [], retestRecoveryActions = [], extraItems = [],
  now = Date.now(),
  todayDateKey = localDateKeyOf(now),
} = {}) => {
  const studentById = studentIdentityIndexFor(list(students));
  const classById = new Map(list(classes).map((record) => [text(record.classId || record.id), record]));
  // `classes` is the teacher/root-admin authorized class projection. Applying
  // it here makes a stale event disappear after teacher reassignment too.
  const authorizedClassIds = new Set(classById.keys());
  const authorized = (record) => !classIdOf(record) || authorizedClassIds.has(classIdOf(record));
  const events = list(supportEvents).filter(authorized);
  const completedIds = new Set();
  events.filter((event) => event.kind === SUPPORT_EVENT_KIND.RESOLVED || event.stage === SUPPORT_EVENT_STAGE.RESOLVED)
    .forEach((event) => resolutionReferences(event).forEach((id) => completedIds.add(id)));

  const contactResolutions = new Set(list(parentContacts)
    .filter((contact) => contact.recordType === 'followUpResolution')
    .map((contact) => text(contact.parentContactId)).filter(Boolean));
  const items = [];
  const parentByObligation = new Map();

  const addParent = (source, sourceType, completed = false) => {
    if (!authorized(source)) return;
    const sourceId = idOf(source);
    // PR #270 gives the incident document its own id/relatedEventId and places
    // that id in the linked follow-up's evidence. The incident does not have an
    // `incidentId` field, so its document id is the obligation key.
    const isIncident = source.kind === SUPPORT_EVENT_KIND.ACADEMIC_INTEGRITY_INCIDENT;
    const incidentId = isIncident
      ? text(source?.id || source?.relatedEventId)
      : text(source?.linkedIncidentId || source?.incidentId || source?.evidence?.incidentId);
    const explicitFollowUpKey = text(source?.followUpKey || source?.evidence?.followUpKey);
    // Only collapse records when an explicit linkage proves they describe the
    // same obligation. Independent same-day follow-ups remain separate.
    const obligation = incidentId || explicitFollowUpKey || sourceId
      || `${studentIdOf(source)}|${classIdOf(source)}|${day(source.dueAt || source.followUpDate || source.createdAt)}`;
    const existing = parentByObligation.get(obligation);
    const item = existing || {
      id: `parent:${obligation}`, kind: TEACHER_ACTION_KIND.PARENT_FOLLOW_UP,
      studentId: studentIdOf(source), classId: classIdOf(source) || null,
      assignmentId: text(source.assignmentId) || null, title: 'Parent follow-up',
      summary: isIncident ? 'Confirmed academic-integrity incident requires parent follow-up.' : 'Parent follow-up is due.',
      priority: isIncident ? 'high' : 'normal', createdAt: source.createdAt || source.occurredAt || null,
      dueAt: source.dueAt || source.followUpDate || null, sourceType, sourceId,
      status: 'open', availableActions: ['openParentContact'], context: [],
    };
    item.studentName = canonicalStudentName(studentById, item.studentId, source.studentName);
    item.classLabel = text(classById.get(item.classId)?.name || classById.get(item.classId)?.period || source.classPeriod || item.classId);
    if (isIncident) { item.priority = 'high'; item.context = ['Confirmed academic-integrity incident']; }
    if (!isIncident && source.kind === SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP) {
      item.sourceId = sourceId;
      item.sourceType = 'studentSupportEvent';
    }
    if (completed || completedIds.has(sourceId)) item.status = 'completed';
    if (sourceType === 'parentContact' && sourceId) item.availableActions = item.status === 'open' ? ['completeParentFollowUp', 'openParentContact'] : ['openParentContact'];
    parentByObligation.set(obligation, item);
    if (!existing) items.push(item);
  };

  events.filter((event) => event.kind === SUPPORT_EVENT_KIND.ACADEMIC_INTEGRITY_INCIDENT
      && event.stage !== SUPPORT_EVENT_STAGE.SYSTEM_SIGNAL).forEach((event) => addParent(event, 'studentSupportEvent'));
  events.filter((event) => event.kind === SUPPORT_EVENT_KIND.PARENT_FOLLOW_UP)
    .forEach((event) => addParent(event, 'studentSupportEvent'));
  list(parentContacts).filter(authorized).filter((contact) => contact.recordType !== 'followUpResolution' && contact.followUpDate)
    .forEach((contact) => addParent(contact, 'parentContact', contact.followUpCompleted || contactResolutions.has(idOf(contact))));

  list(returnCheckIns).filter(authorized).forEach((candidate) => {
    const status = candidate.status === 'open' ? 'open' : 'completed';
    const hasReconciliation = list(candidate.extensions).some((entry) => entry.actionRequired !== false);
    items.push({
      id: `absence:${candidate.key}`, kind: hasReconciliation ? TEACHER_ACTION_KIND.EXTENSION_RECONCILIATION : TEACHER_ACTION_KIND.RETURN_FROM_ABSENCE,
      studentId: studentIdOf(candidate), studentName: canonicalStudentName(studentById, studentIdOf(candidate), candidate.studentName),
      classId: classIdOf(candidate) || null, classLabel: text(classById.get(classIdOf(candidate))?.name || classById.get(classIdOf(candidate))?.period || candidate.classPeriod),
      assignmentId: null, title: hasReconciliation ? 'Return and extension check-in' : 'Returned after absence',
      summary: `${Number(candidate.meetingsMissed) || list(candidate.missedMeetingDates).length} missed lesson${Number(candidate.meetingsMissed) === 1 ? '' : 's'}; check in after returning.`,
      priority: 'normal', createdAt: candidate.returnDateKey || null, dueAt: candidate.returnDateKey || null,
      sourceType: 'returnCheckIn', sourceId: candidate.key, status,
      availableActions: status === 'open' ? ['resolveReturnCheckIn', 'openAttendance'] : ['openAttendance'],
    });
  });

  list(gradeTransferUnits).filter(authorized).forEach((unit) => {
    if (!GRADE_UPLOAD_STATES.includes(unit.state)) return;
    items.push({ id: `upload:${unit.key || `${unit.classId}:${unit.assignmentId}`}`, kind: TEACHER_ACTION_KIND.GRADE_UPLOAD,
      studentId: null, studentName: '', classId: classIdOf(unit) || null,
      classLabel: text(unit.classLabel || classById.get(classIdOf(unit))?.name || classIdOf(unit)), assignmentId: text(unit.assignmentId) || null,
      title: unit.state === TRANSFER_STATE.EXPORTED ? 'Upload grade package' : 'Prepare grade export',
      summary: unit.state === TRANSFER_STATE.EXPORTED ? 'Exported package still needs upload acknowledgement.' : 'Finalized grades are ready in Grade Transfer.',
      priority: 'normal', createdAt: unit.createdAt || unit.ordinaryDeadline || null, dueAt: unit.ordinaryDeadline || null,
      sourceType: 'gradeTransfer', sourceId: text(unit.key), status: 'open', availableActions: ['openGradeTransfer'] });
  });

  list(retestRecoveryActions).filter(authorized).filter((action) => action.actionRequired !== false).forEach((action) => items.push({
    id: `retest:${idOf(action)}`, kind: TEACHER_ACTION_KIND.RETEST_RECOVERY,
    studentId: studentIdOf(action), studentName: canonicalStudentName(studentById, studentIdOf(action), action.studentName),
    classId: classIdOf(action) || null, classLabel: text(classById.get(classIdOf(action))?.name || action.classPeriod),
    assignmentId: text(action.assignmentId) || null, title: 'Retest / recovery follow-up',
    summary: text(action.summary) || 'Review the existing retest or recovery workflow.', priority: action.priority === 'high' ? 'high' : 'normal',
    createdAt: action.createdAt || null, dueAt: action.dueAt || null, sourceType: 'testCycle', sourceId: idOf(action),
    status: action.completed ? 'completed' : 'open', availableActions: ['openRetestWorkflow'],
  }));

  list(extraItems).filter(authorized).forEach((item) => items.push({
    ...item,
    studentName: item.studentId ? canonicalStudentName(studentById, studentIdOf(item), item.studentName) : text(item.studentName),
    classLabel: text(item.classLabel || classById.get(classIdOf(item))?.name || classById.get(classIdOf(item))?.period),
    // A row about several students names each from the roster.
    context: item.contextStudentIds ? list(item.contextStudentIds).map((id) => canonicalStudentName(studentById, text(id))) : list(item.context),
    availableActions: list(item.availableActions),
  }));

  return items.sort((left, right) => priorityRank(left, todayDateKey) - priorityRank(right, todayDateKey)
    || instant(left.createdAt) - instant(right.createdAt) || left.id.localeCompare(right.id));
};

export const resolveTeacherActionState = (items, { status = 'open', classId = '', kind = '' } = {}) => list(items)
  .filter((item) => !status || item.status === status)
  .filter((item) => !classId || item.classId === classId)
  .filter((item) => !kind || item.kind === kind);

export const openTeacherActionCount = (items) => resolveTeacherActionState(items, { status: 'open' }).length;

export default buildTeacherActionItems;
