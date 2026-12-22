/*
 * What Plane Space keeps across a reload, and what it does not
 * (src/tools/toolStatePersistence.js spreads this in, only while the switch is on).
 *
 * `entry` is that file's own builder: the files the tool mounts, then every
 * useState it holds with the reason it is not an answer.
 */
export const planeSpacePersistence = (entry) => ({
  planeSpace: entry(['planeSpace/PlaneSpace.jsx']),
});
