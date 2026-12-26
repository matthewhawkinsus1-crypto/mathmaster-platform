/*
 * A NOTICE NEVER COVERS THE BUTTONS IT TALKS ABOUT.
 *
 * Notices sit in the bottom right corner (uiKit.css), and a teacher's tall
 * dialog keeps its buttons there: "Save Assignment Questions when you are
 * ready" lay over "Save Assignment Questions". The corner already lifts above
 * a question's Submit bar by that bar's published height, so a dialog's
 * footer publishes its room the same way: from the footer's top edge to the
 * bottom of the window. As `ref={noticesAboveFooter}` on the footer.
 */
// The name is written out, not taken from stickyHeightRef.js: that file is a student's, and sharing it with
// a teacher's dialog cut a student's first load into one more piece.
const ACTION_BAR_HEIGHT_VAR = '--mm-action-bar-height';

export const noticesAboveFooter = (footer) => {
  if (!footer) return undefined;
  const { style } = document.documentElement;
  const before = style.getPropertyValue(ACTION_BAR_HEIGHT_VAR);
  const publish = () => {
    const room = Math.max(0, Math.ceil(window.innerHeight - footer.getBoundingClientRect().top));
    style.setProperty(ACTION_BAR_HEIGHT_VAR, `${room}px`);
  };
  // The dialog is centred: a list that grows moves the footer without resizing it.
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(publish) : null;
  observer?.observe(footer);
  if (footer.parentElement) observer?.observe(footer.parentElement);
  window.addEventListener('resize', publish);
  publish();
  return () => {
    observer?.disconnect();
    window.removeEventListener('resize', publish);
    if (before) style.setProperty(ACTION_BAR_HEIGHT_VAR, before);
    else style.removeProperty(ACTION_BAR_HEIGHT_VAR);
  };
};
