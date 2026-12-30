import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The first sentence under "Administration" told an administrator how the page
// is built ("server-authorized", "audit trail"), not what it is for.
test('Administration opens by saying what can be done there', () => {
  const screen = readFileSync('src/SignInAccess.jsx', 'utf8');
  const heading = screen.indexOf("adminMode ? 'Administration' :");
  assert.notEqual(heading, -1, 'the Administration heading is where this test looks for it');
  const intro = screen.slice(heading, screen.indexOf('</p>', heading));
  const said = intro.slice(intro.indexOf('</h2>')).match(/\badminMode\s+\? '([^']+)'/)[1];
  assert.match(said, /^Give teachers access, look after student accounts, permanently delete a student’s records/);
  // A district administrator's own sentence, behind DISTRICT_ADMIN_SCREENS, is held to the same words.
  const theirs = intro.slice(intro.indexOf('</h2>')).match(/\{districtView\s+\? '([^']+)'/)[1];
  assert.match(theirs, /^Your district\\u2019s students/);
  for (const words of [said, theirs]) assert.doesNotMatch(words, /server|authori[sz]ed|erasure|audit trail/i);
});
