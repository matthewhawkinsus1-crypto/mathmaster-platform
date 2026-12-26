import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// References and the calculator, both open on a 1024-wide screen, hid nearly
// the whole question (polish walk, row 388).
const shell = readFileSync('src/components/staar/StaarShell.jsx', 'utf8');

test('under 1200px opening one window closes the other, and a wide screen keeps both', () => {
  assert.match(shell, /TWO_WINDOWS_MIN_WIDTH = 1200;/);
  assert.match(shell, /roomForOneWindow = \(width = window\.innerWidth\) => width < TWO_WINDOWS_MIN_WIDTH;/);
  assert.match(shell, /if \(panel !== 'references' && calculator\?\.open && roomForOneWindow\(\)\) hostTools\?\.toggleCalculator\(\);\s*setPanel\(\(value\) => \(value === 'references' \? null : 'references'\)\);/);
  assert.match(shell, /if \(panel === 'references' && !calculator\?\.open && roomForOneWindow\(\)\) setPanel\(null\);\s*if \(panel === 'calculatorChooser'\) setPanel\(null\);/);
});
