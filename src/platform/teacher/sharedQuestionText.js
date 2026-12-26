/*
 * A QUESTION'S TEXT, WHERE EVERY STUDENT WAS SHOWN THE SAME ONE.
 *
 * The teacher's copy of a question can be a pattern: a Question Family deals
 * each student a version, a question can carry variants for the next try, and
 * a prompt can hold blanks ("{{a}}x + {{b}}") the version fills. For those the
 * stored text is not what this student read, so there is none to show here.
 */
import { isFamilyBackedQuestion } from '../../../functions/shared/questionFamilySlot.mjs';

export const sharedQuestionText = (question) => {
  const prompt = typeof question?.prompt === 'string' ? question.prompt.trim() : '';
  if (!prompt || prompt.includes('{{') || isFamilyBackedQuestion(question)) return '';
  return Array.isArray(question.variants) && question.variants.length ? '' : prompt;
};
