/*
 * "Set up your district" (components/admin/DistrictSetupSteps.jsx) sends the person to one of three forms. Each form is
 * marked `data-setup-form` by the screen that draws it. Reached only with DISTRICT_SETUP_SCREENS on, and imported by
 * Administration's screen alone: a second importer would make this a file of its own in every build.
 */

/** Put the person in the form's first field, when it is on the page. */
export const openSetupForm = (id, root = document) => {
  const field = root.querySelector(`[data-setup-form="${id}"] :is(input, select)`);
  if (!field) return false;
  field.scrollIntoView({ block: 'center' });
  field.focus({ preventScroll: true });
  return true;
};
