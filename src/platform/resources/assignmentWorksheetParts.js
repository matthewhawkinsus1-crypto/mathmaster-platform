/*
 * THE PARTS OF A QUESTION, ON PAPER.
 *
 * A question answered in parts asks most of what it asks in its parts: each
 * box's label ("7(x − 1) = 7x − 7 has …") and the choices beside it. The sheet
 * printed only the words above them. Here is what the screen shows for each
 * part, in the screen's own order:
 *   - a choice's options in the screen's order, from the screen's own function
 *     (choiceOptions.js);
 *   - a label that names an earlier answer ("your slope"), as the screen words
 *     it before there is one (followThroughNames.mjs).
 * Never a key, a hint, a rationale or an example of an answer.
 *
 * A text drawn whole as mathematics on the screen carries its `format`; any
 * other is words, with its $…$ typeset (assignmentWorksheetPdf.js).
 */
import { choiceShowsMixedMath, labelHasDelimitedMath, resolveLabelFormat } from '../../labelFormat.js';
import { choiceOptionsForField, multiAnswerChoiceSeed } from '../interaction/choiceOptions.js';
import { withFollowThroughLabels } from '../../../functions/shared/followThroughNames.mjs';

const asArray = (value) => (Array.isArray(value) ? value : []);
const printed = (text, format) => (format ? { text, format } : { text });

const labelText = (field) => {
  const text = String(field.label || field.id).trim();
  if (!field.labelLatex && !field.labelFormat && labelHasDelimitedMath(text)) return printed(text);
  return printed(text, resolveLabelFormat(text, { latexFlag: field.labelLatex, explicitFormat: field.labelFormat }));
};

const choiceText = (option) => {
  const text = String(option ?? '');
  return printed(text, choiceShowsMixedMath(text) ? null : resolveLabelFormat(text));
};

// "a. Which inequality …", "(b) Which is larger?", "Part 2: …", "Step 3: …": its author marked the parts.
const MARKED_BY_AUTHOR = /^(?:\(?[a-z0-9]\)|[a-z0-9]\.|(?:part|step)\s+[a-z0-9]+\b)\s*\S/i;

const lettered = (options) => options.map((option, index) => ({ label: String.fromCharCode(65 + index), ...choiceText(option) }));

const answerFieldParts = (question) => {
  const fields = asArray(question.answerFields).filter((field) => field?.id);
  const labelled = withFollowThroughLabels(fields, {}, { latexOf: (field) => field.labelLatex === true || field.labelFormat === 'latex' });
  const marks = labelled.length > 1 && !labelled.some((field) => MARKED_BY_AUTHOR.test(String(field.label ?? '').trim()));
  return labelled.map((field, index) => {
    const options = choiceOptionsForField(fields[index], multiAnswerChoiceSeed(question, fields[index]));
    return { ...(marks ? { mark: `${String.fromCharCode(97 + index)}.` } : {}), label: labelText(field), ...(options ? { choices: lettered(options) } : {}) };
  });
};

/** `{ parts }`: each part as the student is asked it, `{ mark?, label: { text, format? }, choices? }`; `{}` for a question with none. */
export const printedParts = (question = {}) => {
  const parts = String(question?.type || question?.toolId || '') === 'multiAnswer' ? answerFieldParts(question) : [];
  return parts.length ? { parts } : {};
};
