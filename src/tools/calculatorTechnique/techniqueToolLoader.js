/*
 * The calculator technique tool's loader, kept out of toolRegistry.js.
 *
 * toolRegistry.js calls this only when the calculator technique switch is on
 * (functions/shared/learningDesignSwitches.mjs). While it is off, the build
 * folds the call away, and the registry's own text names exactly the tools it
 * mounts, which is what the gates that read that text expect. With the switch
 * on, tests/platform/calculatorTechniqueRegistration.test.mjs checks this loader
 * the way those gates check the others: draft persistence declared, the shared
 * grader imported by the component, live work reported.
 */
export const calculatorTechniqueLoaders = () => ({
  calculatorTechnique: () => import('./CalculatorTechnique.jsx'),
});
