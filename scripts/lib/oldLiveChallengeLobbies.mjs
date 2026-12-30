/*
 * WHICH LIVE CHALLENGE RECORDS WERE LEFT OPEN, AND ARE OLD. IT ONLY READS.
 * (scripts/list-old-live-challenge-lobbies.mjs; docs/handoffs/lanes/t19-lobby-records-owner-page.md)
 *
 * WHAT ONE IS. A game is one document, liveChallengeRooms/{id}. Its `status`
 * is lobby (made, waiting for Start), running, finished or cancelled; the last
 * two are the end, and nothing moves a game out of them
 * (functions/shared/liveChallengeLifecycle.mjs).
 *
 * WHAT MAKES ONE OLD. Both of these:
 *   1. it never ended: its status is lobby or running, or is one the app does
 *      not know (every screen reads that as a lobby);
 *   2. nothing has happened in it for OLD_AFTER_MS, 12 hours. That is the
 *      app's own measure of a lobby gone stale: a student added to a class is
 *      not invited to a game idle for longer
 *      (LIVE_CHALLENGE_LATE_INVITE_MAX_AGE_MS, functions/accountsFunctions.js).
 * "Happened" is the latest of the times the game itself keeps: made, changed,
 * round started, round closed, paused, teacher's screen last heard, and the
 * latest change to any player's record: a student who joins or answers changes
 * only that, never the game's own record. A tool that touched the document (a
 * district stamp) does not make an old game look new.
 *
 * WHY THE SERVER HAS NOT ENDED IT. Since N73 the server ends a game left alone
 * for 30 minutes (liveChallengeServerSweep.mjs), but it looks only at games
 * whose private half (liveChallengePrivate/{id}) carries `serverSweepDueAt`,
 * which a game made before that change never got; and it never ends, listed or
 * not, a game that writes a Warm-Up grade, one whose round is paused, or one
 * whose teacher's screen it never heard. `REASON` says which.
 *
 * WHAT IS READ, and so what could ever be printed: the fields named below and
 * two COUNTS of players, and from the player changed last, ONE field: when.
 * (That answer comes with the record's id, a student's; it is never looked at,
 * kept or printed.) No name, alias, answer or score is read; nor the game's
 * title, class, or teacher.
 */
export const OLD_AFTER_MS = 12 * 60 * 60 * 1000;
export const DEFAULT_PAGE_SIZE = 200;
export const ROOM_FIELDS = Object.freeze([
  'status', 'createdAt', 'updatedAt', 'startsAt', 'roundStartedAt', 'roundClosedAt', 'pausedAt',
  'currentRound', 'roundCount', 'roundState', 'assignmentId',
]);
export const PRIVATE_FIELDS = Object.freeze(['serverSweepDueAt', 'hostHeardAt']);
export const PLAYER_FIELDS = Object.freeze(['updatedAt']);

const ENDED = new Set(['finished', 'cancelled']);
const OPEN = new Set(['lobby', 'running']);
const DAY_MS = 24 * 60 * 60 * 1000;

export const REASON = Object.freeze({
  NO_PRIVATE_HALF: 'its private half is gone, so it cannot be played or finished',
  ON_THE_LIST: 'it IS on the server\'s list, so the server should have ended it: tell us',
  WARM_UP: 'it belongs to a Warm-Up, which the server leaves for the teacher to end',
  PAUSED: 'its round is paused, which the server leaves for the teacher to end',
  NEVER_HEARD: 'the server never heard a teacher\'s screen in it, so it leaves it: as with a game from before the server ended games',
  OFF_THE_LIST: 'not on the server\'s list, though a teacher\'s screen was heard once',
});

const millisOf = (value) => {
  if (value == null) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.getTime() : null;
  if (typeof value === 'string') return Number.isFinite(Date.parse(value)) ? Date.parse(value) : null;
  return null;
};

/** The last moment anything happened in the game, by its own times; the document's making when it keeps none. */
export const lastHappenedMs = ({ room = {}, privateState = null, playerMs = null, madeMs = null }) => {
  const times = [room.createdAt, room.updatedAt, room.startsAt, room.roundStartedAt, room.roundClosedAt, room.pausedAt, privateState?.hostHeardAt, playerMs]
    .map(millisOf).filter((ms) => ms !== null);
  return times.length ? Math.max(...times) : madeMs;
};

/** 'ended', 'recent' or 'old'. A game with no time at all is old: nothing says anyone is in it. */
export const ageOf = ({ room = {}, privateState = null, playerMs = null, madeMs = null, nowMs }) => {
  if (ENDED.has(room.status)) return 'ended';
  const last = lastHappenedMs({ room, privateState, playerMs, madeMs });
  return last !== null && nowMs - last < OLD_AFTER_MS ? 'recent' : 'old';
};

export const whyStillOpen = ({ room = {}, privateState = null }) => {
  if (!privateState) return REASON.NO_PRIVATE_HALF;
  // What the server never ends comes first: such a game can still be on its list, and is only taken off it.
  if (room.assignmentId) return REASON.WARM_UP;
  if (room.status === 'running' && millisOf(room.pausedAt) !== null) return REASON.PAUSED;
  if (millisOf(privateState.hostHeardAt) === null) return REASON.NEVER_HEARD;
  return millisOf(privateState.serverSweepDueAt) !== null ? REASON.ON_THE_LIST : REASON.OFF_THE_LIST;
};

/** The state in words. Never the stored text itself, which could be anything. */
export const stateWords = (room = {}) => {
  if (room.status === 'lobby') return 'lobby, never started';
  if (room.status !== 'running') return 'a state the app does not know';
  const index = Number(room.currentRound);
  const count = Number(room.roundCount);
  const round = Number.isInteger(index) && index >= 0 ? `round ${index + 1}${Number.isInteger(count) && count > 0 ? ` of ${count}` : ''}` : 'no round on record';
  const where = room.roundState === 'closed' ? ', its results showing' : (millisOf(room.pausedAt) !== null ? ', paused' : '');
  return `started, never finished: ${round}${where}`;
};

async function* roomPages(db, pageSize) {
  // Ordered by the record's own id (the default order), so every record is met once.
  const query = db.collection('liveChallengeRooms').select(...ROOM_FIELDS).limit(pageSize);
  let last = null;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const { docs } = await (last ? query.startAfter(last) : query).get();
    yield docs;
    if (docs.length < pageSize) return;
    last = docs.at(-1);
  }
}

/** When the player changed last was changed, or null. Both halves: the class's rows can wait for a round's end. */
const playersLastMs = async (halves) => {
  const latest = await Promise.all(halves.map((ref) => ref.collection('players').orderBy('updatedAt', 'desc').limit(1).select(...PLAYER_FIELDS).get()));
  const times = latest.flatMap(({ docs }) => docs.map((doc) => millisOf(doc.data().updatedAt))).filter((ms) => ms !== null);
  return times.length ? Math.max(...times) : null;
};

/** READS ONLY. { read, ended, recent, lobbyOrRunning, old: [{ id, madeMs, lastMs, state, kind, joined, invited, why }] }, oldest first. */
export const findOldLobbies = async ({ db, nowMs = Date.now(), pageSize = DEFAULT_PAGE_SIZE }) => {
  const found = { read: 0, ended: 0, recent: 0, lobbyOrRunning: 0, old: [] };
  for await (const docs of roomPages(db, pageSize)) {
    found.read += docs.length;
    const open = docs.filter((doc) => !ENDED.has(doc.data().status));
    found.ended += docs.length - open.length;
    found.lobbyOrRunning += open.filter((doc) => OPEN.has(doc.data().status)).length;
    if (!open.length) continue;
    const privateRefs = open.map((doc) => db.collection('liveChallengePrivate').doc(doc.id));
    const halves = await db.getAll(...privateRefs, { fieldMask: [...PRIVATE_FIELDS] });
    for (const [index, doc] of open.entries()) {
      const room = doc.data();
      const privateState = halves[index].exists ? halves[index].data() : null;
      const recordMadeMs = doc.createTime.toMillis();
      const known = { room, privateState, madeMs: recordMadeMs };
      // eslint-disable-next-line no-await-in-loop
      if (ageOf({ ...known, nowMs }) === 'old') known.playerMs = await playersLastMs([doc.ref, privateRefs[index]]);
      if (ageOf({ ...known, nowMs }) === 'recent') {
        found.recent += 1;
        continue;
      }
      // eslint-disable-next-line no-await-in-loop
      const [joined, invited] = await Promise.all([
        doc.ref.collection('players').count().get(),
        privateRefs[index].collection('players').count().get(),
      ]);
      found.old.push({
        id: doc.id,
        // With no making of its own on record, a game is at least as old as the last thing that happened in it.
        madeMs: millisOf(room.createdAt) ?? Math.min(recordMadeMs, lastHappenedMs(known)),
        lastMs: lastHappenedMs(known),
        kind: OPEN.has(room.status) ? room.status : 'unknown',
        state: stateWords(room),
        joined: joined.data().count,
        invited: invited.data().count,
        why: whyStillOpen({ room, privateState }),
      });
    }
  }
  found.old.sort((a, b) => a.madeMs - b.madeMs || (a.id < b.id ? -1 : 1));
  return found;
};

const span = (ms) => {
  const days = Math.floor(ms / DAY_MS);
  if (days >= 1) return `${days} day${days === 1 ? '' : 's'}`;
  const hours = Math.max(0, Math.floor(ms / 3_600_000));
  return `${hours} hour${hours === 1 ? '' : 's'}`;
};
const day = (ms) => new Date(ms).toISOString().slice(0, 10);
// The app makes every id itself, 20 letters and digits. One with anything but letters, digits, _ and - is not printed.
const printableId = (id) => (/^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : '(an id of an unusual form, not printed)');

/** What the screen shows. */
export const reportLines = (found, nowMs) => {
  const lines = [];
  found.old.forEach((entry, index) => {
    lines.push(
      `${index + 1}. ${printableId(entry.id)}`,
      `   Age:      ${span(nowMs - entry.madeMs)} (made ${day(entry.madeMs)}; last used ${day(entry.lastMs)})`,
      `   State:    ${entry.state}`,
      `   Players:  ${entry.joined} joined, ${entry.invited} invited`,
      `   Why open: ${entry.why}`,
      '',
    );
  });
  const of = (kind) => found.old.filter((entry) => entry.kind === kind).length;
  lines.push(
    `TOTAL OLD RECORDS LEFT OPEN: ${found.old.length}`,
    `  never started: ${of('lobby')} · started, never finished: ${of('running')} · a state the app does not know: ${of('unknown')}`,
    `Not listed: ${found.recent} open and used in the last 12 hours · ${found.ended} that ended`,
    // The number scripts/lib/maintenanceMode.mjs finds: it asks for these two states, whatever their age.
    `Every record in lobby or running, old or not: ${found.lobbyOrRunning} (the maintenance check counts these)`,
    `Live Challenge records read: ${found.read}`,
  );
  return lines;
};
