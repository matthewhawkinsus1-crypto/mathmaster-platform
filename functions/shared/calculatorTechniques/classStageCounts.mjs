/*
 * HOW A CLASS DID ON EACH STAGE OF A CALCULATOR TECHNIQUE
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md, section 10
 * item 5). The counting behind listClassTechniqueStages, kept pure so it is
 * tested without Firestore.
 *
 * For every technique item of one assignment it counts, across the class's
 * grades documents, the students whose stored attempt passed each stage and
 * those whose attempt did not. Only an attempt the SERVER graded is counted
 * (gradedBy 'server'): a stage verdict is the server's recomputation from the
 * calculator's state, never the browser's claim. An attempt a teacher has
 * overridden is still counted as the server graded it, and the override is
 * counted beside it, so the teacher sees both.
 *
 * Nothing about a student is returned: no id, no name, no answer. Only counts.
 * A technique item is not recovered from a draft (slice 2 is not built), so a
 * draft never appears here.
 *
 * Pure.
 */
import { isCalculatorTechniqueItem } from '../learningDesignSwitches.mjs';
import { techniqueOf } from './catalog.mjs';

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);

/** The same test as functions/index.js questionWasAttempted. */
export const recordWasAttempted = (record) => {
  if (!isObject(record)) return false;
  if (Number(record.totalAttempts || record.attemptCount || 0) > 0) return true;
  if (record.status === 'correct' || record.status === 'expired') return true;
  const partial = Number(record.bestPartialCredit ?? record.partialCredit ?? 0);
  return Number.isFinite(partial) && partial > 0;
};

const recordAt = (tracker, index) => (isObject(tracker) ? (tracker[String(index)] ?? tracker[index] ?? null) : null);

/**
 * questions: the assignment's runtime questions, in order.
 * gradeDocs: the class's grades documents (each joined to its detail), as data.
 *
 * Returns { items: [{ questionIndex, number, techniqueId, catalogNumber, label,
 *   mode, attempted, notServerGraded, overridden, allStagesPassed,
 *   stages: [{ id, label, passed, notPassed }] }], students }.
 */
export function classTechniqueStageCounts({ assignmentId, questions = [], gradeDocs = [] } = {}) {
  const items = [];
  let number = 0;
  list(questions).forEach((question, questionIndex) => {
    if (question?.teacherExcluded === true) return;
    number += 1;
    if (!isCalculatorTechniqueItem(question)) return;
    const { entry, mode } = techniqueOf(question);
    if (!entry) return;
    const stages = entry.stages.map((stage) => ({ id: stage.id, label: stage.label, passed: 0, notPassed: 0 }));
    const item = {
      questionIndex,
      number,
      techniqueId: entry.id,
      catalogNumber: entry.catalogNumber,
      label: entry.label,
      mode,
      attempted: 0,
      notServerGraded: 0,
      overridden: 0,
      allStagesPassed: 0,
      stages,
    };
    for (const gradeData of list(gradeDocs)) {
      const record = recordAt(gradeData?.gradesByAssignment?.[assignmentId], questionIndex);
      if (!recordWasAttempted(record)) continue;
      if (record.gradedBy !== 'server') {
        item.notServerGraded += 1;
        continue;
      }
      item.attempted += 1;
      if (isObject(recordAt(gradeData?.teacherGradeOverridesByAssignment?.[assignmentId], questionIndex))) item.overridden += 1;
      const parts = list(record.partGrades);
      let every = true;
      for (const stage of stages) {
        const part = parts.find((candidate) => String(candidate?.id) === stage.id);
        if (part?.isCorrect === true) stage.passed += 1;
        else {
          stage.notPassed += 1;
          every = false;
        }
      }
      if (every) item.allStagesPassed += 1;
    }
    items.push(item);
  });
  return { items, students: list(gradeDocs).length };
}
