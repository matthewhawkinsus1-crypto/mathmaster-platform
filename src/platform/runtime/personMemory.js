/*
 * WHAT A MODULE REMEMBERS FOR WHOEVER IS SIGNED IN, FORGOTTEN WHEN SOMEBODY ELSE IS.
 *
 * App's own state and refs go with it (app/shell/AppShell.jsx). A Map or a Set at the top
 * of a module stays as long as the page does, so one that is about a person ("said once",
 * "their answer") is made here, and the shell empties them all when the person changes.
 */
const memories = new Set();

/** `memory`, a Map, a Set or anything else with a `clear`, kept for one person at a time. */
export const forOnePerson = (memory) => { memories.add(memory); return memory; };

export const forgetPerson = () => memories.forEach((memory) => memory.clear());
