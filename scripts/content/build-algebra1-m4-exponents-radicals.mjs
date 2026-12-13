#!/usr/bin/env node
/*
 * ALGEBRA I · MODULE 4 · TOPIC 1 — EXPONENTS, SEQUENCES AND SQUARE ROOTS,
 * REGULAR AND HONORS.
 *
 *   node scripts/content/build-algebra1-m4-exponents-radicals.mjs
 *
 * Writes six teacher-import files in teacher-import-jsons/algebra1-module4/
 * from the lesson modules in scripts/content/algebra1M4ExponentsRadicals/:
 * Properties of Integer Exponents (the district's Lessons 1 and 2, merged;
 * A.11B), Geometric Sequences and Exponential Functions (Lesson 3; A.12D,
 * A.9B, A.9C, A.9D) and Rewriting Square Roots (Lesson 4; A.11A), each as a
 * regular and an Honors assignment, each one 90-minute class period. Edit a
 * lesson module, then run this again: tests/platform/
 * algebra1Module4Lessons.test.mjs fails when a committed file is not exactly
 * what this script writes.
 */
import '../lib/operatorLoadGuard.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lessonText, writeLessonFile } from './lib/lessonKit.mjs';
import { L1_HONORS, L1_REGULAR } from './algebra1M4ExponentsRadicals/l1Exponents.mjs';
import { L3_HONORS, L3_REGULAR } from './algebra1M4ExponentsRadicals/l3GeometricExponential.mjs';
import { L4_HONORS, L4_REGULAR } from './algebra1M4ExponentsRadicals/l4SquareRoots.mjs';

export const ALGEBRA1_M4_LESSONS = Object.freeze([L1_REGULAR, L1_HONORS, L3_REGULAR, L3_HONORS, L4_REGULAR, L4_HONORS]);
/** Each Honors file beside the regular file it extends. */
export const ALGEBRA1_M4_PAIRS = Object.freeze([
  Object.freeze({ regular: L1_REGULAR, honors: L1_HONORS }),
  Object.freeze({ regular: L3_REGULAR, honors: L3_HONORS }),
  Object.freeze({ regular: L4_REGULAR, honors: L4_HONORS }),
]);
export const expectedFileText = (entry) => lessonText(entry.lesson);

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  ALGEBRA1_M4_LESSONS.forEach((entry) => {
    const file = writeLessonFile(entry.file, entry.lesson);
    console.log(`wrote ${path.relative(process.cwd(), file)}`);
  });
}
