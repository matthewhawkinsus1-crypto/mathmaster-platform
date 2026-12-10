/*
 * "YOUR DISTRICT DOES NOT HAVE THIS", AS THE SERVER SAYS IT.
 *
 * A callable behind a district's feature switch refuses with
 * failed-precondition and the details `{ districtFeatureOff: '<switch>' }`
 * (functions/functionsCommon.js requireDistrictFeature). That is not a
 * failure to report to a student or a teacher: the thing simply is not part
 * of their district's MathMaster, and the screen draws without it.
 *
 * The answer comes from the server, so the browser needs no copy of the
 * district's switches to act on it, and a student's first load carries
 * nothing for it: this module is imported only by services that are fetched
 * later.
 */

/** The switch a refusal is about, or null when the error is anything else. */
export const districtFeatureOffIn = (error) => {
  const feature = error?.details?.districtFeatureOff;
  return typeof feature === 'string' && feature ? feature : null;
};

/**
 * For `.catch(...)` on a callable: `nothing` when the district does not have
 * the feature, and the same error thrown on for anything else.
 */
export const nothingWhenDistrictHasNone = (nothing = null) => (error) => {
  if (districtFeatureOffIn(error)) return nothing;
  throw error;
};
