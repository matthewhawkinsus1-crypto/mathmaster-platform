/*
 * THE TEACHER'S OWN COMPUTER IS OFFLINE, SAID ON THE SCREENS THAT SHOW WHO IS HERE.
 *
 * When the teacher's internet drops, the browser stops hearing from students.
 * After a little over a minute every student reads as not signed in or
 * disconnected, and nothing said the fault was on the teacher's side: a
 * teacher saw a class walk out. This says so, on Home and on Classes, in the
 * usual teacher view and the new one. It changes no student's status: it is
 * one line above them, there only while the browser reports it is offline.
 */
import { useSyncExternalStore } from 'react';

export const TEACHER_OFFLINE_WORDS = 'This computer is offline. Who is here, and what each student is doing, may be out of date until the connection is back.';

const subscribe = (onChange) => {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
};
// A browser that cannot say counts as online: the line is never shown on a guess.
const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

export default function TeacherOfflineNotice() {
  const offline = useSyncExternalStore(subscribe, isOffline, () => false);
  if (!offline) return null;
  return <p className="tw-notice" data-tone="warning" data-teacher-offline role="status" style={{ margin: '0 0 12px' }}>{TEACHER_OFFLINE_WORDS}</p>;
}
