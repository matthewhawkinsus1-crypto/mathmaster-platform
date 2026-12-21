/*
 * WHAT THE NEW STUDENT VIEW'S FRAME DRAWS FOR A STUDENT'S ACCOMMODATIONS
 * (docs/plans/2026-12-19-student-view-build-design-check.md, section 5, and
 * its table "The rest of the accommodations"; the build's slice 1b).
 *
 * Read only by the new view's later files, so with the build's switch off
 * nothing imports this.
 *
 * Pure. It takes what getStudentSupportPresentation (src/studentSupport.js)
 * returns, the one place today's screens read accommodations from, and says
 * what the frame's own parts do. Inside a question nothing changes: today's
 * QuestionEngine reads the same presentation itself.
 *
 * - Large text: the frame carries today's `mathmaster-support-large-text`.
 *   With the em widths (studentFrameLayout.js), larger text also moves a
 *   screen to the roomier layout.
 * - High contrast: the frame carries today's `mathmaster-support-high-contrast`.
 * - Declutter: the frame is new clutter, so it draws less: no breadcrumb, no
 *   points chip in the top bar (points stay on Rewards), no count badges on
 *   the rail or the bottom bar (the counts stay in the Assignments tabs), and
 *   one notice at a time. The Up place, the place names and the save status
 *   stay: they are how a student moves and knows the work is safe.
 * - No countdowns: the live chip and the phone's live bar show no time left
 *   (slice 1c draws them; the rule is here so it is decided once).
 * - Visual chunking: on a phone the task is not folded to one line (slice 5).
 * - No idle timer: the frame draws no idle overlay of its own, ever; today's
 *   one call in the question frame keeps the rule.
 * - Inclusion turns on six of these at once (studentSupport.js), so an
 *   inclusion student gets all six together. Nothing here reads `inclusion`
 *   itself: the presentation already carries what it means.
 */
export const STUDENT_FRAME_SUPPORT_CLASS = Object.freeze({
  largeText: 'mathmaster-support-large-text',
  highContrast: 'mathmaster-support-high-contrast',
});

export const studentFrameSupport = (presentation = null) => {
  const support = presentation && typeof presentation === 'object' ? presentation : {};
  const declutter = support.declutter === true;
  return Object.freeze({
    classNames: Object.freeze([
      support.largeText === true ? STUDENT_FRAME_SUPPORT_CLASS.largeText : null,
      support.highContrast === true ? STUDENT_FRAME_SUPPORT_CLASS.highContrast : null,
    ].filter(Boolean)),
    breadcrumb: !declutter,
    pointsChip: !declutter,
    countBadges: !declutter,
    noticeLimit: declutter ? 1 : Infinity,
    countdownTime: support.hideCountdowns !== true,
    foldTaskOnPhone: support.visualChunking !== true,
    // Never: the frame has no idle overlay for anyone (the design check, section 5).
    idleOverlay: false,
  });
};
