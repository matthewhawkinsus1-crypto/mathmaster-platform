/*
 * THE LANGUAGE TOOLS' ROW HAS ITS PLACE BEFORE IT ARRIVES (2026-12-31), so the work under it does not move from under a
 * finger. The tap itself is tests/browser/languageToolsKeepTheirPlace.mjs.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let vite;
let StudentSupportTray;
let trayPlaceNames;
before(async () => {
  vite = await createServer({ configFile: false, root: process.cwd(), server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error' });
  ({ StudentSupportTray, trayPlaceNames } = await vite.ssrLoadModule('/src/components/student/StudentSupportTools.jsx'));
});
after(() => vite?.close());

const markup = (entitlement, props = {}) => renderToStaticMarkup(React.createElement(StudentSupportTray, { entitlement, itemKey: 'q1|0', prompt: 'Solve 3x - 5 = 10.', ...props }));

test('a question whose tools are still on the way holds a row for them: unseen, unread, and no button', () => {
  const place = markup({ tools: ['vocabulary'], language: null, universal: [] });
  assert.match(place, /aria-hidden="true" data-support-tray-place=""[^>]*visibility:hidden/);
  assert.match(place, /Vocabulary/);
  assert.doesNotMatch(place, /<button|tabindex|data-student-support-tray/i);
});

test('a student with no language tool gets no row and no room', () => {
  assert.equal(markup(null), '');
  assert.equal(markup({ tools: [], language: null, universal: [] }), '');
});

test('the room is for the tools the row will show, in its order, and for none that only the question can decide', () => {
  const all = { tools: ['translate', 'vocabulary', 'read-aloud', 'break-it-down', 'say-it'] };
  assert.deepEqual(trayPlaceNames(all, { speech: true }), ['文A Translate', '📖 Vocabulary', '🔊 Read aloud']);
  assert.deepEqual(trayPlaceNames(all, { speech: false }), ['文A Translate', '📖 Vocabulary'], 'no voice, no Read aloud');
  assert.deepEqual(trayPlaceNames(all, { speech: true, includeReadAloud: false, readingParts: [{}, {}] }), ['文A Translate', '📖 Vocabulary', '🔊 Read a part'], 'the work bar has Read aloud');
  assert.deepEqual(trayPlaceNames(all, { speech: true, includeReadAloud: false, readingParts: [{}] }), ['文A Translate', '📖 Vocabulary']);
  assert.deepEqual(trayPlaceNames({ tools: ['say-it'] }, { speech: true }), []);
});
