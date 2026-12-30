/*
 * THE STUDENT CASE REVIEW — ONE STUDENT, ONE SELECTION, ONE CASE FILE.
 *
 * Builds on PR #401 instead of beside it. `buildSupportEvidenceReport` is
 * called once and supplies, unchanged: which assignment instances belong
 * (real instances for the student's class, never library copies), each
 * instance's status, dates, individualized deadline, Standard/Modified
 * condition, engagement with PR #401's precedence, support counts, export
 * status, service minutes, profile and the support timeline. This module adds
 * the academic layer: what happened on every question and attempt, the exact
 * MathMaster grade contribution, skills, DOL vs instruction, completion and work
 * pattern, the academic timeline, an optional official-gradebook
 * reconciliation, facts for a teacher narrative, and what needs attention.
 *
 * Pure: every input is passed in (see caseReviewStore.js for the loading), so
 * node tests exercise it end to end with synthetic records.
 *
 * Inputs that were not loaded are `undefined`/`null` and are reported as "not
 * loaded" — never as zero, never as "none".
 */
import { buildSupportEvidenceReport, exportStatusFor } from '../supportEvidence/supportEvidenceReport.js';
import { EVIDENCE_LEGEND, REPORT_LIMITATIONS } from '../../../functions/shared/supportEvidenceModel.mjs';
import { parseInstant, zonedDateKey } from '../../../functions/shared/instructionalCalendar.mjs';
import { staffOverrideEntryFor } from '../../../functions/shared/studentAssignmentOverrides.mjs';
import {
  canonicalPresentedAssignmentGrade, canonicalPresentedSectionGrade, projectedAssignmentTrackerFor, assignmentGradeOverrideFor,
} from '../grading/canonicalGradeProjection.js';
import { gradeWeightTotals, splitGrade, splitGradesBySection } from '../teacher/gradeEvidence.js';
import { isTestCycleAssignment } from '../assessment/testCycle.js';
import { getStoredAssignmentTypeProjection } from '../contract/storedAssignmentV5.js';
import { lacksTracker } from '../rewards/practicePassWords.js';
import { CASE_PROVENANCE, CASE_PROVENANCE_LEGEND, fromSupportProvenance } from './caseProvenance.js';
import {
  analyzeAssignmentQuestions, attemptEventsForAssignment, describeAttemptSummary, summarizeQuestionOutcomes,
} from './attemptAnalysis.js';
import { analyzeSkills } from './skillAnalysis.js';
import { compareSections, describeSectionComparison } from './sectionComparison.js';
import { RECOVERY_RECORDS_TRUNCATED, analyzeErrorPatterns } from './errorPatterns.js';
import { analyzeAssignmentCompletion, summarizeCompletion } from './completionAnalysis.js';
import { buildCaseTimeline } from './caseTimeline.js';
import { buildWorkPatternSignals, workPatternTimelineEntries } from './workPatternSignals.js';
import {
  CONDUCT_RECORDS_TRUNCATED, FAMILY_CONTACTS_TRUNCATED, buildConductRecords, conductTimelineEntries,
} from './conductRecords.js';
import { analyzeOfficialContribution, reconcileGradebook } from './sisReconciliation.js';
import { buildNarrativeFacts } from './narrativeFacts.js';
import { buildAttentionSummary } from './attentionSummary.js';

export const CASE_REVIEW_SCHEMA_VERSION = 1;
const SCHOOL_TIME_ZONE = 'America/Chicago';
const WEEK_MS = 7 * 86400000;
const TREND_MIN_POINTS = 4;

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();
const average = (values) => {
  const numbers = values.filter(Number.isFinite);
  return numbers.length ? Math.round(numbers.reduce((sum, value) => sum + value, 0) / numbers.length) : null;
};

export const TYPE_LABEL = Object.freeze({
  notesClasswork: 'Lesson (notes / classwork)',
  practice: 'Practice',
  quiz: 'Quiz',
  test: 'Test',
  warmup: 'Warm-Up',
  testCycle: 'Test Cycle (secure test)',
});

export const WEIGHT_POLICY_NOTE = 'Within an assignment MathMaster weights questions by their question weight. Each lesson section is a separate gradebook item; its category and weight are set in the official gradebook, not in MathMaster.';

/** Earlier half vs later half of a dated series; needs ≥ 4 points over ≥ 2 weeks. */
export const trendOf = (points = [], { threshold = 10 } = {}) => {
  const sorted = list(points).filter((point) => Number.isFinite(point.atMs) && Number.isFinite(point.value)).sort((a, b) => a.atMs - b.atMs);
  const weeks = new Set(sorted.map((point) => Math.floor(point.atMs / WEEK_MS)));
  if (sorted.length < TREND_MIN_POINTS || weeks.size < 2) {
    return { determinable: false, points: sorted.length, note: `A trend needs at least ${TREND_MIN_POINTS} dated values across two or more weeks.` };
  }
  const half = Math.ceil(sorted.length / 2);
  const earlier = average(sorted.slice(0, half).map((point) => point.value));
  const later = average(sorted.slice(half).map((point) => point.value));
  const change = later - earlier;
  return {
    determinable: true,
    points: sorted.length,
    earlier,
    later,
    change,
    direction: change >= threshold ? 'higher' : change <= -threshold ? 'lower' : 'similar',
    series: sorted,
  };
};

const practicePassKeySet = (keys) => (keys instanceof Set ? keys : new Set(list(keys)));

/*
 * What a grade contribution IS, so an unanswered section is never shown as a
 * score: 'not-started' (no answers, still open for this student),
 * 'no-answers-closed' (no answers, final cutoff passed — the contribution is
 * 0 because nothing was answered), 'partial-open' (some answers, still open),
 * 'graded', or 'excused'.
 */
export const GRADE_ITEM_STATE = Object.freeze({
  EXCUSED: 'excused', NOT_STARTED: 'not-started', NO_ANSWERS_CLOSED: 'no-answers-closed', PARTIAL_OPEN: 'partial-open', GRADED: 'graded',
});
const gradeItemState = ({ excused, answered, questions, closed, graded }) => {
  if (excused) return GRADE_ITEM_STATE.EXCUSED;
  if (graded) return GRADE_ITEM_STATE.GRADED;
  if (!answered) return closed ? GRADE_ITEM_STATE.NO_ANSWERS_CLOSED : GRADE_ITEM_STATE.NOT_STARTED;
  if (answered < questions && !closed) return GRADE_ITEM_STATE.PARTIAL_OPEN;
  return GRADE_ITEM_STATE.GRADED;
};

/*
 * A reduced-item-count accommodation (the student's own `profile`) makes a
 * section's question count the student's REQUIRED items. `requiredSections`
 * is the canonical section split over those items (null without the
 * support); a section it reduced reports its required total, so "answered 15
 * of 15" is complete rather than "15 of 20". Answered work is never omitted,
 * so the answered count itself is unchanged.
 */
const requiredSectionTotal = (section, requiredSections) => {
  const required = requiredSections?.[section?.key];
  return required && Number(required.reducedFrom) > 0 ? required.total : (section?.total ?? 0);
};

const gradeItemsFor = ({ row, assignment, student, classId, snapshots, practicePassRedeemed, closed, isTestCycle, requiredSections = null }) => {
  const sections = list(row.sections);
  if (!sections.length) {
    const grade = canonicalPresentedAssignmentGrade({ student, assignment, practicePassRedeemed });
    const rounded = Number.isFinite(grade) ? Math.max(0, Math.min(100, Math.round(grade))) : null;
    const answered = row.progress?.attempted ?? 0;
    const questions = row.progress?.total ?? 0;
    return [{
      key: 'assignment', label: 'Whole assignment', grade: rounded, excused: false, answered, questions,
      // A secure test's grade comes from the Test Cycle, not from question records.
      state: gradeItemState({ excused: false, answered, questions, closed, graded: isTestCycle && rounded !== null }),
      exportStatus: exportStatusFor({ classId, assignmentId: row.assignmentId, sectionKey: '', studentId: student.id, currentGrade: grade, snapshots }),
    }];
  }
  return sections.map((section) => {
    const excused = section.excused === true || (practicePassRedeemed && section.key === 'practice');
    const grade = excused ? null : canonicalPresentedSectionGrade({ student, assignment, sectionKey: section.key, practicePassRedeemed });
    const answered = section.attempted ?? 0;
    const questions = requiredSectionTotal(section, requiredSections);
    return {
      key: section.key,
      label: section.label,
      grade: Number.isFinite(grade) ? Math.max(0, Math.min(100, Math.round(grade))) : null,
      excused,
      answered,
      questions,
      state: gradeItemState({ excused, answered, questions, closed, graded: false }),
      exportStatus: exportStatusFor({ classId, assignmentId: row.assignmentId, sectionKey: section.key, studentId: student.id, currentGrade: excused ? null : grade, snapshots }),
    };
  });
};

const describeExport = (items) => {
  const states = list(items).map((item) => item.exportStatus?.state);
  if (states.includes('changed-since-export')) return 'Changed since export';
  if (states.length && states.every((state) => state === 'exported')) return 'Exported';
  if (states.some((state) => state === 'exported')) return 'Partly exported';
  if (states.includes('held-back')) return 'Held back (individual deadline)';
  if (states.length && states.every((state) => state === 'unavailable')) return 'Export history not loaded';
  return 'Not exported';
};

const sourceStatus = ({ label, path, loaded, count = null, provenance, note = '', error = '' }) => ({
  label, path, loaded: Boolean(loaded), count, provenance, note, error,
});

/**
 * The case file. See the header for what comes from PR #401; `caseEvidence`
 * is the `loadStudentCaseEvidence` callable's response (null when it could not
 * be loaded), `sisSnapshot` an imported or saved gradebook snapshot.
 */
export const buildStudentCaseReview = ({
  student,
  studentName = '',
  classRecord = null,
  assignments = [],
  gradingPeriodSettings = null,
  selection = {},
  revisions = [],
  evidence = [],
  serviceLog = [],
  engagement = [],
  supportSignals = [],
  sessionSummaries = undefined,
  exportSnapshots = null,
  practicePassKeys = null,
  caseEvidence = null,
  caseEvidenceError = '',
  extensionGrants = undefined,
  // The change history of the student's own controls, and their reward
  // grants: why a last day moved (laterDate.js). undefined = not loaded.
  overrideEvents = undefined,
  rewardGrants = undefined,
  // The student's stored teacher signals (grades/{student}/attemptSignals);
  // undefined = not loaded.
  attemptSignals = undefined,
  attemptSignalsMeta = null,
  // The `loadStudentConductEvidence` response; undefined = not loaded.
  conductEvidence = undefined,
  conductEvidenceError = '',
  sisSnapshot = null,
  sisConfirmedMatches = {},
  nowValue = Date.now(),
  generatedByEmail = '',
} = {}) => {
  const now = Number(nowValue);
  const classId = clean(student?.classId) || null;
  const support = buildSupportEvidenceReport({
    student, studentName, classRecord, assignments, gradingPeriodSettings, selection, revisions, evidence, serviceLog, engagement, supportSignals, exportSnapshots, practicePassKeys, nowValue: now, generatedByEmail,
  });
  const assignmentById = new Map(list(assignments).map((assignment) => [assignment.id, assignment]));
  const passes = practicePassKeySet(practicePassKeys);
  const evidenceLoaded = Boolean(caseEvidence);
  const supportProfile = student?.profile || null;

  // --- Per assignment ------------------------------------------------------------------------
  const entries = support.assignments.map((row) => {
    const assignment = assignmentById.get(row.assignmentId) || { id: row.assignmentId, title: row.title };
    const closedForStudent = Number.isFinite(row.effectiveFinalAtMs) && now > row.effectiveFinalAtMs;
    const events = evidenceLoaded ? attemptEventsForAssignment(caseEvidence.attemptEvents, row.assignmentId) : [];
    const isTestCycle = isTestCycleAssignment(assignment);
    const analysis = isTestCycle
      ? { questions: [] }
      : analyzeAssignmentQuestions({ assignment, student, attemptEvents: events, supportEvidence: evidence, closedForStudent });
    const questions = analysis.questions.map((question) => ({ ...question, condition: row.condition.value, title: row.title }));
    const practicePassRedeemed = passes.has(`${student?.id}__${classId}__${row.assignmentId}`);
    const tracker = projectedAssignmentTrackerFor({ student, assignment });
    // The student's own required items (reduced-item-count accommodation),
    // resolved by the same function every grade surface uses.
    const workload = supportProfile && !isTestCycle
      ? {
        overall: splitGrade({ tracker, assignment, practicePassRedeemed, supportProfile }),
        sections: splitGradesBySection({ tracker, assignment, practicePassRedeemed, supportProfile }),
      }
      : null;
    const gradeItems = gradeItemsFor({
      row, assignment, student, classId, snapshots: exportSnapshots, practicePassRedeemed, closed: closedForStudent, isTestCycle, requiredSections: workload?.sections || null,
    });
    const score = isTestCycle
      ? canonicalPresentedAssignmentGrade({ student, assignment })
      : canonicalPresentedAssignmentGrade({ student, assignment, practicePassRedeemed });
    const weights = !isTestCycle && tracker ? gradeWeightTotals({ tracker, assignment, practicePassRedeemed, supportProfile }) : null;
    const completion = analyzeAssignmentCompletion({
      row,
      questions,
      attemptEvents: evidenceLoaded ? events : undefined,
      ledgerDocs: list(engagement).filter((doc) => clean(doc?.assignmentId) === row.assignmentId),
      sessionSummaries: sessionSummaries === undefined ? undefined : list(sessionSummaries).filter((summary) => clean(summary?.assignmentId) === row.assignmentId),
      supportEvidence: evidence,
      practice: evidenceLoaded ? (caseEvidence.practice?.[row.assignmentId] ?? null) : undefined,
      receipts: evidenceLoaded ? (caseEvidence.receipts?.[row.assignmentId] ?? null) : undefined,
      // The student's own controls on this assignment, via the one resolver
      // (with a pre-#415 extension's reasons kept for staff, for the fallback below).
      studentOverride: staffOverrideEntryFor(assignment, student?.id),
      extensionGrants,
      overrideEvents,
      rewardGrants,
      recovery: student?.sectionRecoveryByAssignment?.[row.assignmentId] || null,
      challenge: student?.warmupChallengeByAssignment?.[row.assignmentId] || null,
      nowValue: now,
    });
    const typeKey = isTestCycle ? 'testCycle' : getStoredAssignmentTypeProjection(assignment);
    const questionOverrides = Object.keys(student?.teacherGradeOverridesByAssignment?.[row.assignmentId] || {})
      .filter((key) => /^\d+$/.test(key) && student.teacherGradeOverridesByAssignment[row.assignmentId][key]?.active === true).length;
    return {
      assignmentId: row.assignmentId,
      instanceId: row.assignmentId,
      title: row.title,
      typeKey,
      type: TYPE_LABEL[typeKey] || typeKey,
      category: 'Set in the gradebook, not in MathMaster',
      isTestCycle,
      assignedToClass: row.assignedToClass,
      gradingPeriod: row.gradingPeriod,
      releaseAtMs: row.releaseAtMs,
      classDueAtMs: row.classDueAtMs,
      individualizedDueAtMs: row.individualizedDue?.dueAtMs ?? null,
      attendanceExtension: completion.reopened.attendanceExtension,
      laterDate: completion.reopened.laterDate,
      finalAtMs: row.effectiveFinalAtMs,
      completedAtMs: completion.completedAt?.atMs ?? null,
      completedAtProvenance: completion.completedAt?.provenance ?? CASE_PROVENANCE.NOT_RECORDED,
      status: isTestCycle && Number.isFinite(score) ? 'completed' : row.status,
      statusLabel: isTestCycle && Number.isFinite(score) ? 'Completed (secure test)' : row.statusLabel,
      completedLate: row.completedLate,
      excused: row.status === 'excused',
      condition: { ...row.condition, caseProvenance: fromSupportProvenance(row.condition.provenance) },
      score: Number.isFinite(score) ? score : null,
      points: weights && Number.isFinite(weights.possibleWeight) && weights.possibleWeight > 0
        ? { earned: Math.round(weights.earnedWeight * 100) / 100, possible: Math.round(weights.possibleWeight * 100) / 100 }
        : null,
      sections: list(row.sections).map((section) => ({
        ...section,
        total: requiredSectionTotal(section, workload?.sections),
        excused: section.excused || (practicePassRedeemed && section.key === 'practice'),
      })),
      // "15 of 20": the required items when the accommodation removed some,
      // else null. Omitted items are never counted as missing or zero.
      requiredItems: Number(workload?.overall?.reducedFrom) > 0
        ? { required: workload.overall.total, of: workload.overall.reducedFrom }
        : null,
      gradeItems,
      exportSummary: describeExport(gradeItems),
      changedSinceExport: gradeItems.some((item) => item.exportStatus?.state === 'changed-since-export'),
      attempts: row.attempts.total,
      progress: row.progress,
      attemptSummary: summarizeQuestionOutcomes(questions),
      credits: {
        practicePass: practicePassRedeemed,
        assignmentOverride: Boolean(assignmentGradeOverrideFor(student, row.assignmentId)),
        questionOverrides,
        liveChallengeWarmup: Boolean(student?.warmupChallengeByAssignment?.[row.assignmentId]),
        recoveries: completion.reopened.recoveries.filter((recovery) => recovery.status === 'completed').map((recovery) => recovery.section),
      },
      weightPolicy: WEIGHT_POLICY_NOTE,
      recoveries: completion.reopened.recoveries,
      questions,
      completion,
      supportRow: row,
      gaps: row.gaps,
    };
  });

  const allQuestions = entries.flatMap((entry) => entry.questions);
  const attemptSummary = summarizeQuestionOutcomes(allQuestions);
  // Standard (grade-level) and Modified work are never combined unlabelled.
  const attemptSummaryByCondition = {
    standard: summarizeQuestionOutcomes(allQuestions.filter((question) => question.condition !== 'modified')),
    modified: summarizeQuestionOutcomes(allQuestions.filter((question) => question.condition === 'modified')),
  };
  const skills = analyzeSkills({ questions: allQuestions });
  const sectionComparison = compareSections({
    questions: allQuestions,
    assignmentRows: entries.map((entry) => ({ assignmentId: entry.assignmentId, title: entry.title, condition: entry.condition, isAssessment: entry.isTestCycle || ['quiz', 'test'].includes(entry.typeKey), score: entry.score, status: entry.status })),
  });
  const caseAssignmentIds = new Set(entries.map((entry) => entry.assignmentId));
  // The server read those records up to a cap, per group of assignments; when it
  // stopped there, a count built from them may be short (TT05).
  const recoveryTruncated = evidenceLoaded && caseEvidence.truncated?.misconceptionEvidence === true;
  const errorPatterns = analyzeErrorPatterns({
    questions: allQuestions,
    // Recovery and Recovery Practice items graded by the server, for the
    // assignments in this case (loadStudentCaseEvidence → misconceptionEvidence).
    recoveryEvidence: evidenceLoaded
      ? list(caseEvidence.misconceptionEvidence).filter((record) => caseAssignmentIds.has(record?.source?.assignmentId))
      : [],
    recoveryTruncated,
  });
  const completionRows = entries.map((entry) => entry.completion);
  const completionSummary = summarizeCompletion(completionRows);

  // Tools recorded per assignment.
  const calculatorAssignments = entries.filter((entry) => entry.questions.some((question) => question.attempts.some((attempt) => attempt.calculatorUsed === true) || question.lastAttemptSupports.includes('Calculator'))
    || list(evidence).some((event) => event?.supportId === 'calculator' && event?.eventType === 'used' && clean(event?.assignmentId) === entry.assignmentId)).length;

  // --- Official gradebook ----------------------------------------------------------------------
  const parts = entries.flatMap((entry) => entry.gradeItems.map((item) => ({
    assignmentId: entry.assignmentId,
    title: entry.title,
    sectionKey: item.key === 'assignment' ? '' : item.key,
    sectionLabel: item.key === 'assignment' ? '' : item.label,
    label: item.key === 'assignment' ? entry.title : `${entry.title} — ${item.label}`,
    currentGrade: item.grade,
    excused: item.excused,
    exportStatus: item.exportStatus,
  })));
  const sis = sisSnapshot ? {
    meta: {
      fileName: clean(sisSnapshot.source?.fileName || sisSnapshot.fileName) || null,
      layout: clean(sisSnapshot.source?.layout || sisSnapshot.layout) || null,
      importedAtMs: Number.isFinite(sisSnapshot.importedAtMs) ? sisSnapshot.importedAtMs : null,
      importedByEmail: clean(sisSnapshot.importedByEmail) || null,
      saved: sisSnapshot.saved === true,
      matchedBy: sisSnapshot.matchedBy || null,
    },
    snapshot: sisSnapshot,
    reconciliation: reconcileGradebook({ snapshot: sisSnapshot, parts, confirmedMatches: sisConfirmedMatches }),
    contribution: analyzeOfficialContribution(sisSnapshot),
  } : null;

  // --- Summary ---------------------------------------------------------------------------------
  const count = (predicate) => entries.filter(predicate).length;
  const completedStandard = entries.filter((entry) => entry.status === 'completed' && entry.condition.value !== 'modified');
  const completedModified = entries.filter((entry) => entry.status === 'completed' && entry.condition.value === 'modified');
  const serverRows = completionRows.filter((row) => row.time.activeSource === 'ledger');
  const browserRows = completionRows.filter((row) => row.time.activeSource === 'legacy-browser');
  const datedBy = (entry) => entry.classDueAtMs ?? entry.releaseAtMs;
  const snapshot = {
    assigned: entries.length,
    started: count((entry) => entry.completion.started || entry.status === 'completed'),
    completed: count((entry) => entry.status === 'completed'),
    incomplete: count((entry) => ['in-progress', 'closed-incomplete'].includes(entry.status)),
    missing: count((entry) => entry.status === 'missing'),
    notStarted: count((entry) => ['not-started', 'scheduled'].includes(entry.status)),
    completedLate: count((entry) => entry.completedLate),
    excused: count((entry) => entry.status === 'excused'),
    standardCount: count((entry) => entry.condition.value !== 'modified'),
    modifiedCount: count((entry) => entry.condition.value === 'modified'),
    completedStandard: completedStandard.length,
    completedModified: completedModified.length,
    performance: {
      standard: { average: average(completedStandard.map((entry) => entry.score)), count: completedStandard.length },
      modified: { average: average(completedModified.map((entry) => entry.score)), count: completedModified.length },
      note: 'Average of MathMaster grade contributions on completed work. Standard (grade-level) and Modified work are never averaged together, and neither is the official average.',
    },
    officialSis: sis && Number.isFinite(sis.snapshot.officialAverage)
      ? { average: sis.snapshot.officialAverage, fileName: sis.meta.fileName, importedAtMs: sis.meta.importedAtMs, provenance: CASE_PROVENANCE.SIS }
      : null,
    activeTime: {
      serverMinutes: completionSummary.activeMinutesServer,
      serverAssignments: serverRows.length,
      browserMinutes: completionSummary.activeMinutesBrowser,
      browserAssignments: browserRows.length,
      notRecorded: completionSummary.timeNotRecorded,
    },
  };
  const trends = {
    score: trendOf(completedStandard.map((entry) => ({ atMs: datedBy(entry), value: entry.score }))),
    completion: trendOf(entries
      .filter((entry) => Number.isFinite(entry.finalAtMs) && entry.finalAtMs < now && !entry.excused)
      .map((entry) => ({ atMs: datedBy(entry), value: entry.status === 'completed' && !entry.completedLate ? 100 : 0 }))),
    // A DOL the student has not taken yet is not a zero in a trend.
    dol: trendOf(entries
      .filter((entry) => entry.condition.value !== 'modified' && (entry.sections.find((section) => section.key === 'dol')?.attempted || 0) > 0)
      .map((entry) => ({ atMs: datedBy(entry), value: entry.gradeItems.find((item) => item.key === 'dol')?.grade ?? null }))),
    firstAttempt: trendOf(entries
      .filter((entry) => entry.condition.value !== 'modified' && entry.attemptSummary.firstAttemptKnown >= 3)
      .map((entry) => ({ atMs: datedBy(entry), value: entry.attemptSummary.firstAttemptAccuracy }))),
    note: 'Grade-level (Standard) work only. Earlier half of the period compared with the later half, by due date; a difference of 10 points or more is "higher" or "lower". Trends describe the records; they do not explain them.',
  };

  // --- Evidence gaps and data sources -----------------------------------------------------------
  const gaps = [...support.summary.gaps];
  if (!evidenceLoaded) {
    gaps.push(`Per-attempt records, Practice Mode records and grade-change history could not be loaded${caseEvidenceError ? ` (${caseEvidenceError})` : ''}. Attempt sequences are derived from question records and earlier attempts are undated.`);
  } else if (attemptSummary.attemptsDerived + attemptSummary.attemptsMixed > 0) {
    gaps.push(`${attemptSummary.attemptsDerived + attemptSummary.attemptsMixed} answered question${attemptSummary.attemptsDerived + attemptSummary.attemptsMixed === 1 ? ' has' : 's have'} no per-attempt server record for some attempts (work recorded before the server kept one per attempt); those attempts are derived and undated.`);
  }
  if (completionSummary.noOpenRecord > 0) gaps.push(`${completionSummary.noOpenRecord} assignment${completionSummary.noOpenRecord === 1 ? ' has' : 's have'} no record of being opened. MathMaster does not record every open.`);
  if (sessionSummaries === undefined) gaps.push('Class-session summaries could not be loaded.');
  if (exportSnapshots === null) gaps.push('Grade export history could not be loaded, so export status reads "not loaded" rather than "not exported".');
  if (!errorPatterns.determinable && attemptSummary.scored > 0) gaps.push(errorPatterns.statement);
  if (recoveryTruncated) gaps.push(RECOVERY_RECORDS_TRUNCATED);
  if (skills.untagged.attempted > 0) gaps.push(skills.untagged.note);
  if (skills.platformInferred.attempted > 0) gaps.push(skills.platformInferred.note);
  if (!sis) gaps.push('No official gradebook snapshot is imported. MathMaster grade contributions are not the official average.');
  else if (!sis.contribution.sufficient) gaps.push(sis.contribution.explanation);

  // Conduct records and family contacts: recorded facts beside the academic
  // evidence. Not an input to any grade, narrative fact or attention item.
  const conduct = buildConductRecords({
    conductEvidence, error: conductEvidenceError, fromDateKey: support.meta.fromDateKey, toDateKey: support.meta.toDateKey,
  });
  if (!conduct.loaded) gaps.push(`Conduct records and family contacts could not be loaded${conduct.error ? ` (${conduct.error})` : ''}.`);
  if (conduct.truncated.incidents) gaps.push(CONDUCT_RECORDS_TRUNCATED);
  if (conduct.truncated.contacts) gaps.push(FAMILY_CONTACTS_TRUNCATED);

  const dataSources = {
    gradeRecord: sourceStatus({ label: 'Question records and grade projections', path: 'grades/{student}', loaded: true, provenance: CASE_PROVENANCE.DIRECT, note: 'Rolling question state; older records were written by the student\'s browser.' }),
    supportRecords: sourceStatus({ label: 'Support profile, evidence, service log, active-minute ledger (PR #401)', path: 'grades/{student}/support*, engagementMinutes', loaded: true, count: list(evidence).length, provenance: CASE_PROVENANCE.DIRECT }),
    misconceptionEvidence: sourceStatus({ label: 'Recovery and Recovery Practice question records', path: 'grades/{student}/misconceptionEvidence (via loadStudentCaseEvidence)', loaded: evidenceLoaded, count: evidenceLoaded ? list(caseEvidence.misconceptionEvidence).length : null, provenance: CASE_PROVENANCE.DIRECT, error: caseEvidenceError, note: recoveryTruncated ? RECOVERY_RECORDS_TRUNCATED : '' }),
    attemptEvents: sourceStatus({ label: 'Per-attempt events', path: 'grades/{student}/evidenceEvents (via loadStudentCaseEvidence)', loaded: evidenceLoaded, count: evidenceLoaded ? list(caseEvidence.attemptEvents).length : null, provenance: CASE_PROVENANCE.DIRECT, error: caseEvidenceError, note: evidenceLoaded && caseEvidence.truncated?.events ? 'More events exist than were loaded.' : '' }),
    practice: sourceStatus({ label: 'Practice Mode records', path: 'studentWorkspaceDrafts (practice only, via loadStudentCaseEvidence)', loaded: evidenceLoaded, count: evidenceLoaded ? Object.keys(caseEvidence.practice || {}).length : null, provenance: CASE_PROVENANCE.LEGACY }),
    receipts: sourceStatus({ label: 'Submission receipts', path: 'studentSubmissionReceipts (via loadStudentCaseEvidence)', loaded: evidenceLoaded, provenance: CASE_PROVENANCE.DIRECT }),
    overrideAudits: sourceStatus({ label: 'Teacher grade-change audits', path: 'grades/{student}/gradeOverrideAudits (via loadStudentCaseEvidence)', loaded: evidenceLoaded, count: evidenceLoaded ? list(caseEvidence.overrideAudits).length : null, provenance: CASE_PROVENANCE.STAFF }),
    extensionGrants: sourceStatus({ label: 'Attendance extension grants', path: 'grades/{student}/attendanceExtensionGrants', loaded: extensionGrants !== undefined, count: extensionGrants === undefined ? null : list(extensionGrants).length, provenance: CASE_PROVENANCE.DIRECT, note: 'One record per grant since the privacy release; earlier grants keep only the latest details.' }),
    attemptSignals: sourceStatus({ label: 'Work-pattern signals', path: 'grades/{student}/attemptSignals', loaded: attemptSignals !== undefined, count: attemptSignals === undefined ? null : list(attemptSignals).length, provenance: CASE_PROVENANCE.DIRECT }),
    sessionSummaries: sourceStatus({ label: 'Class-session summaries', path: 'studentSessionSummaries', loaded: sessionSummaries !== undefined, count: sessionSummaries === undefined ? null : list(sessionSummaries).length, provenance: CASE_PROVENANCE.LEGACY, note: 'Client-clock times; Practice Mode sessions are not flagged.' }),
    exportHistory: sourceStatus({ label: 'Grade export history', path: 'gradeTransferSnapshots (via listGradeTransferState)', loaded: exportSnapshots !== null, count: Array.isArray(exportSnapshots) ? exportSnapshots.length : null, provenance: CASE_PROVENANCE.DIRECT }),
    sisSnapshot: sourceStatus({ label: 'Official gradebook snapshot', path: sis?.meta.saved ? 'grades/{student}/sisGradebookSnapshots' : 'imported in this session', loaded: Boolean(sis), provenance: CASE_PROVENANCE.SIS }),
    conductRecords: sourceStatus({ label: globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksTracker() ? 'Conduct records' : 'Conduct records (Discipline Tracker)', path: 'disciplineIncidents (via loadStudentConductEvidence)', loaded: conduct.loaded, count: conduct.loaded ? conduct.total : null, provenance: CASE_PROVENANCE.STAFF, error: conduct.error, note: conduct.truncated.incidents ? CONDUCT_RECORDS_TRUNCATED : 'Undone taps are not records and are left out.' }),
    familyContacts: sourceStatus({ label: 'Family contacts (Parent Contacts)', path: 'parentContactLogs (via loadStudentConductEvidence)', loaded: conduct.loaded, count: conduct.loaded ? conduct.contacts.length : null, provenance: CASE_PROVENANCE.STAFF, error: conduct.error, note: conduct.truncated.contacts ? FAMILY_CONTACTS_TRUNCATED : 'Only the contacts you can read in Parent Contacts.' }),
  };

  // Work-pattern signals: counts of recorded facts, never a finding, and
  // never an input to a grade or to the narrative facts below.
  const workPatterns = buildWorkPatternSignals({
    signals: attemptSignals,
    signalsMeta: attemptSignalsMeta,
    questions: allQuestions,
    assignments: entries,
    // The case's window, as the support report bounds it: its two school days
    // in the school's zone, the last one to its end (supportEvidenceReport.js).
    // The report's meta carries the days, not the instants.
    fromMs: parseInstant(support.meta?.fromDateKey, { timeZone: SCHOOL_TIME_ZONE }),
    toMs: parseInstant(support.meta?.toDateKey, { endOfDay: true, timeZone: SCHOOL_TIME_ZONE }),
  });

  const timeline = buildCaseTimeline({
    nowMs: now,
    assignments: entries.map((entry) => ({
      row: entry.supportRow,
      questions: entry.questions,
      events: evidenceLoaded ? attemptEventsForAssignment(caseEvidence.attemptEvents, entry.assignmentId) : [],
      completion: entry.completion,
      gradeImpact: { items: entry.gradeItems },
    })),
    supportTimeline: support.timeline,
    overrideAudits: evidenceLoaded ? caseEvidence.overrideAudits : [],
    extraEntries: [...workPatternTimelineEntries(workPatterns), ...conductTimelineEntries(conduct)],
  });

  const model = {
    schemaVersion: CASE_REVIEW_SCHEMA_VERSION,
    meta: {
      ...support.meta,
      sisStudentIdOnFile: Boolean(clean(student?.sisStudentId)),
      evidenceLoaded,
    },
    summary: {
      snapshot,
      sections: sectionComparison.byCondition,
      trends,
    },
    assignments: entries,
    questions: allQuestions,
    attemptSummary,
    attemptSummaryByCondition,
    attemptSummaryText: {
      standard: describeAttemptSummary(attemptSummaryByCondition.standard),
      modified: attemptSummaryByCondition.modified.scored ? describeAttemptSummary(attemptSummaryByCondition.modified) : '',
    },
    skills,
    sectionComparison,
    sectionComparisonLines: describeSectionComparison(sectionComparison),
    errorPatterns,
    completion: { assignments: completionRows, summary: completionSummary },
    supportEvidence: {
      profile: support.profile,
      summary: support.summary,
      service: support.service,
      legend: EVIDENCE_LEGEND,
    },
    workPatterns,
    conduct,
    timeline,
    sis,
    tools: { calculatorAssignments },
    evidenceGaps: gaps,
    dataSources,
    legend: { provenance: CASE_PROVENANCE_LEGEND, support: EVIDENCE_LEGEND },
    limitations: [
      ...REPORT_LIMITATIONS,
      'Question records keep each question\'s latest state, not a log. Where MathMaster has no per-attempt record, earlier attempts are derived from that state and read "not correct"; their partial credit and times are not stored.',
      'Responses to earlier attempts are not stored anywhere. The Response Inspector shows the latest attempt only.',
      'Skills come from each question\'s own standards metadata. Questions without it are not assigned a skill, and no skill is taken from an assignment title.',
      'No error pattern is inferred from a wrong answer; only structured codes stored by MathMaster tools are reported.',
      'MathMaster keeps no general record of opening an assignment and no separate turn-in record; "opened" and "completed on" are taken from the records that exist and are labelled so.',
      'Practice Mode time is not recorded. Practice Mode activity times come from the student\'s device clock.',
      ...support.limitations.filter((line) => !REPORT_LIMITATIONS.includes(line)),
    ],
    generatedAtMs: now,
    windowDateKeys: { from: support.meta.fromDateKey, to: support.meta.toDateKey, todayKey: zonedDateKey(now, SCHOOL_TIME_ZONE) },
  };
  model.narrativeFacts = buildNarrativeFacts(model);
  model.attention = buildAttentionSummary(model, { nowValue: now });
  return model;
};

export default buildStudentCaseReview;
