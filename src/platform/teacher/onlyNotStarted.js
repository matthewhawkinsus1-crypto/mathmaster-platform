import { LIVE_ACTIVITY, LIVE_FLAGS } from '../../livePresence.js';

/**
 * Nothing to say about a student but "not started": no work, no hand up, no
 * signal, and a lesson open to them. On a phone the live room draws them as one line.
 */
export const onlyNotStarted = (row, integritySignal = null) => row.activityState === LIVE_ACTIVITY.NOT_STARTED
  && !row.leftLesson && !row.nothingOpen && !integritySignal && row.flags.every((flag) => flag === LIVE_FLAGS.NOT_STARTED);
