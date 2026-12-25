/*
 * CURRICULUM PACING SPEAKS TO A TEACHER.
 *
 * "Acceleration radius", "Windows in the course" and "anchors provisional
 * pacing to open assignment TEKS" were words only their author knew. The page
 * calls a stretch of the course a part, everywhere, with a calendar in use and
 * without one, and says when its two numbers do nothing.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { classifySkillTiming } from '../../src/platform/path/curriculumPacing.js';
import { resolvePacingProvider } from '../../src/platform/path/studentPathOptions.js';
import { getSkillGraph } from '../../src/platform/path/skillGraph.js';

let server;
let Pacing;
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  ({ default: Pacing } = await server.ssrLoadModule('/src/components/teacher/PacingControls.jsx'));
});
after(() => server?.close());

const IN_THE_YEAR = Date.parse('2026-10-20T15:00:00Z');
const BEFORE_IT_STARTS = Date.parse('2026-06-20T15:00:00Z');
const classRecord = { classId: 'c1', name: 'Algebra I — Period 1', period: 'Period 1', course: 'algebra1' };
const page = (nowValue, pacingByClass = {}) => renderToStaticMarkup(React.createElement(Pacing, {
  classes: [classRecord], classId: 'c1', activeClassId: 'c1', assignments: [], overrides: [], pacingByClass, nowValue,
})).replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');

const AUTHORS_WORDS = /acceleration radius|\bwindows?\b|provisional|anchors|scope-and-sequence|route autonomously/i;

test('with the calendar in use, before it starts, and with a teacher\'s own choice, no word only its author knows', () => {
  for (const [name, html] of [
    ['calendar', page(IN_THE_YEAR)],
    ['no calendar yet', page(BEFORE_IT_STARTS)],
    ['chosen by the teacher', page(BEFORE_IT_STARTS, { c1: { currentWindow: 3, windowCount: 8, accelerationRadius: 1 } })],
  ]) {
    assert.match(html, /Parts in the course/, name);
    assert.match(html, /How far ahead, in parts/, name);
    assert.equal(html.match(AUTHORS_WORDS)?.[0], undefined, name);
  }
});

test('the position is said in the same word as the numbers', () => {
  assert.match(page(BEFORE_IT_STARTS, { c1: { currentWindow: 3, windowCount: 8, accelerationRadius: 1 } }), /Current position — part 3 of 8/);
});

test('with a calendar in use the page says the two numbers do not count, and they do not', () => {
  assert.match(page(IN_THE_YEAR), /The two numbers above count only when no calendar is in use\./);
  assert.doesNotMatch(page(BEFORE_IT_STARTS), /The two numbers above count only/);
  const skills = getSkillGraph('algebra1');
  const timings = (nowValue, windowCount, accelerationRadius) => {
    const pacing = { windowCount, accelerationRadius, currentWindow: 1 };
    const provider = resolvePacingProvider({ courseId: 'algebra1', skills, pacing, nowValue });
    return skills.map(({ skillId }) => classifySkillTiming({ skillId, provider, pacing }).timing).join();
  };
  assert.equal(timings(IN_THE_YEAR, 8, 1), timings(IN_THE_YEAR, 3, 6));
  assert.notEqual(timings(BEFORE_IT_STARTS, 8, 1), timings(BEFORE_IT_STARTS, 3, 6));
});

test('a class with saved numbers is told whether they are in use: not while the calendar is, and yes when it is not', () => {
  const saved = { c1: { currentWindow: 3, windowCount: 8, accelerationRadius: 1 } };
  const inTheYear = page(IN_THE_YEAR, saved);
  assert.match(inTheYear, /Your own numbers are saved, but not in use\. The district calendar sets the timing for this class\./);
  assert.doesNotMatch(inTheYear, /override is active|The part you choose changes|Automatic pacing is active/);
  assert.match(inTheYear, /Return to automatic/, 'and can still let them go');

  const noCalendar = page(BEFORE_IT_STARTS, saved);
  assert.match(noCalendar, /Manual pacing override is active\. Students still get work that fits what they know\. The part you choose changes only the timing\./);
  assert.doesNotMatch(noCalendar, /not in use\./);

  assert.match(page(IN_THE_YEAR), /Automatic pacing is active\./);
});
