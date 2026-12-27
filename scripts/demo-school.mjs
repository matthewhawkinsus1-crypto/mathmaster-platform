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
 *
 *   npm run demo:administrator           the same school signed in as its (made-up)
 *                                        administrator, with more schools, teachers
 *                                        and weeks (--administrator; demoDistrict.js,
 *                                        docs/plans/2026-12-27-administrator-walk-through.md)
 *   … -- --your-school                   with Administration's "Your school" tab, which
 *                                        is switched OFF in what is shipped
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

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const production = process.argv.includes('--production');
const administrator = process.argv.includes('--administrator');
const yourSchool = process.argv.includes('--your-school');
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
/** The same school, signed in as its administrator. */
export const DEMO_ADMINISTRATOR_PATH = `${DEMO_SCHOOL_PATH}&as=administrator`;
const opensAt = administrator ? DEMO_ADMINISTRATOR_PATH : DEMO_SCHOOL_PATH;
// A switch that is off in the app is on here only when asked for by name.
const switches = yourSchool ? { define: { 'globalThis.__YOUR_SCHOOL__': 'true' } } : {};
if (administrator) {
  process.env.DEMO_DISTRICT = '1';
  // The runtime the live site is built with, which "Path content coverage" names. Its calls are answered in the page.
  process.env.VITE_MATHMASTER_EXECUTION_MODE = 'firebaseProduction';
}

// The build stamp the app shows ("Build 1a2b3c4"), as a deployed build shows it, instead of "Build dev".
if (!process.env.VITE_MATHMASTER_GIT_SHA) {
  try {
    process.env.VITE_MATHMASTER_GIT_SHA = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    // Not a git checkout: the app says "Build dev", and nothing else changes.
  }
}

const isRoot = (url) => url === '/' || String(url || '').startsWith('/?');
const sendToDemo = (response) => {
  response.writeHead(302, { location: opensAt });
  response.end();
};

const announce = () => {
  console.log('');
  console.log('The demo school is running. Nothing here reaches a real MathMaster project.');
  if (inCloudShell) {
    console.log(`In Cloud Shell: click Web Preview (the eye icon, top right), then "Preview on port ${port}".`);
  } else {
    console.log(`Open: http://127.0.0.1:${port}${opensAt}`);
  }
  if (administrator) console.log('Signed in as the made-up administrator. The first opening takes about half a minute.');
  if (yourSchool) console.log('"Your school" is switched ON here. It is OFF in what is shipped: say so if you show it.');
  console.log(`(Opening ${production ? 'it' : 'the address'} again starts the school fresh. Stop with Ctrl+C.)`);
  console.log('');
};

const { build, createServer } = await import('vite');

if (!production) {
  const server = await createServer({
    configFile: path.join(root, 'tests/browser/teacherWorkflow/vite.config.mjs'),
    ...switches,
    server: { host, port, strictPort: true, allowedHosts: ['.cloudshell.dev', 'localhost', '127.0.0.1'] },
    plugins: [{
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
  console.log('Building the demo school the way production is built (a few minutes)…');
  await build({ configFile: path.join(root, 'tests/browser/teacherWorkflow/vite.production.config.mjs'), ...switches, logLevel: 'warn' });
  const TYPES = {
    '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
    '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff',
    '.ttf': 'font/ttf', '.png': 'image/png', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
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
