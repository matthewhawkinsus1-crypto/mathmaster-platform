// Live Challenge V6 host-side audio.
// One director owns teacher/projector audio. Student components never import it.
// The host plays the game MUSIC and the announcer at the end of a round and of
// the game. Every sound effect belongs to students' own devices
// (liveChallengePlayerSound.js).

export const LIVE_CHALLENGE_AUDIO_MANIFEST_URL = '/audio/live-challenge/v6/live-challenge-audio-manifest-v6.json';
export const LIVE_CHALLENGE_AUDIO_ROOT = '/audio/live-challenge/v6/';
export const NEW_LEADER_HOLD_MS = 2000;
export const AUDIO_CROSSFADE_MS = 650;
export const AUDIO_MIX_STORAGE_KEY = 'mathmaster.liveChallenge.audio.v6';
// Off by the owner's word (22 December 2026): "The game music is supposed to
// play from the teacher computer and the announcer at the end of the round sound
// effects from student computers." On, the host would also play the effects and
// every announcer line.
export const LIVE_CHALLENGE_HOST_EFFECTS = false;
// The only announcer lines the host says with effects off: "new leader" at the
// end of a round, and "challenge complete". Remove a name to silence its line.
export const HOST_ANNOUNCER_LINES = Object.freeze(['newLeader', 'complete']);
// ONE HOST PLAYS. Two tabs open on one computer would double the music: the tab
// whose audio was last turned on holds this lock, and the others fall quiet.
export const HOST_AUDIO_LOCK = 'mathmaster.liveChallenge.hostAudio';

const DEFAULT_MIX = Object.freeze({ music: 0.24, announcer: 0.82, effects: 0.62, muted: false });
const FALLBACK_MANIFEST = Object.freeze({
  announcer: { folder: 'announcer_dark_arena', musicDuckTo: 0.1, announcementCooldownMs: 1500, newLeaderHoldMs: 2000 },
  music: {
    defaultMusicVolume: 0.24,
    tracks: {
      lobby: { file: 'music_16bit/lobby_neon_grid_loop.wav', loop: true },
      round: { file: 'music_16bit/round_battle_circuit_loop.wav', loop: true },
      finalRound: { file: 'music_16bit/final_round_overdrive_loop.wav', loop: true },
      victory: { file: 'music_16bit/victory_champion_stinger.wav', loop: false },
      newLeader: { file: 'music_16bit/new_leader_stinger.wav', loop: false },
    },
  },
  mixing: { fadeBetweenGameStatesMs: AUDIO_CROSSFADE_MS, duckMusicDuringAnnouncer: true },
  sfx: {
    defaultVolume: 0.62,
    cooldownsMs: { rankMovement: 900, leaderboardShuffle: 1200, newLeader: 2000 },
    events: {
      correct: 'sfx_16bit/correct.wav', wrong: 'sfx_16bit/wrong.wav', countdownTick: 'sfx_16bit/countdown_tick.wav',
      countdownGo: 'sfx_16bit/countdown_go.wav', rankUp: 'sfx_16bit/rank_up.wav', rankDown: 'sfx_16bit/rank_down.wav',
      overtake: 'sfx_16bit/overtake.wav', streak: 'sfx_16bit/streak.wav', newLeaderBurst: 'sfx_16bit/new_leader_burst.wav',
      roundStart: 'sfx_16bit/round_start.wav', finalRoundAlarm: 'sfx_16bit/final_round_alarm.wav',
      questionLockIn: 'sfx_16bit/question_lock_in.wav', leaderboardShuffle: 'sfx_16bit/leaderboard_shuffle.wav',
      tie: 'sfx_16bit/tie.wav', victorySparkle: 'sfx_16bit/victory_sparkle.wav',
    },
  },
});

const clamp01 = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : fallback;
};

export const normalizeChallengeAudioMix = (value = null) => ({
  music: clamp01(value?.music, DEFAULT_MIX.music),
  announcer: clamp01(value?.announcer, DEFAULT_MIX.announcer),
  effects: clamp01(value?.effects, DEFAULT_MIX.effects),
  muted: value?.muted === true,
});

export const crossfadeVolumesAt = ({
  elapsedMs = 0,
  durationMs = AUDIO_CROSSFADE_MS,
  outgoingVolume = 0,
  incomingVolume = 0,
} = {}) => {
  const duration = Math.max(1, Number(durationMs) || AUDIO_CROSSFADE_MS);
  const ratio = Math.max(0, Math.min(1, (Number(elapsedMs) || 0) / duration));
  const round = (value) => Math.round(clamp01(value) * 10000) / 10000;
  return {
    outgoing: round(clamp01(outgoingVolume) * (1 - ratio)),
    incoming: round(clamp01(incomingVolume) * ratio),
  };
};

export const challengeMusicState = (room = {}, remainingMs = null) => {
  const status = String(room?.status || '');
  if (status === 'lobby') return 'lobby';
  if (status === 'finished') return 'victory';
  if (status !== 'running') return null;
  if (remainingMs != null && Number(remainingMs) <= 0) return null;
  const currentRound = Math.max(0, Math.floor(Number(room.currentRound) || 0));
  const scheduled = Math.max(0, Math.floor(Number(room.scheduledRoundCount ?? room.roundCount) || 0));
  return room?.secondChanceOf != null || (scheduled > 0 && currentRound === scheduled - 1) ? 'finalRound' : 'round';
};

export const cooldownReady = ({ lastPlayedAt = 0, nowMs = Date.now(), cooldownMs = 0 } = {}) => (
  !Number(lastPlayedAt) || Number(nowMs) - Number(lastPlayedAt) >= Math.max(0, Number(cooldownMs) || 0)
);

/**
 * Who is in the lead, or null when nobody is: the first row, with points, and
 * nobody sharing its place. Everyone on 0 after an unanswered round is not a
 * lead, and calling one spent the round's announcement on it, so the student
 * who then really took the lead was never announced.
 */
export const soleLeaderKey = (leaderboard = []) => {
  const [top, next] = Array.isArray(leaderboard) ? leaderboard : [];
  if (!top || !(Number(top.liveScore ?? top.score) > 0)) return null;
  if (next && Number.isFinite(Number(top.rank)) && Number(next.rank) === Number(top.rank)) return null;
  return top.playerKey || top.alias || null;
};

export const nextLeaderHoldState = (state = {}, leaderKey = null, nowMs = Date.now(), holdMs = NEW_LEADER_HOLD_MS) => {
  const announcedLeaderKey = state?.announcedLeaderKey || null;
  const incoming = leaderKey || null;
  if (!incoming || incoming === announcedLeaderKey) {
    return { announcedLeaderKey, candidateLeaderKey: null, candidateSinceMs: 0, announce: false };
  }
  if (incoming !== state?.candidateLeaderKey) {
    return { announcedLeaderKey, candidateLeaderKey: incoming, candidateSinceMs: Number(nowMs), announce: false };
  }
  const since = Number(state?.candidateSinceMs) || Number(nowMs);
  if (Number(nowMs) - since < Math.max(0, Number(holdMs) || NEW_LEADER_HOLD_MS)) {
    return { announcedLeaderKey, candidateLeaderKey: incoming, candidateSinceMs: since, announce: false };
  }
  return { announcedLeaderKey: incoming, candidateLeaderKey: null, candidateSinceMs: 0, announce: true };
};

const ANNOUNCER_FILES = Object.freeze({
  newLeader: 'new_leader.wav', finalRound: 'final_round.wav', hotStreak: 'hot_streak.wav',
  tie: 'all_tied_up.wav', complete: 'challenge_complete.wav', nextQuestion: 'next_question.wav',
});
// Sounds alive at once (music, a cue, an announcement, a few effects).
export const MAX_LIVE_SOUNDS = 8;

const audioUrl = (relative) => `${LIVE_CHALLENGE_AUDIO_ROOT}${String(relative || '').replace(/^\/+/, '')}`;

export class LiveChallengeAudioDirector {
  constructor({ storage = null, AudioClass = null, fetchImpl = null, now = () => Date.now(), hostEffects = LIVE_CHALLENGE_HOST_EFFECTS, locks = globalThis?.navigator?.locks || null } = {}) {
    this.hostEffects = hostEffects === true;
    this.locks = locks;
    this.releaseLock = null;
    this.claim = 0;
    this.yielded = false;
    try { this.storage = storage || globalThis?.localStorage || null; } catch { this.storage = null; }
    this.AudioClass = AudioClass || globalThis?.Audio || null;
    this.fetchImpl = fetchImpl || globalThis?.fetch?.bind(globalThis) || null;
    this.now = now;
    this.manifest = FALLBACK_MANIFEST;
    this.mix = this.#readMix();
    this.primed = false;
    this.music = null;
    this.musicKey = null;
    this.transient = new Set();
    this.fadeTimers = new Set();
    this.previous = null;
    this.leaderHold = {};
    this.cooldowns = new Map();
    this.lastCountdownSecond = null;
    this.endedRoundKey = null;
    this.announcedRoundKey = null;
    this.duckTimer = null;
    this.roomKey = null;
  }

  /*
   * A new room is a new game. The director outlives a game (it belongs to the
   * teacher's screen), so what it remembers about the last one — its leader,
   * its standings, which round it last closed, its countdown — is forgotten
   * here rather than compared against the next game's first snapshot. The
   * teacher's mix and the primed audio are kept.
   */
  #enterRoom(roomKey) {
    this.roomKey = roomKey;
    this.previous = null;
    this.leaderHold = {};
    this.lastCountdownSecond = null;
    this.endedRoundKey = null;
    this.announcedRoundKey = null;
  }

  // Takes the one-host lock, from whichever tab holds it. A browser without
  // Web Locks simply plays.
  #claimHost() {
    if (!this.locks?.request || this.releaseLock) return;
    const claim = ++this.claim;
    const request = this.locks.request(HOST_AUDIO_LOCK, { steal: true }, () => {
      if (claim !== this.claim) return undefined;
      this.#setYielded(false);
      return new Promise((release) => { this.releaseLock = release; });
    });
    this.releaseLock = () => {};
    request?.catch?.(() => {
      // Another tab took it over.
      if (claim !== this.claim) return;
      this.releaseLock = null;
      this.#setYielded(true);
    });
  }

  #setYielded(yielded) {
    if (yielded === this.yielded) return;
    this.yielded = yielded;
    if (yielded) this.#releaseAll();
    else if (this.primed && this.musicKey) {
      const key = this.musicKey;
      this.musicKey = null;
      this.switchMusic(key);
    }
  }

  #readMix() {
    try {
      const raw = this.storage?.getItem?.(AUDIO_MIX_STORAGE_KEY);
      return normalizeChallengeAudioMix(raw ? JSON.parse(raw) : null);
    } catch { return normalizeChallengeAudioMix(); }
  }

  getMix() { return { ...this.mix }; }

  setMix(next = {}) {
    const wasMuted = this.mix.muted;
    this.mix = normalizeChallengeAudioMix({ ...this.mix, ...next });
    try { this.storage?.setItem?.(AUDIO_MIX_STORAGE_KEY, JSON.stringify(this.mix)); } catch { /* best effort */ }
    if (this.mix.muted && !wasMuted) {
      // Muted is silent AND idle: nothing keeps playing at volume zero.
      this.#releaseAll();
    } else if (wasMuted && !this.mix.muted && this.primed && this.musicKey) {
      // Unmuted: the music for the current moment comes back.
      const key = this.musicKey;
      this.musicKey = null;
      this.switchMusic(key);
    } else if (this.music && this.fadeTimers.size === 0) this.music.volume = this.mix.muted ? 0 : this.mix.music;
    return this.getMix();
  }

  // Stops and lets go of every sound. The current music KEY is kept, so the
  // right track can return when the sound does.
  #releaseAll() {
    this.fadeTimers.forEach((timer) => globalThis?.clearInterval?.(timer));
    this.fadeTimers.clear();
    this.transient.forEach((audio) => audio.pause?.());
    this.transient.clear();
    this.music = null;
  }

  async prime() {
    this.primed = true;
    this.#claimHost();
    if (this.fetchImpl) {
      try {
        const response = await this.fetchImpl(LIVE_CHALLENGE_AUDIO_MANIFEST_URL, { cache: 'force-cache' });
        if (response?.ok) this.manifest = await response.json();
      } catch { this.manifest = FALLBACK_MANIFEST; }
    }
    return this.getMix();
  }

  /*
   * A sound is made only when it can be heard. An Audio element downloads its
   * file and is held here until it ends — so one made before the teacher's
   * first click (unprimed) or while muted would never play, never end and
   * never be released: every snapshot of a game used to add a few.
   */
  #makeAudio(relative, volume, loop = false) {
    if (this.yielded || !this.AudioClass || !relative || !this.primed || this.mix.muted) return null;
    try {
      const audio = new this.AudioClass(audioUrl(relative));
      audio.preload = 'auto'; audio.loop = loop; audio.volume = clamp01(volume, 1);
      // Bounded: a burst of effects never holds more than a handful at once;
      // the oldest effect (never the music) gives way.
      if (this.transient.size >= MAX_LIVE_SOUNDS) {
        const oldest = [...this.transient].find((sound) => sound !== this.music);
        if (oldest) { oldest.pause?.(); this.transient.delete(oldest); }
      }
      this.transient.add(audio);
      const cleanup = () => this.transient.delete(audio);
      audio.addEventListener?.('ended', cleanup, { once: true });
      audio.addEventListener?.('error', cleanup, { once: true });
      return audio;
    } catch { return null; }
  }

  #play(audio) {
    if (!this.primed || !audio || this.mix.muted) return;
    audio.play?.()?.catch?.(() => {});
  }

  #crossfade(outgoing, incoming, durationMs) {
    const duration = Math.max(1, Number(durationMs) || AUDIO_CROSSFADE_MS);
    const outgoingStart = clamp01(outgoing?.volume, this.mix.music);
    const incomingTarget = this.mix.muted ? 0 : this.mix.music;
    if (incoming) incoming.volume = 0;
    const startedAt = this.now();
    let timer = null;
    const tick = () => {
      const volumes = crossfadeVolumesAt({
        elapsedMs: this.now() - startedAt,
        durationMs: duration,
        outgoingVolume: outgoingStart,
        incomingVolume: incomingTarget,
      });
      if (outgoing) outgoing.volume = this.mix.muted ? 0 : volumes.outgoing;
      if (incoming) incoming.volume = this.mix.muted ? 0 : volumes.incoming;
      if (this.now() - startedAt >= duration) {
        if (timer) {
          globalThis?.clearInterval?.(timer);
          this.fadeTimers.delete(timer);
        }
        if (outgoing) {
          outgoing.pause?.();
          try { outgoing.currentTime = 0; } catch { /* non-seekable audio */ }
          this.transient.delete(outgoing);
        }
        if (incoming) incoming.volume = this.mix.muted ? 0 : this.mix.music;
      }
    };
    timer = globalThis?.setInterval?.(tick, 40) || null;
    if (timer) this.fadeTimers.add(timer);
    tick();
  }

  switchMusic(key) {
    if (!this.primed || key === this.musicKey) return;
    const outgoing = this.music;
    this.music = null;
    this.musicKey = key || null;
    const fadeMs = Number(this.manifest?.mixing?.fadeBetweenGameStatesMs) || AUDIO_CROSSFADE_MS;

    if (!key) {
      this.#crossfade(outgoing, null, fadeMs);
      return;
    }
    const track = this.manifest?.music?.tracks?.[key] || FALLBACK_MANIFEST.music.tracks[key];
    const incoming = this.#makeAudio(track?.file, 0, track?.loop === true);
    if (!incoming) {
      this.#crossfade(outgoing, null, fadeMs);
      return;
    }
    this.music = incoming;
    this.#play(incoming);
    this.#crossfade(outgoing, incoming, fadeMs);
  }

  #cooldown(key, ms) {
    const current = this.now();
    const previous = Number(this.cooldowns.get(key) || 0);
    if (!cooldownReady({ lastPlayedAt: previous, nowMs: current, cooldownMs: ms })) return false;
    this.cooldowns.set(key, current);
    return true;
  }

  playSfx(name) {
    if (!this.hostEffects) return;
    const file = this.manifest?.sfx?.events?.[name] || FALLBACK_MANIFEST.sfx.events[name];
    if (!file) return;
    const cd = this.manifest?.sfx?.cooldownsMs || FALLBACK_MANIFEST.sfx.cooldownsMs;
    const ms = ['rankUp', 'rankDown', 'overtake'].includes(name) ? Number(cd.rankMovement || 900)
      : name === 'leaderboardShuffle' ? Number(cd.leaderboardShuffle || 1200)
        : name === 'newLeaderBurst' ? Number(cd.newLeader || 2000) : 0;
    if (ms && !this.#cooldown(`sfx:${name}`, ms)) return;
    this.#play(this.#makeAudio(file, this.mix.effects));
  }

  announce(name) {
    const file = ANNOUNCER_FILES[name];
    if (!file || (!this.hostEffects && !HOST_ANNOUNCER_LINES.includes(name))) return;
    if (!this.#cooldown(`voice:${name}`, Number(this.manifest?.announcer?.announcementCooldownMs) || 1500)) return;
    const folder = String(this.manifest?.announcer?.folder || 'announcer_dark_arena').replace(/\/+$/, '');
    const audio = this.#makeAudio(`${folder}/${file}`, this.mix.announcer);
    if (!audio) return;
    if (this.music && this.manifest?.mixing?.duckMusicDuringAnnouncer !== false) {
      this.music.volume = this.mix.muted ? 0 : Math.min(this.mix.music, clamp01(this.manifest?.announcer?.musicDuckTo, 0.1));
      const restore = () => { if (this.music && this.fadeTimers.size === 0) this.music.volume = this.mix.muted ? 0 : this.mix.music; };
      audio.addEventListener?.('ended', restore, { once: true });
      globalThis?.clearTimeout?.(this.duckTimer);
      this.duckTimer = globalThis?.setTimeout?.(restore, 5000);
    }
    this.#play(audio);
  }

  sync({ room = null, leaderboard = [], remainingMs = null, countdownStep = null, nowMs = this.now() } = {}) {
    if (!room) return;
    const roomKey = room.roomId || room.id || null;
    if (roomKey !== this.roomKey) this.#enterRoom(roomKey);
    const roundKey = `${room.currentRound ?? ''}:${room.roundEndsAt?.seconds ?? room.roundEndsAt?._seconds ?? room.roundEndsAt ?? ''}`;
    // No reading is not "no time left": an open Pace Race has no deadline, and
    // counted as ended it announced a leader while students were still solving.
    const roundEnded = room.status === 'running' && remainingMs != null && Number.isFinite(Number(remainingMs)) && Number(remainingMs) <= 0;
    this.switchMusic(challengeMusicState(room, remainingMs));
    if (roundEnded && this.endedRoundKey !== roundKey) {
      this.endedRoundKey = roundKey;
      this.playSfx('questionLockIn');
    }
    const previousRoom = this.previous?.room || null;
    const previousBoard = this.previous?.leaderboard || [];
    const roundChanged = Number(previousRoom?.currentRound) !== Number(room.currentRound);
    const activeRound = room.status === 'running' && (remainingMs == null || Number(remainingMs) > 0);
    if (activeRound && (previousRoom?.status !== 'running' || roundChanged)) {
      this.playSfx('roundStart');
      const scheduled = Math.max(0, Number(room.scheduledRoundCount ?? room.roundCount) || 0);
      if (room.secondChanceOf != null || (scheduled && Number(room.currentRound) === scheduled - 1)) { this.playSfx('finalRoundAlarm'); this.announce('finalRound'); }
      else if (Number(room.currentRound) > 0) this.announce('nextQuestion');
    }
    if (room.status === 'finished' && previousRoom?.status !== 'finished') { this.playSfx('victorySparkle'); this.announce('complete'); }

    const leaderKey = soleLeaderKey(leaderboard);
    // Leader changes are evaluated only after solving closes. Announcing a
    // transient lead while classmates are still working is distracting and can
    // produce several announcements in one round.
    this.leaderHold = roundEnded
      ? nextLeaderHoldState(this.leaderHold, leaderKey, nowMs, 0)
      : { ...this.leaderHold, candidateLeaderKey: leaderKey, candidateSinceMs: nowMs, announce: false };
    // Once a round: a standing that changes again on the results says nothing.
    if (roundEnded && this.leaderHold.announce && previousBoard.length && this.announcedRoundKey !== roundKey) {
      this.announcedRoundKey = roundKey;
      const stinger = this.manifest?.music?.tracks?.newLeader || FALLBACK_MANIFEST.music.tracks.newLeader;
      if (this.hostEffects) this.#play(this.#makeAudio(stinger?.file, this.mix.effects));
      this.playSfx('newLeaderBurst'); this.announce('newLeader');
    }

    if (leaderboard.length && previousBoard.length) {
      const previousRanks = new Map(previousBoard.map((row) => [row.playerKey || row.alias, Number(row.rank)]));
      let up = false; let down = false;
      leaderboard.forEach((row) => {
        const prior = previousRanks.get(row.playerKey || row.alias);
        if (!prior) return;
        if (Number(row.rank) < prior) up = true;
        if (Number(row.rank) > prior) down = true;
      });
      if (up) this.playSfx('rankUp'); else if (down) this.playSfx('rankDown');
      const bestStreak = Math.max(0, ...leaderboard.map((row) => Number(row.streak) || 0));
      const oldStreak = Math.max(0, ...previousBoard.map((row) => Number(row.streak) || 0));
      if (bestStreak >= 3 && bestStreak > oldStreak) { this.playSfx('streak'); this.announce('hotStreak'); }
      if (leaderboard.length > 1 && Number(leaderboard[0]?.liveScore ?? leaderboard[0]?.score) === Number(leaderboard[1]?.liveScore ?? leaderboard[1]?.score)) this.playSfx('tie');
    }

    // THE 3-2-1 BEFORE A ROUND OPENS (LC16): a tick on each step of the
    // countdown every screen shows off the round's startsAt
    // (challengeShellModel.js cueCountdownStep), and GO as the round opens.
    // These cues used to follow the deadline instead: three ticks before time
    // ran out, and GO at the buzzer.
    const step = Number(countdownStep);
    if (room.status === 'running' && Number.isInteger(step) && step > 0) {
      if (step !== this.lastCountdownSecond) this.playSfx('countdownTick');
      this.lastCountdownSecond = step;
    } else {
      // GO only out of the last step: a countdown cut short (a pause, a
      // cancelled game) says nothing.
      if (room.status === 'running' && this.lastCountdownSecond === 1) this.playSfx('countdownGo');
      this.lastCountdownSecond = null;
    }

    this.previous = { room: { status: room.status, currentRound: room.currentRound }, leaderboard: leaderboard.map((row) => ({ ...row })) };
  }

  dispose() {
    globalThis?.clearTimeout?.(this.duckTimer);
    this.music?.pause?.();
    this.#releaseAll();
    this.claim += 1;
    this.releaseLock?.();
    this.releaseLock = null;
    this.previous = null; this.primed = false;
  }
}

export default LiveChallengeAudioDirector;
