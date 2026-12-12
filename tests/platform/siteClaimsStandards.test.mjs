// The numbers and tagging rules the public site states about Texas standards
// and practice (docs/commercial/2026-12-11-site-claims-ledger.md, STANDARDS).
// Each figure the site prints is written once, in PUBLISHED, and recounted here
// from the data files students are served from. If content changes, this fails
// and names the site sentence to update, so no number is promoted that the data
// no longer supports.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ALL_TEXAS_MATH_STANDARDS,
  TEXAS_MATH_COURSES,
  TEXAS_STANDARDS_BY_COURSE,
  TEXAS_STANDARDS_FRAMEWORK,
  TEXAS_VERTICAL_ALIGNMENT,
  getTexasStandard,
} from '../../functions/shared/texasStandards.mjs';
import { effectivePathVariants } from '../../functions/shared/pathQuestionGeneration.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SEEDS = path.join(ROOT, 'functions/seeds/pathQuestionBank');
const COURSES = ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2'];
const seed = (name) => JSON.parse(fs.readFileSync(path.join(SEEDS, `${name}_pathQuestionBank_seed.json`), 'utf8')).documents;

/** What the site prints. Change a number here only together with the site's sentence. */
export const PUBLISHED = Object.freeze({
  expectations: 272,
  // of them, content expectations a student can practise (an active family is tagged to each)
  expectationsWithPractice: 225,
  courseFamilies: 1161,
  // content expectations with practice / content expectations, per course
  coverage: { grade6: [45, 52], grade7: [40, 43], grade8: [43, 45], algebra1: [49, 49], algebra2: [48, 48] },
  // the families a student can be given (active), per CCMR bank
  ccmrActiveFamilies: { digitalSAT: 663, act: 136, tsia2: 200, asvab: 1176 },
});

const PERSONAL_FINANCIAL_LITERACY = /^(6\.14|7\.13|8\.12)[A-Z]$/;

const families = Object.fromEntries(COURSES.map((course) => [course, seed(course)]));
const teksOf = (doc) => doc.alignmentKeys[0].replace(/^texas:/, '');

test('"272 Texas math expectations loaded, Grade 6 to Algebra II": 272 unique codes in five courses', () => {
  const codes = ALL_TEXAS_MATH_STANDARDS.map((standard) => standard.code);
  assert.equal(codes.length, PUBLISHED.expectations);
  assert.equal(new Set(codes).size, codes.length, 'no code counted twice');
  assert.deepEqual(Object.keys(TEXAS_STANDARDS_BY_COURSE), COURSES, 'Grade 6 to Algebra II, and no other course loaded');
  for (const course of COURSES) {
    const declared = TEXAS_STANDARDS_FRAMEWORK.courses[course];
    const loaded = TEXAS_STANDARDS_BY_COURSE[course];
    const process = loaded.filter((standard) => standard.classification === 'process').length;
    const content = declared.contentCount ?? declared.readinessCount + declared.supportingCount;
    assert.deepEqual([process, loaded.length - process], [declared.processCount, content], `${course}: the framework summary matches what is loaded`);
  }
});

test('"1,161 practice question families, each tagged to one TEKS expectation" and "names its TEKS expectation and its depth of knowledge"', () => {
  const ids = new Set();
  let total = 0;
  for (const course of COURSES) {
    for (const doc of families[course]) {
      total += 1;
      ids.add(doc.familyId);
      assert.equal(doc.active, true, `${doc.familyId}: every counted family can be served`);
      assert.equal(doc.alignmentKeys?.length, 1, `${doc.familyId}: exactly one TEKS tag`);
      assert.match(doc.alignmentKeys[0], /^texas:/, `${doc.familyId}: the tag is a TEKS code`);
      const standard = getTexasStandard(teksOf(doc));
      assert.ok(standard, `${doc.familyId}: its TEKS code is a loaded expectation`);
      assert.equal(standard.courseId, course, `${doc.familyId}: tagged to its own course`);
      assert.notEqual(standard.classification, 'process', `${doc.familyId}: tagged to a content expectation`);
      assert.ok([1, 2, 3, 4].includes(doc.dok), `${doc.familyId}: has a depth of knowledge`);
    }
  }
  assert.equal(total, PUBLISHED.courseFamilies);
  assert.equal(ids.size, total, 'no family counted twice');
});

test('"Algebra I 49 of 49, Algebra II 48 of 48, Grade 8 43 of 45, Grade 7 40 of 43, Grade 6 45 of 52 (the gaps are personal financial literacy)"', () => {
  let withPractice = 0;
  for (const course of COURSES) {
    const content = TEXAS_STANDARDS_BY_COURSE[course].filter((standard) => standard.classification !== 'process').map((standard) => standard.code);
    const practised = new Set(families[course].map(teksOf));
    const gaps = content.filter((code) => !practised.has(code));
    assert.deepEqual([content.length - gaps.length, content.length], PUBLISHED.coverage[course], course);
    withPractice += content.length - gaps.length;
    for (const gap of gaps) assert.match(gap, PERSONAL_FINANCIAL_LITERACY, `${course}: ${gap} is a gap that is not personal financial literacy`);
  }
  assert.equal(withPractice, PUBLISHED.expectationsWithPractice, 'the expectations a student can practise, beside the 272 loaded');
});

test('"Algebra I tagged readiness/supporting and by the five STAAR reporting categories"', () => {
  const content = TEXAS_STANDARDS_BY_COURSE.algebra1.filter((standard) => standard.classification !== 'process');
  for (const standard of content) {
    assert.ok(['readiness', 'supporting'].includes(standard.classification), `${standard.code}: readiness or supporting`);
    assert.ok([1, 2, 3, 4, 5].includes(standard.reportingCategory), `${standard.code}: one of the five reporting categories`);
  }
  assert.deepEqual([...new Set(content.map((standard) => standard.reportingCategory))].sort(), [1, 2, 3, 4, 5], 'all five categories are used');
});

test('"all Algebra II practice at depth of knowledge 2 or 3", counting every variant a student can get', () => {
  for (const doc of families.algebra2) {
    assert.ok([2, 3].includes(doc.dok), `${doc.familyId}: family at DOK 2 or 3`);
    for (const variant of effectivePathVariants(doc)) assert.ok([2, 3].includes(variant.dok), `${doc.familyId}: every variant at DOK 2 or 3`);
  }
});

test('"links to the earlier-grade skills it builds on": every Algebra I and Algebra II content expectation, to an earlier course', () => {
  const order = Object.fromEntries(TEXAS_MATH_COURSES.map((course) => [course.id, course.order]));
  for (const course of ['algebra1', 'algebra2']) {
    for (const standard of TEXAS_STANDARDS_BY_COURSE[course].filter((entry) => entry.classification !== 'process')) {
      const prior = TEXAS_VERTICAL_ALIGNMENT[standard.code]?.prior ?? TEXAS_VERTICAL_ALIGNMENT[standard.code];
      const links = Array.isArray(prior) ? prior : [];
      assert.ok(links.length > 0, `${standard.code}: links to at least one earlier skill`);
      for (const code of links) {
        const earlier = getTexasStandard(code);
        assert.ok(earlier, `${standard.code} → ${code}: a loaded expectation`);
        assert.ok(order[earlier.courseId] < order[course], `${standard.code} → ${code}: an earlier course`);
      }
    }
  }
});

test('the CCMR-style practice counts are families a student can be given', () => {
  for (const [bank, published] of Object.entries(PUBLISHED.ccmrActiveFamilies)) {
    const docs = seed(bank);
    assert.equal(new Set(docs.map((doc) => doc.familyId)).size, docs.length, `${bank}: no family counted twice`);
    assert.equal(docs.filter((doc) => doc.active !== false).length, published, `${bank}: active families`);
  }
});
