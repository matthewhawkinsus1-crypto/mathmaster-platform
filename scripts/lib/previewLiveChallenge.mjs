/*
 * FOR THE PREVIEW ONLY: the server's Live Challenge, as one file a page can load (previewFunctions.js imports it as
 * `mathmaster-preview:live-challenge`). tests/browser/teacherWorkflow/previewServer/ says what is in it.
 *
 * It is only bundled here, never run or loaded by a script. The server packages it names are replaced by the stand-ins
 * in that folder, and nothing from them is in the bundle.
 */
import path from 'node:path';
import { build } from 'vite';

export const LIVE_CHALLENGE_ID = 'mathmaster-preview:live-challenge';
const FOLDER = 'tests/browser/teacherWorkflow/previewServer';

/** What a package or file the server names is in the page: a stand-in file, or nothing. */
const standInFor = (name) => {
  if (/^(firebase-admin|firebase-functions)(\/|$)/.test(name)) return 'firebase.js';
  if (/^(node:)?(crypto|async_hooks)$/.test(name)) return 'node.js';
  // Not used by a game: Google Classroom, files on a disk, and the secure tests' own questions.
  if (/^(node:)?(fs|path|https|url)$|^googleapis|(^|\/)lib\/classroom$|\/secureAssessments\//.test(name)) return 'nothing';
  return null;
};

/** A Vite plugin that answers LIVE_CHALLENGE_ID with the bundle. */
export const previewLiveChallenge = async (root) => {
  const folder = path.join(root, FOLDER);
  const { output } = await build({
    root,
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    // The server measures a text with Node's Buffer; a page has none, and node.js there does that one thing.
    define: { 'process.env': '({})', 'Buffer.byteLength': 'globalThis.previewByteLength' },
    plugins: [{
      name: 'mathmaster-preview-stand-ins',
      enforce: 'pre',
      resolveId: (name) => {
        const standIn = standInFor(name);
        if (!standIn) return null;
        return standIn === 'nothing' ? '\0nothing' : path.join(folder, standIn);
      },
      load: (id) => (id === '\0nothing' ? 'export const documents = [];' : null),
    }],
    build: {
      write: false,
      minify: false,
      lib: { entry: path.join(folder, 'liveChallenge.js'), formats: ['es'], fileName: 'live-challenge' },
      rolldownOptions: { output: { codeSplitting: false } },
    },
  }).then((result) => (Array.isArray(result) ? result[0] : result));
  if (output.length !== 1 || output[0].imports.length) throw new Error(`The preview's Live Challenge still needs: ${output[0].imports.join(', ')}`);
  return {
    name: 'mathmaster-preview-live-challenge',
    enforce: 'pre',
    resolveId: (id) => (id === LIVE_CHALLENGE_ID ? `\0${LIVE_CHALLENGE_ID}` : null),
    load: (id) => (id === `\0${LIVE_CHALLENGE_ID}` ? output[0].code : null),
  };
};
