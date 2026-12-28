/*
 * THE BROWSER CARRIES ITS DISTRICT on the records it creates and saves whole
 * (docs/plans/2026-12-10-browser-carries-district-design.md, sections 3 and
 * 4; the break rehearsal's KG8, KG10 and KG12: once the rules check the
 * district, a create or whole save without it is refused, and no trigger can
 * help, because the record is never written).
 *
 * BROWSER_CARRIES_DISTRICT is THE switch, ON as shipped since R3. The build turns it
 * into the constant globalThis.__BROWSER_CARRIES_DISTRICT__ (vite.config.js),
 * and each of the 22 writes in src/ asks that constant:
 *
 *   a record held in a variable:  `ON ? db.withCallerDistrict(record) : record`
 *   a record written out:         `{ ...the fields, ...(ON ? db.callerDistrictField() : null) }`
 *
 * Off, both fold to exactly today's code (the minifier drops `...null`), so
 * not one first-load byte, and every write is byte for byte today's. On, the
 * record gains `district` as the signed-in user's own token gives it, and only
 * when the token carries one: no district, no field, never a guess. The rules
 * accept it only as the caller's own (districtKeyIsCallers, firestore.rules).
 *
 * A WRITE BEFORE THE TOKEN IS READ. Where a write runs in an async function
 * it first waits for the current token to be read (`if (ON) await
 * db.callerDistrictReady()`, folded away when off), so it carries the
 * district. Five writes run synchronously (three in App.jsx, the spotlight
 * frame, teacherTopicStyle.js) and do not wait: one made before the first
 * token is read goes without a district (docs/plans/switch-ledger/notes/
 * slice-n.md, "Before the first token is read", says what each does then).
 *
 * The helpers ride on `db`, which all 22 writes already hold: src/firebase.js
 * calls carryCallerDistrict(db, auth, onIdTokenChanged) only while on, so no
 * store imports anything new and no import is left behind in the build when
 * the switch is off. Each Firestore instance keeps its own signed-in user's
 * token (the break rehearsal runs several browsers in one process, each
 * through this same wiring). This module is imported only by src/firebase.js
 * and the build's config.
 *
 * Records under a roster row and the shared settings documents never carry a
 * district of their own (noDistrictKey, the exact-key lists of the rules):
 * tests/platform/browserCarriesDistrict.test.mjs holds that none of their
 * writes asks the switch.
 */

export const BROWSER_CARRIES_DISTRICT = true;

/*
 * THE ROLE-WIDE LISTS ASK BY DISTRICT (docs/plans/2026-12-13-district-queries-plan.md,
 * decision B). Once the draft rules are enforced, a list that a role may run
 * over a whole collection (the root administrator, any teacher) or by an owner
 * field any district's browser can write (a student's class list) is accepted
 * only when it asks `where('district', '==', <the caller's claim>)`: a rule is
 * not a filter. QUERIES_ASK_BY_DISTRICT is that switch, ON as shipped since R4, built
 * into the constant globalThis.__QUERIES_ASK_BY_DISTRICT__ (vite.config.js) as
 * the first one is. Each of the seven sites (the plan's rows 1-5, 7 and 8)
 * asks it in one form:
 *
 *   `ON ? query(collection(db, NAME), ...today's filters, ...db.callerDistrictWhere()) : today's expression`
 *
 * Off, it folds to exactly today's query: not one first-load byte. On, the
 * query asks by the token's district, and only when the token carries one.
 *
 * It may be on only with BROWSER_CARRIES_DISTRICT on, and only once the
 * backfill shows no unstamped record in assignments, classes, grades and
 * studentAssignmentOverrides (a filtered list silently leaves out a record
 * without the field), and, for rows 7 and 8, once their composite indexes are
 * built. tests/platform/queriesAskByDistrict.test.mjs holds the sites.
 */
export const QUERIES_ASK_BY_DISTRICT = true;

/*
 * THE SCREENS FOLLOW THE SIGNED-IN TEACHER'S DISTRICT (gap 5 of docs/plans/
 * 2026-12-26-demo-district-rehearsal.md). The build holds the current
 * district's list of tools. A teacher of another district is told their own
 * list by the sign-in (functions/lib/districtScreens.js), and with this switch
 * on AuthProvider keeps it as globalThis.mathmasterDistrict BEFORE the
 * teacher's screens are fetched, so the modules that hold the list
 * (districtProfile.js, districtLaterScreens.js, districtWords.js) read theirs
 * as they start, and every gate on a screen follows with no change of its own.
 * A student of another district asks for theirs as they sign in; their words
 * are read when a screen is drawn (practicePassWords.js).
 * A page those modules have already started on is loaded again when the next
 * account's list is another one.
 *
 * Built into globalThis.__SCREENS_FOLLOW_DISTRICT__ (vite.config.js) like the
 * two above. OFF as shipped: it folds away, not one byte in any file.
 */
export const SCREENS_FOLLOW_DISTRICT = false;

/** `data` with `district` added when `district` is a non-empty text; otherwise the very same object. */
export const withDistrict = (data, district) => (typeof district === 'string' && district !== '' ? { ...data, district } : data);

/**
 * Hang the four helpers on this browser's Firestore `db`, and follow the
 * signed-in user's token on `auth` through `watchToken` (onIdTokenChanged):
 *
 *   db.withCallerDistrict(record)  the record with the token's district, or the very same object;
 *   db.callerDistrictField()       `{ district }` to spread into a record written out, or null;
 *   db.callerDistrictReady()       resolves once the current token has been read (at once if it has);
 *   db.callerDistrictWhere()       `[where('district', '==', district)]` to spread into a list query, or [].
 *
 * `where` is Firestore's own, handed in by src/firebase.js, so this module
 * still imports nothing.
 *
 * When another user signs in, or the user signs out, nothing is carried until
 * the new token is read, and a write that can wait does. The same user's
 * token refreshed (hourly) keeps carrying what was read until the new one is,
 * so a write that cannot wait is never caught between the two. A token that
 * cannot be read, or carries no district, carries nothing, and leaves nothing
 * waiting.
 */
export const carryCallerDistrict = (db, auth, watchToken, where) => {
  let district = null;
  let read = false;
  let waiting = [];
  let uid = null;
  const remember = (value) => {
    district = typeof value === 'string' && value !== '' ? value : null;
    read = true;
    const ready = waiting;
    waiting = [];
    ready.forEach((resolve) => resolve());
  };
  db.withCallerDistrict = (data) => withDistrict(data, district);
  db.callerDistrictField = () => (district ? { district } : null);
  db.callerDistrictReady = () => (read ? Promise.resolve() : new Promise((resolve) => { waiting.push(resolve); }));
  db.callerDistrictWhere = () => (district ? [where('district', '==', district)] : []);
  // Follows the token for as long as the page lives, as `db` and `auth` do: a
  // page-lifetime listener, listed with its reason in listenerLifecycleGuard.
  watchToken(auth, (user) => {
    if (!user || user.uid !== uid) {
      district = null;
      read = false;
      uid = user ? user.uid : null;
    }
    if (!user) {
      remember(null);
      return;
    }
    user.getIdTokenResult().then(
      (result) => { if (auth.currentUser === user) remember(result.claims.district); },
      () => { if (auth.currentUser === user) remember(null); },
    );
  });
  return db;
};
