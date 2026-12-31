import { canGenerateDistinctVariants } from '../../../functions/shared/questionVariability.mjs';
import { generateQuestion } from '../../problemGenerator.js';
import { prepareQuestionForRuntimeRouting } from '../algebra/algebraWorkspaceRoute.js';
import { normalizeContextualQuestion } from '../context/wordProblemLayer.js';
import { lastBeatOf } from '../supports/workedExample/movingPlan.js';
import { NO_EXAMPLE_SECTION_ROLES, assignmentProblemKeys, workedExampleFor } from '../supports/workedExample/examplePlayer.js';
import { primaryStandardOf } from '../supports/workedExample/exampleSkill.js';

/*
 * THE MOVING EXAMPLE A NOTE CARD CAN PLAY (NOTES_WATCH_IT; docs/plans/
 * 2026-12-22-guided-notes-design.md, section 3, Card 2).
 *
 * A card names one of the lesson's questions, and what plays is that question's
 * own worked example: a problem like it, never an item on the assignment
 * (examplePlayer.js holds that). Pre-Flight and the student's card both ask
 * here, so a teacher is offered exactly what the student will see. Loaded on
 * demand by both: no page loads it first.
 */
// Not the generated example the question itself opens with first (variant 0), so a student who watches here meets other
// numbers there. An example the lesson wrote itself is the same in both places: there is only the one.
const NOTE_SEED = 7;

const isQuestion = (value) => Boolean(value) && typeof value === 'object';

/** The example for a stored question, marked as played on a note, or null. */
export const noteExampleFor = (stored, { questions = [], lessonSupports = null } = {}) => {
  // Each student meets such a question with numbers of their own. A card's example cannot be checked against them all, so it has none.
  if (!isQuestion(stored) || NO_EXAMPLE_SECTION_ROLES.includes(stored.activityRole) || canGenerateDistinctVariants(stored)) return null;
  try {
    const question = normalizeContextualQuestion(generateQuestion(prepareQuestionForRuntimeRouting(stored, {}), 0, null, null, null));
    const example = workedExampleFor(question, { seed: NOTE_SEED, lessonSupports, sectionRole: stored.activityRole, assignmentProblems: assignmentProblemKeys(questions) });
    return example ? { ...example, onNote: true } : null;
  } catch {
    return null;
  }
};

/** Whether anything in an example moves. */
export const exampleMoves = (example) => Boolean(example?.steps?.some((step) => lastBeatOf(step?.board?.stage) > 0));

/** The Classwork and Practice questions of a lesson whose example moves: what Pre-Flight offers a card. */
export const noteExampleChoices = (lesson) => {
  const placed = (lesson?.sections || []).flatMap((section) => (section.questions || []).map((question, index) => ({
    question: { ...question, activityRole: section.role }, number: index + 1,
  })));
  const questions = placed.map((entry) => entry.question);
  return placed.flatMap(({ question, number }) => {
    if (!question.questionId || !['classwork', 'practice'].includes(question.activityRole)) return [];
    const example = noteExampleFor(question, { questions, lessonSupports: lesson.lessonSupports || null });
    if (!exampleMoves(example)) return [];
    return [{
      id: question.questionId,
      place: `${question.activityRole === 'classwork' ? 'Classwork' : 'Practice'} question ${number}`,
      plays: example.prompt,
      standard: primaryStandardOf(question),
    }];
  });
};

/** The picks that are still on offer, in place; '' for one that is not. */
export const keptPicks = (watch, choices) => watch.map((id) => (choices.some((choice) => choice.id === id) ? id : ''));

/**
 * The question to offer first for a card made from a question's tip: that
 * question when its own example moves, else the first on the same standard.
 * '' where neither: the teacher may still pick one.
 */
export const noteExampleForTip = (question, choices) => {
  if (!isQuestion(question)) return '';
  const standard = primaryStandardOf(question);
  return (choices.find((choice) => choice.id === question.questionId) || choices.find((choice) => standard && choice.standard === standard))?.id || '';
};
