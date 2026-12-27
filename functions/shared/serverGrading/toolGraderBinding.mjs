/*
 * A TOOL'S DECLARATION AND ITS GRADE FUNCTIONS, BOUND INTO ONE GRADER.
 *
 * Apart from toolGraderDefinition.mjs because a declaration loads with the
 * student and teacher Homes and a grader only with the work it marks.
 */
import { GRADING_AUTHORITY } from './gradingAuthority.mjs';
import { toolWorkIsBlank } from './blankRules.mjs';
import { gradedResult, ungradedResult } from './gradingResult.mjs';
import { toolModeSupport } from './toolGraderDefinition.mjs';

const text = (value) => String(value ?? '');

/**
 * Bind per-mode grade functions to a tool declaration.
 */
export const bindToolGrader = (declaration, toolId, modeGraders = {}) => {
  if (!declaration || declaration.kind !== 'tool') throw new Error(`bindToolGrader(${toolId}): not a tool declaration.`);
  /*
   * DRIFT FAILS CLOSED FOR THIS ONE TOOL — IT DOES NOT THROW.
   *
   * A declaration that promises a shared grader the code does not supply (or
   * the reverse) must never ship: tests/platform/serverGradingCoverageGate
   * fails on any `problems` here. But if one ever did, throwing at import
   * would take down the whole registry — every ordinary question's server
   * grading with it. Instead the drifted tool refuses to grade
   * ('grader-declaration-drift') and its submissions keep the bounded legacy
   * path, while every other surface is unaffected.
   */
  const problems = [];
  Object.entries(declaration.modes).forEach(([mode, entry]) => {
    const hasGrader = typeof modeGraders[mode] === 'function';
    if (entry.authority === GRADING_AUTHORITY.SHARED_SERVER && !hasGrader) {
      problems.push(`Tool grader ${toolId}: mode "${mode}" is declared shared-server but has no grade function.`);
    }
    if (entry.authority !== GRADING_AUTHORITY.SHARED_SERVER && hasGrader) {
      problems.push(`Tool grader ${toolId}: mode "${mode}" is ${entry.authority} but supplies a grade function.`);
    }
  });
  Object.keys(modeGraders).forEach((mode) => {
    if (!declaration.modes[mode]) problems.push(`Tool grader ${toolId}: grades undeclared mode "${mode}".`);
  });

  const grade = (question = {}, work = null) => {
    if (problems.length) return ungradedResult('grader-declaration-drift', { detail: problems.join(' ') });
    const check = toolModeSupport(declaration, question);
    if (!check.supported) return ungradedResult(check.reason, { mode: check.mode });
    if (work === null || work === undefined || typeof work !== 'object' || Array.isArray(work)) {
      return ungradedResult('empty-response', { mode: check.mode });
    }
    let result;
    try {
      result = modeGraders[check.mode](question, work);
    } catch (error) {
      // A malformed or tampered response must never crash ingestion. It is
      // simply not gradable, and the reason says which tool refused it.
      return ungradedResult('malformed-response', { mode: check.mode, detail: text(error?.message).slice(0, 200) });
    }
    if (!result || typeof result !== 'object') return ungradedResult('grader-returned-nothing', { mode: check.mode });
    if (result.graded === false) return { ...ungradedResult(result.reason || 'ungraded'), ...result, mode: check.mode };
    const normalized = result.graded === true && Array.isArray(result.parts) ? result : gradedResult(result);
    // Untouched work is never finished work, so a deadline does not submit it
    // (a graph's parameters open filled in, and read as complete). Work that
    // is right as it stands is an answer, whatever it holds.
    // `untouched` is a grader's own word for it, where knowing takes the
    // question's mathematics (a data lab's starting line).
    const { untouched = false, ...verdict } = normalized;
    const blank = !verdict.isCorrect && (untouched === true || toolWorkIsBlank(toolId, declaration, question, work));
    return { ...verdict, ...(blank ? { blank: true, isComplete: false } : {}), graded: true, reason: null, mode: check.mode };
  };

  return Object.freeze({
    toolId,
    contractVersion: declaration.contractVersion,
    declaration,
    modeGraders: Object.freeze({ ...modeGraders }),
    problems: Object.freeze(problems),
    support: (question) => (problems.length
      ? { supported: false, reason: 'grader-declaration-drift', mode: null }
      : toolModeSupport(declaration, question)),
    grade,
  });
};
