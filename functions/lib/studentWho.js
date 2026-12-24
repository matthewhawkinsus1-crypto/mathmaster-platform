"use strict";

/*
 * WHOSE A ROW IS, WHEN A STUDENT IS DELETED FROM RECORDS THEY SHARE.
 *
 * The TEAMS records hold two things of a student: our id, and the district number. Two rows of the roster can hold one
 * number (a double account; an account combined into another), and one student's id can be another's number. A student
 * who stays must lose nothing (the lead's ruling, 2026-12-23), so:
 *
 *   a row that says whose it is (`studentId`) is that student's, whatever number is on it;
 *   a number alone is the deleted student's only when nobody who stays has it, as their number or as their id.
 *
 * "Who stays" is everybody on the roster but the students planned with this one, and but an older account combined into
 * a planned student (the same person) or into one already deleted (nobody). Pure, but for readRoster.
 *
 * ONE DISTRICT NUMBER, HOWEVER MANY ZEROS IT STARTS WITH: a district file often drops them, so 0990077 is 990077, as in
 * canonicalDistrictStudentId (../shared/studentDistrictId.mjs; a test holds the two to one answer). Our ids are exact.
 */

const { readOnce } = require("./dryRunWrites");

const ROSTER_FIELDS = Object.freeze(["sisStudentId", "mergedInto", "district", "firstName", "lastName", "displayName", "name", "googleName", "studentName", "linkedEmail", "googleEmail"]);
const text = (value) => String(value ?? "").trim();
const DELETED = "deleted-student:";

const LONGEST_NUMBER = 20;
/** A district number without the zeros it starts with; anything else (a letter in it, too long) as it is written. */
const canonicalNumber = (value) => {
  const clean = text(value);
  return /^\d{1,20}$/.test(clean) ? clean.replace(/^0+/, "") || "0" : clean;
};
/** Every way one district number can be written. */
const spellingsOf = (value) => {
  const canonical = canonicalNumber(value);
  if (!canonical) return [];
  if (!/^\d{1,20}$/.test(canonical)) return [canonical];
  return Array.from({ length: LONGEST_NUMBER - canonical.length + 1 }, (_, zeros) => `${"0".repeat(zeros)}${canonical}`);
};

/** One roster row as this needs it: { id, number, into, district, names, emails }. */
const rosterRow = (id, data = {}) => {
  const names = [data.firstName, data.lastName, data.displayName, data.googleName, data.studentName, ...(data.name && typeof data.name === "object" ? [data.name.first, data.name.last] : [data.name])];
  return { id: String(id), number: text(data.sisStudentId), into: text(data.mergedInto), district: data.district ?? null, names: names.map((name) => text(name).toLowerCase()).filter(Boolean), emails: [data.linkedEmail, data.googleEmail].map((email) => text(email).toLowerCase()).filter(Boolean) };
};
/** The roster. One read, one for a whole plan. */
async function readRoster(db) {
  return (await readOnce("grades whose rows", () => db.collection("grades").select(...ROSTER_FIELDS).get())).docs.map((row) => rosterRow(row.id, row.data() || {}));
}

/** The rows of the roster that stay when `planned` go. */
const whoStays = (roster, planned) => {
  const going = new Set([...planned].map(String));
  return roster.filter((row) => !going.has(row.id) && !going.has(row.into) && !row.into.startsWith(DELETED));
};
/** (value) whether one of `rows` has it as their district number or as their id. */
const hasNumber = (rows) => {
  const taken = new Set(rows.flatMap((row) => [row.id, row.number]).filter(Boolean).map(canonicalNumber));
  return (value) => taken.has(canonicalNumber(value));
};

/**
 * { id, numbers, shared, numbersIn, own, roster, accountStays, sharesSignIn, somebodysEmail, somebodysWord } for one deleted student.
 *   numbers     their id, and their district number in every spelling, as far as nobody who stays has the same
 *   shared      whether somebody who stays has one of those: what holds it alone is left
 *   numbersIn   (sameDistrict) the same, judged only by who stays in their own district: for that district's lists
 *   own         their id, and the ids of older accounts combined into theirs
 *   accountStays  (id) whether that account is on the roster and is not planned, whoever it was combined into
 *   sharesSignIn  whether a student who stays has the same id but for its capitals: one password and sign-in for both
 *   somebodysEmail  (email) whether a student who stays has that address on their row
 *   somebodysWord  (word) whether a student who stays has it in their name, or as their id or number (lower case)
 */
function whoIs({ studentId, districtNumber = "", planned = [], roster = [] }) {
  const id = String(studentId);
  const stay = whoStays(roster, [id, ...planned]);
  // With no number stored, an id of digits is the number too (effectiveDistrictStudentId).
  const number = text(districtNumber) || (/^\d{1,20}$/.test(id) ? id : "");
  const free = (rows) => {
    const taken = hasNumber(rows);
    return new Set([...(taken(id) ? [] : [id]), ...(number && !taken(number) ? spellingsOf(number) : [])]);
  };
  const somebodys = hasNumber(stay);
  const words = new Set(stay.flatMap((row) => [row.id.toLowerCase(), ...row.names, ...row.names.flatMap((name) => name.split(/[^\p{L}\p{N}]+/u))]).filter(Boolean));
  return {
    id,
    numbers: free(stay),
    shared: somebodys(id) || Boolean(number && somebodys(number)),
    numbersIn: (sameDistrict) => free(stay.filter((row) => sameDistrict(row.district))),
    own: new Set([id, ...roster.filter((row) => row.into === id).map((row) => row.id)]),
    roster: new Set(roster.map((row) => row.id)),
    accountStays: (other) => roster.some((row) => row.id === other) && ![id, ...[...planned].map(String)].includes(other),
    sharesSignIn: stay.some((row) => row.id.toUpperCase() === id.toUpperCase()),
    somebodysEmail: (email) => stay.some((row) => row.emails.includes(text(email).toLowerCase())),
    somebodysWord: (word) => words.has(word) || somebodys(word),
  };
}

/** Whether a value where our ids are kept is this student. */
const isTheirId = (value, who) => String(value ?? "") === who.id || who.numbers.has(String(value ?? ""));
/** Whether a value where district numbers are kept is this student's, and nobody else's. */
const isTheirNumber = (value, who) => who.numbers.has(String(value ?? ""));
/** Whether a row ({ studentId, sisStudentId or sis }) is this student's. */
const namesStudent = (entry, who) => {
  if (!entry || typeof entry !== "object") return false;
  const said = String(entry.studentId ?? "");
  if (said === who.id) return true;
  // It says whose it is: somebody else on the roster.
  if (said && who.roster.has(said) && !who.own.has(said)) return false;
  return [entry.studentId, entry.sisStudentId, entry.sis].some((value) => value !== undefined && value !== null && isTheirNumber(value, who));
};

module.exports = { canonicalNumber, spellingsOf, rosterRow, whoStays, hasNumber, readRoster, whoIs, isTheirId, isTheirNumber, namesStudent };
