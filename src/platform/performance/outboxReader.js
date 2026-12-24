/*
 * A screen loaded later asks for this device's queued answers through here.
 * Importing durableActionOutbox.js from such a screen would split it out of the
 * student's first load, which makes that load larger
 * (scripts/check-first-load-budget.mjs). The outbox sets the reader when it loads.
 */
let reader = null;
export const setOutboxReader = (read) => { reader = read; };
/** This student's answers still waiting to be sent, or none where no outbox is loaded. */
export const readQueuedAnswers = async (query) => (reader ? reader(query) : []);
