/*
 * THE KEYBOARD'S PLACE IN AN ASSIGNMENT'S DATES AND CLASSES FORM (WCAG 2.4.3).
 *
 * "Assign to class" in the Library goes to Assignments and opens this form there. The button is gone with its
 * screen, which left the keyboard on nothing.
 *
 * A ref for the form (its cleanup runs as the form closes, while the form is still on the page). Only a keyboard that
 * is on nothing is moved: from a card's own menu it stays on the menu's button.
 */
const onNothing = () => !document.activeElement || document.activeElement === document.body;

export const datesFormFocus = (form) => {
  const menu = form.closest('[data-assignment-card]')?.querySelector('[aria-haspopup="menu"]');
  // A folded group closes with its form, and its cards go: its own heading is then the place.
  const group = form.closest('details')?.querySelector('summary');
  // With a class selected, a Library lesson leaves the list as its form closes, and its group with it: the list's heading.
  const heading = document.querySelector('[data-assignments-heading]');
  if (onNothing()) form.focus();
  return () => {
    if (!form.contains(document.activeElement)) return;
    queueMicrotask(() => { if (onNothing()) [menu, group, heading].find((place) => place?.isConnected)?.focus(); });
  };
};
