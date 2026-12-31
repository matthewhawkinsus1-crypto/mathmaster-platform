/*
 * PLANE SPACE: THE PICTURE IN WORDS COMES IN PIECES.
 *
 * After patch 10 the picture's label was nine sentences, said in one go. Now
 * the picture's name is one sentence and the rest is a list beside it, one
 * piece for each plane, that a screen reader steps through. Held here from the
 * source, for the suite CI runs; tests/browser/planeSpaceScreen.mjs holds it in
 * a browser, in every role.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('the picture\'s name is one sentence, and names no equation and no meeting', () => {
  const tool = read('src/tools/planeSpace/PlaneSpace.jsx');
  assert.match(tool, /\n {2}const picture = `Three planes in a box; plane \$\{PLANE_NAMES\[selected\]\} is chosen\.`;\n/);
});

test('one piece for each plane; how the planes meet is a piece only where verdicts are told', () => {
  const tool = read('src/tools/planeSpace/PlaneSpace.jsx');
  assert.match(tool, /const picturePieces = \[\n {4}\.\.\.builtWords\.map\(\(words, index\) => `\$\{words\} \$\{sitsWords\[index\]\}`\.trim\(\)\),\n {4}\.\.\.\(tellsHowTheyMeet \? \[`How the planes meet: \$\{sentences\.join\(' '\)\}`\] : \[\]\),\n {2}\];/);
  assert.match(tool, /label=\{picture\}\n\s+pieces=\{picturePieces\}/);
});

test('the pieces are a list beside the picture, not drawn, that the picture points at', () => {
  const picture = read('src/tools/planeSpace/PlaneSpacePicture.jsx');
  assert.match(picture, /<canvas ref=\{canvasRef\} role="img" aria-label=\{label\} aria-details=\{pieces\.length \? piecesId : undefined\}/);
  assert.match(picture, /<ul id=\{piecesId\} className="mm-visually-hidden" aria-label="The picture in words, one plane at a time"/);
  assert.match(picture, /\{pieces\.map\(\(piece, index\) => <li key=\{index\}>\{piece\}<\/li>\)\}/);
  // The label is not also a description: aria-describedby would say every piece in one go again.
  assert.doesNotMatch(picture, /aria-describedby/);
  assert.match(read('src/index.css'), /\.mm-visually-hidden \{/);
});

// From listening with a screen reader (Orca; the accessibility lane, 30 December).
test('the status box is one paragraph, its heading ends in a full stop, and the chosen plane comes first where verdicts are withheld', () => {
  const tool = read('src/tools/planeSpace/PlaneSpace.jsx');
  assert.match(tool, /<div className="ps-meeting" role="status" aria-live="polite" data-plane-space-description="">\n\s+<p>\n/);
  // The space is outside the <strong>: inside, at its end, a screen reader dropped it ("meet.A and B"). The words on
  // screen are the same either way, so the place of the space is what is held.
  assert.match(tool, /<strong>Where you are\.<\/strong>\{' '\}\n/);
  assert.match(tool, /<strong>\{tellsHowTheyMeet \? 'How the planes meet\.' : 'What you have built\.'\}<\/strong>\{' '\}\n/);
  assert.match(tool, /<span data-plane-space-sits="">Plane \{PLANE_NAMES\[selected\]\} is chosen\. \{builtWords\[selected\]\} \{sitsWords\[selected\]\} <\/span>\n\s+\{builtWords\.map\(\(words, index\) => \(index === selected \? null : /);
});
