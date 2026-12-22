/*
 * The arguments and printing of scripts/pay-late-pass-bonus.mjs. What is
 * paid, and how, is functions/shared/latePassBonus.mjs.
 */
import { LATE_PASS_GRANT_DEFAULTS } from '../../functions/shared/latePass.mjs';
import { districtProfileOf, districtTenancy } from '../../functions/shared/districtTenancy.mjs';

export const BONUS_USAGE = `Usage:
  node scripts/pay-late-pass-bonus.mjs --project <id> [--district <id>] [--campaign <id>] [--execute] [--yes] [--report <path>]

  --project <id>     Firebase project (required; there is no default)
  --district <id>    the district the run is for: its students only are paid, and each credit carries it.
                     Left out, the run is the current district's, as before, until the release that makes every
                     account carry its district (claimRequired) is on; from then it is needed, typed out.
  --campaign <id>    the grant whose unused passes are paid (default ${LATE_PASS_GRANT_DEFAULTS.campaign})
  --execute          pay (default: a dry run that reads and prints counts only)
  --yes              skip the typed project id; refused unless FIRESTORE_EMULATOR_HOST is set
  --report <path>    where to write the JSON report (default release-reports/)

Each unused pass of the campaign pays 25 Class Points once, and only after the
pass has ended (Fri Dec 18, 2026, 11:59 pm America/Chicago for ${LATE_PASS_GRANT_DEFAULTS.campaign}).`;

/**
 * Start the run (R5-PRE4). For the district named: inside that district's pass (withEachDistrict,
 * functions/lib/districtRequest.js), as the scheduled jobs' are, so every write the run makes is stamped as that
 * district's. For none: as before, and the helper is not loaded.
 */
export const startBonusRun = ({ district = null, loadWithEachDistrict }, run) => (district
  ? loadWithEachDistrict()('pay-late-pass-bonus', async () => [district], () => run())()
  : run());

export const parseBonusArgs = (argv = [], env = process.env, switches = districtTenancy()) => {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith('--')) throw new Error(`Unexpected argument ${arg}. See --help.`);
    const name = arg.slice(2);
    if (['execute', 'yes', 'help'].includes(name)) options[name] = true;
    else if (['project', 'district', 'campaign', 'report'].includes(name)) {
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
  // The district the run is for (R5-PRE4). Named: one the program has, or refused. Not named: as before, until
  // claimRequired is on; from then a run for no district would be refused at each payment (the stamp of a writer
  // handed no caller), so it is refused here, before anything is read.
  let district = null;
  if (options.district !== undefined) {
    try {
      district = districtProfileOf(String(options.district).trim()).id;
    } catch {
      throw new Error(`--district ${options.district} is not a district the program has. Nothing has been read.`);
    }
  } else if (switches?.claimRequired) {
    throw new Error('--district <id> is required now that every account carries its district (claimRequired is on): a run for no district pays nothing. Nothing has been read.');
  }
  if (options.yes && !options.execute) throw new Error('--yes only makes sense with --execute.');
  if (options.yes && !env.FIRESTORE_EMULATOR_HOST) {
    throw new Error('refusing --yes: it skips the typed project id, which is allowed only against the Firestore emulator (FIRESTORE_EMULATOR_HOST). Against a real project, type the id.');
  }
  return {
    help: false,
    project: options.project,
    district,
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
