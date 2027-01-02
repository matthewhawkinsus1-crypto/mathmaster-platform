/*
 * THE LATER RELEASES' SWITCHES, READ AS ON (R2 to R7), IN THIS PROCESS ONLY. FOR THE EMULATORS.
 *
 *   node --import ./tests/integration/demoDistrictRehearsal/laterSwitchesOn.mjs <a tool or a test>
 *
 * The demo district is set up after releases R2 to R7. Where a checkout still ships one of their switches off, the operator's
 * tools read it as off (write-demo-people.mjs refuses then), so the tools could not be rehearsed as an operator types them.
 * This hook answers three modules with the switches those releases turn on, and changes no file. On main R2 to R7 are on as
 * shipped, and only the last two below still differ: readDistrictSettings and OWN_SETTINGS.
 *
 *   functions/shared/districtTenancy.mjs                R2 issueDistrictClaim, requestDistrictFromAccount; R5 claimRequired;
 *                                                       R6 scopeJobWalks; R7 knownDistrictsFromRecords; and
 *                                                       readDistrictSettings, which comes with the browser's half of the settings
 *   src/platform/district/browserCarriesDistrict.js     R3 BROWSER_CARRIES_DISTRICT; R4 QUERIES_ASK_BY_DISTRICT
 *                                                       (the demo's own screens add a third switch here, with their own line)
 *   src/platform/district/ownSettingsSwitch.js          OWN_SETTINGS 'readOwn': the screens read and save their district's own
 *
 * refuseInactiveDistrict stays off: the owner's Q88 leaves it off with R7. A switch this checkout already ships on is left as
 * it is, so the same file serves until R7 is on main. A switch it cannot find stops the process: never a quiet "off".
 * It refuses to load anywhere but against emulators, with a demo- project.
 */
import { registerHooks } from 'node:module';

const emulator = String(process.env.FIRESTORE_EMULATOR_HOST || '');
if (!/^(?:localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(emulator)) throw new Error('laterSwitchesOn.mjs is for the emulators only: FIRESTORE_EMULATOR_HOST must name this machine.');
if (!/^demo-/.test(String(process.env.GCLOUD_PROJECT || ''))) throw new Error('laterSwitchesOn.mjs needs a demo- project id.');

export const LATER_SWITCHES = Object.freeze({
  'functions/shared/districtTenancy.mjs': Object.freeze(['issueDistrictClaim', 'requestDistrictFromAccount', 'claimRequired', 'scopeJobWalks', 'knownDistrictsFromRecords', 'readDistrictSettings']),
  'src/platform/district/browserCarriesDistrict.js': Object.freeze(['BROWSER_CARRIES_DISTRICT', 'QUERIES_ASK_BY_DISTRICT']),
  'src/platform/district/ownSettingsSwitch.js': Object.freeze(['OWN_SETTINGS=readOwn']),
});

/** `source` with each named switch on. A switch is `name: false,` in the frozen object or `const NAME = false;`; one with positions is named with the position to stand in. */
export const withSwitchesOn = (source, names) => names.reduce((text, entry) => {
  const [name, position] = entry.split('=');
  const line = new RegExp(`^( {2}${name}: |export const ${name} = )(true|false|'\\w+')([,;])$`, 'gm');
  const found = [...text.matchAll(line)];
  if (found.length !== 1) throw new Error(`laterSwitchesOn.mjs: ${name} is written ${found.length} times where it should be once.`);
  return text.replace(line, `$1${position ? `'${position}'` : 'true'}$3`);
}, source);

registerHooks({
  load(url, context, nextLoad) {
    const loaded = nextLoad(url, context);
    const file = Object.keys(LATER_SWITCHES).find((name) => url.split(/[?#]/)[0].endsWith(`/${name}`));
    if (!file || loaded.source === undefined || loaded.source === null) return loaded;
    return { ...loaded, source: withSwitchesOn(Buffer.from(loaded.source).toString('utf8'), LATER_SWITCHES[file]) };
  },
});
