#!/usr/bin/env node
/**
 * A SQUARE BRACKET ON ∞, OLD CODE AGAINST NEW, ON THE REAL LESSONS.
 *
 * WHY (tgp-u1-2, docs/reviews/2026-11-21-thanksgiving-packet-tool-check.md).
 * `[-1, ∞]` was marked right: both interval readers turned a `]` on ∞ into
 * `)`. They now read a student's square bracket on ∞ as wrong, and an
 * authored key as its author meant it. This audit measures what that moves.
 * The change may move exactly one kind of verdict: an answer with a square
 * bracket on ∞, from right to wrong. Every key, in every spelling, must stay
 * right, and the screen and the server must still agree.
 *
 * WHAT IS GRADED. Every lesson in teacher-import-jsons, compiled as a teacher
 * imports it (the grading parity audit's real items, Question Family slots
 * drawn on two seats):
 *
 *   typed boxes   every multiAnswer / table box whose key is interval
 *                 notation with an infinite end: screen (the shared grader
 *                 and the box's entry guards) and server (gradeServerResponse
 *                 on the bytes the screen sends), as
 *                 scripts/lib/gradingParityAudit/audit.mjs grades them;
 *   number line   every intervalNumberLine item with an infinite end that
 *                 asks for notation: device (gradeToolCheck) and server, the
 *                 graph drawn right and the notation typed;
 *   graph boxes   every interval box on a graph (Graph Analysis, Function
 *                 Graph and Function Investigation analysis parts) whose
 *                 accepted answer has an infinite end, graded by
 *                 gradeAnalysisPart (one shared function on both paths).
 *
 * THE ANSWERS. Built from the key's text alone, so what is right never depends
 * on the code under test:
 *
 *   right             the key as written, and in ∞, \infty and inf;
 *   squareOnInfinity  the key with the bracket on each infinite end made
 *                     square (each end alone, and all of them), in the same
 *                     spellings.
 *
 * Also listed: every authored string in teacher-import-jsons that writes a
 * square bracket on ∞ (a key or an example). There should be none.
 *
 *   git worktree add /tmp/base origin/main && ln -s "$PWD/node_modules" /tmp/base/node_modules \
 *     && ln -s "$PWD/functions/node_modules" /tmp/base/functions/node_modules
 *   node scripts/audit-interval-infinity-brackets.mjs --base /tmp/base [--out moves.json]
 *
 * Exit 1 when a verdict moves other than a square bracket on ∞ from right to
 * wrong, when a right answer is not right on this tree, or when the screen and
 * the server disagree on this tree. Read-only: it writes only the --out file.
 */
import './lib/operatorLoadGuard.mjs';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argOf = (name, fallback = null) => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
};
const BASE = argOf('--base');
const OUT = argOf('--out');
if (!BASE) {
  console.error('usage: node scripts/audit-interval-infinity-brackets.mjs --base <worktree of the base commit> [--out file]');
  process.exit(2);
}
const load = (root, relative) => import(pathToFileURL(path.join(path.resolve(root), relative)).href);
const plain = (value) => JSON.parse(JSON.stringify(value));
const text = (value) => String(value ?? '');

/* ------------------------------------------------------------ the answers */

const INFINITE = /(\\infty|∞|\binf(?:inity)?\b)/i;
// One interval piece, with MathLive's \left / \right and \lbrack / \rbrack.
const PIECE = /(\\left\s*)?(\[|\(|\\lbrack)([^,[\]()]*?),([^,[\]()]*?)(\\right\s*)?(\]|\)|\\rbrack)/g;

/** The pieces of a key, with which ends are infinite. */
const piecesOf = (key) => [...text(key).matchAll(PIECE)].map((match) => ({
  match: match[0], index: match.index, open: match[2], close: match[6],
  loInfinite: INFINITE.test(match[3]), hiInfinite: INFINITE.test(match[4]),
}));

const hasInfiniteEnd = (key) => piecesOf(key).some((piece) => piece.loInfinite || piece.hiInfinite);

/** The key with the bracket on the chosen infinite ends made square. */
const squared = (key, chosen) => {
  let out = '';
  let cursor = 0;
  const source = text(key);
  piecesOf(source).forEach((piece, index) => {
    out += source.slice(cursor, piece.index);
    let body = piece.match;
    if (chosen.has(`${index}:lo`)) body = body.replace(/^(\\left\s*)?(\(|\\lbrack|\[)/, (_, left = '') => `${left}[`);
    if (chosen.has(`${index}:hi`)) body = body.replace(/(\\right\s*)?(\)|\\rbrack|\])$/, (_, right = '') => `${right}]`);
    out += body;
    cursor = piece.index + piece.match.length;
  });
  return out + source.slice(cursor);
};

const spellings = (value) => [...new Set([
  value,
  value.replace(/\\infty/g, '∞').replace(/\binf(?:inity)?\b/gi, '∞'),
  value.replace(/∞/g, '\\infty').replace(/\binf(?:inity)?\b/gi, '\\infty'),
  value.replace(/\\infty/g, 'inf').replace(/∞/g, 'inf'),
])];

/** Right and square-bracket answers for one key. */
const answersFor = (key) => {
  const ends = piecesOf(key).flatMap((piece, index) => [
    ...(piece.loInfinite && !/\[|lbrack/.test(piece.open) ? [`${index}:lo`] : []),
    ...(piece.hiInfinite && !/\]|rbrack/.test(piece.close) ? [`${index}:hi`] : []),
  ]);
  const choices = [...ends.map((end) => new Set([end])), ...(ends.length > 1 ? [new Set(ends)] : [])];
  return [
    ...spellings(text(key)).map((response) => ({ response, built: 'right' })),
    ...[...new Set(choices.flatMap((chosen) => spellings(squared(key, chosen))))].map((response) => ({ response, built: 'squareOnInfinity' })),
  ];
};

/* ------------------------------------------------------------ the graders, per tree */

const gradersFrom = async (root) => {
  const audit = await load(root, 'scripts/lib/gradingParityAudit/audit.mjs');
  const { gradeServerResponse } = await load(root, 'functions/shared/serverGrading/serverResponseGrading.mjs');
  const { gradeToolCheck } = await load(root, 'src/tools/shared/sharedToolGrading.js');
  const numberLine = (await load(root, 'functions/shared/serverGrading/tools/intervalNumberLine.mjs')).default;
  const { graphGradersFrom } = await load(root, 'scripts/lib/graphIntervalSweep.mjs');
  const graph = await graphGradersFrom(path.resolve(root));
  return {
    typed: (question, box, value) => {
      const screen = audit.screenVerdict(question, box, value);
      return { screen: screen.verdict, server: audit.serverVerdict(question, screen, box).verdict };
    },
    numberLine: (question, work) => {
      const device = gradeToolCheck(numberLine, question, work);
      const server = gradeServerResponse({ question, response: plain(device.toolResponse) });
      const part = (result) => (result.parts.find((entry) => entry.id === 'interval')?.isCorrect === true && result.isCorrect === true ? 'right' : 'wrong');
      return { screen: part(device), server: part(server) };
    },
    graphModel: (question) => graph.modelFor(question),
    graph: (workspace, part, response) => {
      const verdict = graph.grade(workspace, part, response);
      const read = verdict === 'throws' ? 'throws' : verdict ? 'right' : 'wrong';
      // One shared function grades the box on the screen and on the server.
      return { screen: read, server: read };
    },
  };
};

/* ------------------------------------------------------------ the corpus */

const { realItems } = await load(ROOT, 'scripts/lib/gradingParityAudit/realItems.mjs');
const { typedBoxesOf } = await load(ROOT, 'scripts/lib/gradingParityAudit/audit.mjs');
const { normalizeIntervals, intervalsToNotation, intervalsToInequality, resolveIntervalAsk } = await load(ROOT, 'functions/shared/toolMath/intervalNumberLine/intervalMath.mjs');
const { createGraphQuestionCorpus, offerTeacherImports } = await load(ROOT, 'scripts/lib/graphIntervalSweep.mjs');

const trees = { base: await gradersFrom(BASE), current: await gradersFrom(ROOT) };
const { items, failures } = realItems({ seats: 2 });
const rows = [];
const counts = { lessons: 0, items: items.length, typedBoxes: 0, numberLineItems: 0, graphBoxes: 0 };

const record = (row, grade) => {
  const verdicts = Object.fromEntries(Object.entries(trees).map(([name, graders]) => {
    try {
      return [name, grade(graders)];
    } catch (error) {
      return [name, { screen: `throws: ${error.message}`, server: `throws: ${error.message}` }];
    }
  }));
  rows.push({ ...row, ...verdicts });
};

for (const item of items) {
  for (const box of typedBoxesOf(item.question)) {
    if (!hasInfiniteEnd(box.key)) continue;
    counts.typedBoxes += 1;
    for (const answer of answersFor(box.key)) {
      record({ surface: 'typed box', id: `${item.id}:${box.id}`, key: box.key, ...answer }, (graders) => graders.typed(item.question, box, answer.response));
    }
  }
  if (item.surface === 'intervalNumberLine' && resolveIntervalAsk(item.question.ask).includes('interval')) {
    const expected = normalizeIntervals(item.question.intervals);
    if (!expected.some((interval) => !Number.isFinite(interval.min) || !Number.isFinite(interval.max))) continue;
    counts.numberLineItems += 1;
    const key = intervalsToNotation(expected);
    const inequality = intervalsToInequality(expected, item.question.variable || 'x');
    for (const answer of answersFor(key)) {
      const work = { intervals: plain(expected), notation: answer.response, inequality };
      record({ surface: 'number line', id: item.id, key, ...answer }, (graders) => graders.numberLine(item.question, work));
    }
  }
}

const graphCorpus = createGraphQuestionCorpus();
counts.lessons = (await offerTeacherImports(ROOT, graphCorpus)).lessons;
for (const { source, question } of graphCorpus.entries) {
  const models = Object.fromEntries(Object.entries(trees).map(([name, graders]) => [name, graders.graphModel(plain(question))]));
  for (const part of models.base.analysisParts || []) {
    if (part.notation && part.notation !== 'interval') continue;
    const keys = (part.acceptedAnswers || []).map(text).filter(hasInfiniteEnd);
    if (!keys.length) continue;
    counts.graphBoxes += 1;
    for (const key of keys) {
      for (const answer of answersFor(key)) {
        record({ surface: 'graph box', id: `${source}:${part.id}`, key, ...answer }, (graders) => {
          const model = graders === trees.base ? models.base : models.current;
          const own = (model.analysisParts || []).find((entry) => entry.id === part.id);
          return own ? graders.graph(model, own, answer.response) : { screen: 'no part', server: 'no part' };
        });
      }
    }
  }
}

/* ------------------------------------------------------------ the authored text */

const authoredSquareOnInfinity = [];
const walk = (directory) => readdirSync(directory).sort().flatMap((name) => {
  const full = path.join(directory, name);
  return statSync(full).isDirectory() ? walk(full) : name.endsWith('.json') ? [full] : [];
});
const visit = (node, where, file) => {
  if (typeof node === 'string') {
    piecesOf(node).forEach((piece) => {
      if ((piece.loInfinite && /\[|lbrack/.test(piece.open)) || (piece.hiInfinite && /\]|rbrack/.test(piece.close))) {
        authoredSquareOnInfinity.push({ file: path.relative(ROOT, file), where, interval: piece.match });
      }
    });
  } else if (Array.isArray(node)) node.forEach((value, index) => visit(value, `${where}[${index}]`, file));
  else if (node && typeof node === 'object') Object.entries(node).forEach(([key, value]) => visit(value, where ? `${where}.${key}` : key, file));
};
walk(path.join(ROOT, 'teacher-import-jsons')).forEach((file) => visit(JSON.parse(readFileSync(file, 'utf8')), '', file));

/* ------------------------------------------------------------ the report */

const moved = rows.filter((row) => row.base.screen !== row.current.screen || row.base.server !== row.current.server);
const allowed = (row) => row.built === 'squareOnInfinity' && row.current.screen !== 'right' && row.current.server !== 'right';
const unexpectedMoves = moved.filter((row) => !allowed(row));
const rightNotRight = rows.filter((row) => row.built === 'right' && (row.current.screen !== 'right' || row.current.server !== 'right'));
const squareStillRight = rows.filter((row) => row.built === 'squareOnInfinity' && (row.current.screen === 'right' || row.current.server === 'right'));
// A box that never read interval notation (a plain text key) already refused them.
const squareAlreadyWrong = rows.filter((row) => row.built === 'squareOnInfinity' && row.base.screen !== 'right' && row.base.server !== 'right');
const disagree = rows.filter((row) => (row.current.screen === 'right') !== (row.current.server === 'right'));
const by = (list, key) => list.reduce((out, row) => ({ ...out, [row[key]]: (out[row[key]] || 0) + 1 }), {});
const transition = (row) => `${row.surface}: screen ${row.base.screen}→${row.current.screen}, server ${row.base.server}→${row.current.server}`;

const summary = {
  corpus: { ...counts, lessonsThatDidNotCompile: failures.length },
  answersGraded: rows.length,
  bySurface: by(rows, 'surface'),
  byBuilt: by(rows, 'built'),
  verdictsMoved: moved.length,
  movedBy: by(moved.map((row) => ({ t: transition(row) })), 't'),
  unexpectedMoves: unexpectedMoves.length,
  rightAnswersNotRight: rightNotRight.length,
  squareOnInfinityStillRight: squareStillRight.length,
  squareOnInfinityAlreadyWrongOnBase: squareAlreadyWrong.length,
  alreadyWrongBy: by(squareAlreadyWrong.map((row) => ({ t: `${row.surface}: screen ${row.base.screen}, server ${row.base.server}` })), 't'),
  screenServerDisagreements: disagree.length,
  authoredSquareOnInfinity: authoredSquareOnInfinity.length,
};
console.log(JSON.stringify(summary, null, 2));
for (const [label, list] of [['UNEXPECTED MOVES', unexpectedMoves], ['RIGHT ANSWERS NOT RIGHT', rightNotRight], ['SQUARE ON ∞ STILL RIGHT', squareStillRight], ['SCREEN/SERVER DISAGREE', disagree], ['AUTHORED SQUARE ON ∞', authoredSquareOnInfinity]]) {
  if (!list.length) continue;
  console.log(`\n${label} (${list.length})`);
  list.slice(0, 40).forEach((row) => console.log(JSON.stringify(row)));
}
if (OUT) writeFileSync(OUT, `${JSON.stringify({ summary, moved, squareAlreadyWrong, unexpectedMoves, rightNotRight, squareStillRight, disagree, authoredSquareOnInfinity }, null, 2)}\n`);
process.exit(unexpectedMoves.length || rightNotRight.length || disagree.length ? 1 : 0);
