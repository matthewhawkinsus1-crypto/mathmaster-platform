// The integrity box's labels share one edge and its lists another (polish walk row 320).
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

test('every list has its label in the same first column, and the box reads from the left', async () => {
  const { default: Controls } = await load('/src/components/teacher/AssignmentGradeOverrideControls.jsx');
  const html = renderToStaticMarkup(React.createElement(Controls, { student: { id: 's1' }, assignment: { id: 'a1', sections: [{ role: 'classwork' }] } }));
  const rows = [...html.matchAll(/<label style="([^"]*)"><span>([^<]*)<\/span><select/g)];
  assert.deepEqual(rows.map(([, , label]) => label), ['Scope', 'Incident', 'Participant role']);
  assert.equal(html.match(/<select/g).length, rows.length, 'no list outside the columns');
  assert.equal(new Set(rows.map(([, style]) => style)).size, 1);
  assert.match(rows[0][1], /display:grid;grid-template-columns:/);
  assert.match(html.match(/^<div style="([^"]*)"/)[1], /text-align:left/);
});
