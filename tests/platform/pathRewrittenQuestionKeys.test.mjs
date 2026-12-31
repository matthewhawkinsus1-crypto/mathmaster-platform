/*
 * The eight Grade 7 and 8 questions rewritten to fit their standard. The right
 * answer is worked out here from the finished question as a student sees it, its
 * prompt and its table, never from the generator that also wrote the key. Then
 * the server's own grader has to take that answer and refuse the others.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { effectivePathVariants, generatePathInstanceWithRetries } from '../../functions/shared/pathQuestionGeneration.mjs';
import { issueAsServed } from '../../scripts/lib/pathBankAnswerSweep.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const DIR = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
const documents = new Map(['grade7', 'grade8'].flatMap((grade) => JSON.parse(
  fs.readFileSync(new URL(`${grade}_pathQuestionBank_seed.json`, DIR), 'utf8'),
).documents.map((document) => [document.id, document])));

const numbers = (text) => (String(text).match(/\d+/g) || []).map(Number);
/** A table's one row with a gap, and a row with both numbers. */
const readTable = (question) => {
  const cells = question.stimulus.table.rows.map((row) => row.slice(-2).map((cell) => (/^\d+/.test(String(cell).trim()) ? Number.parseFloat(cell) : null)));
  return { whole: cells.filter((row) => !row.includes(null)), gap: cells.find((row) => row.includes(null)) };
};

/** id -> the finished question's right answer and wrong ones. A choice is named by its label. */
const WORKED = {
  'mm_gen_7_7_10A_reverse-total': (question) => {
    const [add, factor, less, total] = numbers(question.prompt);
    assert.equal(add, less);
    return { right: `${factor}x=${total + add}`, wrong: [`${factor}x=${total - add}`, `${factor}x=${total}`, `${factor + 1}x=${total + add}`] };
  },
  'mm_gen_8_8_3B_coordinate-image': (question) => {
    const [factor, side, angle] = numbers(question.prompt);
    return { choice: (label) => { const seen = numbers(label); return seen[0] === side * factor && seen[1] === angle; } };
  },
  'mm_gen_8_8_3B_table-coordinate': (question) => {
    const { whole: [[before, after]], gap } = readTable(question);
    const missing = gap[0] * (after / before);
    return { right: missing, wrong: [missing + 1, gap[0] + after - before, gap[0]] };
  },
  'mm_gen_8_8_3B_reverse-factor': (question) => {
    const [before, after] = numbers(question.prompt);
    return { right: after / before, wrong: [after - before, before / after, after * before] };
  },
  'mm_gen_8_8_10A_translate-point': (question) => {
    const [length, right, up] = numbers(question.prompt);
    return { right: length, wrong: [length + right, length + up, right + up] };
  },
  'mm_gen_8_8_10A_rotation-table': (question) => {
    const { gap } = readTable(question);
    return { right: gap[0], wrong: [180 - gap[0], gap[0] + 180, gap[0] + 1] };
  },
  'mm_gen_8_8_10A_reverse-translation': () => ({ choice: (label) => /reflection/i.test(label) }),
  'mm_gen_8_8_11A_trend-predict': (question) => {
    const [across, up] = numbers(question.prompt);
    return { choice: (label) => { const seen = numbers(label); return seen[0] === across && seen[1] === up; } };
  },
};

for (const [id, work] of Object.entries(WORKED)) {
  test(`${id}: the key is the answer its own numbers give`, async () => {
    const template = effectivePathVariants(documents.get(id))[0].template;
    for (let draw = 0; draw < 25; draw += 1) {
      const { question } = generatePathInstanceWithRetries(template, `rewritten|${id}|${draw}`, 4);
      // eslint-disable-next-line no-await-in-loop
      const { stored, served } = await issueAsServed(question);
      const [field] = question.responseFields;
      const mark = async (answer) => (await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [field.id]: String(answer) } })).isCorrect === true;
      const { right, wrong, choice } = work(question);
      /* eslint-disable no-await-in-loop */
      if (choice) {
        const offered = served.responseFields[0].choices?.length ? served.responseFields[0].choices : served.choices;
        assert.equal(offered.filter((row) => choice(row.label)).length, 1, `${id}: ${question.prompt}`);
        for (const row of offered) assert.equal(await mark(row.id), choice(row.label), `${id}: ${row.label} | ${question.prompt}`);
      } else {
        assert.equal(await mark(right), true, `${id}: ${right} | ${question.prompt}`);
        for (const answer of wrong.filter((value) => value !== right)) assert.equal(await mark(answer), false, `${id}: ${answer} | ${question.prompt}`);
      }
      /* eslint-enable no-await-in-loop */
    }
  });
}
