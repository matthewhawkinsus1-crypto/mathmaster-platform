// NAMES A DELETION LEFT ON FINISHED LIVE CHALLENGE MATCHES. A finished match keeps its recognitions (aliases and
// player keys side by side) on liveChallengeMatchResults/{room} and liveChallengeRooms/{room}. Deletions made before
// the deletion covered them took the player out of the result's standings and left the name. This finds those
// entries and rewrites them as that erasure now does (recognitionsWithout, the same function).
//
// WHOSE NAME IS LEFT: a player key in a recognition that is in NO standing of the match's result and is not already a
// deletion's placeholder. The standings of a result list every player of the match, so only a deletion takes one out.
// A match whose result has no standings list cannot be judged and is left, and counted. So is a key that the room's
// playerSummaries tie to a student still on the roster.
//
// ONE MATCH, ONE DECISION. The result and the room are judged together (either labelled for another district leaves
// both) and rewritten in ONE transaction, so a run that stops never leaves the two with different placeholders.
import { createHash, randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';

export const RESULTS = 'liveChallengeMatchResults';
export const ROOMS = 'liveChallengeRooms';
const PLACEHOLDER = 'deleted-student:';

const scrubRule = () => createRequire(import.meta.url)('../../functions/lib/studentLiveChallengeErasure.js').recognitionsWithout;

const standingKeys = (result) => (Array.isArray(result?.standings) ? new Set(result.standings.map((row) => String(row?.playerKey ?? ''))) : null);
const orphanKeys = (held, standing) => [...new Set((Array.isArray(held?.recognitions) ? held.recognitions : [])
  .flatMap((entry) => (Array.isArray(entry?.playerKeys) ? entry.playerKeys.map(String) : []))
  .filter((key) => !standing.has(key) && !key.startsWith(PLACEHOLDER)))].sort();
const labelOf = (data) => (typeof data?.district === 'string' ? data.district : '');
/** A match's, from its result and its room: 'another' if either says so, else 'ours' if either does, else 'unstamped'. */
const districtOf = (pair, district) => {
  const labels = pair.map(labelOf).filter(Boolean);
  if (labels.some((label) => label !== district)) return 'another';
  return labels.length ? 'ours' : 'unstamped';
};

/** The keys among `keys` that a player summary of the room ties to a student who still has a roster row. */
const keysOfStudentsStillHere = async ({ db, id, keys, get }) => {
  const summaries = await get(db.collection(ROOMS).doc(id).collection('playerSummaries'));
  const here = new Set();
  for (const summary of summaries.docs) {
    const key = String(summary.data()?.playerKey ?? '');
    // eslint-disable-next-line no-await-in-loop
    if (keys.includes(key) && (await get(db.collection('grades').doc(summary.id))).exists) here.add(key);
  }
  return here;
};

/** Reads only. { documents: [{ path, keys }], unjudged, unstamped, anotherDistrict, stillHere, labelledElsewhere } */
export const findNamesLeft = async ({ db, district, includeUnstamped = false }) => {
  const found = { documents: [], unjudged: 0, unstamped: 0, anotherDistrict: 0, stillHere: 0, labelledElsewhere: 0 };
  const [results, rooms] = await Promise.all([db.collection(RESULTS).get(), db.collection(ROOMS).get()]);
  const byId = (snapshot) => new Map(snapshot.docs.map((doc) => [doc.id, doc.data() ?? {}]));
  const resultById = byId(results);
  const roomById = byId(rooms);
  found.labelledElsewhere = [...resultById.values(), ...roomById.values()].filter((data) => labelOf(data) && labelOf(data) !== district).length;
  for (const id of new Set([...resultById.keys(), ...roomById.keys()])) {
    const result = resultById.get(id);
    const room = roomById.get(id);
    const standing = standingKeys(result);
    const whose = districtOf([result, room], district);
    for (const [collection, data] of [[RESULTS, result], [ROOMS, room]]) {
      if (!Array.isArray(data?.recognitions) || !data.recognitions.length) continue;
      const keys = orphanKeys(data, standing ?? new Set());
      if (!keys.length) continue;
      if (whose === 'another') found.anotherDistrict += 1;
      else if (standing === null) found.unjudged += 1;
      else if (whose === 'unstamped' && !includeUnstamped) found.unstamped += 1;
      else {
        // eslint-disable-next-line no-await-in-loop
        const here = await keysOfStudentsStillHere({ db, id, keys, get: (ref) => ref.get() });
        found.stillHere += here.size;
        const gone = keys.filter((key) => !here.has(key));
        if (gone.length) found.documents.push({ path: `${collection}/${id}`, keys: gone });
      }
    }
  }
  found.documents.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return found;
};

export const repairSha256 = ({ project, district, documents }) => createHash('sha256').update(JSON.stringify({ project, district, documents })).digest('hex');

export const summaryOf = (documents) => ({
  results: documents.filter((entry) => entry.path.startsWith(`${RESULTS}/`)).length,
  rooms: documents.filter((entry) => entry.path.startsWith(`${ROOMS}/`)).length,
  names: documents.reduce((sum, entry) => sum + entry.keys.length, 0),
});

/**
 * Rewrites the listed documents, one transaction for each match (its result and its room together), from the records
 * and their labels as they are then. `onMatch` is told what each committed transaction rewrote.
 */
export const repairNamesLeft = async ({ db, district, includeUnstamped = false, documents, onMatch = () => {} }) => {
  const recognitionsWithout = scrubRule();
  // One placeholder for one player, the same on the room and on its result.
  const placeholders = new Map();
  const placeholderFor = (key) => {
    if (!placeholders.has(key)) placeholders.set(key, `${PLACEHOLDER}${randomBytes(8).toString('hex')}`);
    return placeholders.get(key);
  };
  const matches = new Map();
  for (const entry of documents) {
    const [, id] = entry.path.split('/');
    matches.set(id, [...(matches.get(id) ?? []), entry]);
  }
  const done = [];
  for (const [id, entries] of matches) {
    // eslint-disable-next-line no-await-in-loop
    const rewritten = await db.runTransaction(async (transaction) => {
      const get = (ref) => transaction.get(ref);
      const [result, room] = await Promise.all([get(db.collection(RESULTS).doc(id)), get(db.collection(ROOMS).doc(id))]);
      const standing = standingKeys(result.data());
      const whose = districtOf([result.data(), room.data()], district);
      if (standing === null || whose === 'another' || (whose === 'unstamped' && !includeUnstamped)) return [];
      const here = await keysOfStudentsStillHere({ db, id, keys: entries.flatMap((entry) => entry.keys), get });
      const writes = [];
      for (const { path: at, keys } of entries) {
        const snapshot = at.startsWith(`${RESULTS}/`) ? result : room;
        if (!snapshot.exists) continue;
        let data = snapshot.data();
        const still = orphanKeys(data, standing).filter((key) => keys.includes(key) && !here.has(key));
        for (const key of still) data = { ...data, recognitions: recognitionsWithout(data.recognitions, new Set([key]), placeholderFor(key)) ?? data.recognitions };
        if (still.length) writes.push({ ref: snapshot.ref, recognitions: data.recognitions, entry: { path: at, keys: still } });
      }
      writes.forEach(({ ref, recognitions }) => transaction.update(ref, { recognitions }));
      return writes.map((write) => write.entry);
    });
    if (rewritten.length) {
      done.push(...rewritten);
      onMatch(rewritten);
    }
  }
  return done;
};
