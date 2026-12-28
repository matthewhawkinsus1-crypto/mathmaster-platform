// Administration opens on classes; one-off checks and repairs come below them (polish walk row 159).
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let vite = null;
after(async () => { await vite?.close(); });
const load = async (path) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  return vite.ssrLoadModule(path);
};

import { readFileSync } from 'node:fs';

test('the class form and list are above every repair, and every repair is still there', async () => {
  const { default: Admin } = await load('/src/components/admin/ClassesAdmin.jsx');
  const html = renderToStaticMarkup(React.createElement(Admin));
  const at = (words) => { const index = html.indexOf(words); assert.ok(index > 0, words); return index; };
  const work = [at('Create a class'), at('What each removal means')];
  const repairs = ['No classes exist yet', 'Evidence &amp; mastery access', 'Student privacy on assignments'].map(at);
  assert.ok(Math.max(...work) < Math.min(...repairs));
});

test('a crash alert is still the first thing on the page: above the classes, with the rest of the health boxes below them', () => {
  const read = (file) => readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8');
  assert.match(read('app/teacher/administrationView.jsx'), /adminTab === 'classes' && <PlatformHealth><ClassesAdmin \/><\/PlatformHealth>/);
  const health = read('components/admin/PlatformHealth.jsx');
  const order = ['<div role="alert" style', 'error && mode === null', '{children}', 'id="platform-health-today"', 'id="platform-health-reporting"'].map((mark) => health.indexOf(mark));
  assert.ok(order.every((at) => at > 0), String(order));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  // Counts that could not be read are not "no failures", and are said once.
  assert.match(health, /!summary\.issues\.length && busy === '' && mode !== null \?/);
  assert.match(health, /\{error && mode !== null \? <p role="alert"/);
});

test('the fold inside "Change what devices send" is drawn only while that one is open', async () => {
  // The section now ends the page. Closed, the inner title kept a place below the page's end, where CI's large-text check found it.
  const { default: Health } = await load('/src/components/admin/PlatformHealth.jsx');
  const html = renderToStaticMarkup(React.createElement(Health));
  assert.match(html, /Change what devices send/);
  assert.doesNotMatch(html, /Exactly what is sent/);
  const health = readFileSync(new URL('../../src/components/admin/PlatformHealth.jsx', import.meta.url), 'utf8');
  assert.match(health, /onToggle=\{\(event\) => \{ if \(event\.target === event\.currentTarget\) setChanging\(event\.currentTarget\.open\); \}\}/);
  assert.match(health, /\{changing \? <details[^]*?Exactly what is sent/);
});
