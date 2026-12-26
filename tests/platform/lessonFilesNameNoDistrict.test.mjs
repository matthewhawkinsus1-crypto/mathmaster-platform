/*
 * NO LESSON FILE NAMES A REAL DISTRICT OR SCHOOL (integrator, 2026-12-22).
 *
 * The repository is public, and a lesson can be shown to any district. Two
 * lessons named the first district: one in a story students read, both in
 * their notes. The names come from the platform's own district record, so this
 * page holds none.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const walk = (directory) => readdirSync(directory).flatMap((name) => {
  const full = path.join(directory, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});
// The lessons and their pages, what builds them, and every question bank.
const PLACES = ['teacher-import-jsons', 'docs/assignments', 'scripts/content', 'seed', 'drafts', 'functions/seeds'];
const files = [
  ...PLACES.flatMap((place) => walk(path.join(ROOT, place))),
  ...readdirSync(ROOT).filter((name) => /^SAMPLE_.*\.json$/.test(name)).map((name) => path.join(ROOT, name)),
].filter((file) => /\.(?:json|md|mjs|js|py)$/.test(file));

const { shortName } = DISTRICT_PROFILE_DATA[CURRENT_DISTRICT_ID];
const escaped = shortName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const OUR_DISTRICT = new RegExp(escaped, 'i');
// Any district or school by its full name: "Oak Hill ISD", "Lincoln High School".
const NAMED = /\b[A-Z][a-z]+(?: [A-Z][a-z]+)* (?:C?ISD|Independent School District|(?:High|Middle|Elementary) School)\b/;

test('no lesson, lesson page, lesson builder or question bank names a real district or school', () => {
  assert.ok(files.length > 100, `${files.length} files read`);
  assert.ok(shortName.length > 3);
  const found = files.flatMap((file) => {
    const text = readFileSync(file, 'utf8');
    return [OUR_DISTRICT, NAMED].map((pattern) => pattern.exec(text)?.[0]).filter(Boolean).map((name) => `${path.relative(ROOT, file)}: ${name}`);
  });
  assert.deepEqual(found, []);
});

test('the check can fail: it sees a district and a school by name', () => {
  assert.match(`the ${shortName} team`, OUR_DISTRICT);
  assert.match('students at Oak Hill ISD', NAMED);
  assert.match('Lincoln High School sells tickets', NAMED);
  assert.doesNotMatch('A high school sells tickets for its games.', NAMED);
});
