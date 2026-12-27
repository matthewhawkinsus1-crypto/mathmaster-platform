/*
 * A FINISHED ROOM WHOSE SCREEN HAS NO FINAL STANDINGS: WHAT THE SCREEN DOES.
 *
 * The commit that finishes a match writes the room's `finished` and the final
 * standings snapshot together, so a normal finish never gets here: the screen
 * hears both, and this does nothing at all.
 *
 * When the room says finished and the screen's standings are not the final
 * snapshot (or a student who played has no final place of their own), two
 * steps, each at most once per room:
 *
 *   1. After FINAL_REPAIR_ASK_MS, ask the server to make sure the final
 *      snapshot exists (`ensure`, the ensureLiveChallengeFinalStandings call):
 *      it rebuilds one that is missing or out of date from the match result.
 *   2. If the screen is still waiting FINAL_READ_AFTER_MS after that call has
 *      answered (whatever it answered), read the final snapshot from the
 *      server once (`readFinal`), and hand it to the screen (`onFinal`) only
 *      if there is one.
 *
 * Step 2 is for the screen that missed a final the server already holds: its
 * standings listener was opened at the last round's close, its first snapshot
 * came from just before the finish, and the finish's update never reached it.
 * Step 1 answers "already final" and writes nothing, so nothing new arrives;
 * without step 2 the screen says "Loading your final place…" until a reload.
 *
 * A screen that gets its final in the meantime (`update` with missing false)
 * stops waiting and reads nothing. Leaving the screen (`dispose`) ends every
 * timer, and an answer that comes back after it, or for another room, is
 * dropped. The timer functions are parameters so a test can hold the clock.
 */
export const FINAL_REPAIR_ASK_MS = 2_500;
export const FINAL_READ_AFTER_MS = 5_000;

export const createFinalStandingsRepair = ({
  ensure,
  readFinal,
  onFinal,
  setTimer = (callback, milliseconds) => setTimeout(callback, milliseconds),
  clearTimer = (timer) => clearTimeout(timer),
} = {}) => {
  let roomId = null;
  let missing = false;
  let disposed = false;
  let timer = null;
  // Per room: the server was asked, it answered, the snapshot was read.
  const asked = new Set();
  const answered = new Set();
  const read = new Set();
  const stopTimer = () => {
    if (timer !== null) clearTimer(timer);
    timer = null;
  };
  const stillWaitingIn = (room) => !disposed && room === roomId && missing;

  const arm = () => {
    stopTimer();
    if (disposed || !roomId || !missing) return;
    const room = roomId;
    if (!asked.has(room)) {
      timer = setTimer(() => {
        timer = null;
        if (!stillWaitingIn(room)) return;
        asked.add(room);
        Promise.resolve()
          .then(() => ensure?.({ roomId: room }))
          .catch(() => {})
          .then(() => {
            answered.add(room);
            if (stillWaitingIn(room)) arm();
          });
      }, FINAL_REPAIR_ASK_MS);
      return;
    }
    if (!answered.has(room) || read.has(room)) return;
    timer = setTimer(() => {
      timer = null;
      if (!stillWaitingIn(room)) return;
      read.add(room);
      Promise.resolve()
        .then(() => readFinal?.(room))
        .then((snapshot) => {
          if (snapshot && !disposed && room === roomId) onFinal?.(room, snapshot);
        }, () => {});
    }, FINAL_READ_AFTER_MS);
  };

  return {
    /** What the screen shows now: its room, and whether it is still waiting for a final. */
    update(next = {}) {
      const nextRoom = next.roomId ? String(next.roomId) : null;
      const nextMissing = Boolean(next.missing);
      if (nextRoom === roomId && nextMissing === missing) return;
      roomId = nextRoom;
      missing = nextMissing;
      arm();
    },
    dispose() {
      disposed = true;
      stopTimer();
    },
    /** For a test: which steps have run for a room. */
    stepsFor(room) {
      const key = String(room);
      return { asked: asked.has(key), answered: answered.has(key), read: read.has(key) };
    },
  };
};
