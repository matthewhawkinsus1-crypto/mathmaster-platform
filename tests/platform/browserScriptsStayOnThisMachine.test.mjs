import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isOutside, isSdkProbe } from '../browser/guardedBrowser.mjs';

/*
 * The plain dev server serves the app's real firebase.js. A test page on it
 * that reads anything asks the live project, signed out, and nothing in the
 * run used to say so. tests/browser/guardedBrowser.mjs blocks that and fails
 * the run; these tests hold every browser script to it.
 */
const BROWSER = fileURLToPath(new URL('../browser/', import.meta.url));
const GUARD = path.join(BROWSER, 'guardedBrowser.mjs');
const scripts = readdirSync(BROWSER, { recursive: true }).map(String)
  .filter((name) => name.endsWith('.mjs') && !name.startsWith('artifacts'))
  .map((name) => path.join(BROWSER, name))
  .filter((file) => file !== GUARD);
const source = new Map(scripts.map((file) => [file, readFileSync(file, 'utf8')]));

// Comments may name Playwright (how to run a script); code may not load it. A
// block comment opens a line: the '/*' inside a '**/*' pattern is code.
const code = (text) => text.replace(/^\s*\/\*[^]*?\*\//gm, '').replace(/^\s*\/\/.*$/gm, '');
const loadsPlaywright = (text) => /(?:\bimport\s*\(|\bfrom\s|\bimport\s|\brequire\s*\(|createRequire\([^)]*\)\s*\()[^;\n]*?(?:PLAYWRIGHT_MODULE|playwright(?:-core)?(?:['"]|\/)|@playwright\/)/i.test(code(text));
const launches = (text) => /\bchromium\s*\.\s*(?:launch|connect)/.test(code(text));
// The other ways to a browser: another name or method, another library, or the program itself.
const goesAround = (text) => /\bbrowserType\s*\(|\blaunchPersistentContext\b|\blaunchServer\b|\bconnectOverCDP\b|\bpuppeteer\b|\b(?!chromium\b)[\w$]+\s*(?:\?\.|\.)\s*launch\s*\(|(?<!-)\b(?:firefox|webkit)\b|(?:\b(?:spawn|spawnSync|execSync|execFile|execFileSync|fork)|(?<!\.)\bexec)\s*\([^;]*?(?:chrom|pw-browsers|google-chrome)/i.test(code(text));
const takesGuard = (text) => /^\s*const \{ chromium(?:, \w+)* \} = await import\('(?:\.\/|(?:\.\.\/)+)guardedBrowser\.mjs'\);$/m.test(text);
const namesWhere = (wrong) => scripts.filter((file) => wrong(source.get(file))).map((file) => path.relative(BROWSER, file));

test('every script that launches a browser launches the guarded one', () => {
  assert.ok(scripts.filter((file) => launches(source.get(file))).length > 350, 'the search still finds the scripts');
  assert.deepEqual(namesWhere((text) => launches(text) && !takesGuard(text)), []);
});

test('no script goes round the guard to a browser', () => {
  assert.deepEqual(namesWhere(goesAround), []);
  for (const way of [
    'const other = await browser.browserType().launch();',
    "const context = await chromium.launchPersistentContext('/tmp/profile');",
    "const name = 'x'; const { firefox } = await import(name);",
    'const other = await kinds.webkit.launch();',
    'const other = await engine.launch({ headless: true });',
    "import driver from 'puppeteer';",
    "spawn('/opt/pw-browsers/chromium', ['--headless']);",
    "execFileSync(process.env.CHROMIUM_PATH, ['--headless']);",
  ]) assert.equal(goesAround(way), true, way);
  assert.equal(goesAround("const browser = await chromium.launch(options);\nspawn('npx', ['vite']);\nconst chromiumPath = 1;"), false);
});

test('no script loads Playwright for itself, by its name or its path', () => {
  assert.deepEqual(namesWhere(loadsPlaywright), []);
  for (const way of [
    "const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'x');",
    "import { chromium } from 'playwright';",
    "import { firefox as chromium } from '@playwright/test';",
    "const pw = require('playwright-core');",
    "const { chromium } = createRequire(import.meta.url)('playwright');",
    "const pw = await import('/opt/node22/lib/node_modules/playwright/index.mjs');",
    "await context.route('**/*', stop);\nconst pw = await import('playwright');\n/* done */",
  ]) assert.equal(loadsPlaywright(way), true, way);
});

test('only these scripts answer another site\'s address themselves, and only these addresses', () => {
  const answers = scripts.filter((file) => /\banswerHere\b/.test(code(source.get(file))));
  const TEAMS = "'https://desoto.teams.hosting/'";
  const PROBE = "'https://www.google.com/images/cleardot.gif'";
  assert.deepEqual(Object.fromEntries(answers.map((file) => [
    path.relative(BROWSER, file),
    [...code(source.get(file)).matchAll(/\banswerHere\(\w+, ([^,]*),/g)].map((found) => found[1]),
  ])), {
    'liveChallengeShellQa.mjs': [PROBE],
    'liveChallengeTeachingQa.mjs': [PROBE],
    'teamsEmailPage.mjs': [TEAMS],
    'teamsReportCardPage.mjs': [TEAMS],
  });
  for (const file of answers) assert.equal(code(source.get(file)).match(/\banswerHere\b/g).length, 2, `${file}: taken once, called once, under its own name`);
});

test('an outside address is any web address that is not this machine', () => {
  for (const address of ['https://firestore.googleapis.com/x', 'http://example.com', 'wss://example.com/s', 'http://127.0.0.1.example.com/', 'http://10.0.0.5:5199/']) assert.equal(isOutside(address), true, address);
  for (const address of ['http://127.0.0.1:5199/a', 'http://localhost:5188', 'ws://127.0.0.1:5199/', 'http://[::1]:5199/', 'data:text/plain,a', 'blob:http://127.0.0.1:5199/a', 'about:blank', '']) assert.equal(isOutside(address), false, address);
});

// A stand-in for Playwright: a page that asks for the given addresses.
const FAKE = `
import { EventEmitter } from 'node:events';
const makeContext = () => { const context = new EventEmitter(); context.newPage = async () => makePage(context); context.request = { fetch: async () => {} }; return context; };
const makePage = (context) => { const page = new EventEmitter(); page.context = () => context;
  page.goto = async (url) => context.emit('request', { url: () => url });
  page.socket = (url) => page.emit('websocket', { url: () => url });
  context.emit('page', page); return page; };
export const chromium = { launch: async (options) => { console.log('proxy ' + options.proxy.server + ' args ' + options.args + ' without ' + options.ignoreDefaultArgs + '\\nbypass ' + options.proxy.bypass);
  const asked = (kind, options) => console.log(kind + ' proxy ' + options?.proxy?.server);
  return { newContext: async (options) => { asked('context', options); return makeContext(); }, newPage: async (options) => { asked('page', options); return makePage(makeContext()); }, browserType: () => 'the real one' }; } };
`;
const run = (body) => {
  const dir = mkdtempSync(path.join(tmpdir(), 'guarded-browser-'));
  try {
    writeFileSync(path.join(dir, 'fake.mjs'), FAKE);
    writeFileSync(path.join(dir, 'run.mjs'), `
      const { chromium } = await import(${JSON.stringify(pathToFileURL(GUARD).href)});
      const browser = await chromium.launch({ ignoreDefaultArgs: true, args: ['--kept', '--no-proxy-server', '--proxy-server=http://127.0.0.1:1', '--proxy-bypass-list=*', '--proxy-pac-url=x', '-proxy-server=http://127.0.0.1:1'] });
      const page = await (await browser.newContext()).newPage();
      await page.goto('http://127.0.0.1:5199/ok');
      ${body}`);
    return spawnSync(process.execPath, [path.join(dir, 'run.mjs')], { encoding: 'utf8', env: { ...process.env, PLAYWRIGHT_MODULE: path.join(dir, 'fake.mjs') } });
  } finally { rmSync(dir, { recursive: true, force: true }); }
};

test('a run that stays on this machine passes, behind the proxy that is not there', () => {
  const result = run('process.exit(0);');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /proxy http:\/\/127\.0\.0\.1:9 args --kept,--force-webrtc-ip-handling-policy=disable_non_proxied_udp without undefined\n/, 'and every argument about proxies is taken out');
  // The last rule wins, and Playwright 1.55 adds '<-loopback>' at the end of a list without it: this machine went to the proxy.
  assert.match(result.stdout, /^bypass <-loopback>,127\.0\.0\.1,localhost,\[::1\]$/m, 'this machine is named after the rule that would block it');
});

test('a context brings no proxy of its own, and a browser leads back to no other launch', () => {
  const result = run("const way = { proxy: { server: 'http://127.0.0.1:1' } }; await browser.newContext(way); await browser.newPage(way); console.log('type ' + (browser.browserType() === chromium)); process.exit(0);");
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout, /(?:context|page) proxy http/);
  assert.match(result.stdout, /page proxy undefined\ntype true/);
});

test('an attempt fails the run, whichever way the page was opened and however the script ends', () => {
  const ways = [
    "await page.goto('https://outside.example/read?key=1'); process.exit(0);",
    "await page.goto('https://outside.example/read?key=1');",
    "page.socket('wss://outside.example/read');",
    "await page.context().request.fetch('https://outside.example/read');",
    "await (await browser.newPage()).goto('https://outside.example/read'); process.exit(0);",
  ];
  for (const way of ways) {
    const result = run(way);
    assert.equal(result.status, 1, way);
    assert.match(result.stderr, /FAIL a page tried to reach outside this machine[^]*1 x (?:https|wss):\/\/outside\.example\/read$/m, way);
  }
});

const SDK_PROBE = 'https://www.google.com/images/cleardot.gif?zx=47f0nn8tb2qr';
const NOT_THE_PROBE = [
  'https://www.google.com/images/cleardot.gif', 'https://www.google.com/images/cleardot.gif?zx=', 'https://www.google.com/images/cleardot.gif?zx=a1&student=910002',
  'https://www.google.com/images/cleardot.gif?id=a1', 'https://www.google.com/images/other.gif?zx=a1', 'https://www.google.com/search?zx=a1', 'https://google.com/images/cleardot.gif?zx=a1',
  'https://www.google.com.example.com/images/cleardot.gif?zx=a1', 'http://www.google.com/images/cleardot.gif?zx=a1', 'https://firestore.googleapis.com/x?zx=a1',
];

test('the Firestore SDK\'s own question to Google is said and fails nothing; every other address still fails the run', () => {
  const alone = run(`await page.goto('${SDK_PROBE}'); await page.goto('${SDK_PROBE}');`);
  assert.equal(alone.status, 0, alone.stderr);
  assert.match(alone.stderr, /^note the Firestore SDK asked Google whether the network is up \(blocked\): 2 x$/m);
  for (const address of NOT_THE_PROBE) {
    assert.equal(isSdkProbe(address), false, address);
    const both = run(`await page.goto('${SDK_PROBE}'); await page.goto('${address}'); process.exit(0);`);
    assert.equal(both.status, 1, address);
    assert.match(both.stderr, /FAIL a page tried to reach outside this machine/, address);
  }
});

test('that address is the one the installed SDK asks for', () => {
  const sdk = readFileSync(new URL('../../node_modules/@firebase/webchannel-wrapper/dist/webchannel-blob/esm/webchannel_blob_es2018.js', import.meta.url), 'utf8');
  assert.deepEqual([...new Set(sdk.match(/\/\/[\w.]+\.google\.com[\w./]*/g))], ['//www.google.com/images/cleardot.gif']);
});

test('the real-rules journeys keep their own list of every blocked address, and judge it without the SDK\'s question', () => {
  const read = (name) => code(readFileSync(path.join(BROWSER, 'realRules', name), 'utf8'));
  assert.match(read('realRulesSchool.mjs'), /get askedOutside\(\) \{ return this\.blocked\.filter\(\(address\) => !isSdkProbe\(address\)\); \}/);
  for (const journey of ['districtSwitchesJourney.mjs', 'studentLessonJourney.mjs']) assert.match(read(journey), /askedOutside\.length === 0/, journey);
});

test('a script that already failed keeps its own exit code', () => {
  assert.equal(run("await page.goto('https://outside.example/'); process.exit(3);").status, 3);
});
