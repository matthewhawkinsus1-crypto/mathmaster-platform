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
// The teacher's own (build step 4): a device shared by a teacher and a student keeps each answer apart.
const TEACHER_OFF_KEY = 'mm.restroomPass.teacherOffUntil';

const offStillKept = (nowMs, key = OFF_KEY) => {
  try {
    return Number(window.sessionStorage.getItem(key)) > nowMs;
  } catch {
    return false;
  }
};
const keepOff = (nowMs, key = OFF_KEY) => {
  try {
    window.sessionStorage.setItem(key, String(nowMs + OFF_KEPT_MS));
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

/**
 * The teacher's start (build step 4), fetched by the starter in src/app/teacher/DistrictConnectorBridges.jsx only while
 * RESTROOM_PASS_TEACHER_MAY_ASK is true. The same question, the same hour kept for "off" and for the district's own switch-off
 * refusal; the strip's chunk is fetched only when the answer names a class with the pass on.
 * { Strip, client, answer } then; null otherwise (and on any failure).
 */
export const startRestroomPassForTeacher = async ({ client: given = null, nowMs = Date.now() } = {}) => {
  if (offStillKept(nowMs, TEACHER_OFF_KEY)) return null;
  let client;
  let answer;
  try {
    client = given || await realClient();
    answer = await client.state();
  } catch (error) {
    if (districtFeatureOffIn(error) === 'restroomPass') keepOff(nowMs, TEACHER_OFF_KEY);
    return null;
  }
  if (answer?.on !== true || !Array.isArray(answer.classes) || !answer.classes.length) {
    keepOff(nowMs, TEACHER_OFF_KEY);
    return null;
  }
  const { default: Strip } = await import('../../components/teacher/restroomPass/RestroomPassStrip.jsx');
  return { Strip, client, answer };
};
