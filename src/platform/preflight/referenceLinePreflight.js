/*
 * A PARALLEL OR PERPENDICULAR GRAPHING QUESTION THAT PRINTS ITS SLOPE — a
 * Pre-Flight WARNING, never a block (the Thanksgiving packets, "A graphing
 * question that gives a point and a slope prints the answer").
 *
 * A point-slope graphing question (graphing2, mode pointSlope) is graded on
 * its `point` and `slope`, and the tool's task line says so: "Graph the line
 * through (1, −3) with slope 2." When the prompt asks for the line parallel or
 * perpendicular to a given one, finding that slope is the question, and the
 * task line has answered it. `referenceLine: { m, b, relation }` names the
 * given line instead: the tool draws it and asks for the line through the
 * point that is parallel or perpendicular to it, never printing the slope
 * (graphingMath.mjs referenceLineOf; documented in
 * docs/assignments/AUTHORING_LEARNING_SUPPORTS.md).
 *
 * This lists every such question with no `referenceLine`, unless its prompt
 * already states the slope it grades ("so its slope is −1/2"), where the task
 * line tells the student nothing new. A `referenceLine` that does not agree
 * with the slope is refused elsewhere (toolSchemas.js, referenceLineProblem).
 *
 * ADVISORY, like hintAnswerPreflight.js: shown in its own Pre-Flight panel,
 * never a readiness diagnostic, and printed by validate:authoring-v5.
 */
import { graphingModeOf } from '../../../functions/shared/toolMath/graphing2/graphingMath.mjs';

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const asArray = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const questionLabel = (question, index) => `Question ${index + 1}${clean(question?.questionId) ? ` (${clean(question.questionId)})` : ''}`;

const RELATION = /\b(parallel|perpendicular)\b/i;

// The value of a number as a prompt writes it: −1/2, 0.5, 3.
const valueOf = (raw) => {
  const match = /^([-−]?)\s*(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?$/.exec(clean(raw));
  if (!match) return null;
  const size = Number(match[2]) / (match[3] === undefined ? 1 : Number(match[3]));
  return Number.isFinite(size) ? (match[1] ? -size : size) : null;
};
// "its slope is −1/2", "slope = 2", "a slope of 3": the prompt already gives it.
const promptStatesSlope = (prompt, slope) => [...clean(prompt).matchAll(/\bslope\s*(?:is|of|=|:)?\s*([-−]?\s*\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?)/gi)]
  .some((match) => {
    const value = valueOf(match[1]);
    return value !== null && Math.abs(value - slope) < 1e-9;
  });

const isGraphingLine = (question) => [clean(question?.type), clean(question?.toolId)].includes('graphing2');

export const auditAssignmentReferenceLines = (questions = [], { deliveredOnly = true } = {}) => {
  const warnings = [];
  asArray(questions).forEach((question, index) => {
    if (!isObject(question) || (deliveredOnly && question.teacherExcluded === true)) return;
    if (!isGraphingLine(question) || graphingModeOf(question) !== 'pointSlope') return;
    if (question.referenceLine !== undefined && question.referenceLine !== null) return;
    const prompt = [question.prompt, question.stem].map(clean).filter(Boolean).join(' ');
    const relation = RELATION.exec(prompt)?.[1]?.toLowerCase();
    if (!relation) return;
    const slope = Number(question.slope);
    if (Number.isFinite(slope) && promptStatesSlope(prompt, slope)) return;
    const point = Array.isArray(question.point) && question.point.length === 2 ? `(${question.point.map((value) => String(value).replace(/^-/, '−')).join(', ')})` : 'the point';
    const shownSlope = Number.isFinite(slope) ? String(question.slope).replace(/^-/, '−') : 'its slope';
    warnings.push(`${questionLabel(question, index)} asks for a ${relation} line but has no referenceLine, so the graphing tool's task line reads “Graph the line through ${point} with slope ${shownSlope}.”: the slope the student is asked to find. Add "referenceLine": { "m": …, "b": …, "relation": "${relation}" } with the given line y = mx + b, and the tool draws that line and asks for the ${relation} line through the point instead.`);
  });
  return { warnings };
};

export default auditAssignmentReferenceLines;
