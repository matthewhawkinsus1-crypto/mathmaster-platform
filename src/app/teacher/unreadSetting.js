/*
 * A SETTING THAT WAS NOT READ IS NOT SAVED OVER.
 *
 * The school's shared settings (bell times, course levels, marking periods,
 * library folders, pacing and weekly goals) are read once at sign-in, and each
 * save writes its whole document. When the read failed the workspace held the
 * defaults, so a save wrote those over everything the school had set: an
 * Honors class became Standard, a period lost its bell time. The save is
 * refused instead, and the setting is asked for again.
 */
import { failedRead } from '../../platform/teacher/failedReads.js';

export const UNREAD_SETTING = 'The saved settings could not be read, so saving now could replace them. Nothing was changed. They are being read again: check them, then save.';

/** True, with the reason said and the setting asked for again, when `name` was not read. */
export const refusedAsUnread = (name, toastError) => {
  const again = failedRead(`setting:${name}`);
  if (!again) return false;
  toastError('Not saved', UNREAD_SETTING);
  again();
  return true;
};
