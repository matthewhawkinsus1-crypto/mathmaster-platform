// "No advertising, no tracking code" (docs/commercial/2026-12-11-site-claims-ledger.md,
// PRIVACY): no analytics, advertising or session-recording code is loaded by the
// app, its pages, its functions or its browser extensions, and none is a dependency.
// The Firebase web config carries no Analytics measurement id either (it was
// removed on 2026-12-11, unused): a measurement id is tracking configuration
// waiting for a script, so one coming back fails here.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CODE = /\.(?:m?js|jsx|cjs|ts|tsx|html)$/;
const SKIP = new Set(['node_modules', 'dist', 'vendor', '.git']);

/** Libraries and snippets that track, advertise or record a session. */
export const TRACKING = [
  /['"]firebase\/(?:analytics|performance)['"]/,
  /\bgetAnalytics\s*\(|\bgetPerformance\s*\(/,
  /\bgtag\s*\(|googletagmanager\.com|google-analytics\.com|doubleclick\.net|googlesyndication\.com/,
  /\bmeasurementId\b|['"`]G-[A-Z0-9]{8,12}['"`]/,
  /['"]@sentry\/|logrocket|hotjar|mixpanel|posthog|amplitude|fullstory|segment\.(?:io|com)|clarity\.ms|connect\.facebook\.net/i,
];

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  if (SKIP.has(entry.name)) return [];
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(full) : CODE.test(entry.name) ? [full] : [];
});

const SHIPPED = ['src', 'public', 'functions', 'extensions'].filter((dir) => fs.existsSync(path.join(ROOT, dir)))
  .flatMap((dir) => walk(path.join(ROOT, dir)))
  .concat(path.join(ROOT, 'index.html'));

export const trackingIn = (text) => TRACKING.filter((pattern) => pattern.test(text)).map(String);

/**
 * THE MATHS FILES THAT MAY SAY "AMPLITUDE", each with its reason.
 *
 * Amplitude is an analytics company, and also the height of a wave. The bare word is refused
 * in every shipped file but these (TRACKING above), so a file that needs it is added here by
 * hand, where a reviewer sees it. A listed file is still held to the rest of TRACKING, to
 * AMPLITUDE, and to SENDS: it can reach no page object, no script and no network.
 */
export const MATHS_FILES = Object.freeze({});

const AMPLITUDE = [
  // A package or file loaded by any kind of import, and the company's own package names.
  /@amplitude\b|amplitude-(?:js|ts|node|analytics|browser|react|session|segment|snippet|experiment|engagement|plugin)/i,
  /\bfrom\s*['"`][^'"`\n]*amplitude|\b(?:import|require|importScripts)\s*\(?\s*(?:\/\*.*?\*\/\s*)?['"`][^'"`\n]*amplitude/i,
  // Its hosts and script files, and a script tag that names it.
  /amplitude[\w./-]*\.(?:com|[cm]?js)\b|<script\b[^>]*amplitude/i,
  // How its snippet begins: the object, or an empty one to fill.
  /\bamplitude\s*(?:\|\||\?\?)=?\s*[{[]/i,
  // A call on the object it leaves on the page (a number's own methods are maths). Reaching that object is in SENDS.
  /\bamplitude\s*\??\.(?!(?:to(?:String|Fixed|Precision|Exponential|LocaleString)|valueOf)\b)[\w$]+\s*(?:\?\.)?\(/i,
  /\bamplitude\s*(?:\?\.)?\[\s*['"`]|\bnew\s+(?:[\w$]+\.)?Amplitude\w*\s*\(/,
  // Its pieces of a page, its name handed to another tool, or a function of it passed on uncalled.
  /<\/?\s*Amplitude|\buse_?Amplitude|\b(?:provider|vendor|service|destination|integration|sdk|library|tool)\s*:\s*['"`]amplitude/i,
  /\bamplitude\s*\??\.\s*(?:track|init|identify|logEvent|setUserId|setGroup|groupIdentify|revenue|flush|add|remove|_q|invoked|getInstance|reset)\b/i,
  // Its settings and the names people give its code.
  /amplitude[\w$-]*(?:api|key|token|secret|sdk|client|instance|snippet|project|proxy|session|event|track|analytic|config|script)/i,
  /(?:init|load|log|track|send|setup|identify|flush|inject)[\w$]*amplitude|\bamplitude\s+(?:analytics|sdk|snippet)\b/i,
];

/** Any way for a file to load code or send something, whoever it is for. */
const SENDS = [
  /(?<![.\w$])(?:window|document|navigator)\b\s*(?:\?\.|[.[;,)=}]|$)|(?<![.\w$])(?:self|top|parent|frames)\s*(?:\?\.|\.|\[)|=\s*(?:window|globalThis|document|self)\s*;/m,
  /\bglobalThis\b(?!\.__[A-Z_]+__)/,
  /\b(?:fetch|sendBeacon|XMLHttpRequest|WebSocket|EventSource|importScripts|eval|Function)\b\s*\(|\bimport\s*\(|\bimport\.meta\b|\bprocess\.env\b/,
  /<\s*(?:script|iframe|img|link)\b|\bcreateElement\s*\(\s*['"`]script|https?:|['"`]\/\/|dangerouslySetInnerHTML/i,
];

/** What is wrong with a listed maths file: everything TRACKING refuses but the bare word, and every trace of the company. */
export const trackingInMaths = (text) => [
  ...trackingIn(text.replace(/amplitude/gi, 'height')),
  ...[...AMPLITUDE, ...SENDS].filter((pattern) => pattern.test(text)).map(String),
];
const hitsIn = (file, text, listed = MATHS_FILES) => (Object.hasOwn(listed, file) ? trackingInMaths(text) : trackingIn(text));

test('what counts as tracking code', () => {
  assert.equal(trackingIn("import { getAnalytics } from 'firebase/analytics'; getAnalytics(app);").length, 2);
  assert.equal(trackingIn('<script async src="https://www.googletagmanager.com/gtag/js?id=G-X"></script>').length, 1);
  assert.equal(trackingIn("import * as Sentry from '@sentry/react';").length, 1);
  assert.deepEqual(trackingIn("import { getFirestore } from 'firebase/firestore';"), []);
  assert.equal(trackingIn("const config = { appId: '1:2:web:3', measurementId: 'G-3Y2XFPJB9Z' };").length, 1, 'an Analytics measurement id is tracking configuration');
  assert.equal(trackingIn("gtag('config', 'G-ABCDEF1234');").length, 2);
  assert.deepEqual(trackingIn("const config = { appId: '1:769892730653:web:1d5a85', storageBucket: 'x.firebasestorage.app' };"), [], 'the rest of the Firebase config is not tracking');
});

const AMPLITUDE_TRACES = [
  "import * as amplitude from '@amplitude/analytics-browser';",
  "import amplitude from 'amplitude-js';",
  "import amplitude from 'amplitude';",
  "import 'amplitude';",
  "export { track } from \"amplitude\";",
  "const amplitude = require('amplitude');",
  "const sdk = await import('amplitude');",
  "const sdk = await import(/* webpackChunkName: 'a' */ `amplitude`);",
  "importScripts('/lib/amplitude');",
  "import sdk from '../lib/amplitude/index';",
  '<script src="/lib/amplitude.min.js"></script>',
  '<script id="amplitude">start();</script>',
  '<script type="text/javascript" src="https://cdn.amplitude.com/script/abc.js"></script>',
  "script.src = 'https://cdn.amplitude.com/libs/amplitude-8.21.9-min.gz.js';",
  "fetch('https://api2.amplitude.com/2/httpapi');",
  "const host = 'api.eu.amplitude.com';",
  "const host = 'AMPLITUDE.COM';",
  "window.amplitude = window.amplitude || {};",
  "const sdk = globalThis['amplitude'];",
  "const sdk = window?.amplitude;",
  "self.Amplitude;",
  "amplitude.init(id);",
  "amplitude.getInstance().logEvent('opened');",
  "amplitude?.track('opened');",
  "amplitude.track?.('opened');",
  "amplitude\n  .setUserId(student);",
  "amplitude['init'](id);",
  "const sdk = new Amplitude(id);",
  "const sdk = new AmplitudeClient(id);",
  "const AMPLITUDE_API_KEY = 'x';",
  "const amplitudeKey = 'x';",
  "initAmplitude(id);",
  "sendToAmplitude(record);",
  "// Amplitude analytics",
  "const packages = ['@amplitude/unified'];",
  "const library = 'amplitude-ts';",
  "e.amplitude||{_q:[]}; var amplitude=e.amplitude",
  "const { amplitude } = window;",
  "const { amplitude: sdk } = globalThis;",
  "init(import.meta.env.VITE_AMPLITUDE);",
  "init(process.env.AMPLITUDE);",
  "<button onClick={amplitude.track}>Go</button>",
  "amplitude.init.apply(amplitude, args);",
  "setTimeout(amplitude.track, 100);",
  "<AmplitudeProvider>",
  "const sdk = useAmplitude();",
  "analytics({ provider: 'amplitude', id: 'x' });",
  "fetch(['https://api2', 'amplitude', 'com'].join('.'));",
];
const MATHS_WORDS = [
  'The amplitude is half the distance from the lowest height to the highest.',
  'Look at the amplitude, the period and the midline.',
  'What is the amplitude? Find it from the graph.',
  'Amplitude: 3. Period: 2π.',
  "const { amplitude, period, midline } = wave;",
  "const top = midline + amplitude;",
  "const top = wave.midline + Math.abs(wave.amplitude);",
  "return { amplitude: 3, period: 4 };",
  "{ id: 'amplitude', label: 'Amplitude' }",
  "amplitude.toFixed(2)",
  "const amplitudeOf = (wave) => (wave.top - wave.bottom) / 2;",
  "if (parts.amplitude === 0) return null;",
  "if (globalThis.__NEW_COURSES__ ?? NEW_COURSES) return { amplitude };",
  "<text>{`The amplitude is ${wave.amplitude}.`}</text>",
];

test('in any file but a listed one, the bare word amplitude is refused', () => {
  for (const text of [...AMPLITUDE_TRACES, ...MATHS_WORDS]) assert.ok(hitsIn('src/main.jsx', text, { 'src/waves.js': 'a wave' }).length > 0, text);
});

test('in a listed maths file, the maths word is allowed and every trace of tracking code is refused', () => {
  const listed = { 'src/waves.js': 'a wave' };
  for (const maths of MATHS_WORDS) assert.deepEqual(hitsIn('src/waves.js', maths, listed), [], maths);
  for (const trace of AMPLITUDE_TRACES) assert.ok(hitsIn('src/waves.js', `const { amplitude } = wave;\n${trace}`, listed).length > 0, trace);
  // Another company's code, and a way out that names nobody.
  for (const trace of ["import posthog from 'posthog-js';", "gtag('event', 'x');", "fetch(place, { body });", "navigator.sendBeacon(place);", "const page = window;", "document.head.append(node);", "import(name);", "amplitude.regroup('x');", "const page = [globalThis];", "<img src={place} />", "document.body"]) assert.ok(hitsIn('src/waves.js', trace, listed).length > 0, trace);
});

test('every listed maths file is shipped, uses the word and says why', () => {
  const shipped = new Set(SHIPPED.map((file) => path.relative(ROOT, file).split(path.sep).join('/')));
  for (const [file, reason] of Object.entries(MATHS_FILES)) {
    assert.ok(shipped.has(file), `${file} is not shipped: take it off the list`);
    assert.match(fs.readFileSync(path.join(ROOT, file), 'utf8'), /amplitude/i, `${file} does not say amplitude: take it off the list`);
    assert.ok(typeof reason === 'string' && reason.length > 10, `${file}: why does it need the word?`);
  }
});

test('no shipped file loads analytics, advertising or session-recording code', () => {
  assert.ok(SHIPPED.length > 100, 'the scan reaches the app');
  const found = SHIPPED.map((file) => ({ file: path.relative(ROOT, file).split(path.sep).join('/'), text: fs.readFileSync(file, 'utf8') }))
    .map(({ file, text }) => ({ file, hits: hitsIn(file, text) }))
    .filter((entry) => entry.hits.length);
  assert.deepEqual(found, []);
});

test('the app page loads no script or stylesheet from another site', () => {
  const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.deepEqual(page.match(/<(?:script|link)\b[^>]*\b(?:src|href)=["'](?:https?:)?\/\/[^"']+/gi) ?? [], []);
});

test('no package or lockfile names Amplitude at all', () => {
  // A package has no maths word in it, so here the bare name is enough, in an alias or a nested dependency too.
  for (const file of ['package.json', 'package-lock.json', 'functions/package.json', 'functions/package-lock.json']) {
    assert.doesNotMatch(fs.readFileSync(path.join(ROOT, file), 'utf8'), /amplitude/i, file);
  }
});

test('no package depends on a tracking library', () => {
  for (const manifest of ['package.json', 'functions/package.json']) {
    const { dependencies = {}, devDependencies = {} } = JSON.parse(fs.readFileSync(path.join(ROOT, manifest), 'utf8'));
    const names = Object.keys({ ...dependencies, ...devDependencies }).map((name) => `'${name}/'`);
    assert.deepEqual(names.filter((name) => trackingIn(name).length), [], manifest);
  }
});
