/*
 * PRE-FLIGHT: A DATA QUESTION THAT ASKS FOR A MODEL SAYS WHICH ONE IS RIGHT
 * (DATA-MODEL-IS-NAMED, owner decision Q238).
 *
 * "Which model fits best?", and a prediction made from that model, are marked
 * by `expectedModel`. With none written, the closest fit was right, and that is
 * nearly always a quadratic: a curve fits at least as closely as a line, so a
 * student who chose the line of best fit was marked wrong. The author is asked
 * to name it before the assignment is published.
 *
 * Only Pre-Flight asks. It stops a new assignment, and a question being added
 * or changed. Anything else already saved gets a warning: its name may not be
 * addable (an assignment with student work takes only repairs to its answer
 * boxes), and a repair to one question must not be refused for another. Marking
 * is unchanged, so nothing already with students is marked again.
 *
 * A mode that fits one family (`linearFitPrediction`) has already named it, and
 * a line fit, a correlation or an association is not marked by a family.
 */
import {
  FORCED_FIT_MODELS,
  dataModelingRequiredParts,
  resolveDataModelingMode,
} from '../../../functions/shared/toolMath/dataModeling/dataModelingPlan.mjs';

const FAMILIES = ['linear', 'quadratic', 'exponential', 'squareRoot'];
const asArray = (value) => (Array.isArray(value) ? value : []);
const isDataModeling = (question) => question?.type === 'dataModelingLab' || question?.toolId === 'dataModelingLab';

/** Is this question marked by a model family that nobody named? */
export const dataModelIsUnnamed = (question) => {
  if (!isDataModeling(question)) return false;
  const mode = resolveDataModelingMode(question);
  if (mode === 'lineFit' || FORCED_FIT_MODELS[mode] || FAMILIES.includes(question.expectedModel)) return false;
  return dataModelingRequiredParts(mode, question).some((part) => part === 'modelChoice' || part === 'prediction');
};

/**
 * The questions an edit has to name a model for: the ones it adds, and the ones
 * it changes unless the assignment is live. Both lists as they are stored.
 */
export const questionsThatMustNameTheirModel = (saved = [], edited = [], { live = false } = {}) => {
  const before = new Map(asArray(saved).map((question) => [question?.questionId, JSON.stringify(question)]));
  return asArray(edited)
    .filter((question) => !before.has(question?.questionId) || (!live && before.get(question.questionId) !== JSON.stringify(question)))
    .map((question) => question?.questionId);
};

/** `required`: true for every question, or the ids of those that must have a name. */
export const auditAssignmentDataModelNames = (questions = [], { deliveredOnly = true, required = false } = {}) => {
  const result = { errors: [], warnings: [] };
  asArray(questions).forEach((question, index) => {
    if (deliveredOnly && question?.teacherExcluded === true) return;
    if (!dataModelIsUnnamed(question)) return;
    const stops = required === true || asArray(required).includes(question.questionId);
    result[stops ? 'errors' : 'warnings'].push(`Question ${index + 1} asks students to use a model for the data, but does not say which model is right. Add \`expectedModel\`: "linear", "quadratic", "exponential" or "squareRoot". Without it, the closest fit is marked right, and that is almost always a quadratic.`);
  });
  return result;
};

export default auditAssignmentDataModelNames;
