/*
 * Shared grader for the `calculatorTechnique` registry tool: run by the tool
 * for its Learn-mode checklist, by QuestionEngine for the recorded verdict,
 * and by the server as the authority. See ../toolGraderDefinition.mjs.
 *
 * The item is graded by stages (docs/plans/2026-12-17-staar-calculator-
 * technique-trainings.md, 2.2): each stage of the technique the record shows
 * was done, recomputed here from the record (calculatorTechniques/). The
 * score is the weighted share of stages passed (equal unless the author set
 * weights, D4); the verdict is "every stage". A right number with no routine
 * earns only the answer stage.
 *
 * While CALCULATOR_TECHNIQUES is off, nothing is graded: every item answers
 * ungraded 'calculator-techniques-off'.
 */
import { calculatorTechniqueDeclaration } from '../declarations/calculatorTechnique.mjs';
import { bindToolGrader } from '../toolGraderDefinition.mjs';
import { gradedResult, ungradedResult } from '../gradingResult.mjs';
import { calculatorTechniquesOn } from '../../learningDesignSwitches.mjs';
import { stageWeight, techniqueOf } from '../../calculatorTechniques/catalog.mjs';

export const CALCULATOR_TECHNIQUES_OFF = 'calculator-techniques-off';

const gradeTechnique = (question, work) => {
  if (!calculatorTechniquesOn()) return ungradedResult(CALCULATOR_TECHNIQUES_OFF);
  const { spec, entry } = techniqueOf(question);
  if (!entry) return ungradedResult('unknown-calculator-technique');
  const item = entry.readItem(question);
  if (!item.ok) return ungradedResult('invalid-question', { detail: item.reason });
  const verdicts = entry.stagesFor(item, work);
  const parts = entry.stages.map((stage) => {
    const verdict = verdicts.find((entryVerdict) => entryVerdict.id === stage.id) || { passed: false, response: '' };
    return {
      id: stage.id,
      label: stage.label,
      isComplete: verdict.isComplete === undefined ? true : verdict.isComplete,
      isCorrect: verdict.passed === true,
      weight: stageWeight(spec, stage.id),
      response: verdict.response || '',
    };
  });
  return gradedResult({ parts });
};

/*
 * The bound grader, built on first use rather than at import (as its
 * declaration is): a build with the switch off never calls this, so it is
 * dropped whole from the graders' lazy chunk.
 */
let bound = null;
export const calculatorTechniqueGrader = () => {
  if (!bound) {
    bound = bindToolGrader(calculatorTechniqueDeclaration(), 'calculatorTechnique', {
      learn: gradeTechnique,
      show: gradeTechnique,
    });
  }
  return bound;
};
