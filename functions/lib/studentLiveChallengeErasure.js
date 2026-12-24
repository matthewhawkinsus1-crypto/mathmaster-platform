"use strict";

/*
 * A DELETED STUDENT IS TAKEN OUT OF EVERY LIVE CHALLENGE THEY WERE EVER IN.
 *
 * A student has one invite, replaced by each new game, and the deletion used to clean the game that invite
 * names. The games before it kept their private player record (whose document id IS the student's id), their
 * private rounds, their public player row and, where the teacher showed real names, the name. Results and
 * reports were found by their `studentIds` list, so one written without that list kept its rows.
 *
 * So every game is looked at, once for all the students being deleted, after each of them has been marked and
 * has left the game they are in (no game started later can take them back). Who a public row belongs to is read
 * from what ties a player key to a student:
 *   liveChallengePrivate/{room}/players/{studentId}, .../rounds/{n} standings, liveChallengeRooms/{room}/
 *   playerSummaries/{studentId}, liveChallengeMatchResults/{room} standings, and the keys the invite named.
 *
 * THEN, in this order, so that a run that stops part-way still finds the keys when it is run again:
 *   1. the public copies: rounds, hostRounds, standings and recognitions keep a placeholder (a number the
 *      class saw counts them); their player row and device record are deleted;
 *   2. the result, the report and the private rounds lose their rows; a rewards job loses their awards;
 *   3. last, what tied the key to them: their summary and their private player record.
 *
 * A PUBLIC ROW NO RECORD TIES TO ANYBODY IS LEFT AS IT IS, whatever name it shows (the lead's ruling, 2026-12-23):
 * two students can share a name, and a deletion never changes a student who is not being deleted. The purge
 * counts such rows (rowsTiedToNobody), in its plan and in --verify.
 */

const { readOnce } = require("./dryRunWrites");
const { severalAtOnce } = require("./severalAtOnce");
const { eachDocument, rewriteForEach, AT_ONCE } = require("./studentOwnWorkErasure");

const ROOMS = "liveChallengeRooms";
const PRIVATE = "liveChallengePrivate";
const RESULTS = "liveChallengeMatchResults";
const REPORTS = "liveChallengeReports";
const JOBS = "liveChallengeAchievementJobs";
const PUBLIC_TABLES = Object.freeze(["rounds", "hostRounds", "standings"]);
const ROW_LISTS = Object.freeze(["standings", "standingsAfterRound", "top"]);
const DELETED_STUDENT_LABEL = "A deleted student";
/** What a standings table shows for a row, beside the alias: the numbers and flags, nothing the player did. */
const ROW_TOTALS = Object.freeze([
  "rank", "position", "tied", "participated", "finished", "roundPoints", "matchPointsAwarded",
  "completed", "accuracyPercent", "score", "correctCount", "roundsAnswered", "roundWins",
]);
const ROOMS_AT_ONCE = 10;

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => String(value ?? "").trim();
const count = (deleted, label, by = 1) => {
  if (by > 0) deleted[label] = (deleted[label] || 0) + by;
};

/** The row a standings table keeps for a deleted player: its numbers, under a placeholder. */
const anonymousLiveChallengeRow = (row, placeholderId) => {
  const kept = {};
  for (const field of ROW_TOTALS) {
    const value = row[field];
    if (value === null || typeof value === "number" || typeof value === "boolean") kept[field] = value;
  }
  return { ...kept, playerKey: placeholderId, alias: DELETED_STUDENT_LABEL };
};

/** Recognitions with a player's key and shown name replaced by the placeholder; null when none is theirs. */
const recognitionsWithout = (recognitions, keys, placeholderId) => {
  if (!list(recognitions).some((entry) => list(entry?.playerKeys).some((key) => keys.has(String(key))))) return null;
  return recognitions.map((entry) => {
    const at = list(entry?.playerKeys).map((key) => keys.has(String(key)));
    if (!at.includes(true)) return entry;
    return {
      ...entry,
      playerKeys: entry.playerKeys.map((key, index) => (at[index] ? placeholderId : key)),
      // The names are listed in the order of the keys.
      ...(Array.isArray(entry.aliases) ? { aliases: entry.aliases.map((alias, index) => (at[index] ? DELETED_STUDENT_LABEL : alias)) } : {}),
    };
  });
};

const tableWithout = (data, ours, placeholderId) => {
  const patch = {};
  for (const name of ROW_LISTS) {
    if (!Array.isArray(data[name]) || !data[name].some(ours)) continue;
    patch[name] = data[name].map((row) => (ours(row) ? anonymousLiveChallengeRow(row, placeholderId) : row));
  }
  return Object.keys(patch).length ? patch : null;
};

/** Everything one game holds that can tie a row to a student (reads only). */
const readRoom = (db, roomId) => readOnce(`Live Challenge room ${roomId}`, async () => {
  const room = db.collection(ROOMS).doc(roomId);
  const hidden = db.collection(PRIVATE).doc(roomId);
  const [roomDoc, seats, privateRounds, summaries, players] = await Promise.all([
    room.get(), hidden.collection("players").select("playerKey").get(), hidden.collection("rounds").get(),
    room.collection("playerSummaries").select("playerKey").get(), room.collection("players").select().get(),
  ]);
  return { roomId, room, roomDoc, seats, privateRounds, summaries, players };
});

/** Which student each player key of one game is: from its result, its records, and the invites (`wanted`). */
function ownersIn({ seats, privateRounds, summaries }, result, wanted) {
  const ownerOf = new Map();
  const tie = (key, studentId) => { if (text(key) && text(studentId)) ownerOf.set(text(key), text(studentId)); };
  list(result?.standings).forEach((row) => tie(row?.playerKey, row?.studentId));
  privateRounds.docs.forEach((round) => list(round.data()?.standings).forEach((row) => tie(row?.playerKey, row?.studentId)));
  summaries.docs.forEach((summary) => tie(summary.data()?.playerKey, summary.id));
  seats.docs.forEach((seat) => tie(seat.data()?.playerKey, seat.id));
  wanted.forEach((student) => student.keys.forEach((key) => ownerOf.set(key, student.id)));
  return ownerOf;
}

const readTables = (room) => readOnce(`${room.path} tables`, () => Promise.all(PUBLIC_TABLES.map((name) => room.collection(name).get())));

/** Takes the students found in one game out of it. */
async function eraseFromRoom({ db, found, ownerOf, students, projectionDigest }) {
  const { roomId, room, roomDoc, seats, privateRounds, summaries, players } = found;
  const roomData = roomDoc.data() || {};
  const here = new Map();
  const at = (student) => {
    if (!here.has(student)) here.set(student, { keys: new Set() });
    return here.get(student);
  };
  const byId = new Map(students.map((student) => [student.id, student]));
  ownerOf.forEach((studentId, key) => { if (byId.has(studentId)) at(byId.get(studentId)).keys.add(key); });
  [...seats.docs, ...summaries.docs].forEach((record) => { if (byId.has(record.id)) at(byId.get(record.id)); });
  privateRounds.docs.forEach((round) => list(round.data()?.standings).forEach((row) => { if (byId.has(text(row?.studentId))) at(byId.get(text(row.studentId))); }));
  students.filter((student) => student.roomIds.has(roomId)).forEach(at);

  if (!here.size) return;
  const tables = await readTables(room);

  // 1. What the class saw. Each document is rewritten once, without everybody being deleted who is in it.
  const everybody = [...here].map(([student, { keys }]) => ({
    student, keys, ours: (row) => row && typeof row === "object" && (keys.has(text(row.playerKey)) || text(row.studentId) === student.id),
  }));
  const records = PUBLIC_TABLES.flatMap((name, index) => tables[index].docs.map((record) => ({ name, record })));
  await severalAtOnce(records, AT_ONCE, async ({ name, record }) => {
    const named = everybody.filter(({ ours }) => ROW_LISTS.some((rows) => list(record.data()?.[rows]).some(ours)));
    if (!named.length) return;
    const changed = await rewriteForEach(db, record.ref, named, (data, { ours, student }) => {
      const patch = tableWithout(data, ours, student.placeholderId);
      // The class's snapshot carries a digest of its rows, so a paced republish sees the change.
      if (patch && name === "standings" && typeof data.digest === "string" && projectionDigest) patch.digest = projectionDigest({ ...data, ...patch });
      return patch;
    });
    changed.forEach(({ student }) => count(student.deleted, `liveChallenge${name[0].toUpperCase()}${name.slice(1)}Anonymised`));
  });
  const recognised = everybody.filter(({ keys }) => recognitionsWithout(roomData.recognitions, keys, ""));
  if (recognised.length) {
    const changed = await rewriteForEach(db, room, recognised, (data, { keys, student }) => {
      const recognitions = recognitionsWithout(data.recognitions, keys, student.placeholderId);
      return recognitions && { recognitions };
    });
    changed.forEach(({ student }) => count(student.deleted, "liveChallengeRoomsAnonymised"));
  }
  const seated = new Set(players.docs.map((player) => player.id));
  await severalAtOnce(everybody.flatMap(({ student, keys }) => [...keys].map((key) => ({ student, key }))), AT_ONCE, async ({ student, key }) => {
    if (seated.has(key)) {
      await room.collection("players").doc(key).delete();
      count(student.deleted, "liveChallengePublicPlayers");
    }
    const device = room.collection("diagnostics").doc(key);
    if ((await device.get()).exists) {
      await device.delete();
      count(student.deleted, "liveChallengeDiagnostics");
    }
  });

  return { here };
}

/** The result with one student out of it; null when it does not hold them. */
const resultWithout = (data, { id, placeholderId }, keys) => {
  const patch = {};
  if (list(data.studentIds).some((entry) => text(entry) === id)) patch.studentIds = data.studentIds.filter((entry) => text(entry) !== id);
  if (list(data.standings).some((row) => text(row?.studentId) === id)) patch.standings = data.standings.filter((row) => text(row?.studentId) !== id);
  const recognitions = recognitionsWithout(data.recognitions, keys, placeholderId);
  if (recognitions) patch.recognitions = recognitions;
  return Object.keys(patch).length ? patch : null;
};

/**
 * `students`: { id, placeholderId, deleted, rooms: { roomIds, playerKeys } }. `reportRules`, `jobRules`,
 * `projectionDigest`: the product's own rules.
 * `onJob` is told of each rewards job changed. Adds counts to each student's `deleted`.
 */
async function eraseStudentsFromLiveChallenges({ db, students: given, reportRules, jobRules, projectionDigest = null, onJob = null }) {
  const students = given.map((student) => ({
    ...student, roomIds: new Set(list(student.rooms?.roomIds).map(String)), keys: new Set(list(student.rooms?.playerKeys).map(String)),
  }));
  const results = new Map();
  await eachDocument(db, RESULTS, (document) => { results.set(document.id, document); });
  const [rooms, hidden] = await readOnce("Live Challenge rooms", () => Promise.all([db.collection(ROOMS).listDocuments(), db.collection(PRIVATE).listDocuments()]));
  const roomIds = [...new Set([...rooms, ...hidden].map((ref) => ref.id).concat([...results.keys()]))].sort();

  // Several games at a time; inside a game, in the order above.
  await severalAtOnce(roomIds, ROOMS_AT_ONCE, async (roomId) => {
    const result = results.get(roomId);
    const found = await readRoom(db, roomId);
    const ownerOf = ownersIn(found, result?.data(), students.filter((student) => student.roomIds.has(roomId)));
    const left = await eraseFromRoom({ db, found, ownerOf, students, projectionDigest });
    // 2. The match's own records: the result, and the private rounds it has not removed yet.
    const keysOf = (student) => left?.here.get(student)?.keys || new Set();
    const inResult = result ? students.filter((student) => resultWithout(result.data() || {}, student, keysOf(student))) : [];
    if (inResult.length) {
      const changed = await rewriteForEach(db, result.ref, inResult, (data, student) => resultWithout(data, student, keysOf(student)));
      changed.forEach((student) => count(student.deleted, "liveChallengeMatchResultsScrubbed"));
    }
    const rowsWithout = (data, { id }) => (list(data?.standings).some((row) => text(row?.studentId) === id) ? { standings: data.standings.filter((row) => text(row?.studentId) !== id) } : null);
    await severalAtOnce(found.privateRounds.docs, AT_ONCE, async (round) => {
      const inRound = students.filter((student) => rowsWithout(round.data(), student));
      if (!inRound.length) return;
      const changed = await rewriteForEach(db, round.ref, inRound, rowsWithout);
      changed.forEach((student) => count(student.deleted, "liveChallengePrivateRoundsScrubbed"));
    });
    // 3. Last, what ties their player key to them.
    for (const [records, label] of [[found.summaries, "liveChallengePlayerSummaries"], [found.seats, "liveChallengePrivatePlayers"]]) {
      const theirs = students.flatMap((student) => records.docs.filter((record) => record.id === student.id).map((record) => ({ student, record })));
      // eslint-disable-next-line no-await-in-loop
      await severalAtOnce(theirs, AT_ONCE, async ({ student, record }) => {
        await record.ref.delete();
        count(student.deleted, label);
      });
    }
  });

  // Every row a report names them in, a question-set mode's own player rows included; the class's totals stay.
  await eachDocument(db, REPORTS, async (report) => {
    const named = new Set(reportRules.reportStudentIds(report.data() || {}));
    const inReport = students.filter(({ id }) => named.has(id));
    if (!inReport.length) return;
    const changed = await rewriteForEach(db, report.ref, inReport, (data, student) => reportRules.reportRowsWithout(data, (id) => id === student.id));
    changed.forEach((student) => count(student.deleted, "liveChallengeReportsScrubbed"));
  });
  // A rewards job that lists its students was found by that list, in each student's own step.
  await eachDocument(db, JOBS, async (job) => {
    const data = job.data() || {};
    const listed = new Set(list(data.studentIds).map(text));
    const held = new Set(list(data.awards).map((award) => text(award?.studentId)));
    for (const student of students.filter(({ id }) => held.has(id) && !listed.has(id))) {
      // eslint-disable-next-line no-await-in-loop
      const changed = await jobRules.removeStudentFromAchievementJob(db, job.ref, student.id, { onJob });
      if (changed) count(student.deleted, changed.deleted ? "liveChallengeAchievementJobsDeleted" : "liveChallengeAchievementJobsUpdated");
    }
  });
}

/**
 * READS ONLY: how many players' public rows no record ties to a student, in how many games: { rows, games }. A row is
 * counted once a game, by its player key (or by the name it shows, when it has no key). A deletion leaves them all as
 * they are, so the count is the same before and after one.
 */
async function rowsTiedToNobody({ db }) {
  const results = new Map();
  await eachDocument(db, RESULTS, (document) => { results.set(document.id, document); });
  const [rooms, hidden, invites] = await Promise.all([db.collection(ROOMS).listDocuments(), db.collection(PRIVATE).listDocuments(), db.collection("liveChallengeInvites").get()]);
  const invited = invites.docs.map((invite) => ({ room: text(invite.data()?.roomId), key: text(invite.data()?.playerKey) }));
  const roomIds = [...new Set([...rooms, ...hidden].map((ref) => ref.id).concat([...results.keys()]))];
  const counted = { rows: 0, games: 0 };
  const countIn = async (roomId) => {
    const result = results.get(roomId)?.data();
    const found = await readRoom(db, roomId);
    const { room, roomDoc, players } = found;
    const ownerOf = ownersIn(found, result, []);
    const tables = await readTables(room);
    const known = new Set([...ownerOf.keys(), ...invited.filter((invite) => invite.room === roomId).map((invite) => invite.key)]);
    const nobodys = new Set();
    const look = (key, alias) => {
      if (key ? known.has(key) || key.startsWith("deleted-student:") : !alias || alias === DELETED_STUDENT_LABEL) return;
      nobodys.add(key || `shown as ${alias}`);
    };
    players.docs.forEach((player) => look(player.id, ""));
    tables.forEach((table) => table.docs.forEach((record) => ROW_LISTS.forEach((name) => list(record.data()?.[name]).forEach((row) => {
      if (!text(row?.studentId)) look(text(row?.playerKey), text(row?.alias));
    }))));
    [roomDoc.data(), result].forEach((held) => list(held?.recognitions).forEach((entry) => list(entry?.playerKeys).forEach((key) => look(text(key), ""))));
    counted.rows += nobodys.size;
    if (nobodys.size) counted.games += 1;
  };
  await severalAtOnce(roomIds, ROOMS_AT_ONCE, countIn);
  return counted;
}

module.exports = { eraseStudentsFromLiveChallenges, rowsTiedToNobody, anonymousLiveChallengeRow, recognitionsWithout, DELETED_STUDENT_LABEL };
