// EVERY QUESTION IN THE REPOSITORY A STUDENT CAN BE GIVEN, AS THE SERVER GIVES IT.
//
// Read only: question content is read from the repository and nothing else.
// No Firestore, no firebase-admin, no network.
//
//   pathItems     functions/seeds/pathQuestionBank/*  (Path, every course; the
//                 same families feed Live Challenge "standard" rooms and the
//                 test-prep exam simulations), compiled by the one Path content
//                 compiler and drawn by the production generator.
//   secureItems   functions/seeds/secureAssessments/*  (Test Cycle families:
//                 course tests, corrections, retests).
//   lessonItems   teacher-import-jsons/**  (assignments and lessons), parsed the
//                 way a teacher's import parses them (gradingParityAudit/realItems).
//   solverRaceItems  Live Challenge Solver Race rounds, generated in code.
//   lineGraphItems   Live Challenge Graph the Line rounds, generated in code.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const load = (relative) => import(pathToFileURL(path.join(ROOT, relative)).href);

const compiler = require(path.join(ROOT, 'functions/lib/pathContentCompiler.js'));
const generation = await load('functions/shared/pathQuestionGeneration.mjs');

export const PATH_COURSES = Object.freeze(['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2', 'act', 'asvab', 'digitalSAT', 'tsia2']);
const PATH_SEED_DIR = path.join(ROOT, 'functions/seeds/pathQuestionBank');
const SECURE_DIR = path.join(ROOT, 'functions/seeds/secureAssessments');

const documentsOf = (file) => {
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  return Array.isArray(parsed) ? parsed : (parsed.documents || parsed.items || parsed.questions || []);
};

const compiled = (records) => compiler.compilePathQuestionPackage(records, {
  defaults: { builtInPathSeed: 'mathmaster-built-in-path-bank' },
}).documents.map((entry) => entry.document);

/** Every active family, every variant row, `draws` seeded draws of a generated row. */
function* drawsOf(documents, { surface, course, draws, source }) {
  for (const document of documents) {
    if (document.active === false) continue;
    for (const row of generation.effectivePathVariants(document)) {
      const generated = generation.hasPathGenerator(row.template);
      const count = generated ? draws : 1;
      for (let draw = 0; draw < count; draw += 1) {
        const seed = `answer-checker-survey-${draw}`;
        const instance = generated ? generation.generatePathInstanceWithRetries(row.template, seed, 4) : { question: row.template };
        yield {
          surface,
          course,
          source,
          family: String(document.id || document.questionId || ''),
          variant: row.variantIndex ?? 0,
          draw: generated ? draw : null,
          question: instance?.question || null,
          failure: instance?.question ? null : (instance?.reason || 'generation failed'),
        };
      }
    }
  }
}

export function* pathItems({ courses = PATH_COURSES, draws = 3, onlyFamilies = null } = {}) {
  for (const course of courses) {
    const file = path.join(PATH_SEED_DIR, `${course}_pathQuestionBank_seed.json`);
    let documents = compiled(documentsOf(file));
    if (onlyFamilies) documents = documents.filter((d) => onlyFamilies.has(String(d.id)));
    yield* drawsOf(documents, { surface: 'path', course, draws, source: path.relative(ROOT, file) });
  }
}

export function* secureItems({ draws = 3, onlyFamilies = null } = {}) {
  for (const name of fs.readdirSync(SECURE_DIR).filter((n) => n.endsWith('.json')).sort()) {
    const file = path.join(SECURE_DIR, name);
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    let documents = compiled(documentsOf(file));
    if (onlyFamilies) documents = documents.filter((d) => onlyFamilies.has(String(d.id)));
    yield* drawsOf(documents, { surface: 'testCycle', course: String(parsed.courseId || name.replace(/\.json$/, '')), draws, source: path.relative(ROOT, file) });
  }
}

export const lessonItems = async ({ seats = 2 } = {}) => {
  const { realItems } = await import('../gradingParityAudit/realItems.mjs');
  const { items, failures } = realItems({ seats });
  return {
    items: items.map((item) => ({ surface: 'lesson', course: item.lesson.split('/')[1] || 'lesson', source: item.lesson, family: `${item.section}/${item.questionId}`, variant: 0, draw: item.seat, question: item.question, id: item.id })),
    failures,
  };
};

export const solverRaceItems = async ({ draws = 3 } = {}) => {
  const solverRace = await load('functions/shared/solverRace.mjs');
  const items = [];
  for (const structure of solverRace.SOLVER_RACE_CATALOG) {
    for (let draw = 0; draw < draws; draw += 1) {
      const question = solverRace.generateSolverRaceQuestion(structure, `answer-checker-survey|${structure.id}|${draw}`);
      items.push({ surface: 'liveChallenge:solverRace', course: 'algebra1', source: 'functions/shared/solverRace.mjs', family: structure.id, variant: 0, draw, question });
    }
  }
  return items;
};

export const lineGraphItems = async ({ draws = 2 } = {}) => {
  const generator = await load('functions/shared/lineGraphGenerator.mjs');
  const items = [];
  for (const slot of generator.listLineSlots()) {
    for (let draw = 0; draw < draws; draw += 1) {
      const question = generator.generateLineQuestionForSlot({ slot, seedText: `answer-checker-survey|${slot.itemType}|${slot.form}|${slot.variant}|${slot.tier}|${draw}` });
      items.push({ surface: 'liveChallenge:graphTheLine', course: 'algebra1', source: 'functions/shared/lineGraphGenerator.mjs', family: `${slot.itemType}/${slot.form}/${slot.variant}/${slot.tier}`, variant: 0, draw, question });
    }
  }
  return items;
};
