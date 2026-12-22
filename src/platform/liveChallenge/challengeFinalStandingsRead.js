import { collection, getDocsFromServer, query, where } from 'firebase/firestore';
import { PROJECTION_KIND } from '../../../functions/shared/liveChallengeStandingsProjection.mjs';

/*
 * THE ROOM'S FINAL STANDINGS SNAPSHOT, READ FROM THE SERVER ONCE
 * (challengeFinalRepair.js, step 2): for a screen whose standings listener
 * missed the final the server already holds.
 *
 * Why a query and not getDocFromServer(standings/current): the Firestore SDK
 * answers a one-time read of a document from the view of a listener already
 * open on that same document (its event manager shares the query), without
 * asking the server. The screen's standings listener is open on
 * standings/current, so that read would hand back the same stale snapshot.
 * This query is a different one: the SDK opens a new watch target for it, and
 * the server sends the document as it is now. That also updates the SDK's
 * cache, so the open listener catches up as well.
 *
 * One document at most: the standings collection holds only `current`, and
 * the query asks only for a final snapshot. The rule that lets the room's
 * students read standings/current lets them run it (firestore.rules,
 * `match /standings/{snapshotId}`, `allow read`; held by
 * tests/rules/liveChallengeFinalStandingsReadRules.test.mjs). `firestore` is
 * the app's database (src/firebase.js), a parameter so the rules test runs the
 * same query. Null when there is no final snapshot.
 */
export const FINAL_STANDINGS_DOC_ID = 'current';

export const finalStandingsQuery = (firestore, roomId) => query(
  collection(firestore, 'liveChallengeRooms', String(roomId), 'standings'),
  where('kind', '==', PROJECTION_KIND.FINAL),
);

export const readFinalStandingsFromServer = async (firestore, roomId) => {
  if (!roomId) return null;
  const result = await getDocsFromServer(finalStandingsQuery(firestore, roomId));
  const current = result.docs.find((snapshot) => snapshot.id === FINAL_STANDINGS_DOC_ID);
  const data = current ? current.data() : null;
  return data?.kind === PROJECTION_KIND.FINAL ? data : null;
};
