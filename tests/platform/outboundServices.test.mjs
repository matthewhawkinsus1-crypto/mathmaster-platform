// THE LIST OF OUTSIDE SERVICES IS COMPLETE, AND THE DOCUMENT NAMES EACH ONE.
//
// A district's privacy agreement lists every outside service that receives
// its data. scripts/lib/outboundServices.mjs finds the services by reading the
// program code; docs/commercial/subprocessors-and-data-flows.md says, by hand,
// what each one receives.
//
// WHEN THIS FAILS on a change of yours, you added an outside address or SDK.
//   1. Add it to SERVICE_CATALOGUE in scripts/lib/outboundServices.mjs (which
//      service it is, and its kind). A district's own system belongs in its
//      profile (functions/shared/districtProfileData.mjs), not the catalogue.
//   2. If it sends or reads data, add a row for it to
//      docs/commercial/subprocessors-and-data-flows.md: what is sent, whether
//      any student data is, and whether a district can turn it off.
// Do not mark an address `reference` to get past this unless the program
// really never contacts it.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import {
  SERVICE_CATALOGUE,
  SERVICE_KINDS,
  addressesIn,
  declaredSecretNames,
  districtConnectorServices,
  hostOfUrlText,
  manifestHostsIn,
  packageImportsIn,
  renderMarkdown,
  scanRepository,
  scanTexts,
} from '../../scripts/lib/outboundServices.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DOCUMENT = 'docs/commercial/subprocessors-and-data-flows.md';

const realScan = scanRepository(repoRoot, { profiles: DISTRICT_PROFILE_DATA });

test('every outside address in the program code belongs to a named service', () => {
  assert.deepEqual(
    realScan.unclassified.map((item) => `${item.host} at ${item.file}${item.line ? `:${item.line}` : ''}`),
    [],
    'An outside address is not in SERVICE_CATALOGUE (scripts/lib/outboundServices.mjs). See the top of this test.',
  );
});

test('the document names every service that receives data or is reached through a person\'s tab', () => {
  const document = readFileSync(resolve(repoRoot, DOCUMENT), 'utf8');
  const mustBeNamed = realScan.services.filter((service) => service.kind === 'receivesData' || service.kind === 'userOpens');
  // The scan found the services the platform is known to use; an empty list
  // would make the loop below pass for nothing.
  assert.ok(mustBeNamed.some((service) => service.id === 'firebase'));
  assert.ok(mustBeNamed.some((service) => service.id === 'openai'));
  for (const service of mustBeNamed) {
    assert.ok(
      document.includes(`\`${service.id}\``),
      `${DOCUMENT} has no entry for the service "${service.name}" (scanner id \`${service.id}\`).`,
    );
  }
});

test('an address is read out of a line of code, and a templated host keeps its suffix', () => {
  assert.equal(hostOfUrlText('https://api.vendor.test/v1/things?x=1'), 'api.vendor.test');
  assert.equal(hostOfUrlText('https://${project}.web.app/build.json'), '*.web.app');
  assert.equal(hostOfUrlText('https://${whole}/path'), null);
  assert.equal(hostOfUrlText('http://localhost:8080/'), null);
  assert.deepEqual(
    addressesIn('const a = 1;\nconst url = "https://API.Vendor.test/v1";\n// see https://docs.vendor.test.'),
    [{ host: 'api.vendor.test', line: 2 }, { host: 'docs.vendor.test', line: 3 }],
  );
});

test('a package is found where it is loaded, and not where a sentence says "from"', () => {
  const text = [
    "import { a } from 'vendor-sdk';",
    "const b = require(\"@scope/thing/deep\");",
    "const c = await import('lazy-sdk/part');",
    "} from 'multi-line';",
    "import './local.js';",
    "import fs from 'node:fs';",
    "const https = require('https');",
    "const words = `taken from 'the teacher chose nothing'`;",
  ].join('\n');
  assert.deepEqual(packageImportsIn(text).map((item) => item.specifier), ['vendor-sdk', '@scope/thing/deep', 'lazy-sdk/part', 'multi-line']);
});

test('an extension manifest\'s host permissions and content-script matches are addresses', () => {
  const manifest = JSON.stringify({
    manifest_version: 3,
    host_permissions: ['https://app.vendor.test/*'],
    content_scripts: [{ matches: ['https://sis.district.test/attend/*'] }],
  });
  assert.deepEqual(manifestHostsIn(manifest).map((item) => item.host), ['app.vendor.test', 'sis.district.test']);
  assert.deepEqual(manifestHostsIn('{"name":"not a manifest","host_permissions":["https://x.test/*"]}'), []);
});

test('an address or SDK nobody classified is reported, with its file and line', () => {
  const scan = scanTexts({
    'functions/newThing.js': "const { Client } = require('googleapis');\nfetch('https://collector.unknown-vendor.test/ingest');\n",
    'extensions/x/manifest.json': JSON.stringify({ manifest_version: 3, host_permissions: ['*://other.unknown-vendor.test/*'] }),
  });
  assert.deepEqual(scan.unclassified, [
    { host: 'collector.unknown-vendor.test', file: 'functions/newThing.js', line: 2 },
    { host: 'other.unknown-vendor.test', file: 'extensions/x/manifest.json', line: null },
  ]);
  assert.deepEqual(scan.services.map((service) => service.id), ['google-classroom-drive']);
  assert.match(renderMarkdown(scan), /must be classified[\s\S]*collector\.unknown-vendor\.test/);
});

test('a district\'s own systems are recognised from its profile, not from the catalogue', () => {
  const profiles = { 'zz-sample': { gradebook: { adapter: 'sample-sis', origin: 'https://sis.sample-district.test' }, lms: { adapter: 'none' } } };
  const connectors = districtConnectorServices(profiles);
  assert.deepEqual(connectors.map((service) => [service.id, service.kind, service.hosts]), [
    ['district-gradebook-sample-sis', 'userOpens', ['sis.sample-district.test']],
  ]);
  const texts = { 'extensions/x/lib/tabs.js': "const URL = 'https://sis.sample-district.test/grades';" };
  assert.equal(scanTexts(texts, { catalogue: [...connectors, ...SERVICE_CATALOGUE] }).unclassified.length, 0);
  assert.equal(scanTexts(texts).unclassified.length, 1);
});

test('the catalogue is well formed and the scanner cannot write or call out', () => {
  const ids = SERVICE_CATALOGUE.map((service) => service.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const service of SERVICE_CATALOGUE) {
    assert.ok(SERVICE_KINDS.includes(service.kind), `${service.id} has an unknown kind`);
    assert.ok(service.purpose && service.name);
  }
  for (const file of ['scripts/lib/outboundServices.mjs', 'scripts/list-outbound-services.mjs']) {
    const source = readFileSync(resolve(repoRoot, file), 'utf8');
    assert.doesNotMatch(source, /\b(?:writeFile|appendFile|rmSync|unlink|mkdir)\w*\(|\bfetch\(|\.request\(/, `${file} must stay read-only`);
  }
});

test('secret names are listed by name only', () => {
  assert.deepEqual(
    declaredSecretNames({ 'a.js': 'const K = defineSecret("SOME_API_KEY");\nconst L = defineSecret(\'OTHER_KEY\');' }),
    ['OTHER_KEY', 'SOME_API_KEY'],
  );
});
