#!/usr/bin/env node
/*
 * THE DEMO SCHOOL: the real teacher screens, with an invented teacher, school
 * and classes, for a demo video (docs/plans/2026-12-12-demo-school.md).
 *
 * It is the teacher-workflow harness (tests/browser/teacherWorkflow/): the
 * real app, with every Firebase import replaced by in-browser stand-ins. It
 * cannot reach any Firebase project, and nothing typed in it leaves the
 * browser. `&demo=1` (demoSchool.js) makes the school look like a school.
 *
 *   npm run demo:school                  the dev server (starts in seconds)
 *   npm run demo:school -- --production  a production build, served: the
 *                                        speed a teacher sees (takes a few
 *                                        minutes to build)
 *   npm run demo:school -- --new-student-view
 *                                        the PREVIEW of the new student view:
 *                                        the same school with the new view's
 *                                        build switch defined on, by the
 *                                        harness only
 *                                        (newStudentView.vite.config.mjs;
 *                                        src/platform/student/
 *                                        newStudentViewSwitch.js stays
 *                                        false). `/` is then a page of links:
 *                                        the teacher, and two students in the
 *                                        new view and in today's.
 *                                        Served built, as --production is;
 *                                        --dev uses the dev server instead.
 *
 * All listen on port 8080, the port Google Cloud Shell's Web Preview opens,
 * and send `/` to the demo school's page (DEMO_SCHOOL_PATH). In Cloud Shell (CLOUD_SHELL=true)
 * they listen on every address of the Cloud Shell machine, which Web Preview
 * needs; anywhere else, on 127.0.0.1 only. PORT=<n> and HOST=<address>
 * change either.
 */
import './lib/operatorLoadGuard.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEW_STUDENT_VIEW_ON_DEMAND } from './lib/studentHomeOnDemand.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const newStudentView = process.argv.includes('--new-student-view');
// The preview is served built: the dev server sends hundreds of files, and over Cloud Shell's Web Preview
// that can pass the app's own "taking too long to start" limit. `--dev` serves it from the dev server.
const production = process.argv.includes('--production') || (newStudentView && !process.argv.includes('--dev'));
const port = Number(process.env.PORT || 8080);
const inCloudShell = process.env.CLOUD_SHELL === 'true';
const host = process.env.HOST || (inCloudShell ? '0.0.0.0' : '127.0.0.1');
const HARNESS_PAGE = '/tests/browser/teacherWorkflow/index.html';
/**
 * The demo school, built fresh from the time it is opened, with Algebra II Period 3 at its full size and
 * the lessons' real Systems questions (the default fixture's are shapes for tests, which a student's page
 * says it cannot show).
 */
export const DEMO_SCHOOL_PATH = `${HARNESS_PAGE}?reset=1&fullClass=1&demo=1&questions=systems`;

// The build stamp the app shows ("Build 1a2b3c4"), as a deployed build shows it, instead of "Build dev".
if (!process.env.VITE_MATHMASTER_GIT_SHA) {
  try {
    process.env.VITE_MATHMASTER_GIT_SHA = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    // Not a git checkout: the app says "Build dev", and nothing else changes.
  }
}

// The front door: the demo school itself, or the preview's page of links (docs/preview/README.md).
const frontPage = newStudentView ? (await import('./lib/demoSchoolPreviewPage.mjs')).previewPageHtml(HARNESS_PAGE) : null;
const isRoot = (url) => url === '/' || String(url || '').startsWith('/?');
const sendToDemo = (response) => {
  if (frontPage) {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    response.end(frontPage);
    return;
  }
  response.writeHead(302, { location: DEMO_SCHOOL_PATH });
  response.end();
};

const announce = () => {
  console.log('');
  console.log('The demo school is running. Nothing here reaches a real MathMaster project.');
  if (inCloudShell) {
    console.log(`In Cloud Shell: click Web Preview (the eye icon, top right), then "Preview on port ${port}".`);
  } else {
    console.log(`Open: http://127.0.0.1:${port}${newStudentView ? '/' : DEMO_SCHOOL_PATH}`);
  }
  if (newStudentView) {
    console.log('It opens a page of links: the teacher, and two students in the new student view and in today\'s view.');
    console.log('(Stop with Ctrl+C.)\n');
    return;
  }
  console.log(`(Opening ${production ? 'it' : 'the address'} again starts the school fresh. Stop with Ctrl+C.)`);
  console.log('');
};

const { build, createServer } = await import('vite');
// The switches the preview turns on, in this build only: the new student view, moving examples, fill-in notes, My goal, teacher help.
const previewSwitches = newStudentView ? {
  ...(await import('../tests/browser/teacherWorkflow/movingNotesNewView.vite.config.mjs')).default.define,
  'globalThis.__STUDENT_GOALS__': 'true',
  // Every teacher guide, the ones the owner has not checked marked so (teacherGuidesSwitch.js, which stays false).
  'globalThis.__TEACHER_GUIDES__': JSON.stringify('preview'),
} : null;
// The harness closes a worked example that opens by itself, for its own checks. A person trying the preview
// should see it open, as a student does. A check that wants it closed sets this to false first.
const keepExample = {
  name: 'preview-keeps-the-opened-example',
  // The app lets one question be worked in one tab (activeWorkTab.js), for one student to a browser. A visitor plays two
  // students side by side, so each student's tabs talk among themselves here.
  transformIndexHtml: () => [{
    tag: 'script',
    injectTo: 'head-prepend',
    children: `window.__mmKeepExample ??= true;
{ const student = new URLSearchParams(location.search).get('studentId');
  const Channel = window.BroadcastChannel;
  if (student && Channel) window.BroadcastChannel = class extends Channel { constructor(name) { super(name + ':' + student); } }; }`,
  }],
};

// (Built, not dev: as vite.config.js does with the switch on, Home and an assignment load on demand: NEW_STUDENT_VIEW_ON_DEMAND.)
// The preview answers five more server functions in the page: My goal's three, and the two that show a
// student their answers and solutions after an assignment closes (previewFunctions.js).
const previewFunctions = { find: /^firebase\/functions$/, replacement: path.join(root, 'tests/browser/teacherWorkflow/previewFunctions.js') };
// And Live Challenge, which is the server's own file too (previewLiveChallenge.mjs).
const previewPlugins = newStudentView
  ? [keepExample, await (await import('./lib/previewReviewMyWork.mjs')).previewReviewMyWork(root),
    await (await import('./lib/previewLiveChallenge.mjs')).previewLiveChallenge(root)] : [];

if (!production) {
  const server = await createServer({
    configFile: path.join(root, newStudentView
      ? 'tests/browser/teacherWorkflow/movingNotesNewView.vite.config.mjs'
      : 'tests/browser/teacherWorkflow/vite.config.mjs'),
    server: { host, port, strictPort: true, allowedHosts: ['.cloudshell.dev', 'localhost', '127.0.0.1'] },
    ...(newStudentView ? { define: previewSwitches, resolve: { alias: [previewFunctions] } } : {}),
    plugins: [...previewPlugins, {
      name: 'demo-school-front-door',
      configureServer(devServer) {
        devServer.middlewares.use((request, response, next) => (isRoot(request.url) ? sendToDemo(response) : next()));
      },
    }],
  });
  await server.listen();
  announce();
} else {
  const outDir = path.join(root, 'dist-demo-school');
  process.env.OUT_DIR = outDir;
  // The preview needs no source maps, and building them takes more memory than a small machine has to spare.
  if (newStudentView) process.env.SOURCEMAP ||= 'off';
  console.log('Building the demo school the way production is built (up to a few minutes)…');
  await build({
    configFile: path.join(root, 'tests/browser/teacherWorkflow/vite.production.config.mjs'),
    logLevel: 'warn',
    ...(newStudentView ? { define: previewSwitches, resolve: { alias: [previewFunctions, ...NEW_STUDENT_VIEW_ON_DEMAND] }, plugins: previewPlugins } : {}),
  });
  const TYPES = {
    '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
    '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff',
    '.ttf': 'font/ttf', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  };
  const page = path.join(outDir, HARNESS_PAGE);
  http.createServer((request, response) => {
    if (isRoot(request.url)) {
      sendToDemo(response);
      return;
    }
    const pathname = decodeURIComponent(String(request.url || '/').split('?')[0]);
    let file = path.join(outDir, pathname);
    // Anything that is not a built file is the page itself, as Firebase Hosting answers the app.
    if (!file.startsWith(outDir) || !fs.existsSync(file) || !fs.statSync(file).isFile()) file = page;
    response.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  }).listen(port, host, announce);
}
