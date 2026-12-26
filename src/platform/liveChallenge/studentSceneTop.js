import { useEffect, useRef } from 'react';

import { MATCH_STATE } from '../../../functions/shared/liveChallengeLifecycle.mjs';

/*
 * A NEW SCENE OPENS AT ITS TOP.
 *
 * A student who scrolled down to the last answer box stayed scrolled when the
 * round ended: the results, the next round and the final standings opened with
 * their headings, and the student's own place, above the screen.
 *
 * The scene is what the page is about, not the server's every state: a round is
 * one scene from its countdown to its buzzer (paused or not), so nothing moves
 * under a student who is answering. Its results are another, and the finish.
 */
const SCENE_OF_STAGE = Object.freeze({
  [MATCH_STATE.COUNTDOWN]: 'round',
  [MATCH_STATE.ROUND_ACTIVE]: 'round',
  [MATCH_STATE.ROUND_PAUSED]: 'round',
  [MATCH_STATE.ROUND_LOCKED]: 'round',
  [MATCH_STATE.ROUND_RESULTS]: 'results',
  [MATCH_STATE.COMPLETED]: 'finish',
  [MATCH_STATE.CANCELLED]: 'finish',
});

export const studentScene = (room, stage) => {
  if (!room) return '';
  const scene = SCENE_OF_STAGE[stage] || 'lobby';
  const id = room.roomId || room.id || '';
  return scene === 'round' || scene === 'results' ? `${id}:${scene}:${Number(room.currentRound) || 0}` : `${id}:${scene}`;
};

/** Whether the page moves: a scene followed another, and the page's top is above the screen. */
export const sceneOpensAtTop = ({ before = '', now = '', top = 0 } = {}) => Boolean(before && now && before !== now && top < 0);

export function useSceneFromTop(pageRef, scene) {
  const beforeRef = useRef('');
  useEffect(() => {
    const before = beforeRef.current;
    beforeRef.current = scene;
    const page = pageRef.current;
    if (!page || !sceneOpensAtTop({ before, now: scene, top: page.getBoundingClientRect().top })) return;
    page.scrollIntoView({ block: 'start' });
  }, [pageRef, scene]);
}
