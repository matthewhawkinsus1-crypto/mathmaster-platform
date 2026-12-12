// The older graph picture (GraphDisplay) draws its axis numbers after every
// plotted line, curve and segment, each on an edge of the graph's own
// background, so no line runs through a number (WCAG 1.4.3; the owner's yes,
// 2026-12-11). Points and endpoints stay on top of the numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const VITE_CACHE = join(tmpdir(), 'mathmaster-vite-ssr');

// A line through the middle, a vertical line, a segment, an endpoint and a
// labelled point: each kind of mark the picture draws.
const GRAPH = {
  xMin: -8,
  xMax: 8,
  yMin: -30,
  yMax: 20,
  functions: [{ type: 'line', m: 2, b: -3 }],
  verticalLines: [{ x: 3 }],
  segments: [{ from: [-6, -20], to: [6, 10] }],
  endpointRequirements: [{ point: [8, 13], marker: 'closed' }],
  points: [{ x: 1, y: -1, label: 'P' }],
};

const tagsInOrder = (markup) => [...markup.matchAll(/<(path|line|circle|polygon|text)\b([^>]*)>([^<]*)/g)]
  .map(([, tag, attrs, body]) => ({ tag, attrs, body: body.trim() }));
const isAxisNumber = (el) => el.tag === 'text' && /^-?\d+(\.\d+)?$/.test(el.body) && /font-size="12"/.test(el.attrs);
const part = (el) => /data-mm-plane-part="([^"]+)"/.exec(el.attrs)?.[1];

test('the older graph picture draws its axis numbers after every line, on an edge, under points and endpoints', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', cacheDir: VITE_CACHE });
  try {
    const { default: GraphDisplay } = await server.ssrLoadModule('/src/GraphDisplay.jsx');
    const elements = tagsInOrder(renderToStaticMarkup(React.createElement(GraphDisplay, { graph: GRAPH, enlargeable: false })));
    const numbers = elements.map((el, index) => ({ el, index })).filter(({ el }) => isAxisNumber(el));
    assert.ok(numbers.length >= 8, `both axes are numbered (${numbers.length})`);
    const firstNumber = numbers[0].index;
    const lastNumber = numbers[numbers.length - 1].index;

    const lines = elements.map((el, index) => ({ el, index })).filter(({ el }) => ['line', 'axis', 'grid', 'grid-minor'].includes(part(el)));
    assert.ok(lines.some(({ el }) => el.tag === 'path' && part(el) === 'line'), 'the plotted line is drawn');
    assert.ok(lines.filter(({ el }) => part(el) === 'line').length >= 3, 'the plotted line, the vertical line and the segment are drawn');
    lines.forEach(({ el, index }) => assert.ok(index < firstNumber, `${el.tag}[${part(el)}] is drawn before the numbers, so it never runs through one`));

    numbers.forEach(({ el }) => {
      assert.match(el.attrs, /stroke:\s*var\(--mm-graph-bg\)/, `"${el.body}" has an edge of the graph's background`);
      assert.match(el.attrs, /paint-order:\s*stroke/, `"${el.body}" draws its edge under its digits`);
      assert.match(el.attrs, /fill="var\(--mm-graph-axis\)"/, `"${el.body}" keeps its colour`);
    });

    const onTop = elements.map((el, index) => ({ el, index })).filter(({ el }) => ['point', 'closed', 'open'].includes(part(el)));
    assert.ok(onTop.length >= 2, 'the point and the endpoint are drawn');
    onTop.forEach(({ el, index }) => assert.ok(index > lastNumber, `${el.tag}[${part(el)}] stays on top of the numbers`));
  } finally {
    await server.close();
  }
});
