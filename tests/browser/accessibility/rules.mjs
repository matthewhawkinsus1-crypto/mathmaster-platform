/*
 * What each rule the sweep can report means for a person, in plain words
 * (report.mjs). `severity` is the report's own three-step scale:
 *
 *   blocks    a person who depends on the keyboard or a screen reader cannot
 *             use the control or read the content at all
 *   hinders   they can, with effort or with something missing
 *   cosmetic  a rule is broken but nobody is stopped or slowed by it
 *
 * `visible` says whether the usual fix changes what a sighted person sees
 * (colour, size, layout). Such a fix is the owner's decision on a live
 * platform and is listed, not made.
 *
 * A rule not listed here is reported with axe's own impact mapped by
 * severityOfImpact, and the criterion from axe's tags.
 */
export const RULES = {
  // ---- names and labels
  'button-name': { criteria: ['4.1.2'], severity: 'blocks', visible: false, fix: 'Give the button an accessible name (aria-label, or visually hidden text) that says what it does.' },
  'link-name': { criteria: ['2.4.4', '4.1.2'], severity: 'blocks', visible: false, fix: 'Give the link text, or an aria-label, that says where it goes.' },
  label: { criteria: ['1.3.1', '4.1.2'], severity: 'blocks', visible: false, fix: 'Tie the field to its visible label (label for/id, or aria-labelledby), or give it an aria-label.' },
  'select-name': { criteria: ['1.3.1', '4.1.2'], severity: 'blocks', visible: false, fix: 'Name the drop-down with its label (label for/id) or an aria-label.' },
  'input-button-name': { criteria: ['4.1.2'], severity: 'blocks', visible: false, fix: 'Give the input button a value or an aria-label.' },
  'aria-input-field-name': { criteria: ['4.1.2'], severity: 'blocks', visible: false, fix: 'Name the custom field with aria-label or aria-labelledby.' },
  'aria-toggle-field-name': { criteria: ['4.1.2'], severity: 'blocks', visible: false, fix: 'Name the custom switch or checkbox with aria-label or aria-labelledby.' },
  'aria-command-name': { criteria: ['4.1.2'], severity: 'blocks', visible: false, fix: 'Name the custom button, link or menu item.' },
  'aria-dialog-name': { criteria: ['4.1.2'], severity: 'hinders', visible: false, fix: 'Name the dialog with aria-labelledby (its heading) or aria-label.' },
  'aria-progressbar-name': { criteria: ['1.1.1'], severity: 'hinders', visible: false, fix: 'Name the progress bar with aria-label or aria-labelledby.' },
  'aria-meter-name': { criteria: ['1.1.1'], severity: 'hinders', visible: false, fix: 'Name the meter with aria-label or aria-labelledby.' },
  'image-alt': { criteria: ['1.1.1'], severity: 'blocks', visible: false, fix: 'Give the image alt text, or alt="" if it is decoration.' },
  'svg-img-alt': { criteria: ['1.1.1'], severity: 'blocks', visible: false, fix: 'Give the picture a name (aria-label or a <title>), or hide a decorative one with aria-hidden.' },
  'role-img-alt': { criteria: ['1.1.1'], severity: 'blocks', visible: false, fix: 'Give the role="img" element an aria-label.' },
  'frame-title': { criteria: ['4.1.2'], severity: 'hinders', visible: false, fix: 'Give the frame a title.' },
  'document-title': { criteria: ['2.4.2'], severity: 'hinders', visible: false, fix: 'Give the page a title that names the screen.' },
  'html-has-lang': { criteria: ['3.1.1'], severity: 'hinders', visible: false, fix: 'Set lang on the <html> element.' },
  'html-lang-valid': { criteria: ['3.1.1'], severity: 'hinders', visible: false, fix: 'Use a valid language code on <html>.' },
  'valid-lang': { criteria: ['3.1.2'], severity: 'hinders', visible: false, fix: 'Use a valid language code on the element.' },
  // ---- roles and structure
  'aria-allowed-attr': { criteria: ['4.1.2'], severity: 'hinders', visible: false, fix: 'Remove the ARIA attribute the element\'s role does not take, or give the element the role that takes it.' },
  'aria-allowed-role': { criteria: ['4.1.2'], severity: 'cosmetic', visible: false, fix: 'Use a role the element allows.' },
  'aria-prohibited-attr': { criteria: ['4.1.2'], severity: 'hinders', visible: false, fix: 'An element with no role cannot carry aria-label: give it a role, or put the words in visually hidden text.' },
  'aria-required-attr': { criteria: ['4.1.2'], severity: 'hinders', visible: false, fix: 'Add the attribute the role requires (for example aria-checked on a checkbox role).' },
  'aria-required-children': { criteria: ['1.3.1'], severity: 'hinders', visible: false, fix: 'Give the container the children its role requires (a list its items, a tablist its tabs).' },
  'aria-required-parent': { criteria: ['1.3.1'], severity: 'hinders', visible: false, fix: 'Put the element inside the parent its role requires (a tab in a tablist, an option in a listbox).' },
  'aria-roles': { criteria: ['4.1.2'], severity: 'hinders', visible: false, fix: 'Use a real ARIA role.' },
  'aria-valid-attr': { criteria: ['4.1.2'], severity: 'hinders', visible: false, fix: 'Correct the misspelt ARIA attribute.' },
  'aria-valid-attr-value': { criteria: ['4.1.2'], severity: 'hinders', visible: false, fix: 'Give the ARIA attribute a valid value (an aria-controls or aria-labelledby id that exists on the page).' },
  'aria-hidden-focus': { criteria: ['4.1.2'], severity: 'blocks', visible: false, fix: 'A hidden region must not hold a control Tab can reach: take the control out of the tab order or stop hiding it.' },
  'aria-hidden-body': { criteria: ['4.1.2'], severity: 'blocks', visible: false, fix: 'Remove aria-hidden from the page body.' },
  'nested-interactive': { criteria: ['4.1.2'], severity: 'blocks', visible: false, fix: 'A control inside a control is announced as one and one of them cannot be reached: make them neighbours.' },
  'duplicate-id-aria': { criteria: ['4.1.2'], severity: 'hinders', visible: false, fix: 'Make the id unique: a label or description points at it.' },
  list: { criteria: ['1.3.1'], severity: 'cosmetic', visible: false, fix: 'A list holds only list items.' },
  listitem: { criteria: ['1.3.1'], severity: 'cosmetic', visible: false, fix: 'A list item belongs inside a list.' },
  'definition-list': { criteria: ['1.3.1'], severity: 'cosmetic', visible: false, fix: 'A definition list holds only terms and definitions.' },
  dlitem: { criteria: ['1.3.1'], severity: 'cosmetic', visible: false, fix: 'A term or definition belongs inside a definition list.' },
  'td-headers-attr': { criteria: ['1.3.1'], severity: 'hinders', visible: false, fix: 'Point each cell\'s headers attribute at header cells of the same table.' },
  'th-has-data-cells': { criteria: ['1.3.1'], severity: 'hinders', visible: false, fix: 'A header cell must head some data cells.' },
  'scrollable-region-focusable': { criteria: ['2.1.1'], severity: 'blocks', visible: false, fix: 'Make the scrolling box reachable by keyboard (tabindex="0", a role and a name) so its content can be scrolled without a mouse.' },
  'meta-viewport': { criteria: ['1.4.4'], severity: 'hinders', visible: false, fix: 'Do not block pinch-zoom in the viewport meta tag.' },
  bypass: { criteria: ['2.4.1'], severity: 'hinders', visible: false, fix: 'Provide a skip link or a main landmark.' },
  // ---- what a sighted person sees
  'color-contrast': { criteria: ['1.4.3'], severity: 'hinders', visible: true, fix: 'Darken the text or lighten its background (or the reverse) until the ratio is 4.5:1 (3:1 for large text).' },
  'link-in-text-block': { criteria: ['1.4.1'], severity: 'hinders', visible: true, fix: 'Underline the link, or give it 3:1 contrast against the text around it.' },
  'target-size': { criteria: ['2.5.8'], severity: 'hinders', visible: true, fix: 'Make the target at least 24 by 24 CSS pixels, or give it that much room.' },
  // ---- the Tab walk (scripts/lib/keyboardReach.mjs)
  'mm-keyboard-trap': { criteria: ['2.1.2'], severity: 'blocks', visible: false, fix: 'Tab must leave the control and reach the end of the screen (or, in a dialog, come round).' },
  'mm-focus-not-visible': { criteria: ['2.4.7'], severity: 'hinders', visible: true, fix: 'Draw a focus ring on the control when it has keyboard focus.' },
  'mm-focus-obscured': { criteria: ['2.4.11'], severity: 'hinders', visible: true, fix: 'Scroll a focused control clear of the sticky bar that covers it.' },
  'mm-unnamed-tab-stop': { criteria: ['4.1.2'], severity: 'blocks', visible: false, fix: 'Name the control: a screen reader announces it as "button" or "edit text" and nothing more.' },
  'mm-pointer-only-control': { criteria: ['2.1.1'], severity: 'blocks', visible: false, fix: 'Something that answers a click must be a button or link the keyboard can reach.' },
  'mm-tab-stop-not-activatable': { criteria: ['2.1.1'], severity: 'blocks', visible: false, fix: 'A focusable thing that answers a click must also answer Enter or Space.' },
  'mm-tabbable-unreached': { criteria: ['2.1.1'], severity: 'blocks', visible: false, fix: 'Tab must reach every control in the tab order.' },
  // ---- axe's advice ("best-practice"): not WCAG failures
  'heading-order': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'Do not skip a heading level: a screen-reader user moving by headings loses the outline.' },
  'page-has-heading-one': { criteria: ['2.4.6 (advice)'], severity: 'cosmetic', visible: false, fix: 'Give the screen one level-1 heading that names it.' },
  'empty-heading': { criteria: ['2.4.6 (advice)'], severity: 'cosmetic', visible: false, fix: 'Remove the empty heading or give it text.' },
  region: { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'Put the content inside a landmark (main, nav, header).' },
  'landmark-one-main': { criteria: ['1.3.1 (advice)'], severity: 'hinders', visible: false, fix: 'Give the page one main landmark.' },
  'landmark-unique': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'Give two landmarks of the same kind different names.' },
  'landmark-no-duplicate-main': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'Keep a single main landmark.' },
  'landmark-banner-is-top-level': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'The banner landmark must not sit inside another landmark.' },
  'landmark-contentinfo-is-top-level': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'The footer landmark must not sit inside another landmark.' },
  'landmark-main-is-top-level': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'The main landmark must not sit inside another landmark.' },
  'landmark-complementary-is-top-level': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'An aside must not sit inside another landmark.' },
  'landmark-no-duplicate-banner': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'Keep a single banner landmark.' },
  'aria-dialog-name-advice': { criteria: ['4.1.2 (advice)'], severity: 'cosmetic', visible: false, fix: 'Name the dialog.' },
  'label-title-only': { criteria: ['3.3.2 (advice)'], severity: 'hinders', visible: false, fix: 'A field named only by its title or description needs a real label.' },
  'label-content-name-mismatch': { criteria: ['2.5.3'], severity: 'hinders', visible: false, fix: 'The accessible name must contain the words shown on the control, so voice control can press it.' },
  tabindex: { criteria: ['2.4.3 (advice)'], severity: 'hinders', visible: false, fix: 'Do not use a tabindex above 0: it reorders Tab.' },
  'aria-text': { criteria: ['4.1.2 (advice)'], severity: 'cosmetic', visible: false, fix: 'role="text" must not hold focusable children.' },
  'presentation-role-conflict': { criteria: ['4.1.2 (advice)'], severity: 'cosmetic', visible: false, fix: 'A presentational element must not be focusable or carry global ARIA.' },
  'skip-link': { criteria: ['2.4.1 (advice)'], severity: 'hinders', visible: false, fix: 'The skip link must point at something that exists and can take focus.' },
  'image-redundant-alt': { criteria: ['1.1.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'Do not repeat the text beside an image in its alt.' },
  'scope-attr-valid': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'Use scope only on header cells, with a valid value.' },
  'table-duplicate-name': { criteria: ['1.3.1 (advice)'], severity: 'cosmetic', visible: false, fix: 'A table\'s caption and summary must differ.' },
  accesskeys: { criteria: ['2.1.4 (advice)'], severity: 'cosmetic', visible: false, fix: 'Each accesskey must be unique.' },
  'meta-viewport-large': { criteria: ['1.4.4 (advice)'], severity: 'cosmetic', visible: false, fix: 'Allow zoom to at least 500%.' },
};

const BY_IMPACT = { critical: 'blocks', serious: 'hinders', moderate: 'hinders', minor: 'cosmetic' };
export const severityOfImpact = (impact) => BY_IMPACT[impact] || 'hinders';

export const describeRule = (finding) => {
  const known = RULES[finding.rule];
  return {
    criteria: known?.criteria || (finding.criteria?.length ? finding.criteria : ['(no WCAG criterion: advice)']),
    severity: known?.severity || severityOfImpact(finding.impact),
    visible: known?.visible ?? false,
    fix: known?.fix || finding.help,
  };
};

export const SEVERITY_ORDER = ['blocks', 'hinders', 'cosmetic'];
export const SEVERITY_WORDS = { blocks: 'Blocks a user', hinders: 'Hinders', cosmetic: 'Cosmetic' };
