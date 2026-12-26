/*
 * WHAT A TEACHER READS WHILE GUESSING DOES NOT PAY: a build with
 * LIVE_CHALLENGE_FAIR_GUESSING on, drawn by Vite's SSR loader. No setup may
 * promise the old 1/20, a third try, or "name it" by choosing in a rush. The
 * build as shipped, off, is main's byte for byte (slice-patches note).
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';

let server = null;
const at = {};
before(async () => {
  server = await createServer({
    server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', define: { 'globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__': 'true' },
  });
  for (const name of ['GraphFeatureRushSetup', 'InequalityRushSetup', 'SystemsRushSetup', 'LineGraphSetup']) {
    at[name] = (await server.ssrLoadModule(`/src/components/liveChallenge/${name}.jsx`)).default;
  }
  at.rush = await server.ssrLoadModule('/src/platform/liveChallenge/rushSetupModel.js');
  at.inequality = await server.ssrLoadModule('/src/platform/liveChallenge/inequalitySetupModel.js');
  at.systems = await server.ssrLoadModule('/src/platform/liveChallenge/systemsSetupModel.js');
  at.line = await server.ssrLoadModule('/src/platform/liveChallenge/lineGraphSetupModel.js');
  at.standings = await server.ssrLoadModule('/src/platform/liveChallenge/challengeStandingsModel.js');
  at.session = await server.ssrLoadModule('/src/platform/liveChallenge/rushSession.js');
});
after(async () => { await server?.close(); });

const seen = (html) => html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const setupOf = (model, course = 'algebra1') => {
  const make = Object.entries(model).find(([name]) => /^(default|initial|create)\w*Setup$/.test(name));
  assert.ok(make, Object.keys(model).join());
  return make[1](course);
};
const drawn = (name, setup) => seen(renderToStaticMarkup(React.createElement(at[name], { setup, onChange: () => {}, courseId: 'algebra1', studentCount: 24 })));

test('no setup says a wrong answer takes anything off; each says two tries, or half on the second', () => {
  [['GraphFeatureRushSetup', at.rush], ['InequalityRushSetup', at.inequality], ['SystemsRushSetup', at.systems], ['LineGraphSetup', at.line]].forEach(([name, model]) => {
    ['grandPrix', 'correctCount'].forEach((scoringStrategyId) => {
      const words = drawn(name, { ...setupOf(model), scoringStrategyId });
      assert.doesNotMatch(words, /1\/20|One point (per|for)/, `${name}, ${scoringStrategyId}`);
      assert.match(words, /second (try )?worth half|second try is worth half|one on the second try/, `${name}, ${scoringStrategyId}: ${words}`);
      assert.match(words, /nothing is ever taken off/i, `${name}, ${scoringStrategyId}`);
    });
  });
});

test('Graph the Line offers one try or two, and "name it" by choosing only in Classic', () => {
  const base = { ...setupOf(at.line), itemTypes: ['graph', 'name'] };
  ['rush', 'sprint', 'classic'].forEach((format) => {
    const html = renderToStaticMarkup(React.createElement(at.LineGraphSetup, { setup: { ...base, format }, onChange: () => {}, courseId: 'algebra1', studentCount: 24 }));
    const words = seen(html);
    assert.doesNotMatch(words, /3 tries|Three tries|Until (it is )?right/i, format);
    if (format === 'classic') assert.doesNotMatch(words, /Choosing from four stays in Classic/);
    else assert.match(words, /students build the equation in its boxes\. Choosing from four stays in Classic\./, format);
  });
});

test('a line room\'s boards count points, since its lines are worth two and one', () => {
  const present = at.standings.scorePresentation;
  assert.equal(present({ scoringStrategyId: 'grandPrix', questionSet: true, itemPoints: true }).round.long, 'points');
  // The three boards ask the room: a line room made under the old rule still counts lines.
  ['LiveChallengeStudent', 'LiveChallengeTeacher', 'LiveChallengeArenaProjector'].forEach((name) => {
    const source = readFileSync(new URL(`../../src/components/liveChallenge/${name}.jsx`, import.meta.url), 'utf8');
    assert.match(source, /itemPoints: globalThis\.__LIVE_CHALLENGE_FAIR_GUESSING__ \? [^:]*\|\| Boolean\(room\?\.lineGraph\?\.config\?\.guessRule\) :/, name);
  });
});

test('an item that ends says its answer, and the round keeps room for it', () => {
  const words = (question) => at.session.feedbackMessage({ kind: at.session.RUSH_FEEDBACK.AUTO_SKIPPED }, { guessRule: 'twoTries', feature: 'xIntercept', kind: 'graph', family: 'quadratic', ...question });
  assert.equal(words({ targets: [{ id: 'a', x: -2, y: 0 }, { id: 'b', x: 3, y: 0 }] }), 'The answers are (−2, 0) and (3, 0). Next graph.');
  assert.equal(words({ targets: [] }), 'It does not exist on this graph. Next graph.');
  assert.match(at.session.feedbackMessage({ kind: at.session.RUSH_FEEDBACK.AUTO_SKIPPED }, { feature: 'xIntercept', targets: [] }), /Too many misses/, 'an older room keeps its words');
});
