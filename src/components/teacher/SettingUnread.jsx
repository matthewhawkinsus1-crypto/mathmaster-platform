/*
 * A SETTING THAT COULD NOT BE READ, in place of the form that would show its
 * defaults as if they were the school's own (platform/teacher/failedReads.js,
 * app/teacher/unreadSetting.js). `name`: 'classSchedule',
 * 'courseProfiles' or 'path'. With the setting read, what is inside is drawn.
 */
import { useSyncExternalStore } from 'react';
import { failedRead, subscribeFailedReads } from '../../platform/teacher/failedReads.js';

/** How to read the setting again; null when it was read. */
export const useUnreadSetting = (name) => useSyncExternalStore(subscribeFailedReads, () => failedRead(`setting:${name}`), () => null);

export default function SettingUnread({ name, what, children }) {
  const again = useUnreadSetting(name);
  if (!again) return children;
  return (
    <p role="alert" className="tw-notice" data-tone="danger" style={{ marginBottom: 14 }}>
      {what} could not be read, so {/s$/.test(what) ? 'they are' : 'it is'} not shown and cannot be changed here yet.{' '}
      <button type="button" className="tw-btn tw-btn--sm" onClick={() => again()}>Try again</button>
    </p>
  );
}
