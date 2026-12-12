// THE PLATFORM'S OWN ADDRESSES ARE ONLY ADDRESSES THE OWNER HOLDS
// (docs/plans/2026-12-12-platform-address.md).
//
// The browser extensions treat a tab on any of their MathMaster addresses as
// MathMaster: they run code in that page and call what it offers, hand it
// TEAMS gradebook and attendance data, apply the gradebook changes it returns
// and text families the messages it gives. An address someone else holds in
// that list would be handed all of that. Until 2026-12-12 the list named
// mathmasterlearning.com, which the owner does not hold ("Only .org is
// mine"). So every MathMaster address the extensions name, and every address
// the outbound-services list calls the platform's own, must be one of these.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SERVICE_CATALOGUE } from '../../scripts/lib/outboundServices.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** The addresses the owner holds, and nothing else. A new one is the owner's to add. */
export const OWNED_PLATFORM_HOSTS = Object.freeze(['mathmaster-aleks.web.app', 'app.mathmasterlearning.org']);

const EXTENSIONS = ['mathmaster', 'schoolstatus-messages', 'teams-sync'];
const hostOf = (pattern) => new URL(String(pattern).replace(/\/\*$/, '/')).hostname;

/** The MathMaster addresses one extension names: its MATHMASTER_URLS. */
const mathmasterUrlsOf = async (extension) => (await import(path.join(repoRoot, 'extensions', extension, 'lib/chromeTabs.js'))).MATHMASTER_URLS;

/** The hosts outside the district's own TEAMS and SchoolStatus in a manifest: the MathMaster ones. */
const manifestOf = (extension) => JSON.parse(fs.readFileSync(path.join(repoRoot, 'extensions', extension, 'manifest.json'), 'utf8'));

/** Every host in `hosts` that is not one the owner holds. */
export const foreignHosts = (hosts, owned = OWNED_PLATFORM_HOSTS) => [...new Set(hosts)].filter((host) => !owned.includes(host)).sort();

test('every MathMaster address an extension names is one the owner holds, and the manifest asks Chrome for exactly those', async () => {
  for (const extension of EXTENSIONS) {
    // eslint-disable-next-line no-await-in-loop
    const urls = await mathmasterUrlsOf(extension);
    assert.deepEqual(foreignHosts(urls.map(hostOf)), [], `${extension}: MATHMASTER_URLS`);
    // Both of the platform's addresses (the new one a second door to the same site, 2026-12-12): a teacher on either is served.
    assert.deepEqual(urls.map(hostOf).sort(), [...OWNED_PLATFORM_HOSTS].sort(), `${extension}: MATHMASTER_URLS names both owned addresses`);
    const permissions = manifestOf(extension).host_permissions;
    urls.forEach((url) => assert.ok(permissions.includes(url), `${extension}: the manifest asks for ${url}`));
    const platformPermissions = permissions.filter((pattern) => /mathmaster/i.test(hostOf(pattern)));
    assert.deepEqual(platformPermissions.sort(), [...urls].sort(), `${extension}: the manifest names no other MathMaster address`);
  }
});

test('the outbound-services list calls only owned addresses the platform\'s own', () => {
  const own = SERVICE_CATALOGUE.filter((service) => service.kind === 'own').flatMap((service) => service.hosts);
  // `*.web.app` stands for Firebase Hosting's preview channels of the owned project; every exact host is owned.
  assert.deepEqual(foreignHosts(own.filter((host) => !host.startsWith('*.'))), []);
  assert.ok(OWNED_PLATFORM_HOSTS.every((host) => own.includes(host) || own.some((pattern) => pattern.startsWith('*.') && host.endsWith(pattern.slice(1)))), 'each owned address is in the list');
});

test('the check finds a host the owner does not hold', () => {
  assert.deepEqual(foreignHosts(['mathmaster-aleks.web.app', 'mathmasterlearning.com', 'app.mathmasterlearning.org']), ['mathmasterlearning.com']);
  assert.deepEqual(foreignHosts(['app.mathmasterlearning.org']), []);
});
