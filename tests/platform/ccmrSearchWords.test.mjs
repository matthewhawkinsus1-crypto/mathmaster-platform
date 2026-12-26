// College and Career: the search box's example words (polish walk row 480).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { buildStudentPathOptions } from '../../src/platform/path/studentPathOptions.js';
import {
  ASSESSMENT_FRAMEWORKS, getAssessmentRecommendations,
} from '../../src/platform/ccmr/assessmentPathways.js';
import { matchesAssessmentReferenceSearch } from '../../src/platform/ccmr/assessmentStandardReferences.js';

const NOW = Date.parse('2026-10-07T17:00:00Z');
const BUCKETS = ['recommended', 'strengthen', 'available', 'challenge', 'unavailable'];
const itemsFor = (courseId) => {
  const pathOptions = buildStudentPathOptions({ student: {}, assignments: [], courseId, nowValue: NOW });
  return ASSESSMENT_FRAMEWORKS.flatMap((framework) => {
    const answer = getAssessmentRecommendations({ framework, pathOptions });
    return BUCKETS.flatMap((bucket) => answer[bucket]);
  }).filter((item) => item.references?.length);
};
const found = (items, query) => items.filter((item) => matchesAssessmentReferenceSearch(item, query));

test('the examples in the search box find something in every course', () => {
  const hub = readFileSync(new URL('../../src/components/student/CCMRHub.jsx', import.meta.url), 'utf8');
  const [, examples] = hub.match(/placeholder="Try ([^"]+)"/);
  // The line under the box gives an ACT number too: "(like A 601)".
  const [, number] = hub.match(/an ACT standard number \(like ([^)]+)\)/);
  ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2'].forEach((courseId) => {
    const items = itemsFor(courseId);
    [...examples.split(/, or |, | or /), number, `ACT ${number}`].forEach((example) => assert.ok(found(items, example).length > 0, `${courseId}: ${example}`));
  });
});

test('words that do not stand side by side are found, and only where all of them are', () => {
  const items = itemsFor('algebra1');
  ['ACT F 502', 'SAT nonlinear functions', 'TSIA2 Algebraic Reasoning', 'ASVAB MK', 'recursive sequence'].forEach((query) => {
    assert.ok(found(items, query).length > 0, query);
  });
  // A longer word may be the start of one: "function" finds "functions", in any order.
  ['SAT nonlinear function', 'function nonlinear SAT'].forEach((query) => {
    assert.equal(found(items, query).length, found(items, 'SAT nonlinear functions').length, query);
  });
  assert.ok(found(items, 'ASVAB MK').every((item) => item.framework === 'asvab'), 'ASVAB MK is ASVAB only');
  assert.ok(found(items, 'SAT nonlinear functions').every((item) => item.framework === 'digitalSAT'));
  assert.equal(found(items, 'ASVAB F 502').length, 0, 'an ACT number is not an ASVAB one');
  // "AR" is a code, not the start of "area".
  assert.equal(matchesAssessmentReferenceSearch({ skillId: 'teks:X.1A', label: 'Surface area', framework: 'act' }, 'surface ar xyz'), false);
  assert.equal(matchesAssessmentReferenceSearch({ skillId: 'teks:X.1A', label: 'Area of a surface', framework: 'act' }, 'surface ar'), false);
});

test('an ACT number finds the skills that carry that number, and no others', () => {
  const carries = (item, code) => item.references.some((reference) => reference.officialCode === code);
  ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2'].forEach((courseId) => {
    const items = itemsFor(courseId).filter((item) => item.framework === 'act');
    ['F 502', 'AF 502', 'A 502', 'F 602', 'F 201'].forEach((code) => {
      const expected = items.filter((item) => carries(item, code)).map((item) => item.skillId).sort();
      [code, code.replace(' ', ''), `ACT ${code}`, `${code} ACT`, `act ${code.toLowerCase()}`].forEach((query) => {
        assert.deepEqual(found(items, query).map((item) => item.skillId).sort(), expected, `${courseId}: ${query}`);
      });
    });
  });
  assert.ok(itemsFor('algebra1').some((item) => carries(item, 'F 502')) && itemsFor('algebra2').some((item) => carries(item, 'AF 502')), 'both numbers are there to be told apart');
});

test("the Path Simulator's search gives the same examples", () => {
  const placeholderOf = (file, start) => readFileSync(new URL(`../../src/components/${file}`, import.meta.url), 'utf8').match(start)?.[1];
  const student = placeholderOf('student/CCMRHub.jsx', /placeholder="(Try [^"]+)"/);
  assert.ok(student);
  assert.equal(placeholderOf('teacher/PathSimulator.jsx', /setCcmrStandardSearch\(event\.target\.value\)\}\s+placeholder="([^"]+)"/), student);
});
