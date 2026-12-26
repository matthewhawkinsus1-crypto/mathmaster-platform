// WHAT --verify LOOKS FOR BESIDES THE STUDENTS' IDS: the names, sign-in addresses, district numbers and game player keys
// a planned student is known by. A record can lose the id and still hold one of these (the scratch rehearsal of
// 2026-12-23: a finished game's board showed real names, tied to nobody).
//
// The plan writes them down before anything is deleted, because afterwards nothing says whose they were: in a private
// file of their own beside the plan, whose sha256 goes in the dry-run file. None is ever printed.
//
//   planSearchValues   reads: every planned student's values, as they are now
//   valuesToSearch     pure: which of them can be looked for, and what to say of the others
//   nameReviewOf       pure: what the documents holding only a name come to, against the operator's reviewed count
//   combinedElsewhere  pure: accounts outside the plan that were combined into a planned student

import studentWho from '../../functions/lib/studentWho.js';

const { canonicalNumber, hasNumber, rosterRow, whoIs, whoStays } = studentWho;

export const SEARCH_VALUES_FILE = 'student-purge-search-values.json';
/** The documents that hold a planned student's name and nothing else of theirs, for the operator to look at. Private. */
export const NAMES_TO_REVIEW_FILE = 'student-purge-names-to-review.json';
/** The deletion's search takes nothing shorter (functions/lib/studentTraces.js MIN_TRACE_LENGTH). */
const SHORTEST = 4;

const plain = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
const listOf = (value) => (Array.isArray(value) ? value : []);
const NUMBER_FIELDS = Object.freeze(['sisStudentId']);
const EMAIL_FIELDS = Object.freeze(['linkedEmail', 'googleEmail', 'email']);

const namesOf = (data) => [
  [data.firstName, data.lastName].filter(Boolean).join(' '),
  [data.lastName, data.firstName].filter(Boolean).join(', '),
  ...[data.displayName, data.googleName, data.name, data.studentName].map((name) => (typeof name === 'string' ? name : '')),
  [data.name?.first, data.name?.last].filter(Boolean).join(' '),
].map(plain).filter(Boolean);
const valuesOf = (data, fields) => fields.map((field) => plain(data[field])).filter(Boolean);

/** { students: [{ studentId, names, emails, numbers, playerKeys }] } */
export const planSearchValues = async ({ db, plannedIds, atOnce = 10 }) => {
  const known = new Map(plannedIds.map((id) => [id, { names: new Set(), emails: new Set(), numbers: new Set(), formerNumbers: new Set(), playerKeys: new Set() }]));
  const add = (id, kind, values) => values.map((value) => String(value ?? '').trim()).filter(Boolean).forEach((value) => known.get(String(id ?? ''))?.[kind].add(value));
  const [roster, directory, results, invites, log] = await Promise.all(
    ['grades', 'studentDirectory', 'liveChallengeMatchResults', 'liveChallengeInvites', 'adminAuditLog'].map((name) => db.collection(name).get()),
  );
  roster.docs.forEach((doc) => {
    const data = doc.data() ?? {};
    add(doc.id, 'names', namesOf(data));
    add(doc.id, 'emails', valuesOf(data, EMAIL_FIELDS));
    const numbers = valuesOf(data, NUMBER_FIELDS);
    // With no number stored, an id of digits is the number (effectiveDistrictStudentId).
    add(doc.id, 'numbers', numbers.length ? numbers : [doc.id].filter((id) => /^\d{1,20}$/.test(id)));
  });
  // A number they had before it was corrected: only the administrators' log says so, and the deletion takes it out of there.
  log.docs.forEach((doc) => {
    const { target, details } = doc.data() ?? {};
    const former = [details?.previous?.sisStudentId, details?.previous?.exportId, details?.previousSisStudentId].map((value) => String(value ?? '').trim());
    add(target, 'formerNumbers', former.filter((value) => value && !known.get(String(target ?? ''))?.numbers.has(value)));
  });
  // The directory is keyed by the address a student signs in with.
  directory.docs.forEach((doc) => add(doc.data()?.studentId, 'emails', [doc.id.toLowerCase()]));
  invites.docs.forEach((doc) => add(doc.id, 'playerKeys', [doc.data()?.playerKey]));
  results.docs.forEach((doc) => listOf(doc.data()?.standings).forEach((row) => add(row?.studentId, 'playerKeys', [row?.playerKey])));
  // Each game's own records of who a player key is.
  const [rooms, hidden] = await Promise.all(['liveChallengeRooms', 'liveChallengePrivate'].map((name) => db.collection(name).listDocuments()));
  const owners = [...rooms.map((ref) => ref.collection('playerSummaries')), ...hidden.map((ref) => ref.collection('players'))];
  for (let start = 0; start < owners.length; start += atOnce) {
    // eslint-disable-next-line no-await-in-loop
    const read = await Promise.all(owners.slice(start, start + atOnce).map((collection) => collection.get()));
    read.forEach(({ docs }) => docs.forEach((doc) => add(doc.id, 'playerKeys', [doc.data()?.playerKey])));
  }
  return { students: [...known].map(([studentId, values]) => ({ studentId, ...Object.fromEntries(Object.entries(values).map(([kind, found]) => [kind, [...found].sort()])) })) };
};

/**
 * What can be looked for: { names, theirsAlone, info }. An address, a district number or a player key is one person's:
 * found, it is a trace as an id is. A name may be somebody else's: found, a person has to look. Left out, and counted: a name of one word (it would match half the
 * database), a value too short to search, and one somebody still here has too (`stillHere`: roster and teacher
 * records as { data }; `roster`: their rosterRow, for who has a district number), whose own records would be found.
 */
export const valuesToSearch = ({ students, stillHere, roster, teacherEmails = [] }) => {
  const theirs = {
    names: new Set(stillHere.flatMap((data) => namesOf(data))),
    emails: new Set([...stillHere.flatMap((data) => valuesOf(data, EMAIL_FIELDS)), ...teacherEmails.map(plain)]),
    numbers: { has: hasNumber(roster) },
    playerKeys: new Set(),
  };
  const names = [];
  const theirsAlone = [];
  const numbers = [];
  const counts = { names: 0, emails: 0, numbers: 0, playerKeys: 0 };
  let sharedWithSomebody = 0;
  for (const kind of Object.keys(counts)) {
    // A district number is one number however many zeros it starts with (too short without them, it is looked for as it is written).
    const written = (value) => (kind === 'numbers' && canonicalNumber(value).length >= SHORTEST ? canonicalNumber(value) : value);
    for (const value of new Set(students.flatMap((row) => listOf(row[kind]).map(plain).map(written)))) {
      if (value.length < SHORTEST || (kind === 'names' && !value.includes(' '))) continue;
      if (theirs[kind].has(value)) { sharedWithSomebody += 1; continue; }
      (kind === 'names' ? names : theirsAlone).push(value);
      if (kind === 'numbers') numbers.push(value);
      counts[kind] += 1;
    }
  }
  // An earlier number may since be another child's, or belong to one who has no account: a person has to look.
  const former = [...new Set(students.flatMap((row) => listOf(row.formerNumbers).map(plain).map(canonicalNumber)))]
    .filter((value) => value.length >= SHORTEST && !theirs.numbers.has(value) && !numbers.includes(value) && !students.some((row) => row.studentId === value));
  const nameless = students.filter((row) => !listOf(row.names).some((name) => plain(name).includes(' '))).length;
  return {
    names: [...names, ...former],
    formerNumbers: former.length > 0,
    numbers: [...numbers, ...former],
    theirsAlone,
    info: `searched for the planned students' ids, and for ${counts.names} way(s) their first and last names are written, ${counts.emails} address(es), ${counts.numbers} district number(s) and ${counts.playerKeys} game player key(s) of theirs`
      + `${former.length ? `, and for ${former.length} district number(s) they had before (a match is for review)` : ''}`
      + `${sharedWithSomebody ? `; ${sharedWithSomebody} not searched, because somebody still here has the same` : ''}${nameless ? `; ${nameless} student(s) had no first-and-last name` : ''}. `
      + 'A first name alone, or a first name and an initial, as a game may have shown it, cannot be searched for.',
  };
};

/**
 * Whether a roster row is an older account combined into a planned student: the same person, so not "somebody still here".
 * After the run its pointer is a deletion's receipt; one left by an earlier purge is nobody still here either.
 */
export const isCombinedAway = (data, plannedIds) => {
  const into = String(data?.mergedInto ?? '').trim();
  return into.startsWith('deleted-student:') || plannedIds.has(into);
};

/** How many accounts outside the plan say they were combined into a planned student (`rows`: { id, data }). */
export const combinedElsewhere = (rows, plannedIds) => {
  const planned = new Set(plannedIds);
  return rows.filter(({ id, data }) => !planned.has(id) && planned.has(String(data?.mergedInto ?? '').trim())).length;
};
export const combinedElsewhereLine = (count) => `Accounts outside this plan that were combined into a planned student: ${count}.${count ? ' They stay, still marked as combined; the id of the student they were combined into is taken out of them.' : ''}`;

/**
 * How many planned students have a district number, or an id, that somebody who stays has too, as their number or their
 * id (`rows`: { id, data }). The deletion leaves a row that carries only that number: it cannot say whose it is.
 */
export const numbersAlsoElsewhere = (rows, plannedIds) => {
  const planned = new Set(plannedIds);
  const roster = rows.map(({ id, data }) => rosterRow(id, data ?? {}));
  // The deletion's own answer.
  return roster.filter((row) => planned.has(row.id) && whoIs({ studentId: row.id, districtNumber: row.number, planned: plannedIds, roster }).shared).length;
};
export const numbersAlsoElsewhereLine = (count) => `Planned students whose district number or id a student who stays has too: ${count}.${count ? ' A TEAMS row or list that holds only that number stays as it is, because it cannot say whose it is.' : ''}`;

/** { [planned id]: the ids of students who stay and whose own district number it is }, in any spelling. */
export const idsThatAreNumbers = (rows, plannedIds) => {
  const planned = new Set(plannedIds);
  const stay = whoStays(rows.map(({ id, data }) => rosterRow(id, data ?? {})), planned);
  const numberOf = (row) => row.number || (/^\d{1,20}$/.test(row.id) ? row.id : '');
  return Object.fromEntries(plannedIds.map((id) => [id, stay.filter((row) => numberOf(row) && canonicalNumber(numberOf(row)) === canonicalNumber(id)).map((row) => row.id)]).filter(([, holders]) => holders.length));
};
export const idsThatAreNumbersLine = (count) => `Planned students whose id is the district number of a student who stays: ${count}.${count ? ' That student\'s records keep it: --verify lists them for you to look at.' : ''}`;

/** How many planned students have an id that a student who stays has too but for its capitals (`rows`: { id, data }). */
export const capitalPairs = (rows, plannedIds) => {
  const roster = rows.map(({ id, data }) => rosterRow(id, data ?? {}));
  return plannedIds.filter((id) => whoIs({ studentId: id, planned: plannedIds, roster }).sharesSignIn).length;
};
export const capitalPairsLine = (count) => `Planned students whose id differs only in its capitals from that of a student who stays: ${count}.${count ? ' The password and the sign-in they share stay with the student who stays. --verify cannot tell the two ids apart and will FAIL: look at such a pair before going on.' : ''}`;

/** How many planned students had another district number before (`values`: planSearchValues): what TEAMS records hold it alone is left. */
export const formerNumbersLine = (values) => {
  const count = values.students.filter((row) => row.formerNumbers.some((value) => value !== row.studentId)).length;
  return `Planned students who had another district number before: ${count}.${count ? ' It is taken out of the administrators\' log. A TEAMS row or list that holds only the earlier number stays, because it may be another child\'s: --verify lists those for you to look at.' : ''}`;
};

/**
 * Documents that hold only a planned student's name: { status, why, accepted }. PASS only when the operator typed the
 * exact number of them (with the `inText` entries of the administrators' log that hold an id in what somebody wrote), of the very list the last check wrote (`listed`, its places; null when there is none) and
 * there is a receipt of this plan to record that choice in.
 */
export const nameReviewOf = ({ places, inText = 0, asNumber = 0, formerNumbers = false, reviewed = null, listed = null, canRecord, file }) => {
  const count = places.length;
  const what = `${count} document(s) hold a planned student's name${formerNumbers ? ', or a district number they had before,' : ''} and nothing else of theirs${inText ? `, or (${inText} of them) an id in a text of the administrators' log` : ''}${asNumber ? `, or (${asNumber} of them) an id that is the district number of a student who stays, in that student's place` : ''}`;
  if (!count) return { status: 'REVIEW', accepted: false, why: `--reviewed-name-matches ${reviewed} was typed and there is none now: leave it out` };
  const look = `They are listed in ${file} (private). A name can also be somebody else's, or a word in a lesson: look at each, then check again with --reviewed-name-matches ${count}`;
  if (reviewed === null) return { status: 'REVIEW', accepted: false, why: `${what}. ${look}` };
  if (reviewed !== count) return { status: 'REVIEW', accepted: false, why: `${what}, not the ${reviewed} typed. ${look}` };
  if (!listed || JSON.stringify([...listed].sort()) !== JSON.stringify([...places].sort())) {
    return { status: 'REVIEW', accepted: false, why: `${what}, but not the same ones as in the list the last check wrote (or there was no list). ${look}` };
  }
  if (!canRecord) return { status: 'REVIEW', accepted: false, why: `${what}; there is no receipt of this plan to record the review in: check again once the purge has finished` };
  return { status: 'PASS', accepted: true, why: `${what}: the operator looked at them and typed that number. The receipt records it` };
};

/** What the plan and --verify say of the public rows of old games that no record ties to a student. */
export const untiedRowsLine = (now, planned = null) => {
  const said = ({ rows, games }) => `${rows} player(s) in ${games} game(s)`;
  if (!now) return 'Live Challenge players that could not be tied to a student: not counted.';
  return `Live Challenge players that could not be tied to a student: ${said(now)}${planned ? ` (at the plan: ${said(planned)})` : ''}. No record says whose they are, so the deletion leaves them as they are.`;
};
