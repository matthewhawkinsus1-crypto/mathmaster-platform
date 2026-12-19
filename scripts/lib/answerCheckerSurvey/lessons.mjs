// THE LESSONS, AS A STUDENT IS GIVEN THEM, AND THE TWO VERDICTS ON A TYPED BOX.
//
// The same reading as scripts/lib/gradingParityAudit (realItems.mjs and
// audit.mjs typedBoxesOf / screenVerdict / serverVerdict), written here with
// static imports only, so that this survey loads nothing by a computed name
// (tests/platform/operatorToolsOneOpener.test.mjs). Read only.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseAssignmentBlueprintText } from '../../../src/assignmentBlueprint.js';
import { resolveFamilyPreviewInstance } from '../../../functions/shared/questionFamilyInstance.mjs';
import { serverResponseGradingSupport } from '../../../functions/shared/serverGrading/gradingSupport.mjs';
import { gradeMultiAnswerResponse, gradeTableResponse, normalizeOrdinaryResponse } from '../../../functions/shared/ordinaryResponseGrading.mjs';
import { answerCandidatesForField, isChoiceAnswerField } from '../../../functions/shared/answerUtils.mjs';
import * as followThrough from '../../../functions/shared/followThrough.mjs';
import { gradeServerResponse } from '../../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { typedEntryNotice } from '../../../functions/shared/typedEntryGuard.mjs';
import { formatProblemForResponse } from '../../../src/platform/interaction/answerShapeGuard.js';
import '../../../functions/shared/formSpecificFieldGrading.mjs';

export { deliveredQuestionForGrading } from '../../../functions/shared/serverGrading/deliveredQuestion.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const text = (value) => String(value ?? '');
const plain = (value) => JSON.parse(JSON.stringify(value));
const scalar = (value) => typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value));

export const lessonFiles = () => {
  const files = [];
  const walk = (directory) => {
    for (const name of readdirSync(directory).sort()) {
      const full = path.join(directory, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.json')) files.push(full);
    }
  };
  walk(path.join(ROOT, 'teacher-import-jsons'));
  return files;
};

/** Every gradable lesson question; a Question Family slot drawn on `seats` preview seats. */
export const realLessonItems = ({ seats = 2 } = {}) => {
  const items = [];
  const failures = [];
  for (const file of lessonFiles()) {
    const lesson = path.relative(ROOT, file);
    let questions;
    try {
      ({ questions } = parseAssignmentBlueprintText(readFileSync(file, 'utf8')));
    } catch (error) {
      failures.push({ lesson, error: String(error?.message || error) });
      continue;
    }
    for (const authored of questions) {
      const base = { lesson, section: authored.sectionId || '', questionId: String(authored.questionId || '') };
      const instances = authored.questionFamily
        ? Array.from({ length: seats }, (_, seat) => ({ seat, resolved: resolveFamilyPreviewInstance(authored, { index: seat }) }))
        : [{ seat: null, resolved: { question: authored } }];
      const seen = new Set();
      for (const { seat, resolved } of instances) {
        if (!resolved?.question) { failures.push({ ...base, seat, error: resolved?.error || 'no instance' }); continue; }
        const question = plain(resolved.question);
        const identity = JSON.stringify(question.answerFields || question.table || question.prompt || '');
        if (seen.has(identity)) continue;
        seen.add(identity);
        const support = serverResponseGradingSupport(question);
        items.push({ id: `${lesson}#${base.section}/${base.questionId}${seat === null ? '' : `@${seat}`}`, ...base, seat, question, surface: support.surfaceId || question.type });
      }
    }
  }
  return { items, failures };
};

/** The typed boxes of an item, each with its own key and the other boxes' keys. */
export const typedBoxesOf = (question) => {
  if (question.type === 'multiAnswer') {
    const fields = (question.answerFields || []).filter((field) => field?.id);
    const keyed = Object.fromEntries(fields.map((field) => [field.id, text(field.answer)]));
    return fields
      .filter((field) => !isChoiceAnswerField(field) && scalar(field.answer) && text(field.answer).trim() !== '' && !/\{\{/.test(text(field.answer)))
      .map((field) => ({ id: field.id, field, key: keyed[field.id], accepted: (Array.isArray(field.acceptedAnswers) ? field.acceptedAnswers : []).filter(scalar).map(text), others: keyed }));
  }
  if (question.type === 'table') {
    const answers = question.table?.answers || {};
    const others = { ...Object.fromEntries((question.table?.blanks || []).map((key) => [key, '0'])), ...Object.fromEntries(Object.entries(answers).map(([key, value]) => [key, text(value)])) };
    return Object.entries(answers).filter(([, value]) => scalar(value) && text(value).trim()).map(([id, value]) => ({
      id, field: { id, answer: value, inputProfile: /[A-Za-z]/.test(text(value)) ? 'expression' : 'number' }, key: text(value), accepted: [], others,
    }));
  }
  return [];
};

const partVerdict = (result, id) => result?.parts?.find((part) => text(part.id) === text(id));

/** The screen: its grader's verdict, or why the box will not submit. */
export const screenVerdict = (question, box, value) => {
  const answers = { ...box.others, [box.id]: value };
  if (question.type === 'table') {
    const table = { answers: question.table?.answers || {}, blanks: (question.table?.blanks || []).map(String) };
    const graded = gradeTableResponse({ table }, answers);
    const notice = typedEntryNotice(value);
    const part = partVerdict(graded, box.id);
    return { graded, verdict: notice ? 'refused' : !text(value).trim() ? 'incomplete' : part?.isCorrect === true ? 'right' : 'wrong', why: notice ? 'entry' : null };
  }
  const graded = gradeMultiAnswerResponse(question, answers, { followThrough });
  const field = box.field;
  const format = formatProblemForResponse(field, value);
  const entry = typedEntryNotice(value, { words: field.type === 'text' || field.inputMode === 'text', keys: answerCandidatesForField(field) });
  const part = partVerdict(graded, box.id);
  let verdict;
  if (format || entry) verdict = 'refused';
  else if (!text(value).trim() || part?.isComplete === false) verdict = 'incomplete';
  else verdict = part?.isCorrect === true ? 'right' : 'wrong';
  return { graded, verdict, why: format ? `format: ${format}` : entry ? `entry: ${entry.split('.')[0]}` : null };
};

/** The server: gradeServerResponse on the bytes the screen sends. */
export const serverVerdict = (question, screen, box) => {
  const response = plain(normalizeOrdinaryResponse({ question, answerState: { parts: screen.graded.parts } }));
  const result = gradeServerResponse({ question, response });
  if (!result.graded) return { verdict: `ungraded:${result.reason}` };
  return { verdict: partVerdict(result, box.id)?.isCorrect === true ? 'right' : 'wrong' };
};
