// An administrator reads what each kind of question offers a student with a support (polish walk rows 152 and 160).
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

const draw = async () => {
  const { default: Audit } = await load('/src/components/teacher/PathCoverageAudit.jsx');
  const html = renderToStaticMarkup(React.createElement(Audit));
  const start = html.indexOf('aria-label="Supports each kind of question offers"');
  assert.ok(start > 0);
  return html.slice(start, html.indexOf('</table>', start));
};

test('no kind of question is shown by its code name', async () => {
  const { PATH_TOOL_IDS } = await load('/functions/shared/pathToolContracts.mjs');
  const names = [...(await draw()).matchAll(/<tr><td[^>]*>([^<]+)</g)].map(([, name]) => name);
  assert.equal(names.length, PATH_TOOL_IDS.length);
  names.forEach((name) => assert.ok(!PATH_TOOL_IDS.includes(name), name));
  const { TOOL_CATALOG } = await load('/src/tools/toolCatalog.js');
  const named = PATH_TOOL_IDS.map((id) => TOOL_CATALOG[id]?.label).filter(Boolean);
  named.forEach((label) => assert.ok(names.includes(label.replace(/&/g, '&amp;')), `${label}: the catalogue's own name`));
});

test('every support a student would not get is still said, and none is called done', async () => {
  const { buildToolSupportMatrix, COMPAT } = await load('/src/platform/supports/toolSupportMatrix.js');
  const { PATH_TOOL_IDS } = await load('/functions/shared/pathToolContracts.mjs');
  const { SUPPORT } = await load('/functions/shared/supportEntitlements.mjs');
  const rows = buildToolSupportMatrix(PATH_TOOL_IDS).rows;
  const missing = rows.flatMap((row) => [row.keyboard, row.supports[SUPPORT.TEXT_TO_SPEECH], row.supports[SUPPORT.HIGH_CONTRAST], row.supports[SUPPORT.CALCULATOR]]).filter((state) => state === COMPAT.NEEDS_WORK).length;
  assert.ok(missing > 0);
  assert.equal((await draw()).split('Not available yet').length - 1, missing);
});
