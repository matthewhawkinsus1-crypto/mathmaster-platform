/*
 * The example a tool shows above an answer box, which is left empty
 * (EMPTY-BOX-IS-EMPTY). A sample inside the box looked like an answer already
 * typed, and Polynomial Workshop's was the answer to its own first question.
 *
 * `isAnswer(example)` asks the box's own grader. An example it would mark
 * right is passed over; when they all are, none is shown.
 */
export const toolBoxExample = (examples = [], isAnswer = () => false) => examples.find((example) => {
  try {
    return isAnswer(example) !== true;
  } catch {
    // A box whose key cannot be read here marks nothing right.
    return true;
  }
}) || '';

/** Would this grader mark `work` right in its part `id`? `grade` is gradeToolCheck, bound to the question. */
export const partIsRight = (grade, id, work) => grade(work).parts.some((part) => part.id === id && part.isCorrect === true);
