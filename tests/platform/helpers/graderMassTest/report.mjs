/*
 * THE GRADER MASS TEST'S FINDINGS, AS A TABLE PEOPLE CAN RULE ON.
 *
 * One row per cause: what kind of finding, which grader, the kind of key,
 * the class of spelling, what each grader said, how often, and one example
 * (the question's id, the key, what was typed). Then the 'open' classes
 * (a rule, not a fact): how many boxes each set of verdicts covers.
 *
 * Pure.
 */
const cell = (value) => String(value ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const code = (value) => `\`${cell(value).replace(/`/g, "'") || ' '}\``;
const TITLES = {
  'right-marked-wrong': 'A right answer marked wrong',
  'right-held': 'A right answer the box will not take',
  'wrong-marked-right': 'A wrong answer marked right',
  'graders-differ': 'Two graders give one answer two verdicts',
  'open-graders-differ': 'Two graders differ on a spelling whose verdict is a rule',
  'held-and-would-be-right': 'The box holds an entry the server would mark right if an older tab sent it',
  'routes-differ': 'The same field as a lesson box and as a My Math Path box: two verdicts (two products, listed only)',
  threw: 'A grader threw',
};

export const findingsMarkdown = (result) => {
  const lines = ['# Grader mass test: findings', ''];
  const { counts } = result;
  lines.push(`${counts.boxes} boxes, ${counts.variants} variants (${counts.byExpect.right} right, ${counts.byExpect.wrong} wrong, ${counts.byExpect.open} open), ${counts.graderCalls} verdicts. ${counts.dropped} variants were dropped because the independent reading did not confirm them.`, '');
  lines.push('## Time', '', '| Grader | Verdicts | Mean ms | Slowest ms |', '| --- | --- | --- | --- |');
  for (const [name, slot] of Object.entries(result.timing)) lines.push(`| ${name} | ${slot.calls} | ${slot.meanMs} | ${slot.slowestMs} |`);
  lines.push('');
  for (const type of Object.keys(TITLES)) {
    const causes = result.causes.filter((cause) => cause.type === type);
    if (!causes.length) continue;
    lines.push(`## ${TITLES[type]}`, '', '| Count | Questions | Grader | Key kind | Spelling class | Verdicts | Example: question | Key | Typed |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const cause of causes) {
      const example = cause.examples[0] || {};
      lines.push(`| ${cause.count} | ${cause.questions} | ${cell(cause.grader)} | ${cell(cause.kind)} | ${cell(cause.cls)} | ${cell(cause.vector)} | ${cell(example.id)} | ${code(example.key)} | ${code(example.input)} |`);
    }
    lines.push('');
  }
  lines.push('## Spellings whose verdict is a rule: what each grader says today', '', '| Corpus | Key kind | Spelling class | Boxes | Verdicts (boxes) | Example key | Typed |', '| --- | --- | --- | --- | --- | --- | --- |');
  for (const slot of result.open) {
    const vectors = Object.entries(slot.byVector).sort((a, b) => b[1] - a[1]).map(([vector, count]) => `${vector} (${count})`).join('; ');
    lines.push(`| ${slot.corpus} | ${slot.kind} | ${cell(slot.cls)} | ${slot.total} | ${cell(vectors)} | ${code(slot.example?.key)} | ${code(slot.example?.input)} |`);
  }
  lines.push('');
  return lines.join('\n');
};
