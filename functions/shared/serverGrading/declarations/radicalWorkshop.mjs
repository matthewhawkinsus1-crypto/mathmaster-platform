/*
 * Grading declaration for the `radicalWorkshop` registry tool (Radical
 * Workshop: radical expressions and rational exponents, Algebra II).
 * docs/platform/RADICAL_EXPRESSIONS_TOOL.md.
 *
 *   simplify    factor the radicand (perfect nth power × leftover), then write
 *               outside ⁿ√inside in simplest form
 *   toExponent  rewrite c·ⁿ√(bᵐ) as c·b^(p/q)
 *   toRadical   rewrite c·b^(m/n) as c·ⁿ√(bᵐ) or c·(ⁿ√b)ᵐ
 *
 * Every view is a few typed slots checked against values recomputed from the
 * question's own radicand, base, index and power, which the server holds — so
 * every mode is server graded.
 *
 * Light by design: imported into the grading manifest. Never import grading
 * mathematics here — that belongs in ../tools/radicalWorkshop.mjs.
 */
import { ANY_ENTRY } from '../blankWork.mjs';
import { SHARED, declareTool } from '../toolGraderDefinition.mjs';

// The views RadicalWorkshop.jsx routes to by exact `mode` match; anything else
// renders Simplify. Kept here (and not imported from the model) so this file
// stays free of grading mathematics; radicalWorkshopModel.mjs's
// RADICAL_WORKSHOP_MODES is the same list (tests/tools/radicalWorkshopSharedGrading).
const ROUTED_VIEWS = Object.freeze(['simplify', 'toExponent', 'toRadical']);

export default declareTool({
  // Work shape v1 — every slot is the text the student typed ('' when blank):
  //   simplify    { perfect, leftover, outside, inside }
  //   toExponent  { coefficient, base, numerator, denominator }
  //   toRadical   { coefficient, index, base, power, placement: 'inside'|'outside'|'' }
  contractVersion: 1,
  blank: ANY_ENTRY,
  defaultMode: 'simplify',
  resolveMode: (question) => (ROUTED_VIEWS.includes(question?.mode) ? question.mode : 'simplify'),
  modes: {
    simplify: SHARED,
    toExponent: SHARED,
    toRadical: SHARED,
  },
});
