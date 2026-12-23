"use strict";

/**
 * THE HONORS BUILDER IS OFF UNLESS AN OPERATOR TURNS IT ON (the owner's AI-12
 * of 2026-12-22; docs/plans/switch-ledger/notes/honors-builder-off.md).
 *
 *   platformSettings/honorsAiBuilder { allowed: true }   on
 *   no document, false, or anything else                 off
 *
 * It is the one builder that sends a lesson to Google's AI. No function writes
 * the document, and firestore.rules refuses it to every browser. The button is
 * a second lock, in the browser's code (HONORS_AI_BUILDER_ON,
 * src/services/assignmentAiService.js): turning the builder back on takes both.
 *
 * A setting that cannot be read is off: this one fails closed.
 */

const SETTING = ["platformSettings", "honorsAiBuilder"];
const HONORS_AI_BUILDER_OFF_MESSAGE = "Building Honors depth with MathMaster AI is turned off. Nothing was sent.";

async function honorsAiBuilderOn(db) {
  try {
    const snapshot = await db.collection(SETTING[0]).doc(SETTING[1]).get();
    return snapshot.exists && snapshot.data()?.allowed === true;
  } catch {
    return false;
  }
}

module.exports = { HONORS_AI_BUILDER_OFF_MESSAGE, honorsAiBuilderOn };
