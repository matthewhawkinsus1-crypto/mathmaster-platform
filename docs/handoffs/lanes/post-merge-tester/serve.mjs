// Serves the made-up demo school from a checkout of main, for the post-merge walk.
//   node serve.mjs <checkout> <port> [--new]
// <checkout> has the demo school harness laid over main (see overlay.sh).
// --new defines the new student view's build switch ON; a student opts in with ?studentView=new.
// Live Challenge is main's own server file, run in the page. No Firebase project is reachable.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [checkout, port, flag] = process.argv.slice(2);
const root = path.resolve(checkout);
const harness = path.join(root, 'tests/browser/teacherWorkflow');
const load = (file) => import(pathToFileURL(path.join(root, file)).href);
const { createServer } = await load('node_modules/vite/dist/node/index.js');
const { previewLiveChallenge } = await load('scripts/lib/previewLiveChallenge.mjs');
const { previewReviewMyWork } = await load('scripts/lib/previewReviewMyWork.mjs');

// The preview's functions file, without the goal functions main does not have yet.
const functionsFile = path.join(harness, 'walkFunctions.js');
fs.writeFileSync(functionsFile, fs.readFileSync(path.join(harness, 'previewFunctions.js'), 'utf8')
  .replace(/'\.\/goalFunctions\.js'/g, "'./fakeFunctions.js'")
  .replace('httpsCallable as goalCallable', 'httpsCallable as goalCallable'));

const config = flag === '--new' ? 'newStudentView.vite.config.mjs' : 'vite.config.mjs';
const server = await createServer({
  configFile: path.join(harness, config),
  server: { host: '127.0.0.1', port: Number(port), strictPort: true },
  cacheDir: path.join(root, `node_modules/.vite-walk-${port}`),
  resolve: { alias: [{ find: /^firebase\/functions$/, replacement: functionsFile }] },
  plugins: [
    await previewReviewMyWork(root),
    await previewLiveChallenge(root),
    {
      name: 'walk-one-browser-two-students',
      transformIndexHtml: () => [{
        tag: 'script', injectTo: 'head-prepend',
        children: `window.__mmKeepExample ??= true;
{ const student = new URLSearchParams(location.search).get('studentId');
  const Channel = window.BroadcastChannel;
  if (student && Channel) window.BroadcastChannel = class extends Channel { constructor(name) { super(name + ':' + student); } }; }`,
      }],
    },
  ],
});
await server.listen();
console.log(`walk server on http://127.0.0.1:${port} (${flag || 'today'})`);
