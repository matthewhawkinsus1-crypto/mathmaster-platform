// A STUDENT'S RESULTS, NEXT ROUND AND FINISH OPEN AT THEIR TOP.
//
// A student who had scrolled to the last answer box stayed scrolled there when the round ended, so the results opened
// with their heading and the student's own place above the screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { MATCH_STATE } from '../../functions/shared/liveChallengeLifecycle.mjs';
import { sceneOpensAtTop, studentScene } from '../../src/platform/liveChallenge/studentSceneTop.js';

const room = (currentRound) => ({ roomId: 'r', currentRound });

test('a round is one scene from its countdown to its buzzer: nothing moves under a student who is answering', () => {
  const scenes = [MATCH_STATE.COUNTDOWN, MATCH_STATE.ROUND_ACTIVE, MATCH_STATE.ROUND_PAUSED, MATCH_STATE.ROUND_ACTIVE, MATCH_STATE.ROUND_LOCKED]
    .map((stage) => studentScene(room(2), stage));
  assert.equal(new Set(scenes).size, 1);
});

test('the lobby, each round, its results and the finish are different scenes', () => {
  const scenes = [
    studentScene(room(0), MATCH_STATE.LOBBY),
    studentScene(room(0), MATCH_STATE.ROUND_ACTIVE), studentScene(room(0), MATCH_STATE.ROUND_RESULTS),
    studentScene(room(1), MATCH_STATE.COUNTDOWN), studentScene(room(1), MATCH_STATE.ROUND_RESULTS),
    studentScene(room(1), MATCH_STATE.COMPLETED),
  ];
  assert.equal(new Set(scenes).size, scenes.length);
  assert.equal(studentScene(null, MATCH_STATE.LOBBY), '', 'no game, no scene');
});

test('the page moves only when a scene follows another and its top is off the screen', () => {
  assert.equal(sceneOpensAtTop({ before: 'a', now: 'b', top: -400 }), true);
  assert.equal(sceneOpensAtTop({ before: 'a', now: 'b', top: 60 }), false, 'its top is in view');
  assert.equal(sceneOpensAtTop({ before: 'a', now: 'a', top: -400 }), false, 'the same scene');
  assert.equal(sceneOpensAtTop({ before: '', now: 'b', top: -400 }), false, 'the first one: a refresh keeps the browser\'s place');
});

test('the student\'s game page follows its scene', () => {
  const page = readFileSync('src/components/liveChallenge/LiveChallengeStudent.jsx', 'utf8');
  assert.match(page, /useSceneFromTop\(pageRef, studentScene\(room, stage\)\)/);
  assert.match(page, /<div className="mm-gp-arena-page" style=\{\{[^}]*\}\} ref=\{pageRef\}>/);
});
