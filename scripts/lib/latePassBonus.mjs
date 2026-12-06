/*
 * The arguments and printing of scripts/pay-late-pass-bonus.mjs. What is
 * paid, and how, is functions/shared/latePassBonus.mjs.
 */
import { LATE_PASS_GRANT_DEFAULTS } from '../../functions/shared/latePass.mjs';

export const BONUS_USAGE = `Usage:
  node scripts/pay-late-pass-bonus.mjs --project <id> [--campaign <id>] [--execute] [--yes] [--report <path>]

  --project <id>     Firebase project (required; there is no default)
  --campaign <id>    the grant whose unused passes are paid (default ${LATE_PASS_GRANT_DEFAULTS.campaign})
  --execute          pay (default: a dry run that reads and prints counts only)
  --yes              skip the typed project id; refused unless FIRESTORE_EMULATOR_HOST is set
  --report <path>    where to write the JSON report (default release-reports/)

Each unused pass of the campaign pays 25 Class Points once, and only after the
pass has ended (Fri Dec 18, 2026, 11:59 pm America/Chicago for ${LATE_PASS_GRANT_DEFAULTS.campaign}).`;

export const parseBonusArgs = (argv = [], env = process.env) => {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith('--')) throw new Error(`Unexpected argument ${arg}. See --help.`);
    const name = arg.slice(2);
    if (['execute', 'yes', 'help'].includes(name)) options[name] = true;
    else if (['project', 'campaign', 'report'].includes(name)) {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) throw new Error(`--${name} needs a value.`);
      options[name] = value;
      index += 1;
    } else throw new Error(`Unknown option --${name}. See --help.`);
  }
  if (options.help) return { help: true };
  if (!options.project) throw new Error('--project <id> is required. Nothing has been read.');
  const campaign = String(options.campaign ?? LATE_PASS_GRANT_DEFAULTS.campaign).trim();
  if (!/^[a-z0-9][a-z0-9-]{2,60}$/.test(campaign)) throw new Error('--campaign is 3 to 61 lowercase letters, digits and dashes.');
  if (options.yes && !options.execute) throw new Error('--yes only makes sense with --execute.');
  if (options.yes && !env.FIRESTORE_EMULATOR_HOST) {
    throw new Error('refusing --yes: it skips the typed project id, which is allowed only against the Firestore emulator (FIRESTORE_EMULATOR_HOST). Against a real project, type the id.');
  }
  return {
    help: false,
    project: options.project,
    campaign,
    execute: Boolean(options.execute),
    yes: Boolean(options.yes),
    reportPath: options.report || null,
  };
};

/** How many students get 1, 2, 3 or 4 passes' worth: `{ '4': 12, '3': 5 }`. */
export const studentsByPassCount = (byStudent = {}) => {
  const out = {};
  Object.values(byStudent || {}).forEach((student) => {
    const key = String(student?.passes || 0);
    out[key] = (out[key] || 0) + 1;
  });
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => Number(b) - Number(a)));
};
