/*
 * Grading declaration for the `responseFormats` registry tool: STAAR's own
 * non-multiple-choice answer types (docs/platform/RESPONSE_FORMATS_TOOL.md).
 *
 *   multiselect   "Select TWO correct answers."
 *   inlineChoice  drop-down menus inside sentences
 *   tileBoxes     tiles into answer boxes (drag, or tap then tap)
 *   matchTable    one column chosen in each row of a table
 *
 * Every mode is a choice among ids the question itself lists, checked against
 * keys the server holds — so every mode is server graded.
 *
 * Light by design: imported into the grading manifest. Never import grading
 * logic here — that belongs in ../tools/responseFormats.mjs.
 */
import { ANY_ENTRY } from '../blankWork.mjs';
import { SHARED, declareTool } from '../toolGraderDefinition.mjs';

// The views ResponseFormats.jsx routes to by exact `mode` match; anything else
// renders multiselect. responseFormatsModel.mjs's RESPONSE_FORMAT_MODES is the
// same list (tests/tools/responseFormatsSharedGrading.test.mjs).
const ROUTED_VIEWS = Object.freeze(['multiselect', 'inlineChoice', 'tileBoxes', 'matchTable']);

export default declareTool({
  // Work shape v1:
  //   multiselect   { selected: [optionId, …] }
  //   inlineChoice  { choices: [[dropdownId, optionId], …] }
  //   tileBoxes     { placements: [[boxId, tileId], …] }
  //   matchTable    { rows: [[rowId, columnId], …] }
  // Ids are values, never keys (responseFormatsModel.mjs, "PAIRS").
  contractVersion: 1,
  blank: ANY_ENTRY,
  defaultMode: 'multiselect',
  resolveMode: (question) => (ROUTED_VIEWS.includes(question?.mode) ? question.mode : 'multiselect'),
  modes: {
    multiselect: SHARED,
    inlineChoice: SHARED,
    tileBoxes: SHARED,
    matchTable: SHARED,
  },
});
