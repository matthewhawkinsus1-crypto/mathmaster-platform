// What the readiness clean-up and its undo ask of the command line before anything is written.

import fs from 'node:fs';

import { outputPlaceProblem } from './districtDataCli.mjs';

export const WRITE_FLAGS = Object.freeze(['--execute', '--i-understand-this-writes', '--during-closing']);
export const WRITE_VALUES = Object.freeze(['--confirm-project', '--count', '--plan', '--operator', '--out']);

/** Every reason the flags that write are not right. Without --execute, none of them may be given. */
export const writeFlagProblems = (args, { project }) => {
  const value = (name) => args.values[name];
  const problems = [];
  if (!args.flags.has('--execute')) {
    const given = [...WRITE_FLAGS.filter((name) => args.flags.has(name)), ...WRITE_VALUES.filter((name) => value(name) !== undefined)];
    return given.length ? [`${given.join(', ')}: only with --execute. Without it this is a dry run, which changes nothing.`] : [];
  }
  if (value('--confirm-project') !== project) problems.push('--confirm-project must repeat --project exactly.');
  if (!/^\d+$/.test(value('--count') ?? '')) problems.push('--count <n> is needed: the number the dry run printed, typed back.');
  if (!/^[0-9a-f]{16}$/.test(value('--plan') ?? '')) problems.push('--plan <code> is needed: the code the dry run printed, typed back.');
  if (!(value('--operator') ?? '').trim()) problems.push('--operator "<your full name>" is needed.');
  if (!args.flags.has('--i-understand-this-writes')) problems.push('--i-understand-this-writes is needed, typed out.');
  const out = value('--out');
  if (!out) problems.push('--out <new-directory> is needed: the file that can undo this is written there.');
  else if (outputPlaceProblem(out)) problems.push(outputPlaceProblem(out));
  else if (fs.existsSync(out)) problems.push(`--out ${out} is there already: give a new directory.`);
  return problems;
};

/** Why what was typed back is not what the dry run says now, or ''. */
export const typedBackProblem = (args, { count, code }) => {
  if (Number(args.values['--count']) !== count) return `--count ${args.values['--count']} is not the dry run's count now (${count}). Run the dry run again and read it.`;
  if (args.values['--plan'] !== code) return 'The records are not the ones the dry run listed (--plan does not match). Run the dry run again and read it.';
  return '';
};
