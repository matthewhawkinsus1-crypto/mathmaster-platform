// The page made for demos speaks to the person watching (polish walk row 143).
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

test('the opening page has no word only its builders use, and counts one student as one', async () => {
  const { default: Demo } = await load('/src/components/demo/DemoExperience.jsx');
  const text = renderToStaticMarkup(React.createElement(Demo)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.doesNotMatch(text, /synthetic|production|JSON|Seeded|rigor contract/i);
  assert.doesNotMatch(text, /\b1 students\b/);
  assert.match(text, /\b1 student\b/);
  assert.match(text, /made up/i, 'it still says that nobody here is real');
});
