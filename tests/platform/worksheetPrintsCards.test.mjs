/*
 * CARDS TO SORT, TILES, DROP-DOWNS AND TABLES ARE ON THE PAPER.
 *
 * Over every question of every lesson in teacher-import-jsons/: what the
 * student moves on screen is on the student sheet, every one of them, in the
 * screen's order, with a place to put it. That none of it depends on the key is
 * held by worksheetPrintsNoAnswer.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { printedCards } from '../../src/platform/resources/assignmentWorksheetCards.js';
import { buildAssignmentWorksheetModel } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { answerKeyLines } from '../../src/platform/resources/assignmentAnswerKeyLines.js';
import { withShuffledSortCards } from '../../src/platform/workflow/sortCardOrder.js';
import { choiceSeed, stableShuffleChoices, strengthenTwoChoiceSet } from '../../src/platform/interaction/choiceOptions.js';
import { unicodeSuperscriptsToMathMarkup } from '../../src/mathDisplayFormat.js';
import { readResponseFormatsQuestion, responseFormatsDisplayOrder } from '../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';

const everyQuestion = everyQuestionIn(...['../../teacher-import-jsons', '../fixtures/lessons'].map((folder) => fileURLToPath(new URL(folder, import.meta.url))));
const ofKind = (type) => everyQuestion.filter(({ question }) => question.type === type);
const sourceOf = (file) => executableSource(readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8'));
const partsOf = (question) => printedCards(question).parts;
const cardsOf = (question) => partsOf(question).find((part) => part.cards).cards;
const labelsOf = (question) => partsOf(question).filter((part) => part.label).map((part) => part.label.text);
const drawn = (graph) => (graph.points?.length || 0) + (graph.verticalLines?.length || 0) + (graph.curves || []).filter(({ points }) => points.filter(([, y]) => y >= graph.yMin && y <= graph.yMax).length > 1).length > 0;

test('a sort board prints every card as its author wrote it, and a place for each group', () => {
  const boards = ofKind('openSortBoard');
  assert.ok(boards.length >= 2 * 32, `${boards.length} boards`);
  boards.forEach(({ question, where }) => {
    const cards = cardsOf(question);
    assert.deepEqual(cards.map((card) => card.name.text), question.items.map((item) => String(item.label || item.id)), where);
    question.items.forEach((item, index) => {
      assert.equal(cards[index].text?.text, item.text, where);
      if (item.table) assert.deepEqual(cards[index].table.y.map((value) => value.replace('−', '-')), item.table.y.map((value) => String(value).replace('−', '-')), where);
      else if (item.graphSpec || item.points) assert.ok(drawn(cards[index].graph), `${where}: ${item.id} is a graph`);
      else assert.ok(item.text || !/^Card/.test(cards[index].name.text), `${where}: ${item.id} shows nothing`);
    });
    const places = labelsOf(question);
    if (question.mode === 'controlled') question.categories.forEach(({ label }) => assert.ok(places.includes(label), `${where}: ${label}`));
    else assert.equal(places.filter((label) => /^Group \d/.test(label)).length, Math.max(question.minGroups || 2, (question.categories || []).length), where);
    if (/reason|explain/i.test(question.prompt)) assert.ok(places.includes('Reason'), where);
  });
});

test('a circle on a card is drawn round, and a table that is no table is not drawn', () => {
  const [round, line] = cardsOf({ type: 'openSortBoard', items: [
    { id: 'a', label: 'Card A', graphSpec: { type: 'circle', radius: 4 }, graph: { xMin: -6, xMax: 6, yMin: -6, yMax: 6 } },
    { id: 'b', label: 'Card B', graphSpec: { type: 'verticalLine', x: 2 } },
  ] });
  assert.equal(round.graph.equalUnits, true);
  round.graph.curves[0].points.forEach(([x, y]) => assert.ok(Math.abs(Math.hypot(x, y) - 4) < 1e-9));
  assert.deepEqual(line.graph.verticalLines, [{ x: 2 }]);
});

test('figures to match print every figure, named by its place, and every category', () => {
  const asked = ofKind('figureMatch');
  assert.ok(asked.length >= 2 * 20, `${asked.length} questions`);
  asked.forEach(({ question, where }) => {
    // The question as QuestionEngine.jsx prepares it for the screen (the next test holds that it does).
    const [stage] = withShuffledSortCards(question).workflow;
    const cards = cardsOf(question);
    assert.equal(cards.length, stage.items.length, where);
    stage.items.forEach((item, index) => {
      const card = cards[index];
      // The author's own name for a figure can say its category, so the screen never shows it.
      assert.match(card.name.text, new RegExp(`^(Figure|Card) ${index + 1}$`), where);
      if (item.graph) assert.ok(drawn(card.graph), `${where}: ${card.name.text}`);
      if (item.math) assert.equal(card.math.map(({ text }) => text).join(' ').replace(/\s/g, ''), item.math.replace(/\s/g, ''), where);
      assert.equal(card.text?.text, item.text, where);
      assert.ok(card.graph || card.math || card.text, where);
      if (item.graph?.referenceLine) assert.equal(card.graph.curves.filter(({ dashed }) => dashed).length, 1, `${where}: the reference line`);
    });
    stage.categories.forEach(({ label }) => assert.ok(labelsOf(question).includes(label), `${where}: ${label}`));
  });
});

test('the paper, the screen and the answer key mean the same figure by "Figure 2"', () => {
  assert.match(sourceOf('QuestionEngine.jsx'), /\(\) => withShuffledSortCards\(normalizeContextualQuestion\(generateQuestion\(/);
  let moved = 0;
  ofKind('figureMatch').forEach(({ question, where }) => {
    const [stage] = question.workflow;
    const { match } = question.grading[stage.id];
    const cards = cardsOf(question);
    // What a printed card shows, looked up among the author's items.
    const itemOf = (card) => stage.items.filter((item) => (item.math ? card.math?.map(({ text }) => text).join('').replace(/\s/g, '') === item.math.replace(/\s/g, '') : item.text ? card.text?.text === item.text
      : card.graph && JSON.stringify(printedCards({ type: 'figureMatch', workflow: [{ kind: 'figureMatch', items: [item] }] }).parts.find((part) => part.cards).cards[0].graph) === JSON.stringify(card.graph)));
    const placed = new Map(answerKeyLines(question).flatMap((line) => {
      const category = stage.categories.find(({ label }) => line.startsWith(`${label}: `));
      // "Neither: cards 2 (y = −2x + 1), 4, 5 (x − 2y = 6)": the numbers, without what is in the brackets.
      let words = line.slice(category.label.length + 2);
      for (let before = ''; before !== words;) { before = words; words = words.replace(/\([^()]*\)/g, ''); }
      return (words.match(/\d+/g) || []).map((number) => [Number(number), category.id]);
    }));
    assert.equal(placed.size, cards.length, `${where}: the key places every figure`);
    // And by the name printed over it: "Figure 1" is no "card 1".
    const noun = cards[0].name.text.replace(/ \d+$/, '').toLowerCase();
    answerKeyLines(question).filter((line) => stage.categories.some(({ label }) => line.startsWith(`${label}: `))).forEach((line) => assert.match(line, new RegExp(`: (?:no )?${noun}s?\\b`), where));
    cards.forEach((card, index) => {
      assert.ok(itemOf(card).some((item) => match[item.id] === placed.get(index + 1)), `${where}: ${card.name.text}`);
      if (!itemOf(card).includes(stage.items[index])) moved += 1;
    });
  });
  assert.ok(moved > 100, `${moved} figures stand elsewhere than their author wrote them`);
});

test('a choice about a graph prints the graph and its choices in the screen\'s order', () => {
  // The screen's own lines (WorkflowRunner.jsx), so a change to them shows here.
  assert.match(sourceOf('platform/workflow/WorkflowRunner.jsx'), /const choices = stableShuffleChoices\(\s*closedSet \? authored : strengthenTwoChoiceSet\(authored\),\s*choiceSeed\(stage\.id, stage\.prompt, stage\.label\),\s*\);/);
  const asked = ofKind('graphChoicePreview');
  assert.ok(asked.length >= 2 * 7, `${asked.length} questions`);
  asked.forEach(({ question, where }) => {
    const [stage] = question.workflow;
    const [{ graph, choices }] = partsOf(question);
    assert.ok(drawn(graph), where);
    assert.deepEqual(choices.map(({ text }) => text), stableShuffleChoices(strengthenTwoChoiceSet(stage.choices), choiceSeed(stage.id, stage.prompt, stage.label)).map(({ label }) => label), where);
  });
});

test('response formats print every option, tile, box, drop-down and row, in the screen\'s order', () => {
  assert.match(sourceOf('tools/responseFormats/ResponseFormats.jsx'), /const seed = String\(questionData\?\.questionInstanceId \|\| questionData\?\.questionId \|\| questionData\?\.id \|\| questionData\?\.prompt \|\| ''\);\s*return useMemo\(\(\) => responseFormatsDisplayOrder\(model, seed\)/);
  const asked = ofKind('responseFormats');
  assert.ok(asked.length >= 2 * 32, `${asked.length} questions`);
  const modes = new Set();
  asked.forEach(({ question, where }) => {
    const model = readResponseFormatsQuestion(question, { allowKeyless: true });
    const order = responseFormatsDisplayOrder(model, question.questionInstanceId || question.questionId);
    const labels = (list, ids) => ids.map((id) => list.find((entry) => entry.id === id).label);
    const parts = partsOf(question);
    modes.add(model.mode);
    if (model.mode === 'multiselect') {
      assert.deepEqual(parts[0].choices.map(({ text }) => text), labels(model.options, order.options), where);
      assert.equal(parts[0].several, true, where);
    } else if (model.mode === 'matchTable') {
      assert.deepEqual(parts[0].grid.rows.map(({ text }) => text), model.rows.map(({ label }) => label), where);
      assert.deepEqual(parts[0].grid.columns.map(({ text }) => text), model.columns.map(({ label }) => label), where);
    } else {
      const boxes = parts.filter((part) => part.sentence).flatMap((part) => part.sentence).flatMap((segment) => (segment.kind === 'fraction' ? [segment.numerator, segment.denominator] : segment.kind === 'blank' ? [segment.id] : []));
      assert.deepEqual([...boxes].sort(), (model.boxes || model.dropdowns).map(({ id }) => id).sort(), `${where}: a box each`);
      if (model.mode === 'tileBoxes') assert.deepEqual(parts.find((part) => part.tiles).tiles.map(({ text }) => text), labels(model.tiles, order.tiles), where);
      else assert.deepEqual(parts.filter((part) => part.choices).map(({ choices }) => choices.map(({ text }) => text)), model.dropdowns.map(({ id, options }) => labels(options, order.dropdowns[id])), where);
    }
  });
  assert.equal(modes.size, 4);
});

test('the exports carry them, and the drawing code draws each kind', async () => {
  const { question } = ofKind('openSortBoard')[0];
  const model = await buildAssignmentWorksheetModel({ entries: [{ question }] });
  assert.equal(model.sections[0].questions[0].parts[0].cards.length, question.items.length);
  const drawing = sourceOf('platform/resources/assignmentWorksheetPdf.js');
  assert.match(drawing, /const FILLED_IN = \[\s*\['cards', cardsNode\], \['grid', gridNode\], \['tiles', tilesNode\], \['sentence', sentenceNode\],/);
  assert.match(drawing, /if \(kind && !part\.label\) return draw\(part\[kind\], part\);/);
});

test('a fraction with raised numbers in plain words is set as powers', () => {
  // "n²/n¹⁰" printed as n² over n^1^0 on the teacher copy and the answer key, and would on a card.
  assert.equal(unicodeSuperscriptsToMathMarkup('\\frac{x¹²}{x⁻²}', 'latex'), '\\frac{x^{12}}{x^{-2}}');
  assert.match(sourceOf('platform/resources/assignmentWorksheetPdf.js'), /if \(run\.isFraction\) appendMath\(unicodeSuperscriptsToMathMarkup\(run\.text, 'latex'\)\);/);
});

test('a figure to match and the graph of a choice have the screen\'s arrowheads, and a sort card none, as on screen', () => {
  const seen = { figureMatch: 0, graphChoicePreview: 0 };
  [...ofKind('figureMatch'), ...ofKind('graphChoicePreview')].forEach(({ question, where }) => {
    const { parts = [] } = printedCards(question);
    const graphs = parts.flatMap((part) => [part.graph, ...(part.cards ?? []).map(({ graph }) => graph)]).filter(Boolean);
    graphs.forEach((graph) => {
      // A curve by a rule goes on; one drawn through its author's points stops at them.
      const [first] = graph.curves;
      const goesOn = first && !first.dashed && first.points.length > 200;
      if (!goesOn) { assert.equal(graph.ends, undefined, where); return; }
      const arrows = graph.ends.filter(({ marker }) => marker === 'arrow');
      assert.ok(arrows.length >= 1 && arrows.length <= 2, `${where}: ${arrows.length} arrowheads`);
      arrows.forEach(({ point: [x, y], vector }) => {
        assert.ok(x >= graph.xMin && x <= graph.xMax && y >= graph.yMin && y <= graph.yMax, where);
        assert.ok(vector.some((step) => step !== 0), where);
      });
      seen[question.type] += 1;
    });
  });
  assert.ok(seen.graphChoicePreview >= 6, JSON.stringify(seen));
  ofKind('openSortBoard').forEach(({ question, where }) => printedCards(question).parts.flatMap(({ cards = [] }) => cards).forEach(({ graph }) => assert.equal(graph?.ends, undefined, where)));
  // By the function the screens themselves call for these two.
  for (const file of ['platform/workflow/FigureMatchStage.jsx', 'platform/workflow/WorkflowRunner.jsx']) assert.match(readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8'), /workflowEndpointMarkers\(\{ evaluate: functions\[0\], viewWindow \}\)/);
});
