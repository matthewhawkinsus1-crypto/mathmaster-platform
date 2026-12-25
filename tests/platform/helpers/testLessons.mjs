/*
 * OUR OWN TEST LESSONS (tests/fixtures/lessons): whole lessons written for the
 * tests, read beside the real ones by every test that sweeps the lesson files.
 */
import { readdirSync } from 'node:fs';

export const TEST_LESSONS_DIRECTORY = 'tests/fixtures/lessons';

/** Every test lesson, as repo-relative paths, sorted. */
export const testLessonFiles = () => readdirSync(new URL(`../../../${TEST_LESSONS_DIRECTORY}/`, import.meta.url))
  .filter((name) => name.endsWith('.json')).sort().map((name) => `${TEST_LESSONS_DIRECTORY}/${name}`);
