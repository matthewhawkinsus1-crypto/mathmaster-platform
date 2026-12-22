/*
 * What Plane Space keeps across a reload, and what it does not
 * (src/tools/toolStatePersistence.js spreads this in, only while the switch is on).
 *
 * `entry` is that file's own builder: the files the tool mounts, then every
 * useState it holds with the reason it is not an answer.
 */
export const planeSpacePersistence = (entry) => ({
  // The three planes are draft-backed (the twelve whole numbers are the whole answer).
  planeSpace: entry(['planeSpace/PlaneSpace.jsx'], {
    selected: 'Which plane the buttons act on. Selection, not an answer.',
    dragPlanes: 'The planes while a drag is under way. Only the finished drag becomes the draft-backed work, so one drag is one Undo.',
    note: 'Transient status line under the buttons, regenerated from the action that raised it.',
  }),
});
