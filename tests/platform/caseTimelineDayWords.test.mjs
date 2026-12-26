// A CLOSED DAY ON THE CASE REVIEW TIMELINE SAYS WHAT HAPPENED ON IT (polish row 659).
//
// Over twenty days every day is closed, and a closed bar said only the date and "1 event". The bar now carries the
// day's first event in its own words, and how many more there are. Seen in a browser with twenty-five made-up days
// by tests/browser/caseTimelineClosedDays.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dayInFewWords } from '../../src/components/teacher/caseReview/timelineDayWords.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

test('one event: the bar says that event, in the words its own row uses', () => {
  assert.equal(dayInFewWords([{ label: 'Lesson 4.2 Practice: 8 of 10' }]), 'Lesson 4.2 Practice: 8 of 10');
});

test('more than one: the first event, and how many more', () => {
  assert.equal(dayInFewWords([{ label: 'Lesson assigned' }, { label: 'Family contacted' }, { label: 'Warm-Up: 3 of 4' }]), 'Lesson assigned, and 2 more');
  assert.equal(dayInFewWords([{ label: 'Lesson assigned' }, { label: 'Family contacted' }]), 'Lesson assigned, and 1 more');
});

test('the count is of the day\'s events, whether or not each has words', () => {
  assert.equal(dayInFewWords([{ label: '' }, { label: 'Family contacted' }, {}]), 'Family contacted, and 2 more');
});

test('a day with no words adds nothing, and never "undefined"', () => {
  assert.equal(dayInFewWords([{}, { label: '  ' }]), '');
  assert.equal(dayInFewWords([]), '');
  assert.equal(dayInFewWords(), '');
});

test('the Timeline puts those words on each day\'s bar, after the count', () => {
  const tab = read('src/components/teacher/caseReview/CaseTimelineTab.jsx');
  assert.match(tab, /event\{dayEntries\.length === 1 \? '' : 's'\}<\/span>\{dayInFewWords\(dayEntries\) && <span className="cr-note cr-day-words">: \{dayInFewWords\(dayEntries\)\}<\/span>\}<\/summary>/, 'and a day with no words keeps its bar as it was: no colon with nothing after it');
  assert.match(tab, /open=\{expandAll \|\| days\.length <= OPEN_DAYS_LIMIT \|\| undefined\}/, 'which days are open is as it was');
});

test('an open day does not say it twice: the words show on a closed bar only', () => {
  assert.match(read('src/components/teacher/caseReview/caseReview.css'), /^details\[open\] > summary \.cr-day-words \{ display: none; \}$/m);
});
