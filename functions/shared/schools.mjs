// SCHOOLS AS RECORDS: what a school record of ours is, checked.
// (docs/plans/2026-12-10-schools-as-records-design.md)
//
//   newSchoolId()            a new id: `sch-` and 12 lowercase letters and digits
//   isSchoolId(value)        whether a value has that shape
//   schoolProblems(fields)   everything wrong with a new school's fields, as sentences
//   newSchoolRecord(fields)  the record as it would be stored, or a SchoolError
//
// A school's id MEANS NOTHING (S2): it is made by the platform, never the
// state's campus number and never a name, so it never has to change. The
// state's campus number is a FIELD (S3): kept as text exactly as given,
// compared as text and NEVER interpreted. No code may read a state from it,
// check its format or take it apart (decision Q10, Q12); another state's
// number goes in the same field.
//
// NOTHING HERE READS OR WRITES A DATABASE. The store
// (functions/lib/schoolStore.js) writes what this builds. Pure and shared:
// no Firestore, no React, no Node built-ins (randomness is the platform's own
// Web Crypto, which the Cloud Functions runtime and every browser have).

export class SchoolError extends Error {
  constructor(message) {
    super(message);
    this.name = 'SchoolError';
  }
}

/** A school is closed, never deleted, so old classes still say where they were taught (S3). */
export const SCHOOL_STATUSES = Object.freeze(['active', 'closed']);

/**
 * The grades a school serves, in the rostering standard's own codes: the
 * grade levels of 1EdTech OneRoster (taken from the CEDS "Grade Level"
 * option set): infant/toddler, preschool, prekindergarten, transitional
 * kindergarten, kindergarten, grades 1 to 13, postsecondary, ungraded, other.
 */
export const SCHOOL_GRADE_CODES = Object.freeze([
  'IT', 'PR', 'PK', 'TK', 'KG',
  '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13',
  'PS', 'UG', 'Other',
]);

export const SCHOOL_ID_PREFIX = 'sch-';
export const SCHOOL_ID_LENGTH = 12;
export const SCHOOL_NAME_MAX = 100;
export const SCHOOL_SHORT_NAME_MAX = 20;
export const STATE_CAMPUS_NUMBER_MAX = 20;
const CREATED_BY_MAX = 200;

const ID_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const SCHOOL_ID = new RegExp(`^${SCHOOL_ID_PREFIX}[a-z0-9]{${SCHOOL_ID_LENGTH}}$`);
const LABEL = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LABEL_MAX = 40;
const ISO_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;
const FIELDS = new Set(['district', 'name', 'shortName', 'stateCampusNumber', 'grades', 'createdAt', 'createdBy']);

const hasControlCharacter = (text) => [...text].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127);
const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** Whether a value is a school id of ours. */
export const isSchoolId = (value) => typeof value === 'string' && SCHOOL_ID.test(value);

/**
 * A new school id. Each character is drawn uniformly from the 36 (a byte of
 * 252 or more is thrown away, so no character is likelier than another).
 * `fill` is the source of random bytes, for tests; the platform's own by default.
 */
export const newSchoolId = (fill = (bytes) => globalThis.crypto.getRandomValues(bytes)) => {
  let id = '';
  while (id.length < SCHOOL_ID_LENGTH) {
    const bytes = fill(new Uint8Array(SCHOOL_ID_LENGTH * 2));
    for (const byte of bytes) {
      if (byte >= 252) continue;
      id += ID_ALPHABET[byte % 36];
      if (id.length === SCHOOL_ID_LENGTH) break;
    }
  }
  return `${SCHOOL_ID_PREFIX}${id}`;
};

const textProblem = (value, what, { max, required }) => {
  if (typeof value !== 'string') return `${what} must be text.`;
  if (required && !value) return `${what} is empty.`;
  if (value.length > max) return `${what} is longer than ${max} characters.`;
  if (hasControlCharacter(value)) return `${what} holds a control character.`;
  if (value !== value.trim()) return `${what} starts or ends with a space.`;
  return '';
};

/** Everything wrong with a new school's fields, as sentences; [] when they can be used. Nothing is cleaned. */
export const schoolProblems = (fields) => {
  if (!isRecord(fields)) return ['A school is { district, name, shortName, stateCampusNumber, grades, createdAt, createdBy }.'];
  const problems = [];
  const unknown = Object.keys(fields).filter((name) => !FIELDS.has(name)).sort();
  if (unknown.length) problems.push(`A new school holds only ${[...FIELDS].join(', ')}; not ${unknown.join(', ')}.`);
  const { district, name, shortName = '', stateCampusNumber = '', grades = [], createdAt, createdBy } = fields;
  if (typeof district !== 'string' || !LABEL.test(district) || district.length > LABEL_MAX) {
    problems.push(`district must be one of our own labels: lowercase letters, digits and hyphens, at most ${LABEL_MAX} characters.`);
  }
  for (const problem of [
    textProblem(name, 'The name', { max: SCHOOL_NAME_MAX, required: true }),
    textProblem(shortName, 'The short name', { max: SCHOOL_SHORT_NAME_MAX, required: false }),
    textProblem(stateCampusNumber, 'The state\'s campus number', { max: STATE_CAMPUS_NUMBER_MAX, required: false }),
    textProblem(createdBy, 'createdBy', { max: CREATED_BY_MAX, required: true }),
  ]) if (problem) problems.push(problem);
  if (!Array.isArray(grades)) {
    problems.push('grades must be a list.');
  } else {
    const unknownGrades = grades.filter((grade) => !SCHOOL_GRADE_CODES.includes(grade));
    if (unknownGrades.length) problems.push(`grades must be the rostering standard's codes (${SCHOOL_GRADE_CODES.join(', ')}); ${unknownGrades.length} is not.`);
    if (new Set(grades).size !== grades.length) problems.push('grades lists a grade twice.');
  }
  if (typeof createdAt !== 'string' || !ISO_TIME.test(createdAt) || Number.isNaN(Date.parse(createdAt))) {
    problems.push('createdAt must be a time in UTC, as 2026-12-11T08:00:00.000Z.');
  }
  return problems;
};

/** The new school's record as it would be stored: always active. Refused (SchoolError) when its fields cannot be used. */
export const newSchoolRecord = (fields) => {
  const problems = schoolProblems(fields);
  if (problems.length) throw new SchoolError(problems.join(' '));
  const { district, name, shortName = '', stateCampusNumber = '', grades = [], createdAt, createdBy } = fields;
  return {
    district,
    name,
    shortName,
    stateCampusNumber,
    grades: [...grades],
    status: 'active',
    createdAt,
    createdBy,
  };
};
