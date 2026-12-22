/*
 * One picture for each step, taken from the real screen with made-up people by
 * tests/browser/teacherGuides/walk.mjs --pictures. In the source folder and not
 * in public/, so a build with the switch off has none of them.
 */
const PICTURES = import.meta.glob('./pictures/*.webp', { eager: true, query: '?url', import: 'default' });
export const guidePicture = (guideId, step) => PICTURES[`./pictures/${guideId}-${step}.webp`] || null;
export const PICTURE_SIZE = Object.freeze({ width: 900, height: 540 });
