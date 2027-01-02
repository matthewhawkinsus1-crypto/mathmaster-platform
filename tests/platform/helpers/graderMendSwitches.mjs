/*
 * THE GRADERS WITH A MEND'S SWITCH TURNED ON (the grader mass test's mends).
 *
 * A mend that changes a verdict students get today ships behind a switch
 * that is off. Its tests must grade with the switch on, in every grader, so
 * this loads the graders in a process of its own with a load hook that turns
 * the named switches on: the one line `export const NAME = false;` becomes
 * `= true`, and nothing else is rewritten.
 *
 *   node tests/platform/helpers/graderMendSwitches.mjs --on NAME[,NAME] [--single | --assignment] -
 *
 * reads rows as JSON on stdin and prints what lookAlikeFoldVerdicts.mjs's
 * verdictsFor (or singleVerdictsFor, or assignmentVerdictsFor) gives for
 * them: { switches: { NAME: true }, verdicts }. With --path-tool the rows are
 * [question, raw] and each verdict is what a My Math Path tool question's
 * own grader gives (pathToolContracts.mjs): true, false, or the reason it was
 * rejected. A switch that no loaded
 * module declares is an error, so a renamed switch cannot pass silently.
 *
 * withSwitchesOn(names, rows, mode) runs it from a test.
 */
import { execFileSync } from 'node:child_process';
import { register } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const hook = (names) => `
const names = ${JSON.stringify(names)};
export async function load(url, context, nextLoad) {
  const result = await nextLoad(url, context);
  if (!url.includes('/functions/shared/') || result.format !== 'module') return result;
  let source = String(result.source);
  for (const name of names) {
    const off = 'export const ' + name + ' = false;';
    if (source.includes(off)) {
      source = source.replace(off, 'export const ' + name + ' = true;');
      globalThis.process?.emit?.('grader-mend-switch', name);
    }
  }
  return { ...result, source };
}`;

const readStdin = async () => {
  let text = '';
  for await (const chunk of process.stdin) text += chunk;
  return text;
};

/** { switches, verdicts } for the rows, graded in a process of its own with the named switches on. */
export const withSwitchesOn = (names, rows, mode = []) => JSON.parse(execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--on', names.join(','), ...mode, '-'], {
  input: JSON.stringify(rows), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
}));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const names = process.argv[process.argv.indexOf('--on') + 1].split(',').filter(Boolean);
  register(`data:text/javascript,${encodeURIComponent(hook(names))}`);
  const { assignmentVerdictsFor, singleVerdictsFor, verdictsFor } = await import('./lookAlikeFoldVerdicts.mjs');
  const rows = JSON.parse(await readStdin());
  const pathToolVerdictsFor = async (list) => {
    const { buildPrivateToolGrading, gradePathResponse } = await import('../../../functions/shared/pathToolContracts.mjs');
    return { verdicts: list.map(([question, raw]) => {
      const result = gradePathResponse({ privateGrading: buildPrivateToolGrading(question), raw });
      return result.rejected ? result.reason : result.isCorrect === true;
    }) };
  };
  const run = process.argv.includes('--path-tool') ? pathToolVerdictsFor : process.argv.includes('--assignment') ? assignmentVerdictsFor : process.argv.includes('--single') ? singleVerdictsFor : verdictsFor;
  const { verdicts } = await run(rows);
  // Read back from the modules themselves: each named switch is on where it is declared.
  const declared = {};
  for (const file of ['typedEntryGuard.mjs', 'answerEquivalence.mjs', 'answerUtils.mjs', 'pathToolContracts.mjs']) {
    const module = await import(`../../../functions/shared/${file}`);
    for (const name of names) if (name in module) declared[name] = module[name];
  }
  const missing = names.filter((name) => declared[name] !== true);
  if (missing.length) throw new Error(`no loaded grader module declares the switch ${missing.join(', ')} as "export const NAME = false;"`);
  process.stdout.write(JSON.stringify({ switches: declared, verdicts }));
}
