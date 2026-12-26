"use strict";

/**
 * WHICH COMPANY'S AI ANSWERS A TEACHER'S REQUEST: THE ONE SWITCH, OFF.
 *
 *   platformSettings/aiProvider { provider: "anthropic" }   every teacher AI request goes to Anthropic
 *   no document, or { provider: "current" }                 today's two providers, as before this file
 *
 * The owner accepted one company for all of MathMaster's AI on 2026-12-22 (AI-13: "The AI is Anthropic API and it is
 * open"). Turning this on is a separate yes, and so is removing the other two providers. An operator writes the
 * document; firestore.rules refuses it to every browser.
 *
 * It takes a second lock: ANTHROPIC_KEY_BOUND (lib/config.js), because a function can read a key only when it was
 * deployed with it. Asked for Anthropic without it, a request is refused in plain words, and nothing is sent.
 *
 * A setting that cannot be read, or that names anything else, refuses the request. It never guesses a company: a
 * teacher's text must not go to one that was turned off.
 */

const { AiSpendError } = require("./aiSpend");
const config = require("./config");

const SETTING = ["platformSettings", "aiProvider"];
const AI_PROVIDERS = Object.freeze({ CURRENT: "current", ANTHROPIC: "anthropic" });

async function aiProviderFor(db) {
  let snapshot;
  try {
    snapshot = await db.collection(SETTING[0]).doc(SETTING[1]).get();
  } catch {
    snapshot = null;
  }
  const provider = snapshot?.exists === false ? AI_PROVIDERS.CURRENT : snapshot?.data?.()?.provider;
  if (!Object.values(AI_PROVIDERS).includes(provider)) throw new AiSpendError("unavailable", "AI features are not available right now. Nothing was sent. Try again later.");
  if (provider === AI_PROVIDERS.ANTHROPIC && !config.ANTHROPIC_KEY_BOUND) throw new AiSpendError("failed-precondition", "MathMaster's AI is being set up. Nothing was sent. An administrator needs to finish adding its key.");
  return provider;
}

module.exports = { AI_PROVIDERS, aiProviderFor };
