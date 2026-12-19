/*
 * CF3 (docs/plans/2026-12-18-five-classroom-faults.md, fault 5): a week's
 * Classroom topic is "Week of Nov 16 – 20", and a course that already has the
 * same week under its old name ("Week of Nov 16") files into that topic
 * rather than getting a second one. The browser names the topic; the
 * server's ensureTopic finds it or creates it; both read
 * functions/shared/classroomWeekTopic.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import {
  classroomTopicMatching,
  classroomTopicWeekKey,
  schoolWeekTopicName,
} from '../../functions/shared/classroomWeekTopic.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireFromFunctions = createRequire(path.join(root, 'functions/index.js'));

test('the name is the school week in the zone given, Monday to Friday', () => {
  assert.equal(schoolWeekTopicName('2026-11-18T15:00:00Z', 'America/Chicago'), 'Week of Nov 16 – 20');
  assert.equal(schoolWeekTopicName('2026-11-23T05:30:00Z', 'America/Chicago'), 'Week of Nov 16 – 20', 'Sunday 11:30 pm in Chicago');
  assert.equal(schoolWeekTopicName('2026-11-23T05:30:00Z', 'UTC'), 'Week of Nov 23 – 27', 'Monday in UTC');
  assert.equal(schoolWeekTopicName('2026-12-01T15:00:00Z', 'America/Chicago'), 'Week of Nov 30 – Dec 4');
  assert.equal(schoolWeekTopicName('2026-12-30T15:00:00Z', 'America/Chicago'), 'Week of Dec 28 – Jan 1');
  assert.equal(schoolWeekTopicName('not a date', 'America/Chicago'), '');
});

test('the same week under either name, with or without its module, is one key; other names are themselves', () => {
  const same = ['Week of Nov 16', 'Week of Nov 16 – 20', ' week of nov 16 – 20 ', 'WEEK OF NOV 16'];
  assert.deepEqual(new Set(same.map(classroomTopicWeekKey)), new Set(['week of nov 16']));
  assert.equal(classroomTopicWeekKey('Week of Nov 30 – Dec 4'), 'week of nov 30');
  assert.equal(classroomTopicWeekKey('Week of Nov 16 • Module 2 • Topic 2'), classroomTopicWeekKey('Week of Nov 16 – 20 • Module 2 • Topic 2'));
  assert.notEqual(classroomTopicWeekKey('Week of Nov 16 • Module 2'), classroomTopicWeekKey('Week of Nov 16 • Module 3'));
  assert.notEqual(classroomTopicWeekKey('Week of Nov 16'), classroomTopicWeekKey('Week of Nov 16 • Module 2'));
  assert.notEqual(classroomTopicWeekKey('Week of Nov 16'), classroomTopicWeekKey('Week of Nov 23'));
  assert.equal(classroomTopicWeekKey('Module 2 • Topic 2'), 'module 2 • topic 2');
  assert.equal(classroomTopicWeekKey('Week of Nov 16 review'), 'week of nov 16 review', 'a hand-made name is not a week name');
});

test('the exact name wins; the old spelling is used only when no topic has the exact name; no match is null', () => {
  const old = { topicId: 'old', name: 'Week of Nov 16' };
  const current = { topicId: 'new', name: 'Week of Nov 16 – 20' };
  const module = { topicId: 'module', name: 'Module 2 • Topic 2' };
  const oldWithModule = { topicId: 'old-module', name: 'Week of Nov 16 • Module 2 • Topic 2' };
  assert.equal(classroomTopicMatching([module, old], 'Week of Nov 16 – 20'), old, 'the old name is the same week: no second topic');
  assert.equal(classroomTopicMatching([old, current], 'Week of Nov 16 – 20'), current, 'the exact name first');
  assert.equal(classroomTopicMatching([current], 'Week of Nov 16'), current, 'either way round');
  assert.equal(classroomTopicMatching([old, oldWithModule], 'Week of Nov 16 – 20 • Module 2 • Topic 2'), oldWithModule);
  assert.equal(classroomTopicMatching([oldWithModule], 'Week of Nov 16 – 20'), null, 'a week with a module is not the week alone');
  assert.equal(classroomTopicMatching([old], 'Week of Nov 23 – 27'), null, 'another week: a new topic');
  assert.equal(classroomTopicMatching([module], ' module 2 • TOPIC 2 '), module, 'a module name matches as before: case and space ignored');
  assert.equal(classroomTopicMatching([module], 'Module 2'), null);
  assert.equal(classroomTopicMatching([old], ''), null);
  assert.equal(classroomTopicMatching(undefined, 'Week of Nov 16 – 20'), null);
});

const fakeClassroom = (names) => {
  const created = [];
  const topic = names.map((name, index) => ({ topicId: `t${index}`, name }));
  return {
    created,
    courses: {
      topics: {
        list: async () => ({ data: { topic } }),
        create: async ({ requestBody }) => { created.push(requestBody.name); return { data: { topicId: 'created', name: requestBody.name } }; },
      },
    },
  };
};

test("the server's ensureTopic files a week's post into the week's old-name topic, and creates only what is missing", async () => {
  const { ensureTopic } = requireFromFunctions('./lib/classroom.js');
  const withOld = fakeClassroom(['Module 2 • Topic 2', 'Week of Nov 16']);
  assert.deepEqual(await ensureTopic(withOld, 'course', 'Week of Nov 16 – 20'), { topicId: 't1', name: 'Week of Nov 16' });
  assert.deepEqual(withOld.created, [], 'no second topic for the same week');

  const nextWeek = fakeClassroom(['Week of Nov 16']);
  assert.equal((await ensureTopic(nextWeek, 'course', 'Week of Nov 23 – 27')).topicId, 'created');
  assert.deepEqual(nextWeek.created, ['Week of Nov 23 – 27']);

  const modules = fakeClassroom(['Module 2 • Topic 2']);
  assert.equal((await ensureTopic(modules, 'course', 'module 2 • topic 2')).topicId, 't0', 'module topics: exactly as before');
  assert.equal((await ensureTopic(modules, 'course', 'Module 3')).topicId, 'created');
  assert.equal(await ensureTopic(modules, 'course', '  '), null);
});
