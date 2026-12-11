// Searches BROWSER text (src/) for a callable's quoted name, which the backend also holds ('functions/index.js'):
// a search of browser text, not of the backend, whatever lines the two share.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const client = readFileSync('src/clientCopy.js', 'utf8');

test('the browser does not name wrappedOne', () => {
  const inClient = client.includes("'wrappedOne'");
  assert.equal(inClient, false);
});
