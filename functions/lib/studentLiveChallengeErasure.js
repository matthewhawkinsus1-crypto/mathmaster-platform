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

const { eachDocument, rewrite } = require("./studentOwnWorkErasure");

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
async function readRoom(db, roomId, result, wanted) {
  const room = db.collection(ROOMS).doc(roomId);
  const hidden = db.collection(PRIVATE).doc(roomId);
  const [roomDoc, seats, privateRounds, summaries, players] = await Promise.all([
    room.get(), hidden.collection("players").select("playerKey").get(), hidden.collection("rounds").get(),
    room.collection("playerSummaries").select("playerKey").get(), room.collection("players").select().get(),
  ]);
  const ownerOf = new Map();
  const tie = (key, studentId) => { if (text(key) && text(studentId)) ownerOf.set(text(key), text(studentId)); };
  list(result?.standings).forEach((row) => tie(row?.playerKey, row?.studentId));
  privateRounds.docs.forEach((round) => list(round.data()?.standings).forEach((row) => tie(row?.playerKey, row?.studentId)));
  summaries.docs.forEach((summary) => tie(summary.data()?.playerKey, summary.id));
  seats.docs.forEach((seat) => tie(seat.data()?.playerKey, seat.id));
  wanted.forEach((student) => student.keys.forEach((key) => ownerOf.set(key, student.id)));
  return { roomId, room, roomDoc, seats, privateRounds, summaries, players, ownerOf };
}

/** Takes the students found in one game out of it. */
async function eraseFromRoom({ db, found, students, projectionDigest }) {
  const { roomId, room, roomDoc, seats, privateRounds, summaries, players, ownerOf } = found;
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
  const tables = await Promise.all(PUBLIC_TABLES.map((name) => room.collection(name).get()));

  // 1. What the class saw. Each document is rewritten once per student in it, each in its own transaction.
  const seated = new Set(players.docs.map((player) => player.id));
  for (const [student, { keys }] of here) {
    const ours = (row) => row && typeof row === "object" && (keys.has(text(row.playerKey)) || text(row.studentId) === student.id);
    for (const [index, name] of PUBLIC_TABLES.entries()) {
      for (const record of tables[index].docs) {
        if (!ROW_LISTS.some((rows) => list(record.data()?.[rows]).some(ours))) continue;
        // eslint-disable-next-line no-await-in-loop
        const changed = await rewrite(db, record.ref, (data) => {
          const patch = tableWithout(data, ours, student.placeholderId);
          // The class's snapshot carries a digest of its rows, so a paced republish sees the change.
          if (patch && name === "standings" && typeof data.digest === "string" && projectionDigest) patch.digest = projectionDigest({ ...data, ...patch });
          return patch;
        });
        if (changed) count(student.deleted, `liveChallenge${name[0].toUpperCase()}${name.slice(1)}Anonymised`);
      }
    }
    if (recognitionsWithout(roomData.recognitions, keys, student.placeholderId)) {
      // eslint-disable-next-line no-await-in-loop
      const changed = await rewrite(db, room, (data) => {
        const recognitions = recognitionsWithout(data.recognitions, keys, student.placeholderId);
        return recognitions && { recognitions };
      });
      if (changed) count(student.deleted, "liveChallengeRoomsAnonymised");
    }
    for (const key of keys) {
      if (seated.has(key)) {
        // eslint-disable-next-line no-await-in-loop
        await room.collection("players").doc(key).delete();
        count(student.deleted, "liveChallengePublicPlayers");
      }
      const device = room.collection("diagnostics").doc(key);
      // eslint-disable-next-line no-await-in-loop
      if ((await device.get()).exists) {
        // eslint-disable-next-line no-await-in-loop
        await device.delete();
        count(student.deleted, "liveChallengeDiagnostics");
      }
    }
  }

  return { here, seats, summaries, privateRounds };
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
  const [rooms, hidden] = await Promise.all([db.collection(ROOMS).listDocuments(), db.collection(PRIVATE).listDocuments()]);
  const roomIds = [...new Set([...rooms, ...hidden].map((ref) => ref.id).concat([...results.keys()]))].sort();

  for (let start = 0; start < roomIds.length; start += ROOMS_AT_ONCE) {
    // Read together, changed one after another.
    // eslint-disable-next-line no-await-in-loop
    const group = await Promise.all(roomIds.slice(start, start + ROOMS_AT_ONCE).map((roomId) => {
      const wanted = students.filter((student) => student.roomIds.has(roomId));
      return readRoom(db, roomId, results.get(roomId)?.data(), wanted);
    }));
    for (const found of group) {
      // eslint-disable-next-line no-await-in-loop
      const left = await eraseFromRoom({ db, found, students, projectionDigest });
      const result = results.get(found.roomId);
      // 2. The match's own records: the result, and the private rounds it has not removed yet.
      for (const student of students) {
        const keys = left?.here.get(student)?.keys || new Set();
        if (result && resultWithout(result.data() || {}, student, keys)) {
          // eslint-disable-next-line no-await-in-loop
          if (await rewrite(db, result.ref, (data) => resultWithout(data, student, keys))) count(student.deleted, "liveChallengeMatchResultsScrubbed");
        }
        for (const round of found.privateRounds.docs) {
          const theirs = (row) => text(row?.studentId) === student.id;
          if (!list(round.data()?.standings).some(theirs)) continue;
          // eslint-disable-next-line no-await-in-loop
          const changed = await rewrite(db, round.ref, (data) => (list(data.standings).some(theirs) ? { standings: data.standings.filter((row) => !theirs(row)) } : null));
          if (changed) count(student.deleted, "liveChallengePrivateRoundsScrubbed");
        }
      }
      // 3. Last, what ties their player key to them.
      for (const student of students) {
        for (const [records, label] of [[found.summaries, "liveChallengePlayerSummaries"], [found.seats, "liveChallengePrivatePlayers"]]) {
          const theirs = records.docs.find((record) => record.id === student.id);
          if (!theirs) continue;
          // eslint-disable-next-line no-await-in-loop
          await theirs.ref.delete();
          count(student.deleted, label);
        }
      }
    }
  }

  // Every row a report names them in, a question-set mode's own player rows included; the class's totals stay.
  await eachDocument(db, REPORTS, async (report) => {
    const named = new Set(reportRules.reportStudentIds(report.data() || {}));
    for (const student of students.filter(({ id }) => named.has(id))) {
      // eslint-disable-next-line no-await-in-loop
      if (await rewrite(db, report.ref, (data) => reportRules.reportRowsWithout(data, (id) => id === student.id))) count(student.deleted, "liveChallengeReportsScrubbed");
    }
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
    const { room, roomDoc, players, ownerOf } = await readRoom(db, roomId, result, []);
    const tables = await Promise.all(PUBLIC_TABLES.map((name) => room.collection(name).get()));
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
  // eslint-disable-next-line no-await-in-loop
  for (let start = 0; start < roomIds.length; start += ROOMS_AT_ONCE) await Promise.all(roomIds.slice(start, start + ROOMS_AT_ONCE).map(countIn));
  return counted;
}

module.exports = { eraseStudentsFromLiveChallenges, rowsTiedToNobody, anonymousLiveChallengeRow, recognitionsWithout, DELETED_STUDENT_LABEL };
