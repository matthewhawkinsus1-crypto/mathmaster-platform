/*
 * THE SETTINGS GUARD: a setting that was not read is shown as not read and is
 * never saved over. A save of one is refused, and it is asked for again.
 */
import { failedRead } from '../../platform/teacher/failedReads.js';

export const UNREAD_SETTING = 'The saved settings could not be read, so nothing was changed. They are being read again: check them, then save.';

/** True, with the reason said and the setting asked for again, when `name` was not read. */
export const refusedAsUnread = (name, toastError) => {
  const again = failedRead(`setting:${name}`);
  if (!again) return false;
  toastError('Not saved', UNREAD_SETTING);
  again();
  return true;
};
