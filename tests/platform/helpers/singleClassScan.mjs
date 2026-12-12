// THE SINGLE-CLASS SHAPE, MEASURED (docs/plans/2026-12-10-memberships-as-records-design.md,
// "The smallest first step").
//
// Today a student's record names one class (`classId`), that class's period
// (`classPeriod`) and that class's teacher (`assignedTeacherEmail`). A roster
// feed sends enrolments: a student in several classes, a class with several
// teachers. The design keeps the three fields as the student's PRIMARY class
// and adds lists beside them; until readers have moved, new code must not add
// to the places that read the single fields. This module finds those places;
// tests/platform/singleClassGuard.test.mjs pins how many there are.
//
// Two measures:
//
//   singleClassFieldFiles()   program files under src/ and functions/ whose code
//                             (comments left out) names `assignedTeacherEmail`
//                             or `classPeriod`. `classId` is not measured by
//                             name: it is also the id of every class record and
//                             a field copied onto many other records.
//   gradesQueriesByClass()    queries of the student records (the `grades`
//                             collection) filtered by `classId`, `classPeriod`
//                             or `assignedTeacherEmail`, per file.
//
// Comments are not code: both measures read executableSource(source) (the
// shared helper of tests/platform/helpers/sourceContract.mjs).

import { readFileSync, readdirSync } from 'node:fs';
import { executableSource } from './sourceContract.mjs';

const ROOT = new URL('../../../', import.meta.url);

/** The roots read: the program that runs for a district, in the browser and on the server. */
export const SINGLE_CLASS_SCANNED_ROOTS = Object.freeze(['src', 'functions']);

const PROGRAM_FILE = /\.(?:js|mjs|cjs|jsx)$/;

/** The two fields whose names are measured. */
export const SINGLE_CLASS_FIELDS = Object.freeze(['assignedTeacherEmail', 'classPeriod']);

/** The three fields a grades query may not newly filter by. */
export const SINGLE_CLASS_QUERY_FIELDS = Object.freeze(['classId', 'classPeriod', 'assignedTeacherEmail']);

const walk = (dir) => readdirSync(new URL(`${dir}/`, ROOT), { withFileTypes: true }).flatMap((entry) => {
  if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
  const path = `${dir}/${entry.name}`;
  if (entry.isDirectory()) return walk(path);
  return PROGRAM_FILE.test(entry.name) ? [path] : [];
});

/** Every program file the measures read, sorted. */
export const singleClassProgramFiles = ({ roots = SINGLE_CLASS_SCANNED_ROOTS } = {}) => roots.flatMap((root) => walk(root)).sort();

const texts = new Map();
const codeOf = (path) => {
  if (!texts.has(path)) texts.set(path, executableSource(readFileSync(new URL(path, ROOT), 'utf8')));
  return texts.get(path);
};

const FIELD_NAME = new RegExp(`(?<![A-Za-z0-9_$])(?:${SINGLE_CLASS_FIELDS.join('|')})(?![A-Za-z0-9_$])`);

/** Whether a piece of code names `assignedTeacherEmail` or `classPeriod` as a whole word. */
export const namesSingleClassField = (code) => FIELD_NAME.test(executableSource(code));

// collection("grades") or collection(db, 'grades'), then any number of other
// where(...) calls, then where('<field>' — chained with "." (the Admin SDK) or
// handed on with "," (the browser's query(collection(...), where(...))).
const ARGS = String.raw`(?:[^()]|\((?:[^()]|\([^()]*\))*\))*`;
const GRADES_QUERY = new RegExp(
  String.raw`collection\(\s*(?:[A-Za-z_$][\w$]*\s*,\s*)?['"\`]grades['"\`]\s*\)`
  + String.raw`(?:\s*[.,]\s*where\(${ARGS}\))*?`
  + String.raw`\s*[.,]\s*where\(\s*['"\`](?:${SINGLE_CLASS_QUERY_FIELDS.join('|')})['"\`]`,
  'g',
);

/** How many queries of the grades collection a piece of code filters by one of the three fields. */
export const countGradesQueriesByClass = (code) => [...executableSource(code).matchAll(GRADES_QUERY)].length;

/** The program files that name `assignedTeacherEmail` or `classPeriod`, sorted. */
export const singleClassFieldFiles = (options) => singleClassProgramFiles(options).filter((path) => FIELD_NAME.test(codeOf(path)));

/** { [path]: count } of grades queries filtered by one of the three fields. */
export const gradesQueriesByClass = (options) => {
  const counts = {};
  singleClassProgramFiles(options).forEach((path) => {
    const count = [...codeOf(path).matchAll(GRADES_QUERY)].length;
    if (count) counts[path] = count;
  });
  return counts;
};
