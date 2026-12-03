/*
 * ONE SECTION AT A TIME, ON A PHONE (the free-order board).
 *
 * At 390px the multiple representations board was five to six screens tall
 * (4,097px for a full board, 5,255px with a story's meanings): every panel
 * stacked, 35 to 39 buttons on the page at once. On a phone the board now
 * draws ONE section — the equations, the table, the key features, one graph,
 * the meanings — under a row of numbered steps, with Back and Next under it.
 *
 * Unlike the classic bridge (bridgeStageSteps.js) nothing here is ever locked:
 * the board is "work in any order", so every step opens from the start and a
 * step is only ever "current", partly done or done. A Process Mode card that
 * is still waiting for a fact is drawn inside its section, as it is on a wide
 * screen; its section is open all the same.
 *
 * This module decides which sections a board has, which one is drawn and what
 * each step is called. It decides nothing about grading: what counts as done
 * is handed in by the board, which reads it from the same checks and the same
 * progress counts a wide screen shows.
 *
 * Pure: no React, no DOM.
 */

// The board's graphs, in board order: the section (and expandedCards) key, and
// the card it holds.
const GRAPH_SECTIONS = Object.freeze([
  Object.freeze({ id: 'graph1', cardId: 'graphIntercepts' }),
  Object.freeze({ id: 'graph2', cardId: 'graphSlopeIntercept' }),
  Object.freeze({ id: 'graph3', cardId: 'graphPointSlope' }),
]);

/**
 * The sections of this board, in the order the wide board draws them: a
 * story's meanings first, then equations, the table, the key features, each
 * graph, and a non-story board's meanings last. A section's id is the key the
 * board's Undo already uses for "where a change is" (expandKey), so an Undo
 * can show the section it changed.
 *
 *   required       the cards this question asks for (resolveRequiredCards)
 *   graphNames     { graph1: 'Graph 1', … } as this board numbers them
 *   meaningFields  the meanings this board asks for (their field names)
 *   scenario       the GIVEN is a story: the meanings come first
 *   processMode    the key features are facts in "What I know", not a section
 */
export const lmrBoardSections = ({ required = [], graphNames = {}, meaningFields = [], scenario = false, processMode = false } = {}) => {
  const asked = (cards) => cards.filter((cardId) => required.includes(cardId));
  const meanings = meaningFields.length ? [{ id: 'context', name: 'Meanings', cards: [], fields: [...meaningFields] }] : [];
  const features = processMode ? [] : asked(['slope', 'xIntercept', 'yIntercept', 'twoPoints']);
  return [
    ...(scenario ? meanings : []),
    { id: 'equationForms', name: 'Equations', cards: asked(['standardForm', 'slopeIntercept', 'pointSlope']), fields: [] },
    { id: 'table', name: 'Table', cards: asked(['table']), fields: [] },
    { id: 'features', name: 'Key features', cards: features, fields: [] },
    ...GRAPH_SECTIONS.map((graph) => ({ id: graph.id, name: graphNames[graph.id] || 'Graph', cards: asked([graph.cardId]), fields: [] })),
    ...(scenario ? [] : meanings),
  ].filter((section) => section.cards.length || section.fields.length);
};

/**
 * The section drawn now: the one the student chose while this board still has
 * it, otherwise the first. Never a decision about the work.
 */
export const lmrShownSection = (sections = [], chosen = null) => (
  sections.find((section) => section.id === chosen) || sections[0] || null
);

/** The sections before and after this one, where there are any. */
export const lmrSectionNeighbours = (sections = [], shownId = null) => {
  const index = sections.findIndex((section) => section.id === shownId);
  return {
    back: index > 0 ? sections[index - 1] : null,
    next: index >= 0 && index < sections.length - 1 ? sections[index + 1] : null,
  };
};

/**
 * The row of steps (BridgeStageSteps draws it). `partDone(cardId)` and
 * `meaningDone(field)` are the board's own progress rules. A step's name says
 * its state in words — "Step 2: Table, correct", "Step 1: Equations, 1 of 3
 * correct" — so nothing is told by colour alone, and no step is ever locked.
 *
 * `verdicts`: whether done means "checked correct" (a guided board with
 * immediate feedback). Where outcomes are withheld a finished step is named
 * "filled in" and is NOT drawn as done: the tick on a green step reads as
 * "right", and on a DOL a wrong equation is filled in too. The counts beside
 * Submit say how much is filled in, in words.
 */
export const lmrSectionSteps = ({ sections = [], shownId = null, partDone = () => false, meaningDone = () => false, verdicts = true } = {}) => (
  sections.map((section, index) => {
    const total = section.cards.length + section.fields.length;
    const finished = section.cards.filter((cardId) => partDone(cardId)).length + section.fields.filter((field) => meaningDone(field)).length;
    const complete = total > 0 && finished === total;
    const current = section.id === shownId;
    const doneWord = verdicts ? 'correct' : 'filled in';
    const states = [
      complete ? doneWord : finished > 0 ? `${finished} of ${total} ${doneWord}` : null,
      current ? 'current step' : null,
    ].filter(Boolean);
    return {
      id: section.id,
      name: section.name,
      number: index + 1,
      locked: false,
      done: verdicts && complete,
      current,
      label: [`Step ${index + 1}: ${section.name}`, ...states].join(', '),
    };
  })
);
