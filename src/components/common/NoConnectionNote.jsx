/*
 * NO INTERNET CONNECTION, SAID ONCE FOR THE WHOLE SCREEN.
 *
 * Without one the screens go on showing what this device last read, and a
 * change waits: "Saving…" stayed on for as long as the connection was gone,
 * and nothing said why.
 */
import { useSyncExternalStore } from 'react';

const EVENTS = ['online', 'offline'];
const subscribe = (listener) => {
  EVENTS.forEach((name) => window.addEventListener(name, listener));
  return () => EVENTS.forEach((name) => window.removeEventListener(name, listener));
};
export const useNoConnection = () => useSyncExternalStore(subscribe, () => navigator.onLine === false, () => false);

export default function NoConnectionNote({ className = '', style }) {
  const gone = useNoConnection();
  return (
    <div role="status" data-no-connection={gone || undefined} style={gone ? style : undefined} className={gone ? className : undefined}>
      {gone && 'No internet connection. What you see may be out of date, and a change is not saved until the connection is back.'}
    </div>
  );
}
