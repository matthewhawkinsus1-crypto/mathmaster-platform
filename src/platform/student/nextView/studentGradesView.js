/*
 * WHAT THE NEW STUDENT VIEW'S GRADES DRAWS (docs/plans/
 * 2026-12-14-student-view-design.md, screens 06, 07, 08 and 10; the build's 2b).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 * Pure, and it computes NOTHING about a grade. Every number is a field of the
 * Grade Center entry (studentGradeCenterModel.js), a Recovery opportunity
 * (studentRecoveryDiscovery.js) or a way to raise the grade
 * (waysToRaiseModel.js); this only says which words or number go in a cell.
 *
 * A HELD SCORE HAS NO NUMBER. While a teacher holds the grade (feedback not
 * released, a Test not released, a Recovery waiting for the teacher) the
 * entry's status is Pending Grade. Then no cell of that assignment draws a
 * score, not even a section that marked itself, and the row says who holds it.
 */
import { SECTION_GRADE_KEYS } from '../../teacher/gradeEvidence.js';
import { GRADE_STATUS } from '../studentGradeCenterModel.js';
import { STUDENT_SECTION_LABEL } from '../studentWords.js';

export const GRADES_TAB = Object.freeze({ ALL: 'all', RAISE: 'raise', MISSING: 'missing', TEAMS: 'teams', PASSES: 'passes', PAST: 'past' });
export const HELD_BY_TEACHER = 'Held by your teacher';
/** How many ways the side panel lists before "See all". */
export const RAISE_SHOWN = 4;

export const gradeIsHeld = (entry) => entry?.status === GRADE_STATUS.PENDING_GRADE;

/** The assignment's grade: `{ kind: 'held' | 'none' | 'score', text }`. */
export const gradeCellFor = (entry) => {
  if (gradeIsHeld(entry)) return { kind: 'held', text: HELD_BY_TEACHER };
  if (entry?.displayGrade === null || entry?.displayGrade === undefined) return { kind: 'none', text: '—' };
  return { kind: 'score', text: `${entry.displayGrade}%` };
};

/**
 * One cell per section, in the lesson's order: `kind` is 'absent' (the
 * assignment has no such section), 'excused' (a Practice Pass), 'held',
 * 'none' (nothing answered: words, never a 0) or 'score'.
 */
export const sectionCellsFor = (entry) => SECTION_GRADE_KEYS.map((key) => {
  const split = entry?.sections?.[key] || null;
  const total = Number(split?.total) || 0;
  const label = STUDENT_SECTION_LABEL[key];
  if (!(total > 0)) return { key, label, kind: 'absent', text: '', share: null, answered: null };
  const share = split.excused !== true && Number(entry.sectionShares?.[key]?.possibleWeight) > 0 && Number.isFinite(Number(entry.sectionShares[key].sharePercent))
    ? `${entry.sectionShares[key].sharePercent}%` : null;
  if (split.excused === true) return { key, label, kind: 'excused', text: '✓ Pass', share, answered: null };
  const answered = `${Number(split.attempted) || 0} of ${total}`;
  if (gradeIsHeld(entry)) return { key, label, kind: 'held', text: HELD_BY_TEACHER, share, answered };
  if (!(Number(split.attempted) > 0)) return { key, label, kind: 'none', text: '—', share, answered };
  return { key, label, kind: 'score', text: `${split.score}%`, share, answered };
});

const RECOVERY_CHIP = Object.freeze({
  unlocked: () => ({ icon: '↻', text: 'Recovery ready', tone: 'recovery' }),
  inProgress: () => ({ icon: '↻', text: 'Recovery started', tone: 'recovery' }),
  available: (item) => ({
    icon: '🔒',
    text: Number(item.masteryRequired) > 0 ? `Recovery ${Number(item.masteryCorrect) || 0} of ${item.masteryRequired}` : 'Recovery to unlock',
    tone: 'recovery',
  }),
});
const STATUS_CHIP = Object.freeze({
  [GRADE_STATUS.GRADED]: { icon: '✓', tone: 'good' },
  [GRADE_STATUS.COMPLETED]: { icon: '✓', tone: 'good' },
  [GRADE_STATUS.IN_PROGRESS]: { icon: '▸', tone: 'doing' },
  [GRADE_STATUS.LATE]: { icon: '▸', tone: 'late' },
  [GRADE_STATUS.MISSING]: { icon: '✕', tone: 'missing' },
  [GRADE_STATUS.EXCUSED]: { icon: '✓', tone: 'quiet' },
});

/**
 * The one chip a row carries: late answers its teacher has still to decide on, where nothing is recorded (`late`,
 * lateAnswerWords.js); then held; then a Late Pass open on it; then a Recovery it can act on; else the model's own status words.
 */
export const statusChipFor = (entry, recoveries = [], window = null, late = null) => {
  if (late?.headline) return { icon: '◷', text: late.headline, tone: 'doing' };
  if (gradeIsHeld(entry)) return { icon: '…', text: entry.statusLabel, tone: 'doing' };
  if (window) return { icon: '⏰', text: `Late Pass · ${window.left}`, tone: 'pass' };
  const recovery = recoveries.find((item) => RECOVERY_CHIP[item.phase] || RECOVERY_CHIP[item.state]);
  if (recovery) return (RECOVERY_CHIP[recovery.phase] || RECOVERY_CHIP[recovery.state])(recovery);
  return { icon: '—', tone: 'quiet', ...STATUS_CHIP[entry.status], text: entry.statusLabel };
};

/** The open Recoveries of one assignment. */
export const recoveriesFor = (opportunities, assignmentId) => (Array.isArray(opportunities) ? opportunities : []).filter((item) => item?.assignmentId === assignmentId);

// WAY_KIND's values (waysToRaiseModel.js), written out: that model is in App's own first-load file, and importing it here
// split it into a file of its own. tests/platform/newStudentViewGrades.test.mjs holds the two equal.
export const WAY_WORDS = Object.freeze({
  missing: 'Missing',
  lateWindow: 'Late work is open',
  testCycle: 'Corrections or retest',
  recovery: 'Recovery',
  practicePass: 'Practice Pass',
});

/**
 * The ways to raise the grade (buildWaysToRaise, in its order), each with the
 * open Recovery it stands for when the frame holds one. `null`: not known yet.
 */
export const raiseRowsFor = (ways, opportunities) => (Array.isArray(ways) ? ways.map((way) => {
  const opportunity = way.kind === 'recovery'
    ? recoveriesFor(opportunities, way.assignmentId).find((item) => item.section === way.section) || null
    : null;
  return { way, opportunity, heading: way.title, short: opportunity?.headline || WAY_WORDS[way.kind] || '' };
}) : null);

export const missingEntries = (entries) => (entries || []).filter((entry) => entry.status === GRADE_STATUS.MISSING);
