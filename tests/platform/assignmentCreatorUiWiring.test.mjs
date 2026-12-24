import test from 'node:test';
import assert from 'node:assert/strict';
import { assignmentIntakeSource } from './helpers/intakeSource.mjs';

test('teacher assignment intake exposes guided planning rather than raw schema editing', () => {
  const source = assignmentIntakeSource();
  assert.match(source, /Assignment creator steps/);
  // Steps 1 and 4 have their number in the round badge beside them.
  assert.match(source, /\{stepBadge\(1\)\}[\s\S]{0,400}>Lesson and purpose</);
  assert.match(source, /2\. Sections, student versions, and rigor/);
  assert.match(source, /3\. Supports, Honors, and outputs/);
  assert.match(source, /\{stepBadge\(4\)\}[\s\S]{0,400}>Review the AI result in MathMaster</);
  assert.match(source, /Build Assignment in MathMaster/);
  assert.match(source, /Copy Complete AI Build Request/);
  assert.match(source, /Paste AI Assignment/);
  assert.match(source, /Upload Assignment File/);
  assert.match(source, /Copy technical authoring contract/);
  assert.doesNotMatch(source, /NO CODE REQUIRED/, 'a teacher is not told about code at all');
  assert.doesNotMatch(source, /Paste V5 JSON from Clipboard|Upload V5 JSON/);
  assert.match(source, /What are students learning or practicing/);
  assert.match(source, /Printable student worksheet PDF/);
  assert.match(source, /Teacher copy PDF with answers\/available solutions/);
  assert.match(source, /Compact answer-key PDF/);
  assert.match(source, /Separate 1–2 page lesson-notes PDF/);
  assert.match(source, /Rigor emphasis/);
  assert.match(source, /Same task, different numbers/);
  assert.match(source, /Adaptive within the standard/);
  assert.match(source, /Student support plans · automatic/);
  assert.match(source, /IEP\/504\/EB access supports/);
  assert.match(source, /Honors \+ CCMR/);
  assert.match(source, /Copy Complete AI Build Request/);
  assert.doesNotMatch(source, /textarea[^>]+rawJson|Edit raw JSON/i);
});

test('all canonical V5 section roles are available to the creator', () => {
  const source = assignmentIntakeSource();
  assert.match(source, /warmup.*classwork.*practice.*dol.*quiz.*test/);
});

console.log('assignmentCreatorUiWiring.test.mjs: all assertions passed');
