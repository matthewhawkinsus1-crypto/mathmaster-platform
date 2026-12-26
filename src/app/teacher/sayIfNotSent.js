/*
 * With no internet a change written straight to the database neither saves nor
 * fails: it waits on the device and is sent when the connection returns
 * (src/firebase.js keeps a copy there). Until then the screen said nothing.
 *
 * Said at once when the browser knows it is offline; after a wait when it does
 * not, as on a school's Wi-Fi that is up with nothing behind it. Said once for
 * changes made together: a whole class's attendance is one notice.
 */
const WAIT_MS = 8000;
const TOGETHER_MS = 10000;
let saidAt = -Infinity;

/** The write itself, unchanged: what it answers, and what it throws. */
export const sayIfNotSent = async (toastInfo, write) => {
  const say = () => {
    if (Date.now() - saidAt < TOGETHER_MS) return;
    saidAt = Date.now();
    toastInfo('Not sent yet.', 'It will be sent when the internet is back. Keep this page open.');
  };
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const timer = setTimeout(say, offline ? 0 : WAIT_MS);
  try {
    return await write;
  } finally {
    clearTimeout(timer);
  }
};
