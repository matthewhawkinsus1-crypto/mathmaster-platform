/*
 * CASE REVIEW EXPORTS — THE UNDERLYING FACTUAL DATA, AND THE PRINT OUTLINE.
 *
 *   assignments CSV   one row per assignment instance: dates, condition, status,
 *                     every grade contribution and its export state
 *   questions CSV     one row per question: section, standards, attempts,
 *                     outcome, provenance of the attempt sequence (no response
 *                     text and no answer key — the model never holds them)
 *   conduct CSV       the Discipline Tracker's records and the family contacts
 *                     in the window, teacher-written words labelled as such
 *   facts CSV         the narrative facts with provenance and sources
 *   JSON              the whole model, plus the teacher-entered next steps
 *                     labelled as teacher-authored
 *
 * Every CSV cell goes through PR #401's formula-neutralising `csvCell`.
 */
import { csvCell } from '../supportEvidence/supportEvidenceReport.js';
import { CASE_PROVENANCE_LABEL } from './caseProvenance.js';
import { attemptsAreUnlimited } from '../../../functions/shared/activityPolicies.mjs';

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? '').trim();
const iso = (ms) => (Number.isFinite(ms) ? new Date(ms).toISOString() : '');
// An assignment with unlimited attempts prints the word, never its very large
// maximum; every other row keeps the number it always had.
const attemptLimitCell = (count) => (attemptsAreUnlimited(count) ? 'unlimited' : count);
const csv = (header, rows) => `${[header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;

export const PRINT_SECTIONS = Object.freeze([
  { key: 'overview', title: '1. Student, course and date range' },
  { key: 'academic', title: '2. Academic overview' },
  { key: 'grades', title: '3. Assignment and grade evidence' },
  { key: 'sections', title: '4. Section performance' },
  { key: 'dol', title: '5. DOL compared with instructional work' },
  { key: 'skills', title: '6. Skill evidence' },
  { key: 'attempts', title: '7. Attempts and retries' },
  { key: 'completion', title: '8. Completion and engagement' },
  { key: 'supports', title: '9. Relevant support evidence (Student Support Evidence)' },
  { key: 'gaps', title: '10. Evidence gaps' },
  { key: 'facts', title: '11. Facts available for teacher narrative' },
  { key: 'nextSteps', title: '12. Teacher-entered next steps' },
  // Added with the teacher signals (SHOWING_THE_PROCESS.md, section 7): last,
  // so the twelve sections of the original brief keep their numbers.
  { key: 'signals', title: '13. Work-pattern signals (not conclusive)' },
  // Added with the Discipline Tracker: last, for the same reason.
  { key: 'conduct', title: '14. Conduct records and family contact' },
]);

export const TEACHER_AUTHORED_LABEL = 'Teacher-authored — written by the teacher, not generated evidence.';

/**
 * A grade contribution as text. An unanswered section reads as what it is —
 * "Not started" while it is open, "0 (no answers)" once it has closed — and
 * never as a bare 0 that looks like wrong answers.
 */
export const gradeItemLabel = (item) => {
  if (!item) return '';
  if (item.excused || item.state === 'excused') return 'Excused';
  if (item.state === 'not-started') return 'Not started';
  if (item.state === 'no-answers-closed') return item.grade === null ? 'No answers' : `${item.grade} (no answers)`;
  if (item.grade === null) return '';
  if (item.state === 'partial-open') return `${item.grade} so far`;
  return String(item.grade);
};

export const caseAssignmentsCsv = (model) => {
  const header = [
    'Assignment', 'Assignment ID', 'Type', 'Category / weight', 'Assigned', 'Class due', 'Individualized due', 'Final cutoff for this student',
    'Completed on (last answer)', 'Status', 'Completed after due', 'Condition', 'MathMaster grade contribution', 'Warm-Up', 'Classwork', 'Practice', 'DOL',
    'Points (question weight)', 'Attempts', 'Export status', 'Changed since export', 'Practice Pass', 'Teacher overrides',
    // "15 of 20" when a reduced-item-count accommodation removed items (fewer
    // items, same rigor); empty otherwise.
    'Required items',
    'Attendance extension: days marked absent', 'Attendance extension: class meetings added',
  ];
  const sectionGrade = (row, key) => gradeItemLabel(list(row.gradeItems).find((entry) => entry.key === key));
  return csv(header, list(model?.assignments).map((row) => [
    row.title, row.instanceId, row.type, row.category, iso(row.releaseAtMs), iso(row.classDueAtMs), iso(row.individualizedDueAtMs), iso(row.finalAtMs),
    iso(row.completedAtMs), row.statusLabel, row.completedLate ? 'yes' : '', row.condition?.value === 'modified' ? 'Modified' : 'Standard',
    row.score ?? '', sectionGrade(row, 'warmup'), sectionGrade(row, 'classwork'), sectionGrade(row, 'practice'), sectionGrade(row, 'dol'),
    row.points ? `${row.points.earned} / ${row.points.possible}` : '', row.attempts, row.exportSummary, row.changedSinceExport ? 'yes' : '',
    row.credits?.practicePass ? 'yes' : '', (row.credits?.assignmentOverride ? 1 : 0) + (row.credits?.questionOverrides || 0),
    row.requiredItems ? `${row.requiredItems.required} of ${row.requiredItems.of}` : '',
    list(row.attendanceExtension?.absenceDates).join('; '), row.attendanceExtension?.meetingsGranted ?? '',
  ]));
};

export const caseQuestionsCsv = (model) => {
  const header = [
    'Assignment', 'Assignment ID', 'Section', 'Section question', 'Question ID', 'Type', 'Standards', 'Standards source', 'Condition',
    'Max attempts', 'Attempts used', 'Attempt 1', 'Attempt 2', 'Attempt 3', 'Later attempts', 'Attempt record', 'Outcome', 'Final credit',
    'Graded credit (after overrides / Recovery)', 'First attempt correct', 'Returned on a later visit', 'Last answer', 'Last answer time source', 'Tools on last attempt',
  ];
  return csv(header, list(model?.questions).map((row) => {
    const attempt = (index) => row.attempts[index]?.result || '';
    return [
      row.title, row.assignmentId, row.sectionLabel, row.sectionNumber, row.questionId || '', row.questionType, list(row.standards?.primary).join('; '),
      row.standardsSource || '', row.condition === 'modified' ? 'Modified' : 'Standard', attemptLimitCell(row.maxAttempts), row.totalAttempts, attempt(0), attempt(1), attempt(2),
      row.attempts.slice(3).map((entry) => entry.result).join('; '), row.attemptsSource, row.outcomeLabel, row.finalCredit ?? '', row.gradedCredit ?? '',
      row.firstAttemptCorrect === null ? '' : (row.firstAttemptCorrect ? 'yes' : 'no'),
      row.repeatedReturn === null ? 'not determinable' : (row.repeatedReturn ? 'yes' : 'no'),
      iso(row.lastAttemptAtMs), CASE_PROVENANCE_LABEL[row.lastAttemptTimeProvenance] || '', list(row.lastAttemptSupports).join('; '),
    ];
  }));
};

/**
 * One row per recorded work-pattern signal: what, when, where, its context
 * and its review. Facts only, and the first column says so on every row.
 */
export const caseSignalsCsv = (model) => csv(
  [
    'Not conclusive', 'Signal', 'Recorded at', 'Assignment', 'Assignment ID', 'Section', 'Question', 'Part', 'Attempt', 'What was recorded',
    'During class time', 'Supports in effect', 'Question outcome', 'Reviewed', 'Reviewed by', 'Reviewed at', 'Teacher note (teacher-authored: the teacher\'s own words, not a recorded fact)',
  ],
  list(model?.workPatterns?.entries).map((entry) => [
    model.workPatterns.notConclusive, entry.title, iso(entry.recordedAtMs), entry.assignmentTitle, entry.assignmentId, entry.sectionLabel, entry.questionLabel,
    entry.partIndex === null ? '' : entry.partIndex + 1, /try (\d+)/.exec(entry.where)?.[1] || 1, entry.facts,
    entry.duringClass === null ? 'not known' : (entry.duringClass ? 'yes' : 'no'),
    entry.supportIds === null ? 'not recorded' : entry.supportIds.join('; '),
    entry.outcomeLabel, entry.reviewed ? 'yes' : 'no', entry.reviewedBy, entry.reviewed ? iso(entry.reviewedAtMs) : '', entry.reviewNote,
  ]),
);

/**
 * The conduct section: one row per conduct record, then one per family
 * contact. Staff-documented records as they were recorded; the teacher's own
 * words are labelled as theirs.
 */
export const caseConductCsv = (model) => csv(
  [
    'Record', 'School day', 'Recorded at', 'What', 'Class', 'District form', 'Contact method',
    'Outcome (teacher-authored)', 'Follow-up', 'Notes (teacher-authored: the teacher\'s own words, not a recorded fact)', 'How known',
  ],
  [
    ...list(model?.conduct?.incidents).map((row) => [
      'Conduct record', row.dateKey, iso(row.atMs), row.label, row.classLabel, row.formLabel, '', '', '', '', CASE_PROVENANCE_LABEL[row.provenance] || '',
    ]),
    ...list(model?.conduct?.contacts).map((row) => [
      'Family contact', row.dateKey, iso(row.atMs), row.categoryLabel, '', '', row.methodLabel, row.outcome,
      row.followUpDate ? `${row.followUpDate} (${row.followUpCompleted ? 'completed' : 'open'})` : '', row.notes, CASE_PROVENANCE_LABEL[row.provenance] || '',
    ]),
  ],
);

export const caseFactsCsv = (model) => csv(
  ['Fact', 'Category', 'How known', 'Sources', 'Limitation'],
  list(model?.narrativeFacts).map((fact) => [
    fact.text, fact.category, fact.provenanceLabel, list(fact.sources).map((source) => [source.label, source.path].filter(Boolean).join(' — ')).join('; '), fact.limitation,
  ]),
);

/** The whole model, with the teacher's own next steps kept apart and labelled. */
export const caseReviewJson = (model, { nextSteps = '' } = {}) => JSON.stringify({
  ...model,
  teacherEnteredNextSteps: clean(nextSteps) ? { text: clean(nextSteps), label: TEACHER_AUTHORED_LABEL } : null,
}, null, 2);

export const caseReviewFileName = (model, kind, extension) => {
  const safe = (value) => clean(value).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'case';
  return `MathMaster-case-review_${safe(model?.meta?.studentId)}_${safe(model?.meta?.fromDateKey)}_to_${safe(model?.meta?.toDateKey)}${kind ? `_${safe(kind)}` : ''}.${extension}`;
};

export default caseReviewJson;
