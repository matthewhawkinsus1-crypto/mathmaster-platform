/*
 * ONE STAGE AT A TIME, ON A PHONE.
 *
 * At 390px the classic bridge was four screens tall: five stages stacked, the
 * locked ones drawn greyed out under "Check the … stage first". A student saw
 * 29 of the tool's buttons at once, most of which did nothing yet. On a phone
 * the bridge now draws ONE stage, under a row of numbered steps that says
 * where the student is, lets them look back at a stage, and shows a stage that
 * is still locked as a locked step and nothing more.
 *
 * This module decides which stage that is and what each step is called. It
 * decides nothing about grading: what is locked, what passed and what is
 * finished all come from resolveRepresentationBridgeStageGate and the shared
 * grader, exactly as the wide layout reads them.
 */

// In the order the bridge has always drawn them (REPRESENTATION_BRIDGE_STAGES).
export const BRIDGE_STAGE_STEPS = Object.freeze([
  Object.freeze({ id: 'rateEvidence', title: 'Table & rate of change', name: 'Table' }),
  Object.freeze({ id: 'generalForm', title: 'General form: y = mx + b', name: 'General form' }),
  Object.freeze({ id: 'factoredForm', title: 'Factored linear form: y = a(x − c)', name: 'Factored form' }),
  Object.freeze({ id: 'graph', title: 'Graph', name: 'Graph' }),
  Object.freeze({ id: 'meaning', title: 'What the parts mean', name: 'Meaning' }),
]);

const STAGE_IDS = BRIDGE_STAGE_STEPS.map((step) => step.id);

/**
 * The stage a student who has just arrived should be working on: the first
 * required stage that is not done yet, and never a locked one. With every
 * required stage done it is the last of them, which is where Submit is used.
 */
export const bridgeFrontierStage = ({ requiredStages = STAGE_IDS, stageDone = () => false, stageBlocked = () => false } = {}) => {
  const required = STAGE_IDS.filter((stage) => requiredStages.includes(stage));
  const candidates = required.length ? required : STAGE_IDS;
  const open = candidates.filter((stage) => !stageBlocked(stage));
  return open.find((stage) => !stageDone(stage)) || open[open.length - 1] || candidates[0];
};

/**
 * The stage drawn now. The student's own choice stands for as long as that
 * stage is open; if it locks again under them (an Undo that takes back an
 * earlier stage's work), the bridge falls back to the stage they can work on.
 */
export const bridgeShownStage = ({ chosenStage = null, requiredStages = STAGE_IDS, stageDone = () => false, stageBlocked = () => false } = {}) => (
  chosenStage && STAGE_IDS.includes(chosenStage) && !stageBlocked(chosenStage)
    ? chosenStage
    : bridgeFrontierStage({ requiredStages, stageDone, stageBlocked })
);

/** The stage after this one, when there is one and it is open. */
export const bridgeNextOpenStage = (stage, { stageBlocked = () => false } = {}) => {
  const next = STAGE_IDS[STAGE_IDS.indexOf(stage) + 1];
  return next && STAGE_IDS.includes(stage) && !stageBlocked(next) ? next : null;
};

/**
 * The row of steps. `doneWord` is what a done step is called: "correct" where a
 * stage check is a verdict, "filled in" where outcomes are withheld and done
 * only ever means every entry was made. A step's name says its state in words,
 * so nothing here is told by colour alone.
 */
export const bridgeStageSteps = ({ shownStage, stageDone = () => false, stageBlocked = () => false, doneWord = 'correct' } = {}) => (
  BRIDGE_STAGE_STEPS.map((step, index) => {
    const locked = Boolean(stageBlocked(step.id));
    const done = !locked && Boolean(stageDone(step.id));
    const current = step.id === shownStage;
    const states = [locked ? 'locked' : null, done ? doneWord : null, current ? 'current step' : null].filter(Boolean);
    return {
      ...step,
      number: index + 1,
      locked,
      done,
      current,
      label: [`Step ${index + 1}: ${step.name}`, ...states].join(', '),
    };
  })
);
