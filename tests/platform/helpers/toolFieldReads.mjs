/*
 * EVERY FIELD EVERY TOOL ASKS ITS QUESTION FOR (questionReads.mjs), as
 * `{ found: Map(tool → Map(field → Set(default expressions))), scenes }`.
 *
 * Which questions: one complete question per mode (fixtures/toolMustHave.mjs)
 * and every scene the tools' own render tests draw. Each is graded and
 * reviewed whole, with each field taken out, and with each function family
 * and nothing else about it. Each is drawn whole; and one scene of every mode
 * is drawn with each field taken out. The four graph questions and the drawn
 * picture (GraphDisplay) are asked the same way.
 */
import { questionReadsPlugin, readsOf } from './questionReads.mjs';
import { openToolUndoRenderer } from './toolUndoRender.mjs';
import { MUST_HAVE } from '../fixtures/toolMustHave.mjs';

const FAMILIES = ['linear', 'quadratic', 'absolute', 'cubic', 'cubeRoot', 'squareRoot', 'exponential', 'logarithmic', 'rational'];
const FUNCTIONS = ['function', 'f', 'g', 'target', 'left', 'right', 'functionSpec'];
const NOT_DATA = new Set(['type', 'toolId', 'mode', 'questionId', 'id', 'prompt']);
/** Asked of every question, whatever its tool: what delivers it, not what it says. */
const DELIVERY = new Set(['differentiation', 'generator', 'questionFamily', 'recipe', 'secure', 'teacherExcluded', 'variants', 'workflow']);
export const PICTURE = 'graph.functions[] (a picture beside any question)';
const WORK = [{ answer: '1' }, { answers: { a: '1' }, points: [[1, 2]], response: '1', value: 1, a: '1', b: '1', h: '1', k: '1', x: '1' }];

const isHolder = (value) => Boolean(value) && typeof value === 'object';
const pathsIn = (value, at = []) => (isHolder(value) ? Object.entries(value).flatMap(([name, inner]) => [[...at, name], ...pathsIn(inner, [...at, name])]) : []);
const without = (question, path) => {
  const copy = structuredClone(question);
  const holder = path.slice(0, -1).reduce((inner, name) => inner[name], copy);
  delete holder[path.at(-1)];
  return copy;
};
const inList = (question, path) => Array.isArray(path.slice(0, -1).reduce((inner, name) => inner[name], question));
/** The question with one field gone, for every field; then with only a family, for every family. */
const incomplete = (question) => [
  ...pathsIn(question).filter((path) => !NOT_DATA.has(path.join('.')) && !inList(question, path)).map((path) => without(question, path)),
  ...FUNCTIONS.filter((name) => isHolder(question[name]) && !Array.isArray(question[name]) && (question[name].type || question[name].a != null))
    .flatMap((name) => FAMILIES.map((type) => ({ ...question, [name]: { type } }))),
];

export const toolFieldReads = async () => {
  const renderer = await openToolUndoRenderer({ cacheName: 'question-reads', plugins: [questionReadsPlugin] });
  const found = new Map();
  const keep = (tool, reads) => {
    if (!found.has(tool)) found.set(tool, new Map());
    const fields = found.get(tool);
    reads.forEach((defaults, field) => {
      if (DELIVERY.has(field.split('.')[0])) return;
      if (!fields.has(field)) fields.set(field, new Set());
      defaults.forEach((text) => fields.get(field).add(text));
    });
  };
  try {
    const { gradeServerResponse } = await renderer.load('/functions/shared/serverGrading/serverResponseGrading.mjs');
    const { buildToolResponse } = await renderer.load('/functions/shared/serverGrading/toolResponseContract.mjs');
    const { buildToolSolutionReviewModel } = await renderer.load('/src/tools/shared/toolSolutionReview.js');
    // What a tool does with a question it cannot use (throws, refuses) is not judged here.
    const quietly = (ask) => async (question) => { try { await ask(question); } catch { /* asked what it asked */ } };
    const grade = async (question) => {
      for (const work of WORK) {
        keep(question.type, await readsOf(question, quietly((watched) => gradeServerResponse({ question: watched, response: buildToolResponse({ question, toolId: question.type, contractVersion: 1, work }) }))));
      }
      keep(question.type, await readsOf(question, quietly((watched) => buildToolSolutionReviewModel(watched))));
    };
    const draw = async (question) => keep(question.type, await readsOf(question, quietly(async (watched) => { await (await renderer.open(watched)).close(); })));

    const complete = Object.entries(MUST_HAVE).flatMap(([type, modes]) => Object.entries(modes).map(([mode, [data]]) => ({ type, toolId: type, mode, prompt: 'P', questionId: 'q', ...data })));
    const scenes = renderer.scenes.map((scene) => ({ ...scene }));
    const seen = new Set();
    for (const question of [...complete, ...scenes]) {
      await grade(question);
      for (const less of incomplete(question)) await grade(less);
      await draw(question);
    }
    for (const question of [...scenes, ...complete]) {
      const mode = `${question.type}:${question.mode}`;
      if (seen.has(mode)) continue;
      seen.add(mode);
      for (const less of incomplete(question)) await draw(less);
    }

    for (const type of ['functionGraph', 'graphAnalysis', 'functionInvestigation', 'graphStory']) {
      const question = { type, prompt: 'P', questionId: 'q', functionSpec: { type: 'exponential', a: 1, base: 3, h: 0, k: 1 }, analysisRequests: [{ id: 'y', kind: 'point', feature: 'yIntercept', label: 'y' }] };
      const { evaluateGraphFunction } = await renderer.load('/functions/shared/toolMath/graphWorkspace/functionGraphUtils.mjs');
      const written = { ...question, functionSpec: { type: 'expression', expression: 'x^2+1', variable: 'x', referencePoints: [[0, 1], [1, 2]] } };
      for (const less of [question, ...incomplete(question), written, ...incomplete(written)]) {
        const reads = await readsOf(less, quietly((watched) => { evaluateGraphFunction(watched.functionSpec, 2); gradeServerResponse({ question: watched, response: { kind: 'structured', parts: [{ id: 'y', response: '1' }], answer: '1' } }); }));
        keep(type, new Map([...reads].filter(([field]) => field.startsWith('functionSpec'))));
      }
    }
    const { evaluateStaticGraphFunction, staticGraphAsymptotes } = await renderer.load('/src/graphSpecUtils.js');
    for (const type of [undefined, 'line', 'reciprocal', ...FAMILIES]) {
      for (const spec of [{ type }, { type, h: 1 }, { type, b: 1 }]) keep(PICTURE, await readsOf(spec, quietly((watched) => { evaluateStaticGraphFunction(watched, 2); staticGraphAsymptotes(watched); })));
    }
  } finally {
    await renderer.close();
  }
  return { found, scenes: renderer.scenes.map((scene) => ({ ...scene })) };
};
