/*
 * Shared grader for the `responseFormats` registry tool — run by the browser
 * tool for feedback, by QuestionEngine for the recorded verdict, and by the
 * server as the authority. See ../toolGraderDefinition.mjs for the contract.
 *
 * THE RULES (docs/platform/RESPONSE_FORMATS_TOOL.md, "Grading"):
 *   - every mode compares ids the student chose with the ids the key names;
 *   - STAAR scores a partly completed answer as not complete: fewer (or, in
 *     multiselect, more) choices than asked is incomplete, wrong, score 0,
 *     whatever the partial-credit rule;
 *   - a complete answer is right when every part is right (score 1);
 *   - `partialCredit: "none"` (the default) scores any other complete answer
 *     0; `"perPart"` scores it the share of its parts that are right (in
 *     multiselect, the share of the selections that are correct);
 *   - each part's recorded credit follows the same rule
 *     (responseFormatsRecordedParts): the attempt policy keeps the larger of
 *     the score and the parts' credit, so all-or-nothing parts carry 0 credit
 *     until the whole answer is right.
 * A question Pre-Flight would reject is not graded ('invalid-question'), and
 * malformed work is read as no answer, never as an exception.
 */
import declaration from '../declarations/responseFormats.mjs';
import { bindToolGrader } from '../toolGraderDefinition.mjs';
import { gradedResult, ungradedResult } from '../gradingResult.mjs';
import {
  readResponseFormatsQuestion,
  responseFormatsRecordedParts,
  responseFormatsScore,
  scoreResponseFormats,
} from '../../toolMath/responseFormats/responseFormatsModel.mjs';

const gradeMode = (question, work) => {
  const model = readResponseFormatsQuestion(question);
  if (model.errors.length) return ungradedResult('invalid-question', { detail: model.errors.slice(0, 3).join(' ') });
  const verdict = scoreResponseFormats(model, work);
  return gradedResult({
    isComplete: verdict.isComplete,
    isCorrect: verdict.allCorrect,
    score: responseFormatsScore(model, verdict),
    parts: responseFormatsRecordedParts(model, verdict),
  });
};

export default bindToolGrader(declaration, 'responseFormats', {
  multiselect: gradeMode,
  inlineChoice: gradeMode,
  tileBoxes: gradeMode,
  matchTable: gradeMode,
});
