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

test('what counts as tracking code', () => {
  assert.equal(trackingIn("import { getAnalytics } from 'firebase/analytics'; getAnalytics(app);").length, 2);
  assert.equal(trackingIn('<script async src="https://www.googletagmanager.com/gtag/js?id=G-X"></script>').length, 1);
  assert.equal(trackingIn("import * as Sentry from '@sentry/react';").length, 1);
  assert.deepEqual(trackingIn("import { getFirestore } from 'firebase/firestore';"), []);
  assert.equal(trackingIn("const config = { appId: '1:2:web:3', measurementId: 'G-3Y2XFPJB9Z' };").length, 1, 'an Analytics measurement id is tracking configuration');
  assert.equal(trackingIn("gtag('config', 'G-ABCDEF1234');").length, 2);
  assert.deepEqual(trackingIn("const config = { appId: '1:769892730653:web:1d5a85', storageBucket: 'x.firebasestorage.app' };"), [], 'the rest of the Firebase config is not tracking');
});

test('no shipped file loads analytics, advertising or session-recording code', () => {
  assert.ok(SHIPPED.length > 100, 'the scan reaches the app');
  const found = SHIPPED.map((file) => ({ file: path.relative(ROOT, file), hits: trackingIn(fs.readFileSync(file, 'utf8')) }))
    .filter((entry) => entry.hits.length);
  assert.deepEqual(found, []);
});

test('the app page loads no script or stylesheet from another site', () => {
  const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.deepEqual(page.match(/<(?:script|link)\b[^>]*\b(?:src|href)=["'](?:https?:)?\/\/[^"']+/gi) ?? [], []);
});

test('no package depends on a tracking library', () => {
  for (const manifest of ['package.json', 'functions/package.json']) {
    const { dependencies = {}, devDependencies = {} } = JSON.parse(fs.readFileSync(path.join(ROOT, manifest), 'utf8'));
    const names = Object.keys({ ...dependencies, ...devDependencies }).map((name) => `'${name}/'`);
    assert.deepEqual(names.filter((name) => trackingIn(name).length), [], manifest);
  }
});
