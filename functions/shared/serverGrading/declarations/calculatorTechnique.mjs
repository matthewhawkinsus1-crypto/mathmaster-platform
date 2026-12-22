/*
 * Grading declaration for the `calculatorTechnique` registry tool
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md).
 *
 * Two modes, both marked by the shared grader on the server from the
 * technique record inside the tool's work (../tools/calculatorTechnique.mjs):
 *
 *   learn   the checklist ticks as each stage is done and a coach names the
 *           next step; a stage done with the coach earns full credit (D9)
 *   show    the checklist names the routine and does not tick
 *
 * While the switch is off (functions/shared/learningDesignSwitches.mjs) the
 * grader refuses every technique item ('calculator-techniques-off'), so the
 * server holds the work for the teacher instead of crediting it.
 *
 * Light by design: no grading mathematics here.
 */
import { SHARED, declareTool } from '../toolGraderDefinition.mjs';

export const resolveCalculatorTechniqueMode = (question) => (
  question?.calculatorTechnique?.mode === 'show' ? 'show' : 'learn'
);

/*
 * Built on first use, not at import: a build with the switch off never calls this, so the
 * minifier drops it whole and the build is byte for byte what it was without the tool.
 */
let built = null;
export const calculatorTechniqueDeclaration = () => {
  if (!built) {
    built = declareTool({
      // Work shape v1: { answer, techniqueRecord } (calculatorTechniques/techniqueRecord.mjs).
      contractVersion: 1,
      // What the calculator did. The typed answer is the answer.
      blank: { ignore: ['techniqueRecord'] },
      defaultMode: 'learn',
      resolveMode: resolveCalculatorTechniqueMode,
      modes: {
        learn: SHARED,
        show: SHARED,
      },
    });
  }
  return built;
};
