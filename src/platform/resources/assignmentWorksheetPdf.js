import html2canvas from 'html2canvas';
import { convertAsciiMathToLatex, convertLatexToMarkup } from 'mathlive';
import 'mathlive/static.css';
import { isMathSegment, splitMathSegments, normalizePlainMathTypography, splitProseFractionRuns, unwrapMathSegment } from '../../components/common/mathSegments.js';
import { braceScriptGroups, latexEllipsis, latexFunctionNames, resolveMathDisplayFormat, unicodeSubscriptsToMathMarkup, unicodeSuperscriptsToMathMarkup } from '../../mathDisplayFormat.js';
import { stackDivisions } from '../../../functions/shared/stackDivisions.mjs';
import { PRINT_OUTPUT_MODES, worksheetFileName } from './assignmentWorksheetPdfModel.js';
import { graphsAcross, renderWorksheetVisual as drawVisual } from './assignmentWorksheetVisuals.js';
import { breakLongWords, formulaPieces, pictureCodeAsWords, wordPieces } from './worksheetLongContent.js';
import { answerLinePieces, withDrawnRoots, worksInDecimals } from './answerLineWords.js';
import { askedOnPaper } from './worksheetPaperWords.js';
import { flowQuestionsOntoPages, fontsArrived, squeezedRoom, whereTheyAre } from './worksheetPageFlow.js';

const PAGE_WIDTH = 816;
const PAGE_HEIGHT = 1056;
const PAGE_PADDING = 50;
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_PADDING * 2;
// 3/8 inch: many printers cannot print closer to the edge than 1/4.
const FOOT_MARGIN = 36;
// Between the last question and the line over the page's foot.
const ABOVE_FOOT = 8;

// The thin line round a box or a cell.
const LINED = { border: '1px solid #c7cdd4' };

const el = (tag, styles = {}, text = null) => {
  const node = document.createElement(tag);
  Object.assign(node.style, styles);
  if (text != null) node.textContent = text;
  return node;
};

const LONG_TEXT = 900;

// A formula wider than its line goes on to the next at its own signs, and any
// piece still too wide is drawn smaller. Called once the card is on its page.
const fitFormulas = (content) => {
  content.querySelectorAll('[data-formula]').forEach((span) => {
    const formula = latexFunctionNames(braceScriptGroups(span.dataset.formula, 'latex'));
    delete span.dataset.formula;
    const room = span.parentElement.clientWidth;
    const width = (node) => node.getBoundingClientRect().width;
    const shrink = (node) => {
      if (width(node) > room) node.style.fontSize = `${Math.floor((parseFloat(getComputedStyle(node).fontSize) * 100 * (room - 6)) / width(node)) / 100}px`;
    };
    if (!room || width(span) <= room) return;
    const pieces = formulaPieces(formula);
    if (pieces.length > 1) {
      const line = el('span');
      pieces.forEach((piece) => {
        const part = el('span', { display: 'inline-block', margin: '0 2px', fontSize: span.style.fontSize, verticalAlign: 'middle' });
        part.innerHTML = convertLatexToMarkup(piece);
        line.appendChild(part);
      });
      span.replaceWith(line);
      [...line.children].forEach(shrink);
    } else shrink(span);
  });
};

// Where what is on the page ends, its formulas set to its width and its tall answer lines given their air first.
const footOf = (content) => {
  fitFormulas(content);
  airTallLines(content);
  return content.getBoundingClientRect().bottom;
};

// How far down its page a question may come. Read off the foot itself, so moving or restyling the foot moves this with it.
const lowestLine = ({ page, footer }) => page.getBoundingClientRect().top + PAGE_HEIGHT - FOOT_MARGIN - footer.getBoundingClientRect().height - ABOVE_FOOT;

// What a question is asked about, by the name a reader gives it (`data-shows`): said on a further page that does not have it.
let shownSoFar = 0;
const shown = (node, name) => {
  if (node) Object.assign(node.dataset, { shows: name, shown: String(shownSoFar += 1) });
  return node;
};
const NAMES = { graph: 'graph', blankGraph: 'graph', graphChoices: 'graphs', numberLine: 'number line', mapping: 'mapping diagram', table: 'table', matrices: 'matrices', figure: 'picture', picture: 'picture' };
const renderWorksheetVisual = (visual) => shown(drawVisual(visual), NAMES[visual?.kind] || 'picture');

const appendRichText = (parent, value, { size = 15, weight = 400 } = {}) => {
  const line = el('div', { fontSize: `${size}px`, fontWeight: String(weight), lineHeight: '1.45', whiteSpace: 'pre-wrap' });
  const text = withDrawnRoots(pictureCodeAsWords(value));
  // Words that may take a page: in pieces, so that they can part between two.
  const long = text.length > LONG_TEXT;
  if (long) line.dataset.flowLead = '0';
  const appendMath = (latex) => {
    const span = el('span', {
      display: 'inline-block',
      margin: '0 2px',
      fontSize: `${size}px`,
      verticalAlign: 'middle',
    });
    // "x^(\frac{1}{3})" is a power: in LaTeX its bracket is braces (MathDisplay does the same).
    span.innerHTML = convertLatexToMarkup(latexFunctionNames(braceScriptGroups(latex, 'latex')));
    span.dataset.formula = latex;
    line.appendChild(span);
  };
  splitMathSegments(text).forEach((segment) => {
    if (!isMathSegment(segment)) {
      // A raw mathematical fraction can appear in plain prose the author
      // never wrapped in $…$ ("Simplify 2/3."). Stack it here too — this is
      // the printable worksheet, teacher copy and answer key, so a student
      // must never see a slash fraction that the on-screen version stacks.
      splitProseFractionRuns(segment).forEach((run) => {
        // "x¹²/x²": its raised digits are one exponent each, or it prints as x^1^2.
        if (run.isFraction) appendMath(unicodeSuperscriptsToMathMarkup(run.text, 'latex'));
        else if (long) wordPieces(run.text).forEach((piece) => line.appendChild(el('span', {}, breakLongWords(piece))));
        else line.appendChild(document.createTextNode(breakLongWords(run.text)));
      });
      return;
    }
    const math = unwrapMathSegment(segment);
    const span = el(math.inline ? 'span' : 'div', {
      display: math.inline ? 'inline-block' : 'block',
      margin: math.inline ? '0 2px' : '8px 0',
      fontSize: math.inline ? `${size}px` : `${Math.max(size + 3, 18)}px`,
      verticalAlign: 'middle',
    });
    // A sign typed as a key types it: ">=" for ≥.
    const formula = math.value.replace(/<=/g, '\\le ').replace(/>=/g, '\\ge ');
    span.innerHTML = convertLatexToMarkup(latexFunctionNames(braceScriptGroups(formula, 'latex')));
    span.dataset.formula = formula;
    line.appendChild(span);
  });
  parent.appendChild(line);
  return line;
};

// A label or a choice the screen draws whole as mathematics ("x^2 + 3x",
// "1/9^3"): made LaTeX by the steps MathDisplay takes, then set as any $…$ is.
const appendPrinted = (parent, { text, format } = {}, style) => {
  const words = normalizePlainMathTypography(text);
  if (!format) return appendRichText(parent, words, style);
  // "x^?": the exponent to find is raised. MathLive raises a "?" only as a group.
  const source = stackDivisions(words.replace(/^\$+|\$+$/g, '').replace(/\^\?/g, '^(?)'), { unicodeMath: true });
  const kind = resolveMathDisplayFormat(source, format);
  const markup = latexEllipsis(unicodeSuperscriptsToMathMarkup(unicodeSubscriptsToMathMarkup(source, kind), kind), kind);
  return appendRichText(parent, `$${kind === 'latex' ? markup : convertAsciiMathToLatex(markup)}$`, style);
};

// A root, a fraction or a power on a power reaches past its line and would touch the one above or below. The line's box
// does not tell: a root's is as high as a plain line's. With no line height a formula is as high as it is drawn, so it
// is measured so. A letter with a power is 1.12 of its type size at most, a root 1.21; a product of brackets can
// measure that too, and has air it could do without. Called once the card is on its page and its fonts are here.
const airTallLines = (content) => {
  const rows = [...content.querySelectorAll('[data-answer-line]')].map((row) => {
    delete row.dataset.answerLine;
    // MathLive's own element sets a line height too.
    return { row, formulas: [...row.children].flatMap((piece) => [...piece.children]).map((formula) => ({ formula, set: [formula, formula.firstElementChild].filter(Boolean) })) };
  });
  const each = (height) => rows.forEach(({ formulas }) => formulas.forEach(({ set }) => set.forEach((node) => { node.style.lineHeight = height; })));
  each('0');
  const tall = rows.map(({ formulas }) => formulas.some(({ formula }) => formula.getBoundingClientRect().height > 1.15 * parseFloat(formula.style.fontSize)));
  each('');
  rows.forEach(({ row }, index) => { if (tall[index]) row.style.padding = '4px 0'; });
};

const choiceList = (list, several = false) => {
  const short = list.every((choice) => String(choice.text).length <= 34);
  const choices = el('div', { display: 'grid', gap: '7px 16px', marginTop: '9px', gridTemplateColumns: short && list.length > 1 ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' });
  choices.dataset.flowLead = '0';
  list.forEach((choice) => {
    const row = el('div', { display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '14px' });
    row.appendChild(el('div', {
      width: '22px', height: '22px', border: '1.5px solid #5f6368', borderRadius: several ? '4px' : '50%', display: 'flex', boxSizing: 'border-box',
      alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '800', flex: '0 0 auto',
    }, choice.label));
    const body = el('div', { flex: '1 1 auto', minWidth: '0' });
    appendPrinted(body, choice, { size: 14, weight: 400 });
    row.appendChild(body);
    choices.appendChild(row);
  });
  return choices;
};

// The things a student sorts, chooses from or fills in (assignmentWorksheetCards.js), empty for a pencil.
const cardsNode = (cards) => {
  const pictures = cards.some((card) => card.graph);
  const across = cards.every((card) => card.graph) ? graphsAcross(cards.length) : pictures || cards.some((card) => String(card.text?.text ?? '').length > 60) ? 2 : 3;
  const grid = el('div', { marginTop: '11px', display: 'grid', gridTemplateColumns: `repeat(${across}, minmax(0, 1fr))`, gap: '8px', alignItems: 'stretch' });
  grid.dataset.flowLead = '0';
  cards.forEach((card) => {
    const node = el('div', { ...LINED, borderRadius: '7px', padding: '7px 9px', minWidth: '0' });
    appendPrinted(node, card.name, { size: 13, weight: 700 });
    if (card.text) appendPrinted(node, card.text, { size: 13, weight: 400 });
    (card.math || []).forEach((line) => appendPrinted(node, line, { size: 14, weight: 400 }));
    if (card.table) node.appendChild(tableNode([[{ text: 'x' }, ...card.table.x.map((text) => ({ text }))], [{ text: 'y' }, ...card.table.y.map((text) => ({ text }))]]));
    if (card.graph) node.appendChild(renderWorksheetVisual({ kind: 'graph', compact: true, graph: card.graph }));
    grid.appendChild(node);
  });
  return shown(grid, 'cards');
};

const tableNode = (rows, { first = 'auto', head = false, height = 'auto' } = {}) => {
  const table = el('table', { borderCollapse: 'collapse', marginTop: '8px', fontSize: '13px' });
  rows.forEach((row, rowIndex) => {
    const line = el('tr');
    row.forEach((cell, index) => {
      const node = el('td', { ...LINED, padding: '5px 10px', textAlign: index && !cell.wide ? 'center' : 'left', width: index ? 'auto' : first, height: rowIndex ? height : 'auto' });
      if (cell.mark) node.appendChild(el('div', { width: '15px', height: '15px', border: '1.5px solid #5f6368', borderRadius: '50%', margin: '2px auto', boxSizing: 'border-box' }));
      else appendPrinted(node, cell, { size: 13, weight: head && !rowIndex ? 700 : 400 });
      line.appendChild(node);
    });
    table.appendChild(line);
  });
  return table;
};

const gridNode = ({ header, columns, rows }) => {
  const table = tableNode([[header, ...columns], ...rows.map((row) => [row, ...columns.map(() => ({ mark: true }))])], { first: '52%', head: true });
  table.style.width = '100%';
  return shown(table, 'table');
};

const tilesNode = (tiles) => {
  const row = el('div', { marginTop: '9px', display: 'flex', flexWrap: 'wrap', gap: '8px' });
  tiles.forEach((tile) => {
    const node = el('div', { border: '1.5px solid #5f6368', borderRadius: '6px', padding: '5px 13px' });
    appendPrinted(node, tile, { size: 14, weight: 600 });
    row.appendChild(node);
  });
  return row;
};

const sentenceNode = (segments) => {
  const box = () => el('span', { display: 'inline-block', width: '74px', height: '28px', border: '1.5px solid #5f6368', borderRadius: '5px', boxSizing: 'border-box' });
  const row = el('div', { marginTop: '12px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' });
  segments.forEach((segment) => {
    if (segment.kind === 'text') { appendRichText(row, segment.text.trim(), { size: 14, weight: 600 }); return; }
    if (segment.kind === 'fraction') {
      const fraction = el('span', { display: 'inline-flex', flexDirection: 'column', gap: '4px' });
      fraction.append(box(), el('span', { borderTop: '2px solid #202124' }), box());
      row.appendChild(fraction);
      return;
    }
    if (segment.number) row.appendChild(el('span', { fontSize: '11px', fontWeight: '800', color: '#174ea6' }, `(${segment.number})`));
    row.appendChild(box());
  });
  return row;
};

// `sideways`: its headings run down the first column. `wide`: its blank cells are written in, so it takes the card's width.
const writtenTableNode = (rows, { sideways = false, wide = false } = {}) => {
  const table = tableNode(rows, { head: !sideways, height: rows.some((row) => row.some((cell) => cell.text === '')) ? '30px' : 'auto' });
  if (wide) table.style.width = '100%';
  return shown(table, 'table');
};
const mappingNode = (pairs, { names: [domainLabel, rangeLabel] }) => renderWorksheetVisual({ kind: 'mapping', pairs, saysPairs: false, domainLabel, rangeLabel });
const matricesNode = (items) => renderWorksheetVisual({ kind: 'matrices', items });

const FILLED_IN = [
  ['cards', cardsNode], ['grid', gridNode], ['tiles', tilesNode], ['sentence', sentenceNode],
  ['table', writtenTableNode], ['mapping', mappingNode], ['matrices', matricesNode],
];

// One part: its letter (none where its author marked the parts), what it asks, and its choices or a line to write on.
const partNode = (part) => {
  const [kind, draw] = FILLED_IN.find(([name]) => part[name]) || [];
  if (kind && !part.label) return draw(part[kind], part);
  const node = el('div', { marginTop: '11px', display: 'flex', gap: '8px', alignItems: 'baseline', ...(part.indent ? { paddingLeft: '22px' } : {}) });
  if (part.mark) node.appendChild(el('div', { flex: '0 0 20px', fontSize: '14px', fontWeight: '800', lineHeight: '1.45', color: '#174ea6' }, part.mark));
  const body = el('div', { flex: '1 1 auto', minWidth: '0' });
  // Taller than a page, it parts between its choices, its letter and words on both.
  if (part.choices?.length) { node.dataset.flowLead = part.mark ? '1' : '0'; body.dataset.flowLead = part.graph ? '2' : '1'; }
  const ask = el('div', { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '4px 10px' });
  if (part.graph) body.appendChild(renderWorksheetVisual({ kind: 'graph', graph: part.graph }));
  if (part.label) {
    const label = el('div', { flex: '0 1 auto', minWidth: '0' });
    appendPrinted(label, part.label, { size: 14, weight: 600 });
    ask.appendChild(label);
  }
  if (!part.choices?.length && !part.told) ask.appendChild(el('div', { flex: '1 1 200px', height: '26px', borderBottom: '1.5px solid #5f6368' }));
  body.appendChild(ask);
  if (part.choices?.length) body.appendChild(choiceList(part.choices, part.several));
  // A step's own table stays with its words.
  if (kind) body.appendChild(draw(part[kind], part));
  node.appendChild(body);
  return node;
};

const graphWorkspace = () => {
  const wrap = el('div', { marginTop: '12px', display: 'flex', justifyContent: 'center' });
  const size = 220;
  const center = size / 2;
  const lines = [];
  for (let x = 10; x < size; x += 10) lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${size}" stroke="#e2e6ea" stroke-width="1"/>`);
  for (let y = 10; y < size; y += 10) lines.push(`<line x1="0" y1="${y}" x2="${size}" y2="${y}" stroke="#e2e6ea" stroke-width="1"/>`);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.style.border = '1px solid #9aa0a6';
  svg.innerHTML = `${lines.join('')}<line x1="${center}" y1="0" x2="${center}" y2="${size}" stroke="#5f6368" stroke-width="2"/><line x1="0" y1="${center}" x2="${size}" y2="${center}" stroke="#5f6368" stroke-width="2"/>`;
  wrap.appendChild(svg);
  return wrap;
};

// Room for the work, with lines to write on. (html2canvas draws no repeating
// gradient, so each line is a line.) `least`: how small a full page may make it.
const LINE_GAP = 28;
const linedWorkspace = (height = 118, { lines = Math.ceil(height / LINE_GAP), least = null } = {}) => {
  const box = el('div', {
    height: `${height}px`, marginTop: '12px', ...LINED, borderRadius: '8px', boxSizing: 'border-box',
    backgroundColor: '#fff', position: 'relative', overflow: 'hidden',
  });
  for (let line = 1; line < lines; line += 1) {
    box.appendChild(el('div', { position: 'absolute', left: '10px', right: '10px', top: `${line * LINE_GAP - 1}px`, height: '1px', background: 'currentColor', opacity: '0.14' }));
  }
  if (least !== null) box.dataset.room = String(least);
  return box;
};

// Take up to what it can spare from a card's room for work, or on a teacher's
// copy, where the answer is printed above it, all of it.
const squeezeRoom = (card, over) => {
  const box = card.lastElementChild;
  if (box?.dataset?.room === undefined) return false;
  const height = squeezedRoom({ height: box.offsetHeight, least: Number(box.dataset.room), over });
  if (height) box.style.height = `${height}px`;
  else if (height === 0) box.remove();
  return height !== null;
};

// A question's card: its border and its number. `title` says which piece it is.
const cardShell = (question, title = 'Question') => {
  const card = el('article', {
    border: '1px solid #d7dce2', borderRadius: '10px', padding: '14px 16px', margin: '0 0 14px',
    breakInside: 'avoid', background: '#fff', color: '#202124', boxSizing: 'border-box',
  });
  card.dataset.worksheetCard = 'true';
  const header = el('div', { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' });
  header.appendChild(el('div', {
    width: '28px', height: '28px', borderRadius: '50%', background: '#e8f0fe', color: '#174ea6',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '13px', flex: '0 0 auto',
  }, String(question.number)));
  header.appendChild(el('div', { fontSize: '11px', fontWeight: '800', color: '#5f6368', textTransform: 'uppercase', letterSpacing: '.06em' }, title));
  card.appendChild(header);

  return card;
};

// How the question begins, over each piece of it on a further page: whole words, whole formulas.
const REMINDER = 90;
const reminderOf = (prompt) => {
  let words = '';
  for (const segment of splitMathSegments(String(prompt ?? '').replace(/\s+/g, ' ').trim())) {
    for (const piece of isMathSegment(segment) ? [segment] : segment.split(/(?<=\s)/)) {
      if (words && words.length + piece.length > REMINDER) return `${words.trim()} …`;
      words += piece;
    }
  }
  return words;
};
const continuedCard = (question) => {
  const card = cardShell(question, 'Question · continued');
  const reminder = reminderOf(question.prompt);
  if (reminder) Object.assign(appendRichText(card.lastElementChild.lastElementChild, reminder, { size: 11, weight: 400 }).style, { display: 'inline', marginLeft: '8px', textTransform: 'none', letterSpacing: 'normal' });
  return card;
};

// "Its graph is on page 5.", under the title of a piece that goes on without it. Each picture has a number (`data-shown`) that
// a copy or a cut keeps, so two graphs of one question are two. One that is on both pages is in the first block of `rest`, and
// stays there however `rest` is cut in its turn; so what `rest` goes without is known before it is on its page.
const thingsIn = (card) => [...card.querySelectorAll('[data-shows]')].filter((one) => !one.parentElement.closest('[data-shows]')).map(({ dataset }) => dataset);
const tellWhereThingsAre = (pageNumber) => {
  // What the pieces before each one showed: number to `{ name, pages }`.
  const before = new Map();
  return (card, rest) => {
    const left = new Map(before.get(card));
    thingsIn(card).forEach(({ shown: number, shows: name, part }) => {
      // One that is cut is on all its pages. One drawn again is looked for on the nearest.
      left.set(number, { name, pages: part ? [...(left.get(number)?.pages || []), pageNumber()] : [pageNumber()] });
    });
    before.set(rest, left);
    const here = new Set(thingsIn(rest).map(({ shown: number }) => number));
    const words = whereTheyAre([...left].filter(([number]) => !here.has(number)).map(([, thing]) => thing));
    if (words) rest.firstElementChild.lastElementChild.appendChild(el('div', { fontSize: '13px', fontWeight: '700', color: rest.style.color, textTransform: 'none', letterSpacing: 'normal', marginTop: '3px' }, words));
  };
};

// In place of a question that could not be drawn or fitted (worksheetPageFlow.js).
const noticeCard = (question) => {
  const card = cardShell(question);
  appendRichText(card, 'This question could not be printed whole. Open it in MathMaster to see all of it.', { size: 14, weight: 650 });
  return card;
};

const hasRoomBeside = (visual) => visual?.kind === 'blankGraph' && visual.givesRoom === true;

// WHAT A QUESTION'S PARTS ARE ASKED ABOUT GOES WITH THEM. A graph stands beside its parts, and any piece of the question on
// another page has it again (`flowLead`), so nothing is asked away from it. A small table, matrices or one row of graphs to
// match stand over them, and come again the same way. Never a plane or table the student fills in: there would be two.
const SHORT = 400;
const isShort = ({ label, choices = [], graph, ...part }) => !graph && !FILLED_IN.some(([name]) => name !== 'tiles' && part[name])
  && [label, ...choices].every((words) => String(words?.text ?? '').length <= SHORT) && choices.length <= 8;
const comesAgain = (visual) => visual?.kind === 'matrices'
  || (visual?.kind === 'graphChoices' && visual.graphs?.length <= 3)
  || (visual?.kind === 'table' && visual.table?.rows?.length <= 8 && !visual.table.rows.some((row) => Object.values(row).some((cell) => String(cell?.text ?? cell ?? '').trim() === '')));
/** `{ graph }` or `{ over }`, the pictures that go with the parts, or a graph by itself, and the parts that are asked about them. Null for any other question. */
const askedAbout = (visuals, parts) => {
  const [first, ...others] = parts;
  // A graph its author gave as the first thing in the question, with no words of its own.
  if (!visuals.length && first?.graph && first.told && !first.label && others.length && others.every(isShort)) return { graph: { kind: 'graph', graph: first.graph }, parts: others };
  if (visuals.length !== 1 || !parts.every(isShort)) return null;
  if (visuals[0].kind === 'graph') return { graph: visuals[0], parts };
  return parts.length && comesAgain(visuals[0]) ? { over: visuals[0], parts } : null;
};
// This few, and the room for the work fills the column under them; of more, those below the graph take the card's width.
const FEW_PARTS = 4;
const askedNode = ({ graph, over, parts }, room) => {
  const wrap = el('div', room
    ? { display: 'grid', gridTemplateColumns: '360px minmax(0, 1fr)', gridTemplateRows: `${'auto '.repeat(parts.length)}minmax(84px, 1fr)`, columnGap: '16px' }
    : { display: 'flow-root' });
  wrap.dataset.flowLead = '1';
  wrap.dataset.flowStart = 'true';
  const figure = renderWorksheetVisual(graph || over);
  const nodes = parts.map(partNode);
  if (room) {
    Object.assign(figure.style, { gridColumn: '1', gridRow: `1 / span ${parts.length + 1}`, justifyContent: 'flex-start' });
    [...nodes, room].forEach((node) => { node.style.gridColumn = '2'; });
    room.style.height = 'auto';
    nodes.push(room);
  } else if (graph) Object.assign(figure.style, { float: 'left', width: '360px', margin: '11px 16px 6px 0' });
  wrap.append(figure, ...nodes);
  return wrap;
};

// Some questions open with their situation and hold it apart as well: it is printed once.
const saidAgain = ({ scenario, prompt }) => String(prompt ?? '').replace(/\s+/g, ' ').trim().startsWith(String(scenario).replace(/\s+/g, ' ').trim());

const questionNode = (question, outputMode = PRINT_OUTPUT_MODES.STUDENT) => {
  question = { ...question, outputMode };
  const card = cardShell(question);

  if (question.directions) appendRichText(card, question.directions, { size: 12, weight: 650 });
  if (question.scenario && !saidAgain(question)) {
    Object.assign(appendRichText(card, question.scenario, { size: 13, weight: 400 }).style, { margin: '7px 0 9px', padding: '9px 11px', background: '#f8f9fa', borderLeft: '4px solid #9aa0a6', borderRadius: '0 6px 6px 0' });
  }
  appendRichText(card, question.prompt || 'Complete this question.', { size: 16, weight: 650 });

  const givens = Array.isArray(question.givens) ? question.givens.filter(Boolean) : [];
  if (givens.length) {
    const givenBox = el('div', {
      marginTop: '10px', padding: '9px 11px', border: '1px solid #d7dce2', borderRadius: '8px',
      background: '#fbfcfe',
    });
    givenBox.dataset.flowLead = '1';
    givenBox.appendChild(el('div', {
      fontSize: '10.5px', fontWeight: '900', color: '#5f6368',
      textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: '4px',
    }, 'Given'));
    givens.forEach((line) => appendRichText(givenBox, line, { size: 13, weight: 600 }));
    card.appendChild(givenBox);
  }

  if (question.choices?.length) {
    const choices = el('div', { display: 'grid', gap: '7px', marginTop: '11px' });
    choices.dataset.flowLead = '0';
    question.choices.forEach((choice) => {
      const row = el('div', { display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '14px' });
      row.appendChild(el('div', {
        width: '22px', height: '22px', border: '1.5px solid #5f6368', borderRadius: '50%', display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '800', flex: '0 0 auto', marginTop: '1px',
      }, choice.label));
      const body = el('div', { flex: '1 1 auto' });
      appendRichText(body, choice.text, { size: 14, weight: 400 });
      row.appendChild(body);
      choices.appendChild(row);
    });
    card.appendChild(choices);
  }

  const visuals = Array.isArray(question.visuals) ? question.visuals : [];
  const parts = outputMode === PRINT_OUTPUT_MODES.ANSWER_KEY ? [] : question.parts || [];
  const asked = askedAbout(visuals, parts);
  const answerLines = Array.isArray(question.answerLines) ? question.answerLines.filter(Boolean) : [];
  // A copy that prints the answer has no room to work it out in.
  const roomForWork = !answerLines.length && outputMode !== PRINT_OUTPUT_MODES.ANSWER_KEY;
  const roomInColumn = Boolean(asked?.graph && roomForWork && asked.parts.length <= FEW_PARTS);
  // On a teacher's copy the answer is one more thing that stays with the graph.
  const withAnswer = asked && !roomInColumn ? askedNode(asked, null) : card;
  if (asked) card.appendChild(roomInColumn ? askedNode(asked, linedWorkspace(0, { lines: 40 })) : withAnswer);
  else visuals.forEach((visual) => {
    const node = renderWorksheetVisual(visual);
    if (!node) return;
    if (!roomForWork || !hasRoomBeside(visual)) { card.appendChild(node); return; }
    // A plane to draw on, with the room for the work beside it: two such questions share a page.
    const beside = el('div', { display: 'flex', gap: '14px', alignItems: 'stretch' });
    // The plane's own empty margin is closed up a little, or the second card misses the page by a line.
    Object.assign(node.style, { flex: '0 0 430px', margin: visual.bounds?.xAxisLabel || visual.bounds?.xAxisUnit ? '4px 0 6px' : '4px 0 -18px' });
    const work = linedWorkspace(0, { lines: 40 });
    Object.assign(work.style, { flex: '1 1 auto', height: 'auto', margin: '30px 0 4px' });
    beside.append(node, work);
    card.appendChild(beside);
  });

  // Each part is a block of its own, so a long question parts between them.
  if (!asked) parts.forEach((part) => card.appendChild(partNode(part)));

  const solutionLines = Array.isArray(question.solutionLines) ? question.solutionLines.filter(Boolean) : [];
  if (answerLines.length) {
    const answerBox = el('div', {
      marginTop: '12px', padding: '10px 12px', border: '1px solid #81c995', borderRadius: '8px',
      background: '#e6f4ea', color: '#137333', display: 'flow-root',
    });
    answerBox.dataset.flowLead = '1';
    answerBox.appendChild(el('div', { fontWeight: '900', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '5px' }, 'Answer'));
    const decimals = worksInDecimals({ ...question, answerLines });
    answerLines.forEach((line) => {
      const row = el('div', { fontSize: '13px', lineHeight: '1.45' });
      row.dataset.answerLine = '1';
      answerLinePieces(line, { decimals }).forEach((piece) => { appendPrinted(row, piece, { size: 13, weight: 700 }).style.display = 'inline'; });
      answerBox.appendChild(row);
    });
    withAnswer.appendChild(answerBox);
  }
  if (solutionLines.length) {
    const solutionBox = el('div', {
      marginTop: '9px', padding: '10px 12px', border: '1px solid #c5d5ef', borderRadius: '8px',
      background: '#f8fbff', color: '#3c4043', display: 'flow-root',
    });
    solutionBox.dataset.flowLead = '1';
    solutionBox.appendChild(el('div', { fontWeight: '900', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '5px', color: '#174ea6' }, 'Solution / explanation'));
    solutionLines.forEach((line, index) => appendRichText(solutionBox, `${index + 1}. ${line}`, { size: 12, weight: 500 }));
    withAnswer.appendChild(solutionBox);
  }

  // Or a little less, where that keeps the question on its page (squeezeRoom). Where every part has a line or choices of its own, it may go.
  const room = (height) => linedWorkspace(height, { least: asked ? 0 : Math.round(height * 0.6) });
  if (parts.length) {
    // A sort is done on its own lines.
    if (roomForWork && !roomInColumn && !parts.some((part) => part.cards)) card.appendChild(room(72));
  } else if (roomForWork && !roomInColumn) {
    const type = String(question.type || '').toLowerCase();
    const visualKinds = new Set(visuals.map((visual) => visual?.kind).filter(Boolean));
    const hasConstructionWorkspace = ['blankGraph', 'numberLine', 'mapping'].some((kind) => visualKinds.has(kind));
    const tableCarriesResponseSpace = visualKinds.has('table');
    if (!hasConstructionWorkspace && !tableCarriesResponseSpace) {
      const height = type.includes('step') || type.includes('system') || type.includes('literal')
        ? 150
        : visualKinds.has('graph') || visualKinds.has('graphChoices') ? 92 : 108;
      card.appendChild(room(height));
    } else if (type === 'multianswer' || type === 'relationshipmodel' || type === 'relationmapping' || visuals.some((visual) => visual?.givesRoom && !hasRoomBeside(visual))) {
      card.appendChild(room(72));
    }
  }
  return card;
};

const pageNode = ({ model, firstPage }) => {
  const page = el('div', {
    width: `${PAGE_WIDTH}px`, minHeight: `${PAGE_HEIGHT}px`, height: `${PAGE_HEIGHT}px`, boxSizing: 'border-box',
    padding: `${PAGE_PADDING}px`, background: '#fff', color: '#202124', fontFamily: 'Arial, Helvetica, sans-serif',
    position: 'relative', overflow: 'hidden',
  });
  const content = el('div', { width: `${CONTENT_WIDTH}px` });
  if (firstPage) {
    content.appendChild(el('div', { fontSize: '11px', fontWeight: '800', color: '#5f6368', letterSpacing: '.09em', textTransform: 'uppercase' }, `MathMaster ${model.documentLabel || 'Printable Assignment'}`));
    content.appendChild(el('h1', { fontSize: '26px', margin: '5px 0 8px', lineHeight: '1.15', color: 'inherit' }, model.title));
    const meta = el('div', { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 18px', fontSize: '12.5px', color: '#3c4043', paddingBottom: '12px', marginBottom: '14px', borderBottom: '2px solid #1a73e8' });
    if (model.outputMode === PRINT_OUTPUT_MODES.STUDENT) {
      meta.appendChild(el('div', {}, `Student: ${model.studentName || '____________________________'}`));
      meta.appendChild(el('div', {}, `Class: ${model.classPeriod || '________________'}`));
    } else {
      meta.appendChild(el('div', {}, `Version: ${model.studentName || 'Shared assignment version'}`));
      meta.appendChild(el('div', {}, model.outputMode === PRINT_OUTPUT_MODES.ANSWER_KEY ? 'Teacher use only · compact answer key' : 'Teacher use only · answers and available solutions included'));
    }
    if (model.dueAt) {
      const date = new Date(model.dueAt);
      meta.appendChild(el('div', {}, `Due: ${Number.isNaN(date.getTime()) ? String(model.dueAt) : date.toLocaleString()}`));
    }
    if (model.outputMode === PRINT_OUTPUT_MODES.STUDENT) {
      meta.appendChild(el('div', {}, 'Show your work. Submit answers in MathMaster unless your teacher says otherwise.'));
    }
    content.appendChild(meta);
  } else {
    const carry = el('div', { display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '11px', color: '#5f6368', paddingBottom: '8px', marginBottom: '12px', borderBottom: '1px solid #d7dce2' });
    carry.appendChild(el('span', {}, model.title));
    carry.appendChild(el('span', {}, model.outputMode === PRINT_OUTPUT_MODES.STUDENT ? (model.studentName || 'Student') : (model.documentLabel || 'Teacher Copy')));
    content.appendChild(carry);
  }
  page.appendChild(content);
  const footer = el('footer', {
    position: 'absolute', left: `${PAGE_PADDING}px`, right: `${PAGE_PADDING}px`, bottom: `${FOOT_MARGIN}px`,
    display: 'flex', justifyContent: 'space-between', color: '#80868b', fontSize: '10px', borderTop: '1px solid #e8eaed', paddingTop: '6px',
  });
  footer.dataset.worksheetFooter = 'true';
  footer.appendChild(el('span', {}, `MathMaster • ${model.documentLabel || 'Printable Assignment'}`));
  footer.appendChild(el('span', {}, 'Page'));
  page.appendChild(footer);
  return { page, content, footer };
};

const waitForPaint = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

const buildPages = async (model) => {
  const host = el('div', { position: 'fixed', left: '-10000px', top: '0', width: `${PAGE_WIDTH}px`, zIndex: '-1', pointerEvents: 'none', background: '#fff' });
  document.body.appendChild(host);
  const pages = [];
  let current = pageNode({ model, firstPage: true });
  host.appendChild(current.page);
  pages.push(current.page);

  let waitForFonts = true;
  const newPage = () => {
    current = pageNode({ model, firstPage: false });
    host.appendChild(current.page);
    pages.push(current.page);
  };

  try {
    await flowQuestionsOntoPages({
      sections: (model.sections || []).map((section) => ({ label: section.label, questions: (section.questions || []).map(askedOnPaper) })),
      card: (question) => questionNode(question, model.outputMode),
      continuedCard,
      notice: noticeCard,
      heading: (text) => el('h2', { fontSize: '17px', color: '#174ea6', margin: '10px 0 9px', lineHeight: '1.2' }, text),
      content: () => current.content,
      newPage,
      goesOn: tellWhereThingsAre(() => pages.length),
      squeeze: (card) => squeezeRoom(card, footOf(current.content) - lowestLine(current)),
      overflows: async () => {
        await waitForPaint();
        // Painting a card asks for its fonts; it is measured, and later drawn, once they are here.
        if (waitForFonts) waitForFonts = await fontsArrived(document.fonts);
        return footOf(current.content) > lowestLine(current);
      },
    });
    pages.forEach((page, index) => {
      const footer = page.querySelector('[data-worksheet-footer="true"]');
      if (footer?.lastChild) footer.lastChild.textContent = `Page ${index + 1} of ${pages.length}`;
    });
    return { host, pages };
  } catch (error) {
    host.remove();
    throw error;
  }
};

const dataUrlBytes = (dataUrl) => {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
};
const asciiBytes = (value) => new TextEncoder().encode(value);
const concatBytes = (chunks) => {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  chunks.forEach((chunk) => { out.set(chunk, offset); offset += chunk.length; });
  return out;
};

const buildImagePdf = (images) => {
  const chunks = [];
  const offsets = [0];
  let byteLength = 0;
  const push = (chunk) => {
    const bytes = typeof chunk === 'string' ? asciiBytes(chunk) : chunk;
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  push('%PDF-1.4\n%MM\n');
  const objectCount = 2 + images.length * 3;
  const addObject = (id, bodyParts) => {
    offsets[id] = byteLength;
    push(`${id} 0 obj\n`);
    bodyParts.forEach(push);
    push('\nendobj\n');
  };
  addObject(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  const pageObjectIds = images.map((_, index) => 3 + index * 3);
  addObject(2, [`<< /Type /Pages /Count ${images.length} /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] >>`]);
  images.forEach((image, index) => {
    const pageId = 3 + index * 3;
    const imageId = pageId + 1;
    const contentId = pageId + 2;
    addObject(pageId, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im${index + 1} ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`]);
    addObject(imageId, [`<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`, image.bytes, '\nendstream']);
    const command = `q\n612 0 0 792 0 0 cm\n/Im${index + 1} Do\nQ\n`;
    addObject(contentId, [`<< /Length ${asciiBytes(command).length} >>\nstream\n${command}endstream`]);
  });
  const xrefOffset = byteLength;
  push(`xref\n0 ${objectCount + 1}\n`);
  push('0000000000 65535 f \n');
  for (let id = 1; id <= objectCount; id += 1) push(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
  return concatBytes(chunks);
};

export const generateAssignmentWorksheetPdfBlob = async (model) => {
  if (typeof document === 'undefined') throw new Error('Assignment PDFs can only be generated in the browser.');
  if (!model?.sections?.some((section) => section.questions?.length)) throw new Error('No currently available assignment questions can be exported yet.');
  const { host, pages } = await buildPages(model);
  try {
    const images = [];
    for (const page of pages) {
      const canvas = await html2canvas(page, {
        backgroundColor: '#ffffff', scale: 2, useCORS: true, logging: false, width: PAGE_WIDTH, height: PAGE_HEIGHT,
      });
      images.push({ width: canvas.width, height: canvas.height, bytes: dataUrlBytes(canvas.toDataURL('image/jpeg', 0.96)) });
    }
    const pdfBytes = buildImagePdf(images);
    return { blob: new Blob([pdfBytes], { type: 'application/pdf' }), pageCount: images.length, byteLength: pdfBytes.length };
  } finally {
    host.remove();
  }
};

export const downloadAssignmentWorksheetPdf = async ({ model } = {}) => {
  const result = await generateAssignmentWorksheetPdfBlob(model);
  const url = URL.createObjectURL(result.blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = worksheetFileName({ assignmentTitle: model?.title, studentName: model?.studentName, outputMode: model?.outputMode });
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return result;
};
