/*
 * THE FREE-ORDER BOARD ON A PHONE: ONE SECTION AT A TIME.
 *
 * At 390px the multiple representations board was five to six screens tall
 * with 35 to 39 buttons on the page. A phone now draws one section under a row
 * of numbered steps, with Back and Next under it
 * (src/tools/representationBridge/lmrBoardSections.js).
 *
 * What is checked here: which sections a board has, what each step is called,
 * that no step is ever locked, and that the component draws it that way while
 * a wide screen draws what it always did. Nothing about grading moved. The
 * journey itself, in a browser at 390x844, is the phone-sections journeys of
 * tests/browser/linearMultipleRepresentations.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { graphNamesFor, resolveRequiredCards } from '../../functions/shared/toolMath/representationBridge/linearMultipleRepresentationsMath.mjs';
import { BOARD_UNDO_FIELDS, boardUndoChanges } from '../../src/tools/representationBridge/linearMultipleRepresentationsUndo.js';
import {
  lmrBoardSections,
  lmrSectionNeighbours,
  lmrSectionSteps,
  lmrShownSection,
} from '../../src/tools/representationBridge/lmrBoardSections.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const question = (extra = {}) => ({
  type: 'representationBridge',
  mode: 'linearMultipleRepresentations',
  source: { kind: 'standardForm', equation: '2x - 4y = 12' },
  feedbackTiming: 'guided',
  ...extra,
});
const sectionsOf = (q, extra = {}) => lmrBoardSections({ required: resolveRequiredCards(q), graphNames: graphNamesFor(q), ...extra });
const MEANINGS = ['contextIndependent', 'contextSlopeMeaning'];

test('a full board is equations, table, key features and each graph, in board order', () => {
  const sections = sectionsOf(question());
  assert.deepEqual(sections.map((section) => [section.id, section.name]), [
    ['equationForms', 'Equations'], ['table', 'Table'], ['features', 'Key features'],
    ['graph1', 'Graph 1'], ['graph2', 'Graph 2'], ['graph3', 'Graph 3'],
  ]);
  // The GIVEN is never a card to build, so it is in no section.
  assert.deepEqual(sections[0].cards, ['slopeIntercept', 'pointSlope']);
  // Every required card is in exactly one section.
  assert.deepEqual(sections.flatMap((section) => section.cards).sort(), [...resolveRequiredCards(question())].sort());
});

test('a story puts its meanings first, any other board last; a short board has only its own sections', () => {
  assert.equal(sectionsOf(question(), { meaningFields: MEANINGS, scenario: true })[0].id, 'context');
  assert.equal(sectionsOf(question(), { meaningFields: MEANINGS }).at(-1).id, 'context');
  const dol = question({ requiredCards: ['slopeIntercept', 'slope', 'graphSlopeIntercept'] });
  assert.deepEqual(sectionsOf(dol).map((section) => [section.id, section.name]), [['equationForms', 'Equations'], ['features', 'Key features'], ['graph2', 'Graph']], 'its one graph is "Graph", as its card is titled');
  // Process Mode: the key features are facts in "What I know", not a section.
  assert.deepEqual(sectionsOf(question(), { processMode: true }).map((section) => section.id), ['equationForms', 'table', 'graph1', 'graph2', 'graph3']);
});

test('an Undo can show the section it changed: every field\'s place is a section', () => {
  const ids = new Set(sectionsOf(question({ source: { kind: 'twoPoints', points: [[0, 1], [2, 5]] } }), { meaningFields: MEANINGS }).map((section) => section.id));
  for (const field of BOARD_UNDO_FIELDS) {
    const [change] = boardUndoChanges({ [field]: 'a' }, { [field]: 'b' });
    assert.ok(ids.has(change.expandKey), `${field} is shown by the section "${change.expandKey}"`);
  }
});

test('the section drawn is the student\'s choice while the board has it, else the first', () => {
  const sections = sectionsOf(question());
  assert.equal(lmrShownSection(sections, null).id, 'equationForms');
  assert.equal(lmrShownSection(sections, 'graph3').id, 'graph3', 'any section, from the start: nothing is in the way');
  assert.equal(lmrShownSection(sections, 'context').id, 'equationForms', 'a section this board does not have');
  assert.equal(lmrShownSection([], 'table'), null);
  assert.deepEqual(lmrSectionNeighbours(sections, 'equationForms'), { back: null, next: sections[1] });
  assert.deepEqual(lmrSectionNeighbours(sections, 'graph3'), { back: sections[4], next: null });
  assert.deepEqual(lmrSectionNeighbours(sections, 'table'), { back: sections[0], next: sections[2] });
});

test('each step is named for its section and its state, in words, and none is ever locked', () => {
  const sections = sectionsOf(question(), { meaningFields: MEANINGS });
  const right = new Set(['slopeIntercept', 'table']);
  const steps = lmrSectionSteps({ sections, shownId: 'table', partDone: (cardId) => right.has(cardId), meaningDone: () => true });
  assert.deepEqual(steps.map((step) => step.label), [
    'Step 1: Equations, 1 of 2 correct',
    'Step 2: Table, correct, current step',
    'Step 3: Key features',
    'Step 4: Graph 1',
    'Step 5: Graph 2',
    'Step 6: Graph 3',
    'Step 7: Meanings, correct',
  ]);
  assert.deepEqual(steps.map((step) => step.done), [false, true, false, false, false, false, true]);
  assert.ok(steps.every((step) => step.locked === false), 'work in any order: no step is locked');
  assert.deepEqual(steps.filter((step) => step.current).map((step) => step.id), ['table']);
  // With nothing done at all, still nothing is locked.
  assert.ok(lmrSectionSteps({ sections, shownId: 'equationForms' }).every((step) => !step.locked && !step.done));
});

test('where outcomes are withheld a finished step says "filled in" and is not drawn as right', () => {
  const sections = sectionsOf(question());
  const steps = lmrSectionSteps({ sections, shownId: 'equationForms', partDone: (cardId) => cardId !== 'pointSlope', verdicts: false });
  assert.equal(steps[0].label, 'Step 1: Equations, 1 of 2 filled in, current step');
  assert.equal(steps[1].label, 'Step 2: Table, filled in');
  assert.ok(steps.every((step) => !/correct/.test(step.label)), 'no step names a verdict');
  // The tick on a green step reads as "right"; a wrong equation is filled in too.
  assert.ok(steps.every((step) => step.done === false), 'and none carries the tick');
});

const board = executableSource(read('src/tools/representationBridge/LinearMultipleRepresentationsBoard.jsx'));

test('a phone draws the one section in hand under the steps, with Back and Next, and Submit after it', () => {
  const phoneLayout = region(board, '<div data-lmr-layout="phone"', ') : (', 'the phone layout');
  assert.match(phoneLayout, /<BridgeStageSteps steps=\{sectionSteps\} onSelect=\{showSection\} label="Sections of this board" \/>/);
  assert.equal((phoneLayout.match(/\{sectionBody\(shownSection\.id\)\}/g) || []).length, 1, 'one section body, the shown one');
  assert.doesNotMatch(phoneLayout, /\{(?:equationsPanel|tablePanel|featuresPanel|contextPanel)\}|shownGraphs\.map/, 'no other section');
  assert.match(phoneLayout, /Work in any order\./, 'numbered steps are not an order: the board says so over them');
  assert.match(phoneLayout, /data-lmr-section-back="" onClick=\{\(\) => showSection\(sectionNeighbours\.back\.id\)\}/);
  assert.match(phoneLayout, /data-lmr-section-next="" onClick=\{\(\) => showSection\(sectionNeighbours\.next\.id\)\}/);
  // Back, Next and every step are open whatever is done: nothing reads a verdict to decide.
  assert.doesNotMatch(phoneLayout, /disabled|verdictFor|processLocked/);
  // Submit, the counts, the "still empty" question and the result are outside
  // the layout switch, so they follow whichever section is drawn.
  const afterSwitch = board.slice(board.indexOf('data-lmr-submit="true"'));
  assert.ok(board.indexOf('data-lmr-submit="true"') > board.indexOf('<div data-lmr-layout="phone"'));
  assert.match(afterSwitch, /\{phone\s*\? <div aria-label="Your progress" role="group">\{progressCounts\}<\/div>/, 'on a phone the counts sit with Submit');
  assert.match(afterSwitch, /onClick=\{handleSubmit\}/);
  assert.match(afterSwitch, /emptyParts\.join\(', '\)/);
});

test('the section\'s heading takes focus when the student moves, and is not a Tab stop', () => {
  assert.match(board, /const sectionHeading = phone \? \{ ref: sectionHeadingRef, tabIndex: -1, 'data-lmr-section-heading': '' \} : null;/);
  const show = region(board, 'const showSection = (sectionId) => {', '};', 'showSection');
  assert.match(show, /if \(sectionId !== shownSection\?\.id\) focusSectionHeading\.current = true;/);
  assert.match(board, /sectionHeadingRef\.current\?\.focus\(\);/);
  // Every section body carries it: the four panels, and a graph's own card.
  for (const panel of ['const equationsPanel', 'const tablePanel', 'const featuresPanel', 'const contextPanel']) {
    assert.match(region(board, panel, '</BoardPanel>', panel), /headingProps=\{sectionHeading\}/, `${panel} takes the heading`);
  }
  assert.match(region(board, 'const sectionBody = (sectionId) => {', '\n  };', 'sectionBody'), /graphCardFor\(graph, sectionHeading\)/);
  assert.match(region(board, 'function BoardCard(', '\nfunction ', 'BoardCard'), /headingProps\s*\? <h3 \{\.\.\.headingProps\}/, 'a graph card\'s title is a real heading there');
  // A closed <details> around controls trapped the keyboard once; a section is a conditional render.
  assert.doesNotMatch(board, /<details/);
});

test('which section is drawn is plain component state: not the response, the draft or the Undo history', () => {
  assert.match(board, /const \[chosenSection, setChosenSection\] = useState\(null\);/);
  assert.match(board, /\n\s*const phone = usePhoneWidth\(\);/);
  assert.doesNotMatch(region(board, 'const currentResponse = useMemo(() => ({', '\n  ]);', 'the response'), /[sS]ection|phone/);
  assert.doesNotMatch(read('src/tools/representationBridge/linearMultipleRepresentationsUndo.js'), /chosenSection|shownSection/);
  assert.doesNotMatch(board, /usePersistentToolState\('(?:chosenSection|section|phone)/);
  // An Undo draws the section it changed, and leaves focus where it is.
  const restore = region(board, 'const restoreBoard = (restored) => {', '\n  };', 'restoreBoard');
  assert.match(restore, /if \(phone && boardSections\.some\(\(section\) => section\.id === changes\[0\]\.expandKey\)\) setChosenSection\(changes\[0\]\.expandKey\);/);
  assert.doesNotMatch(restore, /showSection\(|focusSectionHeading/);
});

test('a wide screen draws every section, once, with its folds', () => {
  const wideLayout = region(board, ') : (\n          <>', 'data-lmr-submit="true"', 'the wide layout');
  for (const panel of ['equationsPanel', 'tablePanel', 'featuresPanel']) {
    assert.equal((wideLayout.match(new RegExp(`\\{${panel}\\}`, 'g')) || []).length, 1, `the wide layout draws ${panel} once`);
  }
  assert.equal((wideLayout.match(/contextPanel/g) || []).length, 2, 'the meanings: first for a story, last otherwise');
  assert.match(wideLayout, /\{shownGraphs\.map\(\(graph\) => graphCardFor\(graph\)\)\}/, 'every graph, with no section heading');
  // Folds are a wide-screen control; a phone's section is always open and what was folded is kept.
  assert.match(board, /const isOpen = \(key\) => phone \|\| expandedCards\[key\];/);
  assert.match(board, /\{phone \? null : <CollapseToggle open=\{open\} onToggle=\{\(\) => toggle\(graph\.key\)\}/);
});

test('the plotting directions name the keyboard on both layouts', () => {
  const directions = region(board, 'const plotDirections = (graph = null) => (', '\n  );', 'plotDirections');
  assert.match(directions, /keyboard: arrow keys, then Enter/);
  assert.match(board, /\{headingProps \? plotDirections\(graph\) : null\}/, 'a phone: on the graph in hand');
  assert.match(board, /\{plotDirections\(\)\}/, 'a wide screen: once, above its graphs');
});
