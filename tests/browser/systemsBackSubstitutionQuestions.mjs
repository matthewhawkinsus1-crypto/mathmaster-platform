/*
 * The questions the back-substitution driver mounts, built by the family
 * itself (buildFamilyQuestion), so the workspace receives exactly the fields
 * a delivered instance carries. Shared by the browser harness and the driver.
 *
 * The authored slot is the Honors substitution lesson's exit ticket,
 * teacher-import-jsons/algebra1-module3/T2_L2_Solving_Systems_by_Substitution_Honors.json
 * (m3t2l2h-dol-1): systems.algebraic2x2, one solution, fraction form,
 * substitution, verification required.
 */
import { algebraicSystemFamily } from '../../functions/shared/questionFamiliesSystemsAlgebraic.mjs';
import { buildFamilyQuestion, evaluateFamilyCandidate } from '../../functions/shared/questionFamilyEngine.mjs';
import { resolveFamilyConstraints } from '../../functions/shared/questionFamilyContract.mjs';

const DOL_SLOT = Object.freeze({
  questionId: 'm3t2l2h-dol-1',
  studentActions: ['solveSystem'],
  prompt: 'Solve the system {{system}} by substitution. Keep the solution exact, and check it in both equations.',
  questionFamily: { id: 'systems.algebraic2x2', constraints: { solutionCase: 'one', solutionForm: 'fraction' } },
  method: 'substitution',
  requireVerification: true,
});

const instanceQuestion = (slot, params) => {
  const constraints = resolveFamilyConstraints(algebraicSystemFamily, slot.questionFamily.constraints).values;
  const candidate = evaluateFamilyCandidate(algebraicSystemFamily, constraints, { case: 'one', ...params });
  if (!candidate.valid) throw new Error(`not an instance of ${algebraicSystemFamily.id}: ${candidate.issues.join(', ')}`);
  return buildFamilyQuestion({ family: algebraicSystemFamily, instance: candidate.instance, constraintValues: constraints, authored: slot });
};

export const SYSTEMS_BACK_SUBSTITUTION_QUESTIONS = Object.freeze([
  // x − 5y = 0, −3x − y = 20: (−25/4, −5/4), the reported exit ticket.
  instanceQuestion(DOL_SLOT, { a1: 1, b1: -5, a2: -3, b2: -1, x0: '-25/4', y0: '-5/4' }),
]);
