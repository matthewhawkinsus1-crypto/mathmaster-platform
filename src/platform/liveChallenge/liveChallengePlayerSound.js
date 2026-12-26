// Live Challenge sound on a STUDENT'S OWN DEVICE: the 3 · 2 · 1 and GO every
// player shares, and right or wrong for this student's own answers. Nothing a
// classmate does makes a sound here, and nothing on the teacher's screen does
// (liveChallengeAudio.js). No music, no announcer.

export const PLAYER_SOUND_STORAGE_KEY = 'mathmaster.liveChallenge.playerSound.v1';
export const PLAYER_SOUND_VOLUME = 0.6;

const ROOT = '/audio/live-challenge/v6/sfx_16bit/';
export const PLAYER_CUES = Object.freeze({
  countdownTick: 'countdown_tick.wav',
  countdownGo: 'countdown_go.wav',
  correct: 'correct.wav',
  wrong: 'wrong.wav',
});

/** A graded classic answer. Part credit makes no sound: it is neither. */
export const cueForGrading = (grading) => {
  if (!grading) return null;
  if (grading.isCorrect) return 'correct';
  return Number(grading.scorePercent) > 0 ? null : 'wrong';
};

/** A Rush or Graph the Line feedback kind (RUSH_FEEDBACK, LINE_FEEDBACK). */
export const cueForFeedback = (kind) => {
  if (kind === 'complete' || kind === 'correct') return 'correct';
  return kind === 'miss' || kind === 'autoSkipped' || kind === 'revealed' ? 'wrong' : null;
};

/**
 * The countdown's sound for one reading of the clock: a tick on each new step,
 * GO only out of the last step of a round that is still running.
 */
export const countdownCue = (lastStep, { running = false, step = null } = {}) => {
  const next = Number(step);
  if (running && Number.isInteger(next) && next > 0) return { step: next, cue: next === lastStep ? null : 'countdownTick' };
  return { step: null, cue: running && lastStep === 1 ? 'countdownGo' : null };
};

const asksForLessMotion = () => {
  try { return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true; } catch { return false; }
};

/*
 * One Audio element per cue, made when first needed and used again, so a fast
 * round never piles them up. Off means none is made: no file is fetched.
 * A student who has not chosen gets sound, except with reduced motion asked
 * for, where it starts off.
 */
export const createPlayerSound = ({ AudioClass = null, storage = null, reducedMotion = asksForLessMotion() } = {}) => {
  const Sound = AudioClass || globalThis?.Audio || null;
  let store = storage;
  try { store = store || globalThis?.localStorage || null; } catch { store = null; }
  let chosen = null;
  try { chosen = store?.getItem?.(PLAYER_SOUND_STORAGE_KEY) ?? null; } catch { /* a private window */ }
  let on = chosen === 'on' || (chosen !== 'off' && !reducedMotion);
  const sounds = new Map();
  const silence = () => sounds.forEach((audio) => audio.pause?.());
  return {
    isOn: () => on,
    setOn(next) {
      on = next === true;
      try { store?.setItem?.(PLAYER_SOUND_STORAGE_KEY, on ? 'on' : 'off'); } catch { /* kept for this screen only */ }
      if (!on) silence();
      return on;
    },
    play(cue) {
      const file = PLAYER_CUES[cue];
      if (!on || !file || !Sound) return;
      try {
        let audio = sounds.get(cue);
        if (!audio) {
          audio = new Sound(`${ROOT}${file}`);
          audio.volume = PLAYER_SOUND_VOLUME;
          sounds.set(cue, audio);
        }
        try { audio.currentTime = 0; } catch { /* not loaded yet */ }
        // A browser that has had no click yet refuses; the game goes on.
        audio.play?.()?.catch?.(() => {});
      } catch { /* sound is never needed to play */ }
    },
    dispose() { silence(); sounds.clear(); },
  };
};
