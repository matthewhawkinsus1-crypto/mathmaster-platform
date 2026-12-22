/*
 * PLANE SPACE: ITS SOUNDS. Off unless the student turns them on.
 *
 * Two short tones made in the browser (no file is downloaded): a tick when a
 * plane changes, and a rising pair when a move is done. Nothing is made, not
 * even the audio device's context, until the first sound is asked for, and a
 * browser with no audio simply stays silent.
 */
export const createPlaneSpaceSound = () => {
  let context = null;
  const tone = (frequency, seconds, delay = 0) => {
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return;
      if (!context) context = new Audio();
      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + seconds + 0.02);
    } catch {
      // No sound is never an error for the student.
    }
  };
  return {
    tick() { tone(660, 0.06); },
    move() { tone(523, 0.09); tone(784, 0.12, 0.08); },
    close() { try { context?.close?.(); } catch { /* already closed */ } context = null; },
  };
};
