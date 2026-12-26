/*
 * THE STANDARDS' OFFICIAL WORDING, AFTER THE FIRST SCREEN.
 *
 * What a first load knows of a standard is its code, course, strand and the
 * name a student sees (functions/shared/texasStandardFacts.mjs, and
 * pathSkillLabels.mjs). The full sentence is long, there are 272, and one
 * thing on student Home shows it: the cards in "Recommended for you", which
 * already wait for the course's coverage index. So Home asks for the wording
 * as that panel mounts, beside the index, and the panel draws once both are
 * settled: complete, never first one way and then another.
 *
 * Every other screen that shows the wording loads on demand and imports
 * texasStandards.js itself, so it has it before it draws.
 *
 * SETTLED, NOT ARRIVED. If the wording cannot be fetched (offline, or a deploy
 * replaced the file) the panel still draws, and names each skill in the words
 * a student is shown everywhere else. The browser keeps a failed file for the
 * life of the page (runtime/retryableChunk.js), so it is not asked for again.
 */
import { ALL_TEXAS_MATH_STANDARDS } from '../../../functions/shared/texasStandardFacts.mjs';

let settling = null;
let failed = false;

/** True once the wording is on the standards, or cannot be had in this page. */
export const standardsTextSettled = () => failed || Boolean(ALL_TEXAS_MATH_STANDARDS[0]?.description);

/** Asks for the wording, once a page. Resolves when it is settled; never rejects. */
export const loadStandardsText = (load = () => import('../../texasStandards.js')) => {
  if (standardsTextSettled()) return Promise.resolve();
  if (!settling) {
    settling = load().then(() => {}, (error) => {
      console.warn('The wording of the standards did not load; skills are named without it.', error);
      failed = true;
    });
  }
  return settling;
};
