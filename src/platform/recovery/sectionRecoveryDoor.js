/*
 * A CLOSED WARM-UP OR EXIT TICKET IS THE WAY INTO ITS SECOND TRY.
 *
 * Inside an assignment a closed Warm-Up or exit ticket was a dead end: its
 * tab read "Closed", pressing it said the section had closed, and the second
 * try a student could earn for it was a screen away — on Home, in the list,
 * or on the result page — or, on a phone, nowhere in the assignment at all
 * (the header that carries the Recovery notice is hidden there). A student
 * working in Practice had to back out to find it.
 *
 * This says what the closed section's own tab does instead, from one open
 * Recovery (a buildStudentRecoverySummary entry, so from the server's own
 * decision — functions/shared/sectionRecoveryService.mjs):
 *
 *   start      mastery shown: the tab starts the second try (the server
 *              re-checks and builds it — startSectionRecovery)
 *   continue   started: the tab opens it where the student left off
 *   practice   still locked: the tab says exactly what unlocks it — the bar,
 *              where the student stands, and which practice counts — and
 *              leads to that practice
 *
 * NOTHING IS UNLOCKED HERE. The kind follows the summary's canStart and
 * canContinue, and every number is the shared mastery result's. The only
 * arithmetic is the one line a student asks for, "how many more questions":
 * the larger of the answers still missing from the window and the right
 * answers still missing from the bar. It is said as "at least", because a
 * miss that is still inside the recent window can ask for more.
 *
 * Words only: no clock, no Firestore. It loads with the Recovery decisions
 * (studentRecoveryDiscovery.js), after Home.
 */

export const SECTION_DOOR = Object.freeze({
  START: 'start',
  CONTINUE: 'continue',
  PRACTICE: 'practice',
});

const count = (value) => Math.max(0, Math.floor(Number(value) || 0));
const plural = (n, one, many = `${one}s`) => (n === 1 ? one : many);

/**
 * Where a locked Recovery stands, from the shared mastery numbers:
 * `correct` right of the `considered` most recent practice questions, against
 * `required` of the last `window`; `atLeast` more practice questions to answer
 * before it can unlock.
 */
export const describeUnlockProgress = ({ masteryCorrect, masteryRequired, masteryWindow, practiceRemaining } = {}) => {
  const required = count(masteryRequired);
  const window = Math.max(required, count(masteryWindow));
  const correct = Math.min(count(masteryCorrect), window);
  const considered = Math.max(correct, window - Math.min(window, count(practiceRemaining)));
  const atLeast = Math.max(window - considered, required - correct, 0);
  return { correct, considered, required, window, atLeast };
};

const standingSentence = ({ correct, considered }) => (considered
  ? `So far you have ${correct} right of your last ${considered}.`
  : 'You have not answered any yet.');

/**
 * What a closed section's tab does about its Recovery.
 *
 * @param {object} input
 * @param {string} input.label        "Warm-Up Recovery" / "Exit ticket Recovery"
 * @param {string} input.sectionName  mid-sentence: "Warm-Up" / "exit ticket"
 * @param {boolean} input.canStart    the summary's (the server's) answer
 * @param {boolean} input.canContinue
 * @param {object} [input.practice]   describeAssignmentPractice's account
 * @param {string} [input.practiceHint] which practice counts, in a sentence
 * @returns {{ kind: string, direct: boolean, short: string, chip: string,
 *   tabHint: string, optionLabel: string, title: string, summary: string,
 *   lines: string[], progress: object|null, until: string|null,
 *   actionLabel: string, practiceQuestions: object[] }}
 *   `direct`: the tab opens the second try at once (start, continue). `short`
 *   is the few words under the section's name on its tab, `chip` the phone's
 *   status chip (which names the Recovery itself), `tabHint` what a screen
 *   reader hears the tab will do, `optionLabel` its line in the question list,
 *   `summary` the one sentence a small place has room for (a phone's panel).
 */
export const describeSectionRecoveryDoor = ({
  label = 'Recovery',
  sectionName = 'section',
  canStart = false,
  canContinue = false,
  masteryCorrect = 0,
  masteryRequired = 0,
  masteryWindow = 0,
  practiceRemaining = 0,
  originalClosedLabel = null,
  endsAtLabel = null,
  note = null,
  practice = null,
  practiceHint = '',
} = {}) => {
  const until = endsAtLabel ? `Open until ${endsAtLabel}` : null;
  if (canContinue) {
    const line = note || `Your second try at the ${sectionName} is started. Pick up where you left off and submit it before it closes.`;
    return {
      kind: SECTION_DOOR.CONTINUE,
      direct: true,
      short: 'Recovery started',
      chip: `${label} started`,
      tabHint: 'Press to continue your second try.',
      optionLabel: `Continue ${label}`,
      title: `${label} is started`,
      summary: line,
      lines: [line],
      progress: null,
      until,
      actionLabel: `Continue ${label}`,
      practiceQuestions: [],
    };
  }
  if (canStart) {
    const line = `Your practice unlocked a second try at the ${sectionName}, with new questions. It can only raise your score.`;
    return {
      kind: SECTION_DOOR.START,
      direct: true,
      short: 'Recovery ready',
      chip: `${label} ready`,
      tabHint: 'Press to start your second try.',
      optionLabel: `Start ${label}`,
      title: `${label} is unlocked`,
      summary: line,
      lines: [line],
      progress: null,
      until,
      actionLabel: `Start ${label}`,
      practiceQuestions: [],
    };
  }
  const progress = describeUnlockProgress({ masteryCorrect, masteryRequired, masteryWindow, practiceRemaining });
  // Enough right answers and still locked: a skill the section assessed is
  // not among them yet (practiceMastery.mjs, coverage).
  const skillMissing = progress.atLeast === 0;
  const standing = skillMissing ? 'more practice' : `${progress.correct} of ${progress.required}`;
  const bar = `Get ${progress.required} of your last ${progress.window} practice questions right on your own to unlock it. ${skillMissing
    ? `You have enough right answers, but not on every skill from your ${sectionName} yet. The “Practice for …” questions give you the one that is missing.`
    : `${standingSentence(progress)} That is at least ${progress.atLeast} more practice ${plural(progress.atLeast, 'question')} to answer.`}`;
  return {
    kind: SECTION_DOOR.PRACTICE,
    direct: false,
    short: `Recovery · ${standing}`,
    chip: `${label} · ${standing}${skillMissing ? '' : ' right'}`,
    tabHint: 'Press to see what unlocks a second try.',
    optionLabel: `Unlock ${label} (${standing}${skillMissing ? '' : ' right'})`,
    title: `Unlock ${label}`,
    summary: bar,
    lines: [
      `${originalClosedLabel || `Your ${sectionName} has closed.`} You can earn a second try with new questions.`,
      bar,
      practiceHint,
    ].filter(Boolean),
    progress,
    until,
    // The Recovery's own practice: new questions, always counted.
    actionLabel: `Practice for ${label}`,
    // This assignment's own Practice questions that count and are still to
    // answer, as the student numbers them. The open assignment leads to the
    // first one its Practice section will take now.
    practiceQuestions: (Array.isArray(practice?.openQuestions) ? practice.openQuestions : [])
      .filter((question) => Number.isInteger(question?.storageIndex))
      .map((question) => ({ storageIndex: question.storageIndex, number: Number.isInteger(question.number) ? question.number : null })),
  };
};

/** "Go to Practice Q4" — the assignment's own counting question a door leads to. */
export const practiceQuestionLabel = (question) => (Number.isInteger(question?.number)
  ? `Go to Practice Q${question.number}`
  : 'Go to Practice');

export default describeSectionRecoveryDoor;
