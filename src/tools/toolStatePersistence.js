/*
 * THE CONTRACT THAT STOPS THIS BUG COMING BACK.
 *
 * Students lost unfinished work because a registry tool could hold the whole of
 * their answer in `useState` and look completely finished: it rendered, it
 * graded, it passed every test. Nothing anywhere said that a workspace which is
 * remounted on navigation cannot keep the student's answer in component state.
 *
 * So it is said here, per tool, in a file Node can read:
 *
 *   studentStatePersistence   'draft-backed' — the student can edit mathematics
 *                             in this tool, and every such value goes through
 *                             `usePersistentToolState`.
 *                             'read-only' — the tool has nothing a student can
 *                             answer with. It displays.
 *
 *   transientState            The `useState` calls that are allowed to stay
 *                             transient, each with the reason. Presentation,
 *                             never mathematics: a camera, a hover, a menu, a
 *                             message that is regenerated from state anyway.
 *
 * `tests/platform/toolDraftPersistenceContract.test.mjs` reads every registry
 * tool's source and fails on any `useState` that is not named here. A new tool
 * whose answer sits in `useState` cannot ship silently: the gate names the
 * field, and the author either moves it to the draft-backed hook or writes down
 * why it is only presentation.
 */
import { CALCULATOR_TECHNIQUES, PLANE_SPACE } from '../../functions/shared/learningDesignSwitches.mjs';
import { planeSpacePersistence } from './planeSpace/planeSpacePersistence.js';

export const STUDENT_STATE_PERSISTENCE_MODES = Object.freeze(['draft-backed', 'read-only']);

const entry = (sources, transientState = {}, studentStatePersistence = 'draft-backed') => Object.freeze({
  studentStatePersistence,
  sources: Object.freeze(sources),
  transientState: Object.freeze(transientState),
});

export const TOOL_STATE_PERSISTENCE = Object.freeze({
  dataModelingLab: entry(['dataModeling/DataModelingLab.jsx'], {
    stepIndex: 'Which section a phone is showing (one at a time at phone width). Where the student is looking, not an answer; every section\'s work is kept whichever is shown.',
  }),
  regressionCalculator: entry(['regressionCalculator/RegressionCalculator.jsx'], {
    selectedId: 'Which row the cursor is in. Selection, not an answer.',
    editOpen: 'Row editor open/closed.',
    addMenuOpen: 'Add menu open/closed.',
    collapsed: 'Whether the list is collapsed.',
    notice: 'Transient status line, regenerated from the action that raised it.',
    overflowing: 'Whether the source-data row is wider than its box, measured from the page: it makes the row a keyboard-scrollable region. Layout, not an answer.',
  }),
  inverseCompositionLab: entry([
    'inverseComposition/InverseCompositionLabRouter.jsx',
    'inverseComposition/InverseCompositionLab.jsx',
    'inverseComposition/InverseDerivationLab.jsx',
  ], {
    operationError: 'Why the last operation was rejected. Error text, not work.',
  }),
  functionOperationsLab: entry(['functionOperations/FunctionOperationsLab.jsx']),
  // Every field a student can actually answer with in the student-build
  // inequality mode (boundary construction, style, shading, classification,
  // test-point reasoning, vertices, modeling constraints) is
  // `usePersistentToolState`-backed, and so is the step that is open and the
  // answer each reasoning Check was about — so a reload lands on the same step
  // with the same lines under it. What a graph tap means is derived from the
  // open step (inequalityBuildFlow.js), not kept. Listed below is only the
  // line saying why the last tap did nothing.
  // 3×3 substitution (#341): the whole reduction round — source choice,
  // isolation, token, every target's substitution and standard form, the
  // back-substitution and the verification — is ONE draft-backed, versioned
  // field (`reduction`), read back through `repairReductionState`. The reduced
  // 2×2 is AlgebraicSystemMode itself under its own draft scope, so its fields
  // persist exactly as a standalone 2×2's do.
  // 3×3 elimination (#359) and the three-plane model share the same rule:
  // EliminationReductionMode's whole round is ONE draft-backed, versioned field
  // (`elimination`) read back through `repairEliminationState`; the three-plane
  // model keeps plane visibility, the reveal and the interpretation draft-backed.
  // They were missing from this audit until #361.
  systemsWorkspace: entry(['systemsWorkspace/SystemsWorkspace.jsx', 'systemsWorkspace/StudentBuildInequalityMode.jsx', 'systemsWorkspace/InequalityBuildPanels.jsx', 'systemsWorkspace/InequalityControls.jsx', 'systemsWorkspace/AlgebraicSystemMode.jsx', 'systemsWorkspace/SubstitutionReductionMode.jsx', 'systemsWorkspace/EliminationReductionMode.jsx', 'systemsWorkspace/Algebraic3SystemMode.jsx', 'systemsWorkspace/ThreePlaneWorkspace.jsx'], {
    tapNotice: 'Why the last tap on the student-build graph did nothing (both boundary points already placed, a shade tap on the line). Cleared by the next tap or step; never mathematics.',
    plotNotice: 'The same line for the classic inequality graph: every boundary point is already entered, so a tap had nowhere to go. Cleared by the next edit; never mathematics.',
    slotAttempt: 'Transient pick-up/drop feedback for substitution, back-substitution, multiplier placement, equation combination, and verification. It records the currently armed token or last rejected destination, while every committed mathematical choice remains in the draft-backed systems fields.',
    scaleEditors: 'Which elimination equation has its optional scale-factor editor open. Presentation-only; the actual multiplier value and all mathematical work remain in draft-backed systems fields.',
    dragOverVariable: 'Which variable token is physically under the pointer during a drag. Hover-only presentation state that clears on drag leave/drop and never represents a mathematical choice.',
    embeddedUndoController: 'Transient bridge to the currently visible Step Algebra undo controller. It contains callbacks/canUndo presentation state, not student mathematics; the actual algebra history remains draft-backed inside Step Algebra.',
    unreadableIsolationDraft: 'The optional rewrite of an isolated expression last refused because it could not be read on its own (isolationSimplification.js), so its words show only while the box still holds it. The refusal records nothing; never mathematics.',
    reductionFeedback: 'The neutral message for the last rejected 3×3 move (wrong variable, source equation, and so on). Regenerated by the next move; never mathematics.',
    armedToken: 'Which 3×3 token (substitution expression, back-substitution value, or verification value) is picked up for select-then-place. Selection, not an answer.',
    subsystemUndoController: 'Transient bridge to the reduced 2×2 subsystem\'s Undo controller, captured so the 3×3 workspace can order Undo most-local-first. Callbacks, not mathematics.',
    subsystemReport: 'Mirror of the reduced 2×2 subsystem\'s solution as it last reported it. The subsystem\'s own draft-backed fields are the source of truth and are read directly on first render.',
    feedbackNote: 'The neutral message for the last rejected 3×3 elimination move (a pair without the variable, a repeated pair, a product that does not match). Regenerated by the next move; never mathematics.',
    showSolvedSubsystem: 'Whether the solved reduced 2×2 is unfolded for review. Presentation-only; the 2×2 work itself is draft-backed under its own scope.',
    camera: 'The three-plane model\'s rotation angle. A viewing angle, not an answer; Reset view restores the default.',
    hasInteracted: 'Whether the student has touched the three-plane model yet, so the pre-interaction idle orbit (#387) stops. Resets for a new system; motion bookkeeping, not an answer.',
    reduceMotion: 'Mirror of the device\'s prefers-reduced-motion setting, read from matchMedia, that suppresses the idle orbit. An accessibility preference, never mathematics.',
    orbitBudgetSpent: 'Whether the idle orbit has used its ten-second budget and stopped for good (deep dive 2026-10-01 §10.6). Resets for a new system; motion bookkeeping, not an answer.',
    modelOnScreen: 'Mirror of the IntersectionObserver report on the three-plane model, so the idle orbit pauses while it is scrolled out of view. Viewport bookkeeping, never mathematics.',
    pageHidden: 'Mirror of document.hidden, so the idle orbit pauses in a hidden tab. Page visibility, never mathematics.',
    viewAnnouncement: 'The polite live-region text after a keyboard rotation of the three-plane model ("view turned …"). A viewing angle spoken aloud, not an answer (job H, T2).',
  }),
  parabolaGeometryLab: entry(['parabolaGeometry/ParabolaGeometryLab.jsx']),
  polynomialWorkshop: entry(['polynomialWorkshop/PolynomialWorkshop.jsx'], {
    missMessage: 'Which step the last wrong synthetic-division check names, worked out from the grader\'s parts. Feedback text, not an answer.',
  }),
  signSolutionAnalyzer: entry(['signSolutionAnalyzer/SignSolutionAnalyzer.jsx']),
  sequenceExplorer: entry(['sequenceExplorer/SequenceExplorer.jsx'], {
    plotMessage: 'Why a click was not a valid term position. Error text.',
    missMessage: 'What the last wrong check was missing, worked out from the grader\'s parts. Feedback text, not an answer.',
  }),
  complexPlaneLab: entry(['complexPlane/ComplexPlaneLab.jsx']),
  exponentialLogBridge: entry(['exponentialLog/ExponentialLogBridge.jsx']),
  transformationsLab: entry(['transformations/TransformationsLab.jsx']),
  representationMatch: entry(['representationMatch/RepresentationMatch.jsx'], {
    activeLineSlot: 'Which line slot linearConnections cards are currently tapped into. Selection, not an answer.',
  }),
  functionInvestigation2: entry(['functionInvestigation2/FunctionInvestigation2.jsx']),
  graphing2: entry(['graphing2/Graphing2.jsx']),
  stepAlgebra2: entry(['stepAlgebra2/StepAlgebra2.jsx', 'stepAlgebra2/RewriteLinearForm.jsx', 'stepAlgebra2/LinearIntercepts.jsx'], {
    inputError: 'Why an operand was rejected. Error text, not a step.',
    // RewriteLinearForm hosts StepByStepAlgebraCore, which persists its own work
    // (equation, open structure tool, step log) in its per-question draft.
    coreUndo: 'The embedded Step Algebra Undo controller (callbacks). Wiring, not an answer.',
    localMessage: 'Why the current intercept path needs attention. Feedback text, not mathematical work.',
    zeroArmed: 'Whether the movable zero token is selected. Interaction state, not an answer.',
  }),
  // Nothing here is answerable: it renders an attempt that has already been
  // graded. A draft would have nothing to hold.
  solutionReview2: entry(['solutionReview2/SolutionReview2.jsx'], {}, 'read-only'),
  // The build writes the switch in, so while it is off (functions/shared/placePointSwitch.mjs)
  // these two files' lines are not built. Under Node the contract test reads them always.
  intervalNumberLine: entry(['intervalNumberLine/IntervalNumberLine.jsx', ...(globalThis.__PLACE_A_POINT__ === false ? [] : ['intervalNumberLine/NumberLineByMode.jsx', 'intervalNumberLine/PlacePointLine.jsx'])], {
    viewport: 'The camera. Presentation — panning must never look like an edit.',
    endpointError: 'Why a typed endpoint was rejected. Error text.',
    dragging: 'Which endpoint the finger is currently on. Gone at pointer-up.',
    lineCursor: 'The keyboard placement marker on the focused line, the keyboard twin of the pointer position. Gone on blur; placing records the endpoint.',
    endpointAnnouncement: 'The polite screen-reader read-out of the last keyboard edit. Speech, not work.',
    ...(globalThis.__PLACE_A_POINT__ === false ? {} : {
      chosen: 'Which named point the next placement is for. Selection; the placed points are draft-backed.',
      marker: 'Where the placement marker stands before Enter puts the point there. A cursor, not a point.',
      spoken: 'The polite read-out of the last move or placement. Speech, not work.',
    }),
  }),
  relationMapping: entry(['relationMapping/RelationMapping.jsx'], {
    hoverPoint: 'The cursor preview on the plane.',
    selectedDomain: 'Which domain value is armed for the next arrow. Selection.',
    keyboardCursor: 'Where the keyboard crosshair sits on the coordinate plot before Enter plots. A cursor, not a point; plotted points stay draft-backed (job H, T1).',
    keyboardMessage: 'The polite live-region text for the keyboard crosshair ("Crosshair at (x, y)", "Plotted (x, y)"). Positions only, never a verdict.',
    keyboardHelpVisible: 'Whether the keyboard instruction under the plot is shown (keyboard focus only). Presentation.',
    lastArrowChange: 'What the last arrow press did ("Arrow drawn from -2 to 3"), said in the status line (pass 3, TOOL-10). Speech, not work; the arrows themselves are draft-backed.',
    arrowFocusIndex: 'Which Remove button takes focus after an arrow is removed (pass 3, A11Y-2). Focus, not work.',
  }),
  openSortBoard: entry(['openSortBoard/OpenSortBoard.jsx'], {
    selectedId: 'Which card is picked up. Selection, not a placement.',
    announcement: 'The polite screen-reader read-out of the last placement ("Graph C placed in Group 2 · Linear. 2 cards left to place."). Speech, not work.',
    focusRequest: 'Where keyboard focus goes after a placement or a removed group (the next card, or a group heading). Consumed in the next effect; focus, never mathematics.',
    wrongCardIds: 'Which cards the last Check found in the wrong fixed category (F-SORT-WHICH-CARD). Feedback on that Check, shown only with its verdict and cleared with it when the work changes; recomputed by the next Check, never an answer.',
  }),
  constraintFunctionBuilder: entry(['constraintFunctionBuilder/ConstraintFunctionBuilder.jsx']),
  linearTableWorkbench: entry(['linearTableWorkbench/LinearTableWorkbench.jsx'], {
    selectedRows: 'Which rows are currently picked up before a comparison is recorded. Selection, not committed evidence.',
    editingEvidenceIndex: 'Which already-recorded interval is open in the edit controls. Editor selection only; the committed evidence stays draft-backed until Save changes.',
    notice: 'Transient status line, regenerated from the action that raised it.',
  }),
  expressionMeaning: entry(['expressionMeaning/ExpressionMeaning.jsx'], {
    activeId: "Which expression's meaning row is open for editing. Selection, not an answer.",
  }),
  // Process Mode (the Multiple Representations board's interactionMode
  // "process") keeps the student's process log and the work inside each
  // method draft-backed on the board (`processLog`, `processDraft`); an
  // embedded Step Algebra workspace keeps its own draft, as it does in every
  // tool. What stays transient below is presentation or a mirror of that.
  representationBridge: entry([
    'representationBridge/RepresentationBridge.jsx',
    'representationBridge/LinearMultipleRepresentationsBoard.jsx',
    'representationBridge/process/ProcessWorkspace.jsx',
    'representationBridge/process/ProcessMethods.jsx',
    'representationBridge/process/ProcessAlgebraMethods.jsx',
    'representationBridge/process/ProcessBoardParts.jsx',
    'representationBridge/process/processUi.jsx',
  ], {
    selectedRows: 'Which table rows are currently picked up before a comparison is recorded. Selection, not committed evidence.',
    activeHighlight: 'Which concept (rate/start/zero) is emphasized across every panel. UI emphasis, not an answer, and does not need to persist.',
    activeMeaningRow: 'Which meaning row (m/b/c) is open for editing. Selection, not an answer.',
    chosenSection: 'Which section of the any-order board a phone is showing (one at a time at phone width). Where the student is looking, not an answer; every section\'s work is kept whichever is shown.',
    chosenStage: 'Which stage a phone is showing (one at a time at phone width). Where the student is looking, not an answer; every stage\'s work is kept whichever is shown.',
    notice: 'Transient status line, regenerated from the action that raised it.',
    enlargedGraph: 'Which graph is currently open in modal enlarged view.',
    confirmSubmit: 'Whether the "some parts are still empty" confirmation is showing. A prompt, not work.',
    undoReveal: 'Which card the last Undo changed, so the board can bring it into view and outline it. Presentation of a change the shared Undo history already made; the history itself is useMathUndoHistory\'s.',
    processNotice: 'Process Mode: the line under "What I know" naming the fact just established and the cards it opened. Regenerated from the process log, which is draft-backed.',
    processScroll: 'Process Mode: a counter that asks the board to bring the process workspace into view after "Find". Presentation only.',
    liveWork: 'Process Mode: a mirror, per method, of the equation and steps an embedded Step Algebra workspace reports. That workspace keeps them in its own draft and reports them again whenever it opens.',
    lastCheck: 'Process Mode: the message and field colours from the last Check of the work on screen. Regenerated by pressing Check again; what Check recorded is in the draft-backed process log.',
    enlarged: 'Process Mode: whether the process workspace fills the screen. Presentation only.',
    coreUndo: 'Process Mode: the embedded Step Algebra workspace\'s Undo controller, for the Undo button. The workspace owns its history.',
  }),
  // Every cell a student types, every judgment and every tapped element is
  // draft-backed. What stays transient is which control is picked up and what
  // the calculator last printed — the calculator only ever reads the
  // draft-backed matrices, so pressing its button again reproduces it.
  // Every slot and the chosen layout are draft-backed; nothing is transient.
  radicalWorkshop: entry(['radicalWorkshop/RadicalWorkshop.jsx']),
  // Every selection, drop-down, placed tile and table row is draft-backed.
  responseFormats: entry(['responseFormats/ResponseFormats.jsx'], {
    heldTile: 'Which tile a tap picked up, waiting for a box. Selection, not an answer; the placed tiles are draft-backed.',
    openMenu: 'Which drop-down menu is open. A view state, not an answer.',
    active: 'Which row of an open drop-down menu the arrow keys are on. Not a choice until Enter; the chosen options are draft-backed.',
    place: 'Where an open drop-down menu is drawn on the screen. Layout, not an answer.',
    announcement: 'The last placement read to a screen reader ("Placed 240 in Box 4."). Words about the work, regenerated by the next move.',
  }),
  // Calculator technique items (only in a build with the switch on): the answer and the technique
  // record are draft-backed; nothing is transient.
  ...((globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES) ? { calculatorTechnique: entry(['calculatorTechnique/CalculatorTechnique.jsx']) } : null),
  // Plane Space (only in a build with its switch on): its entry is kept beside the tool, in planeSpacePersistence.js.
  ...((globalThis.__PLANE_SPACE__ ?? PLANE_SPACE) ? planeSpacePersistence(entry) : null),
  matrixLab: entry(['matrixLab/MatrixLab.jsx', 'matrixLab/MatrixCalculator.jsx', 'matrixLab/matrixLabUi.jsx'], {
    activeId: 'Which element (a_ij) a tap will place next. Selection, not an answer; the tapped cells themselves are draft-backed.',
    confirmed: 'Whether Check is asking "check the matrix as it was given?" after one press. A prompt, not work; it asks again after a reload.',
    focus: 'Which product cell has focus, so its row and column light up. Presentation.',
    requestedCell: 'Which product cell the student asked to see the row-by-column terms of, where they fade (showExpansion "fading"). A help they opened, never an answer; it is closed again after a reload.',
    view: 'Whether the calculator shows fractions or decimals. Presentation.',
  }),
});

export const getToolStatePersistence = (toolId) => TOOL_STATE_PERSISTENCE[toolId] || null;

/** The tools a student can answer with, and which therefore must be draft-backed. */
export const draftBackedToolIds = () => Object.entries(TOOL_STATE_PERSISTENCE)
  .filter(([, value]) => value.studentStatePersistence === 'draft-backed')
  .map(([toolId]) => toolId);

/*
 * Shared tool components are audited too, and separately, because they hold no
 * question identity of their own: `CoordinatePlane` reports a point up to
 * whichever tool mounted it and must never persist one itself, and `ToolShell`
 * owns nothing but its own disclosure.
 */
export const SHARED_TOOL_TRANSIENT_STATE = Object.freeze({
  'shared/CoordinatePlane.jsx': Object.freeze({
    view: 'Zoom and pan. The camera is presentation and is excluded from undo too.',
    pointerPreview: 'Where the cursor is hovering.',
    keyboardCursor: 'Where the keyboard cursor is.',
    hoveredPointIndex: 'Which plotted point is under the cursor.',
    keyboardActive: 'Whether the keyboard cursor is showing.',
    dragIndex: 'Which point the current gesture is moving. Gone at pointer-up.',
    keyboardHeldIndex: 'Which point the keyboard has picked up to move. Gone at Enter or Escape.',
    gestureActive: 'Whether a pointer gesture is in progress.',
    previewByTouch: 'Whether the pointer preview is a finger\'s, so its coordinate chip sits above the fingertip (N60, planeTouch.js). Set at each pointer press or move; the point a lift lands is the one the chip showed, and the points themselves are the tool\'s.',
    keyboardHelpVisible: 'Whether the fuller keyboard plotting help is shown (it replaces the short keyboard line that is there before): from the plane’s first keyboard focus until the question changes.',
    renderedWidth: 'How wide the plane is drawn, measured, so its text stays readable on a phone (pass 3, TOOL-11). Layout.',
    dataTableOpen: 'Whether the "Show data table" disclosure under a read-only plane is open. The table restates the drawn graph; it is not an answer.',
    insideControl: 'Whether the plane sits inside a button or link, measured after mount, which leaves out the nested data-table toggle. Layout.',
    plotAnnouncement: 'What the last plot did, said once in the live region ("Plotted (3, -2).", student pass 3 A11Y-1). Gone when the crosshair moves; the points themselves are the tool\'s.',
    readoutDismissed: 'Whether Escape has put away the hover crosshair and a hovered point\'s coordinates (WCAG 1.4.13). Back on the next press, arrow key or re-entry; nothing a student answers with.',
  }),
  'shared/ToolShell.jsx': Object.freeze({
    revealed: 'Whether the hint list is open.',
    wrapped: 'Whether a verdict pill wraps at its current width, which sets its corner radius (PQ-032). Measured layout.',
    slot: 'This verdict area\'s token in the question\'s attempt-outcome registry (PQ-022). Which slot shows an outcome is presentation; the outcome itself is the engine\'s grading result.',
    taskCards: 'How many TaskCards opened their fold with this tool\'s description (PQ-023), which decides whether the header still offers "About this tool". Layout.',
    insideLiveRegion: 'Whether this outcome slot sits inside a verdict area that is itself a live region, measured after mount, so the tool\'s words are not said twice (student pass 3, A11Y-1). Layout.',
  }),
  'shared/useToolSubmission.js': Object.freeze({
    feedback: 'The verdict for the last submission. A grading result, never a draft.',
  }),
});
