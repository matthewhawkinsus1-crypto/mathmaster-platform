// Worked solution review for responseFormats (contract: ../toolSolutionReview.js, textOnlyReview).
//
// Every mode's answer is a set of choices the question's own key names. The
// review states them in the student's words (each drop-down, box or row with
// the choice that completes it), then GRADES THE ANSWER IT STATES with the
// shared grader (functions/shared/serverGrading/tools/responseFormats.mjs): if
// the grader would not accept it, the review is null — never a guess. Null too
// for a question Pre-Flight would reject.
import responseFormatsGrader from '../../../../functions/shared/serverGrading/tools/responseFormats.mjs';
import {
  countWord,
  readResponseFormatsQuestion,
  responseFormatsKeyItems,
  responseFormatsKeyWork,
} from '../../../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';

export const implemented = true;

const STEPS = {
  multiselect: (model) => [
    `Check every option on its own: is it true for this question?`,
    `Exactly ${countWord(model.selectCount).toLowerCase()} options are true. Select those and no others.`,
  ],
  inlineChoice: () => [
    'Work the mathematics first, then read each sentence with your choice in place.',
    'Each drop-down is chosen on its own: the whole statement must be true.',
  ],
  tileBoxes: (model) => [
    'Work the mathematics first, then move one tile into each box.',
    model.reuse ? 'A tile may be used more than once.' : 'Each tile is used at most once, and not every tile is used.',
  ],
  matchTable: () => [
    'Decide each row on its own: test it against the column headings.',
    'Every row gets exactly one choice.',
  ],
};

export const buildResponseFormatsReview = (question = {}) => {
  const model = readResponseFormatsQuestion(question);
  if (model.errors.length) return null;
  const work = responseFormatsKeyWork(model);
  if (!work) return null;
  const result = responseFormatsGrader.grade(question, work);
  if (!result.graded || !result.isCorrect) return null;
  const items = responseFormatsKeyItems(model);
  const alternates = model.mode === 'tileBoxes' && model.acceptedPlacements.length
    ? 'Another arrangement that means the same thing is accepted too.'
    : null;
  return { title: 'Solution review', items, steps: STEPS[model.mode](model), why: alternates };
};
