/*
 * EVERY SHORT EXPLANATION A STUDENT CAN BE SHOWN, GATHERED FOR THE WRITING
 * STANDARD (writingStandard.mjs).
 *
 * The lesson files are compiled and each question is taken as the student's
 * screen takes it, then the platform's own functions are asked for its hints,
 * its worked example, its tips and its feedback: so a sentence the platform
 * writes is measured as it is shown, not as its template. The My Math Path
 * banks are read as stored. Nothing here reads production.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { asQuestionEngineReceivesIt, lessonFiles } from './classworkExampleCoverageReport.mjs';
import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';
import { lessonExampleContext, workedExampleFor } from '../../src/platform/supports/workedExample/examplePlayer.js';
import { EXAMPLE_SLIDE, EXAMPLE_SUB_SKILL_MODE, exampleSlides, slideTurnText } from '../../src/platform/supports/workedExample/exampleSlides.js';
import { questionHintAudit } from '../../src/platform/supports/hints/questionHints.js';
import { resolveGuidedNotes } from '../../src/guidedNotes.js';
import { WRITING_KIND, formulasAs, wordCount, writingFaults } from './writingStandard.mjs';

const text = (value) => (typeof value === 'string' ? value.trim() : '');
const list = (value) => (Array.isArray(value) ? value : []);
const written = (value) => text(value) || text(value?.text);

export const PATH_BANKS = Object.freeze(['act', 'algebra1', 'algebra2', 'asvab', 'digitalSAT', 'grade6', 'grade7', 'grade8', 'tsia2'].map((name) => `drafts/${name}.json`));
// The sections that give help while a student works.
const givesHelp = (role) => !['dol', 'quiz', 'test'].includes(text(role).toLowerCase());

// One line of a tool's board, named as the player names it (WorkedExamplePlayer.jsx, ReplayBoard).
const boardWords = (board) => [
  board.label,
  ...(Array.isArray(board.lines)
    ? board.lines.map((line) => `${line.name} $${line.latex || ''}$`)
    : ['Start with $M$', 'The same move on both sides $M$', board.cancelled ? 'Cancel on both sides $M$' : '', 'Simplify $M$']),
].filter(Boolean).join('\n');

const slideWords = (slide) => [
  slide.board ? boardWords(slide.board) : slide.show,
  slide.why ? `Why: ${slide.why}` : '',
  slide.note || '',
  slide.last ? slideTurnText(slide) : '',
].filter(Boolean).join('\n');

/**
 * A platform hint that quotes its problem ("Reread the situation: “A school
 * bus…”") with the quotation as one word, like a formula. The words are the
 * lesson author's: they are not the hint's length, and changing them does not
 * make it a new hint. Only a quotation that is in the question is left out.
 */
export const withoutQuotedProblem = (value, question) => {
  const plain = (part) => part.replace(/\\[nt]/g, ' ').replace(/[\\"]/g, '').replace(/\s+/g, ' ').toLowerCase();
  const problem = plain(JSON.stringify(question));
  return value.replace(/“([^”]+)”/g, (quotation, inside) => {
    const words = plain(inside).replace(/\s*(?:…|\.\.\.)\s*$/, '').trim();
    return words && problem.includes(words) ? '“$M$”' : quotation;
  });
};

/** The texts of one lesson file: [{ kind, from, file, question, text, screens }]. */
export const lessonExplanations = (root, file) => {
  const found = [];
  const { package: lesson } = compileAuthoringIntentV5(JSON.parse(readFileSync(join(root, file), 'utf8')));
  const lessonSupports = lesson.lessonSupports || lesson.assignment?.lessonSupports || null;
  const all = list(lesson.sections).flatMap((section) => list(section.questions)
    .map((question) => ({ role: section.role, stored: question, question: asQuestionEngineReceivesIt(question) })));
  const questions = all.map((entry) => entry.question);
  all.forEach(({ role, stored, question }, index) => {
    const add = (kind, from, value, extra = {}) => { if (text(value)) found.push({ kind, from, file, question: text(stored.questionId || stored.id), text: text(value), ...extra }); };
    if (givesHelp(role)) {
      for (const hint of questionHintAudit(question).filter((entry) => entry.shown)) {
        if (hint.source === 'authored') add(WRITING_KIND.HINT, 'lesson', hint.text);
        else add(WRITING_KIND.HINT, 'platform', withoutQuotedProblem(hint.text, question));
      }
      const context = lessonExampleContext({
        questions, index, sectionRole: role, lessonSupports, roleOf: (other) => all.find((entry) => entry.question === other)?.role,
      });
      const example = workedExampleFor(question, {
        ...context, seed: 1, subSkills: role === 'classwork' ? EXAMPLE_SUB_SKILL_MODE.IN_SEQUENCE : EXAMPLE_SUB_SKILL_MODE.ON_REQUEST,
      });
      if (example) {
        const from = example.source === 'authored' ? 'lesson' : 'platform';
        const slides = exampleSlides(example);
        add(WRITING_KIND.EXAMPLE, from, `${example.prompt}\n${slides.map((slide) => slide.show).join('\n')}`, { screens: slides.length });
        for (const slide of slides.filter((entry) => entry.kind === EXAMPLE_SLIDE.STEP)) {
          add(WRITING_KIND.STEP, from, slide.show);
          add(WRITING_KIND.WHY, from, slide.why);
          add(WRITING_KIND.SCREEN, from, slideWords(slide));
        }
      }
      if (role === 'classwork') {
        for (const note of resolveGuidedNotes(question, { mode: 'automatic' })) {
          add(WRITING_KIND.TIP, list(stored.guidedNotes?.steps).length ? 'lesson' : 'platform', `${note.title}\n${note.instruction}`);
        }
      }
    }
    for (const step of list(stored.solutionReview?.reasoning)) add(WRITING_KIND.STEP, 'lesson', written(step));
    for (const miss of list(stored.misconceptions)) add(WRITING_KIND.FEEDBACK, 'lesson', miss?.message);
    for (const line of list(stored.attemptFeedback)) add(WRITING_KIND.FEEDBACK, 'lesson', written(line));
  });
  return found;
};

/** The hints and feedback of one My Math Path bank. */
export const pathExplanations = (root, file) => {
  const bank = JSON.parse(readFileSync(join(root, file), 'utf8'));
  const questions = Array.isArray(bank) ? bank : bank.documents || bank.questions || [];
  return questions.flatMap((question) => [
    ...[...list(question.supportHints), ...list(question.hints)].map((hint) => [WRITING_KIND.HINT, written(hint)]),
    ...list(question.attemptFeedback).map((line) => [WRITING_KIND.FEEDBACK, written(line)]),
  ].filter(([, value]) => value).map(([kind, value]) => ({ kind, from: 'path', file, question: text(question.id), text: value })));
};

export const allExplanations = (root) => [
  ...lessonFiles(root).flatMap((file) => lessonExplanations(root, file)),
  ...PATH_BANKS.flatMap((file) => pathExplanations(root, file)),
];

/**
 * What names a text on the list of long ones: its kind and its words. The
 * numbers are left out, so a lesson whose numbers change is the same text and
 * a rewritten sentence is a new one.
 */
export const explanationKey = ({ kind, text: value }) => `${kind}:${createHash('sha256')
  .update(formulasAs(value, '#').replace(/[-\u2212]?\d[\d.,/]*/g, '#').replace(/\s+/g, ' ').toLowerCase())
  .digest('hex').slice(0, 12)}`;

/** The texts over a limit, one entry for each place one is shown: [{ key, length, faults, ...entry }]. */
export const longExplanations = (explanations) => explanations.flatMap((entry) => {
  const faults = writingFaults(entry.kind, entry.text, entry);
  const length = entry.kind === WRITING_KIND.EXAMPLE ? entry.screens : wordCount(entry.text);
  return faults.length ? [{ key: explanationKey(entry), length, ...entry, faults }] : [];
});

/* ------------------------------------------------------------ the list */

export const LONG_LIST_FILE = 'docs/platform/writing-standard/long-explanations.txt';
export const FIRST_LIST_FILE = 'docs/platform/writing-standard/first-list.txt';

const COLUMNS = ['file', 'question', 'key', 'length', 'from'];

/** A list file's lines as entries; a line that starts with # is a comment. */
export const listedEntries = (contents) => contents.split('\n')
  .filter((line) => line.trim() && !line.startsWith('#'))
  .map((line) => Object.fromEntries(line.split('  ').map((value, index) => [COLUMNS[index], index === 3 ? Number(value) : value])));

/** The list file for these texts, under the comment lines of `contents`. */
export const listContents = (long, contents) => [
  ...contents.split('\n').filter((line) => line.startsWith('#')),
  ...long.map((entry) => COLUMNS.map((column) => entry[column]).join('  ')).sort(),
].join('\n').concat('\n');

const groupBy = (entries, name) => entries.reduce((groups, entry) => groups.set(name(entry), [...(groups.get(name(entry)) || []), entry]), new Map());
const kindOf = ({ key }) => key.slice(0, key.indexOf(':'));
const placeOf = (entry) => `${entry.file}  ${entry.question}  ${kindOf(entry)}`;
const placedKey = (entry) => `${entry.file}  ${entry.question}  ${entry.key}`;

/**
 * Today's long texts against the list. A long text is let be when its words
 * are on the list, or when it stands where a listed text stood (the same
 * question, the same kind) and is no longer than that one was: so a mistake in
 * an old long text can be corrected without rewriting it, and it cannot grow.
 *
 * `fresh`: texts the list does not let be (shorten them). `gone`: lines whose
 * text is no longer too long, is gone, or is now shorter than the line says.
 */
export const compareWithList = (long, listed) => {
  const known = new Set(listed.map((entry) => entry.key));
  const shown = groupBy(long, placedKey);
  // The lines whose words are not there any more, longest first, by place.
  const left = groupBy([...groupBy(listed, placedKey)].flatMap(([name, lines]) => lines.slice(shown.get(name)?.length || 0)), placeOf);
  const reworded = groupBy(long.filter((entry) => !known.has(entry.key)), placeOf);
  const byLength = (a, b) => b.length - a.length;
  const fresh = [];
  const gone = [];
  for (const place of new Set([...left.keys(), ...reworded.keys()])) {
    const lines = [...(left.get(place) || [])].sort(byLength);
    const texts = [...(reworded.get(place) || [])].sort(byLength);
    for (const text of texts) {
      if (!lines.length || text.length > lines[0].length) { fresh.push(text); continue; }
      const line = lines.shift();
      if (text.length < line.length) gone.push(line);
    }
    gone.push(...lines);
  }
  // Which example the platform builds can change with a question's numbers, so a
  // platform line is gone only when its words are shown nowhere.
  const anywhere = new Set(long.map((entry) => entry.key));
  return { fresh, gone: gone.filter((line) => line.from !== 'platform' || !anywhere.has(line.key)) };
};
