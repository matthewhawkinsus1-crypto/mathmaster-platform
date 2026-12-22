// A preload for tests/platform/releaseReadinessToolRuns.test.mjs: the release tool run as a program, with no
// network. Every fetch is answered here or refused, and each address asked is noted, one per line, in
// RELEASE_TOOL_STUB_LOG.
//   RELEASE_TOOL_STUB_HOSTING    the site's mathmaster-build.json as JSON text; unset answers 404
//   RELEASE_TOOL_STUB_FUNCTIONS  platformBuildInfo's answer as JSON text { status, body }; unset is no answer at all
import fs from 'node:fs';

const LOG = process.env.RELEASE_TOOL_STUB_LOG;
const json = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

globalThis.fetch = async (address) => {
  const url = String(address?.url ?? address);
  if (LOG) fs.appendFileSync(LOG, `${url.replace(/\?ts=\d+$/, '')}\n`);
  if (/\.web\.app\/mathmaster-build\.json(?:\?|$)/.test(url)) {
    return process.env.RELEASE_TOOL_STUB_HOSTING ? json(200, process.env.RELEASE_TOOL_STUB_HOSTING) : json(404, {});
  }
  if (url.endsWith('.cloudfunctions.net/platformBuildInfo')) {
    if (!process.env.RELEASE_TOOL_STUB_FUNCTIONS) throw new Error('release tool network stub: the functions do not answer');
    const { status, body } = JSON.parse(process.env.RELEASE_TOOL_STUB_FUNCTIONS);
    return json(status, body);
  }
  throw new Error(`release tool network stub: no network in this test (${url})`);
};
