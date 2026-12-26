/*
 * FINISH ONLY ONCE EVERY SCREEN'S STANDINGS LISTENER HAS DELIVERED.
 *
 * A student's screen opens its standings listener when a question-set round
 * closes (liveChallengeSimStudent.mjs, as LiveChallengeStudent.jsx does). A
 * certification that finishes the match a moment later raced the Firestore
 * emulator: a listener added to a device's open Listen stream, whose first
 * snapshot had not yet come back when the finish committed, was sometimes
 * sent the standings from BEFORE the finish, after it, and then never the
 * final ones. The screen waited, asked for the repair (challengeFinalRepair.js)
 * and read its final from the server, and the certification's "a normal
 * finish needs no repair" failed: once on #913 and once on #902 (22 December
 * 2026), each on one of 30 screens, each passing when run again.
 *
 * Measured against the emulator alone (cloud-firestore-emulator v1.19.8, 30
 * web SDK clients, 60 trials each way): finishing 0 to 60 ms after the close,
 * 19 trials lost the final on at least one client, and the client's own wire
 * log shows the final was never sent to it; a later write to the same
 * document was. Finishing once every client's listener had delivered: none
 * in 60. The server SDK, which opens a stream per listener, lost none.
 *
 * So the certifications wait here before they finish a match. It is a
 * condition, not a pause: it returns as soon as no screen on the room can
 * still be caught by that race, and it fails, naming the screens, if one
 * stays so. What the finish must then do is unchanged.
 *
 * Two kinds of screen can be caught:
 *
 *   - one whose standings listener is attached and has delivered nothing;
 *   - one that has not yet heard the round close, where the server's room
 *     says it has closed. In a question-set game a screen attaches its
 *     listener when it hears the close, so this screen is about to attach:
 *     finishing now has it attach as the finish commits, which is the same
 *     race (audit four, 23 December 2026: with only the first rule, 1 trial
 *     of 40 still lost the final on 16 clients).
 *
 * The second rule reads the server's room and asks for nothing the server
 * does not say: a match that finishes with its round open (Graph Feature
 * Rush) has no close for a screen to be behind on.
 */

const watchedOnRoom = (view, roomId) => Boolean(view) && view.roomId === roomId && view.online !== false && view.frozen !== true;

/** Whether the screen's own room is on the round the server has closed. */
export const screenHeardClose = (view, serverRoom) => Boolean(view?.room)
  && view.room.roundState === 'closed'
  && view.room.currentRound === serverRoom.currentRound
  && Number(view.room.roundVersion || 0) >= Number(serverRoom.roundVersion || 0);

/**
 * The screens on `roomId` that finishing now could catch, each with why:
 * 'listener silent' (attached, nothing delivered) or 'close not heard' (the
 * server's room has closed its round and the screen's has not).
 */
export const standingsNotYetHeard = (views, roomId, serverRoom = null) => [...(views?.values?.() || [])]
  .filter((view) => watchedOnRoom(view, roomId))
  .map((view) => {
    if (view.standingsHeard === false) return { studentId: view.studentId, why: 'listener silent' };
    if (serverRoom?.roundState === 'closed' && !screenHeardClose(view, serverRoom)) return { studentId: view.studentId, why: 'close not heard' };
    return null;
  })
  .filter(Boolean);

/**
 * Wait until no screen on the room can be caught. `room` reads the server's
 * room (the certification's own `roomOf`); it is read on every poll, with the
 * screens' views.
 */
export const waitForStandingsHeard = async ({ farm, roomId, label, room, timeoutMs = 15_000, pollMs = 50, now = Date.now, sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }) }) => {
  if (typeof room !== 'function') throw new Error(`${label}: waitForStandingsHeard needs the server's room (room: () => roomOf(roomId))`);
  const deadline = now() + timeoutMs;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const [views, serverRoom] = await Promise.all([farm.views(), room()]);
    const waiting = standingsNotYetHeard(views, roomId, serverRoom);
    if (!waiting.length) return;
    if (now() >= deadline) throw new Error(`${label}: before the finish, ${waiting.length} screens were not ready for it in ${timeoutMs} ms: ${waiting.slice(0, 10).map((entry) => `${entry.studentId} (${entry.why})`).join(', ')}`);
    // eslint-disable-next-line no-await-in-loop
    await sleep(pollMs);
  }
};
