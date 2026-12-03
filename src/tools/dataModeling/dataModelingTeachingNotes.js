import { FIT_PREDICTION_MODELS, FORCED_FIT_MODELS } from './dataModelingPlan.js';

/*
 * THE LAB'S TEACHING NOTES ARE HINT RUNGS, NOT TEXT ON THE WORK SURFACE
 * (owner request, 2026-12-03).
 *
 * Five paragraphs stood under the controls of every practice item: how to read
 * r, what a residual plot should look like, how to choose a model, what
 * interpolation means. They are notes, not controls, and a student on a phone
 * scrolled through about 400 words to do the work. Each is now a rung at the
 * end of the mode's hint ladder where that ladder did not already say it, and
 * gone where it did:
 *
 *   - the two r notes ("A large |r| describes strength of linear association.
 *     It does not, by itself, prove causation." and "Interpret r by its sign
 *     (direction) and magnitude (strength).") are what the full, association
 *     and correlation ladders already say, so they are not repeated;
 *   - the residual note is what full and lineFit already say; it is added to
 *     the regression modes, which draw the residual plot and did not;
 *   - the model note is what modelCompare already says; it is added to full;
 *   - the interpolation note is what prediction already says; it is added to
 *     full and to the regression modes that classify a prediction.
 *
 * THEY KEEP THE GATE THE PARAGRAPHS HAD. Each answers a part the lab grades,
 * so the paragraphs were shown only where the method is not withheld
 * (`teachingNotes`: hints on AND verdicts not withheld; W6-4 review N3). The
 * hint ladder alone follows the hint permission, which is wider: an activity
 * can withhold verdicts with hints on. So the notes join the ladder only with
 * `teachingNotes`, and a host that withholds the method never receives them.
 *
 * React-free so the rule is tested in node.
 */
export const RESIDUAL_NOTE = 'A good residual plot should look randomly scattered around 0 rather than forming a clear curve or pattern.';
export const MODEL_CHOICE_NOTE = 'Pick the model with the smaller residual error and a shape that makes sense for what the data describes. A model that fits these points slightly better but predicts something impossible is the wrong choice.';
export const PREDICTION_NOTE = 'Interpolation predicts inside the observed x-range. Extrapolation goes beyond the data and should be treated more cautiously.';

/**
 * A mode's hint rungs with the teaching notes its panels used to carry.
 * `mode` is the question's mode as authored (a mode the lab does not recognise
 * draws no panel, so it gains no note);
 * `classifiesPrediction` is whether the lab asks "This prediction is…".
 */
export const withTeachingNotes = (rungs, mode, { teachingNotes = false, classifiesPrediction = false } = {}) => {
  const ladder = Array.isArray(rungs) ? rungs : [];
  if (!teachingNotes) return ladder;
  const full = mode === 'full';
  return [
    ...ladder,
    ...(FORCED_FIT_MODELS[mode] ? [RESIDUAL_NOTE] : []),
    ...(full ? [MODEL_CHOICE_NOTE] : []),
    ...(full || (FIT_PREDICTION_MODELS[mode] && classifiesPrediction) ? [PREDICTION_NOTE] : []),
  ];
};
