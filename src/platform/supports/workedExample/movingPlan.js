/*
 * WHAT MOVES IN A STEP, AND WHEN. Pure, and it imports nothing: it is in the
 * player's own chunk (WorkedExamplePlayer.jsx).
 *
 * A step is a few beats. Beat 0 is the line it starts from; each later beat
 * adds one thing; the last is the finished step, which is also what Back,
 * "No movement" and a device that asks for less motion show at once. So the
 * picture depends only on the step and the beat, never on how it was reached.
 */
export const BEAT = /* @__PURE__ */ Object.freeze({ START: 'start', LAND: 'land', CANCEL: 'cancel', RESULT: 'result' });

export const FIRST_BEAT_MS = 500;
export const BEAT_MS = 900;
export const MOVE_MS = 450;
export const SLOW_TIMES = 1.7;
// "Play" waits on a finished step long enough to read it, then goes on.
export const HOLD_MS = 2200;

/** The beats of a step's stage, in order; none for a step with nothing to move. */
export const beatsOf = (stage) => {
  if (!stage) return [];
  // A plane adds what its step adds, one part at a time (rise, run, point, line, shading).
  if (stage.kind === 'plane') return [BEAT.START, ...stage.parts];
  if (stage.kind === 'lines') return [BEAT.START, BEAT.LAND, BEAT.RESULT];
  const cancels = (stage.sides || []).some((side) => side.tileGone);
  return [BEAT.START, BEAT.LAND, ...(cancels ? [BEAT.CANCEL] : []), BEAT.RESULT];
};

export const lastBeatOf = (stage) => Math.max(0, beatsOf(stage).length - 1);

/** How long until the next beat, once `beat` is drawn. */
export const beatDelay = (beat, slow = false) => Math.round((beat === 0 ? FIRST_BEAT_MS : BEAT_MS) * (slow ? SLOW_TIMES : 1));

/** How long the whole step moves for. */
export const stepDuration = (stage, slow = false) => {
  const last = lastBeatOf(stage);
  if (!last) return 0;
  return Array.from({ length: last }, (_, beat) => beatDelay(beat, slow)).reduce((sum, each) => sum + each, MOVE_MS);
};

/** What is on the picture at a beat: has the tile landed, are the cancelled terms struck, is the new line there. */
export const pictureAt = (stage, beat) => {
  const reached = beatsOf(stage).slice(0, Math.max(0, beat) + 1);
  if (stage?.kind === 'plane') return { shown: reached };
  return { landed: reached.includes(BEAT.LAND), struck: reached.includes(BEAT.CANCEL), result: reached.includes(BEAT.RESULT) };
};
