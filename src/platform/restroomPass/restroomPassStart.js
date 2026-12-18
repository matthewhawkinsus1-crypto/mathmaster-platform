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
// R-CLOSE (build step 4): the classes the server answers nothing for were checked and had nobody out; kept the hour.
const TEACHER_CLOSING_KEY = 'mm.restroomPass.teacherClosingCheckedUntil';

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
    // The rules let a sign-in read the pass only in its own district (build step 4): with no district on the sign-in,
    // nothing is asked or read, and the card stays off.
    if (!await client.callerDistrict()) return null;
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
 * refusal; the strip's chunk is fetched only when the answer names a class with the pass on, (R-CLOSE) one of the
 * teacher's other classes still has a student out, or (T1) one of the teacher's classes may be turned on.
 * { Strip, client, answer } then; null otherwise (and on any failure).
 */
const loadTeacherStrip = async () => (await import('../../components/teacher/restroomPass/RestroomPassStrip.jsx')).default;

export const startRestroomPassForTeacher = async ({ client: given = null, nowMs = Date.now(), classIds = [], loadStrip = loadTeacherStrip } = {}) => {
  if (offStillKept(nowMs, TEACHER_OFF_KEY)) return null;
  let client;
  let answer;
  try {
    client = given || await realClient();
    answer = await client.state();
  } catch (error) {
    // The district's own switch off: the server answers nothing, but a student may still be out (R-CLOSE).
    if (districtFeatureOffIn(error) !== 'restroomPass') return null;
    answer = { on: false, classes: [] };
  }
  const onClasses = answer?.on === true && Array.isArray(answer.classes) ? answer.classes : [];
  // T1 (the owner's yes of 2026-12-18): with no class on, the strip is still drawn, quietly, when one of the teacher's
  // own classes may be turned on, so the teacher can reach its settings. Nothing else is drawn then.
  const mayTurnOn = Array.isArray(answer?.classStates) && answer.classStates.some((state) => state?.mayTurnOn === true);
  // R-CLOSE: the teacher's other classes (the district's switch off, or a class turned off), each read once for a
  // student still out; nothing found is kept the hour, so this is one query per class at most.
  const others = [...new Set(classIds)].filter((classId) => classId && !onClasses.includes(classId));
  // The rules let the teacher read the pass only in the sign-in's own district. With none, no strip at all, as the
  // student's card: an empty strip would say "Nobody is out" while it can read nothing (the lead's ruling).
  const district = others.length || onClasses.length || mayTurnOn ? await client.callerDistrict() : '';
  if ((others.length || onClasses.length || mayTurnOn) && !district) return null;
  let closingClasses = [];
  if (district && others.length && !offStillKept(nowMs, TEACHER_CLOSING_KEY)) {
    const found = await Promise.all(others.map((classId) => client.readOpenRequests(classId, district).then(
      (open) => (open.some((entry) => entry.status === 'out' || entry.status === 'backClaimed') ? classId : null),
      () => null,
    )));
    closingClasses = found.filter(Boolean);
    if (!closingClasses.length) keepOff(nowMs, TEACHER_CLOSING_KEY);
  }
  if (!onClasses.length && !closingClasses.length && !mayTurnOn) {
    keepOff(nowMs, TEACHER_OFF_KEY);
    return null;
  }
  const Strip = await loadStrip();
  return { Strip, client, answer: { ...answer, classes: onClasses }, closingClasses, district };
};
