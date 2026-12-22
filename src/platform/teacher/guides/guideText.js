/*
 * A guide's text with its names filled in (guideNames.js says why).
 *
 *   {dol.open}       a name from GUIDE_NAMES
 *   {place.setup}    a place of the teacher view, by its id
 *   {screen.access}  a screen, by its key ("grades", "gradeTransfer:differences")
 *   {guide.reset-pin} another guide's title
 *
 * An unknown token throws: a guide with a hole in it is never shown.
 */
import { ALL_TEACHER_PLACES, TEACHER_PLACES } from '../nextView/teacherPlaces.js';
import { GUIDE_NAMES } from './guideNames.js';
import { GUIDES } from './guides.js';

const TOKEN = /\{([a-z]+)\.([A-Za-z:-]+)\}/g;
// The district's own places first: a place can go by another name in a district without a feature.
const places = () => [...TEACHER_PLACES, ...ALL_TEACHER_PLACES];

export const guideName = (token) => {
  const [, kind, key] = /^([a-z]+)\.(.+)$/.exec(token) || [];
  const words = kind === 'place' ? places().find((place) => place.id === key)?.label
    : kind === 'screen' ? places().flatMap((place) => place.tabs).find((entry) => entry.key === key)?.label
      : kind === 'guide' ? GUIDES.find((entry) => entry.id === key)?.title
        : GUIDE_NAMES[token]?.words;
  if (!words) throw new Error(`A guide says {${token}}, which is no name of a button, box or screen.`);
  return words;
};

/** The tokens in a text, in order: "dol.open", "screen.access". */
/** The places and screens a guide's steps name, as they are called today. The pictures show them, so a renamed one needs new pictures. */
export const liveNames = (guide) => [...new Set(guide.steps.flatMap((step) => guideTokens(step.text)))].filter((token) => /^(place|screen)\./.test(token)).map(guideName).sort();

export const guideTokens = (text) => [...String(text).matchAll(TOKEN)].map((match) => `${match[1]}.${match[2]}`);

/** The text in pieces, for the panel: `{ text }`, or `{ text, name: true }` for words that are on the screen. */
export const guidePieces = (text) => {
  const pieces = [];
  let from = 0;
  for (const match of String(text).matchAll(TOKEN)) {
    if (match.index > from) pieces.push({ text: text.slice(from, match.index) });
    pieces.push({ text: guideName(`${match[1]}.${match[2]}`), name: true });
    from = match.index + match[0].length;
  }
  if (from < text.length) pieces.push({ text: text.slice(from) });
  return pieces;
};

/** The text as plain words. */
export const guideWords = (text) => guidePieces(text).map((piece) => piece.text).join('');
