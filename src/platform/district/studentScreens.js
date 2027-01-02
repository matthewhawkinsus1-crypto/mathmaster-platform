/*
 * WHICH TOOLS A STUDENT OF ANOTHER DISTRICT IS SHOWN, asked as they sign in (SCREENS_FOLLOW_DISTRICT, off as shipped:
 * AuthProvider's use is folded away; gap 18 of docs/plans/2026-12-26-demo-district-rehearsal.md).
 *
 * The question never holds a student up: after SCREENS_WAIT_MS, or with no answer, they go in with every connected tool
 * hidden. That is the safe side, for a district that lacks a tool must not be told of it. The server guards the tools
 * whatever is shown. A student of the current district is never asked about.
 */
export const SCREENS_WAIT_MS = 5000;

/** Every switch of a district, off (a test holds the list equal to DISTRICT_FEATURE_IDS); the words are a new district's own. */
const withoutTools = () => ({
  features: {
    gradebookSync: false,
    studentGradebookView: false,
    attendanceMirror: false,
    failureNotices: false,
    familyMessaging: false,
    disciplineTracker: false,
    lmsSync: false,
    aiAssist: false,
    recommendations: false,
    studentGoals: false,
  },
  gradebook: { name: '' },
  settings: { termName: 'marking period', passingScore: 70 },
});

/** The student's list: what `ask` (the sign-in's question to the server) answers in time, or every tool hidden. Never throws. */
export const studentScreens = async (ask, waitMs = SCREENS_WAIT_MS) => {
  let timer;
  const late = new Promise((resolve) => { timer = setTimeout(resolve, waitMs, null); });
  const answer = await Promise.race([Promise.resolve().then(ask).catch(() => null), late]);
  clearTimeout(timer);
  return answer?.screens || withoutTools();
};
