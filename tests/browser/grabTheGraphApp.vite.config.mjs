/*
 * The real app with in-memory fakes (teacherWorkflow/vite.config.mjs), the
 * Grab the Graph switch ON, and today's lesson replaced by one made-up lesson
 * whose only question is an absolute value match: the app's own bars around
 * the panel, for tests/browser/grabTheGraph.mjs. Open it with
 * `?questions=dividing`, the lesson this config stands in for.
 *
 *   npx vite --config tests/browser/grabTheGraphApp.vite.config.mjs --port 5296 --strictPort
 */
import base from './teacherWorkflow/vite.config.mjs';

export const APP_QUESTION = {
  questionId: 'grab-app-1', id: 'grab-app-1', type: 'transformationsLab', toolId: 'transformationsLab', mode: 'match', family: 'absolute',
  target: { a: 0.5, h: 3, k: -2 }, initial: { a: 1, h: 0, k: 0 }, graphBounds: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
  prompt: 'Match the target graph of a transformed absolute value function.',
};

const LESSON = /lessonFixtures\.js$/;

export default {
  ...base,
  define: { ...base.define, 'globalThis.__GRAB_THE_GRAPH__': 'true' },
  cacheDir: `${base.cacheDir}-grab-the-graph`,
  plugins: [
    {
      name: 'mm-grab-the-graph-lesson',
      enforce: 'pre',
      transform(code, id) {
        if (!LESSON.test(id.split('?')[0])) return null;
        // Every section of the stand-in lesson keeps its own shape and asks this one question.
        const line = 'return JSON.parse(JSON.stringify(compiled.get(name)));';
        if (!code.includes(line)) throw new Error('lessonFixtures.js changed: grabTheGraphApp.vite.config.mjs needs its copy line');
        return code.replace(line, `const sections = JSON.parse(JSON.stringify(compiled.get(name)));
  return sections.map((section, at) => ({ ...section, questions: [{ ...${JSON.stringify(APP_QUESTION)}, questionId: 'grab-app-' + at, id: 'grab-app-' + at }] }));`);
      },
    },
    ...base.plugins,
  ],
};
