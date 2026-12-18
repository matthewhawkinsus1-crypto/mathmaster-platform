/*
 * THE RESTROOM PASS'S START, FOR A STUDENT (build step 3). Fetched by the starter in
 * src/components/student/WorkAtAGlance.jsx only while RESTROOM_PASS_MAY_ASK is true, after Home has drawn; never
 * while it is false, as shipped.
 *
 * It asks the server once (restroomPassState) and fetches the card's chunk only when the answer is "on". An "off"
 * answer is kept for an hour on this device (design N14: about one call per person per hour), so a district with the
 * pass off costs one call an hour per student, and nothing is fetched. A district whose own switch is off does not
 * answer "off": its server refuses the call with `districtFeatureOff: 'restroomPass'` (functionsCommon.js
 * requireDistrictFeature). That refusal is kept the hour too. Any other failure keeps nothing: the next Home asks again.
 */
import { districtFeatureOffIn } from '../../services/districtFeatureRefusal.js';

// The real client (Firebase's callables and reads) is fetched here, with the start, unless one is given: the
// browser journeys and the node pins hand a stand-in with the same shape.
const realClient = async () => (await import('./restroomPassClient.js')).restroomPassClient;

export const OFF_KEPT_MS = 60 * 60 * 1000;
const OFF_KEY = 'mm.restroomPass.offUntil';

const offStillKept = (nowMs) => {
  try {
    return Number(window.sessionStorage.getItem(OFF_KEY)) > nowMs;
  } catch {
    return false;
  }
};
const keepOff = (nowMs) => {
  try {
    window.sessionStorage.setItem(OFF_KEY, String(nowMs + OFF_KEPT_MS));
  } catch {
    // Without storage the next Home asks again: one more call, never a wrong answer.
  }
};

/** { Card, client, answer } when the pass is on for this student; null otherwise (and on any failure). */
export const startRestroomPass = async ({ client: given = null, nowMs = Date.now() } = {}) => {
  if (offStillKept(nowMs)) return null;
  let client;
  let answer;
  try {
    client = given || await realClient();
    answer = await client.state();
  } catch (error) {
    // The district's own switch is off: the same as an "off" answer, kept the hour.
    if (districtFeatureOffIn(error) === 'restroomPass') keepOff(nowMs);
    return null;
  }
  if (answer?.on !== true) {
    keepOff(nowMs);
    return null;
  }
  const { default: Card } = await import('../../components/student/restroomPass/RestroomPassCard.jsx');
  return { Card, client, answer };
};
