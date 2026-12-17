const { defineSecret } = require("firebase-functions/params");

const GOOGLE_OAUTH_CLIENT_ID = defineSecret("GOOGLE_OAUTH_CLIENT_ID");
const GOOGLE_OAUTH_CLIENT_SECRET = defineSecret("GOOGLE_OAUTH_CLIENT_SECRET");
const LINK_ENCRYPTION_KEY = defineSecret("LINK_ENCRYPTION_KEY");
const OPENAI_API_KEY = defineSecret("OPENAI_API_KEY");
const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");

// MathMaster's own address (decision 66, the owner's, 2026-12-12): every link
// the server writes opens it. The old address, mathmaster-aleks.web.app, still
// answers and sends a visitor on to the same page here (index.html).
const CANONICAL_STUDENT_APP_BASE_URL = "https://app.mathmasterlearning.org";

// Where a Classroom post's link points: the launch-token functions, reached
// through firebase.json's Hosting rewrites on the same address, so a post
// never shows the project's cloudfunctions.net host to a student. Posts made
// before decision 66 keep their cloudfunctions.net links, which still work.
const CANONICAL_FUNCTIONS_BASE_URL = CANONICAL_STUDENT_APP_BASE_URL;

function readSecret(secretParam, envName) {
  try {
    const value = secretParam.value();
    if (value) return value;
  } catch {
    // Local scripts that import the module outside a Functions runtime can
    // still use ordinary environment variables.
  }

  const fallback = process.env[envName];
  if (!fallback) {
    throw new Error(`${envName} is not configured.`);
  }
  return fallback;
}

function readPublicEnv(name, fallback = "") {
  return process.env[name] || fallback;
}

function readStudentAppBaseUrl() {
  const configured = readPublicEnv("APP_BASE_URL", CANONICAL_STUDENT_APP_BASE_URL);

  // Local emulator work may intentionally point at localhost. Production
  // student launches are pinned to MathMaster's own address so an old Vercel or preview
  // environment value can never redirect a Classroom assignment away from the
  // canonical MathMaster app.
  if (process.env.FUNCTIONS_EMULATOR === "true") {
    return configured || CANONICAL_STUDENT_APP_BASE_URL;
  }

  try {
    const parsed = new URL(configured);
    if (parsed.origin === CANONICAL_STUDENT_APP_BASE_URL) {
      return CANONICAL_STUDENT_APP_BASE_URL;
    }
  } catch {
    // Fall through to the production-safe canonical host.
  }

  return CANONICAL_STUDENT_APP_BASE_URL;
}

// The base of a launch link the server writes. In production always MathMaster's
// own address, whatever FUNCTIONS_BASE_URL says, so a stale deploy value can
// never print the project's function host in a Classroom post. The emulator
// may point at its own functions host.
function readFunctionsBaseUrl() {
  if (process.env.FUNCTIONS_EMULATOR === "true") {
    const configured = String(readPublicEnv("FUNCTIONS_BASE_URL") || "").trim().replace(/\/$/, "");
    return configured || CANONICAL_FUNCTIONS_BASE_URL;
  }
  return CANONICAL_FUNCTIONS_BASE_URL;
}

module.exports = {
  GOOGLE_OAUTH_CLIENT_ID,
  GOOGLE_OAUTH_CLIENT_SECRET,
  LINK_ENCRYPTION_KEY,
  OPENAI_API_KEY,
  GEMINI_API_KEY,
  GOOGLE_API_SECRETS: [GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET],
  GOOGLE_AND_LINK_SECRETS: [GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, LINK_ENCRYPTION_KEY],
  ASSIGNMENT_AI_SECRETS: [OPENAI_API_KEY],
  HONORS_ASSIGNMENT_AI_SECRETS: [GEMINI_API_KEY],
  readGoogleClientId: () => readSecret(GOOGLE_OAUTH_CLIENT_ID, "GOOGLE_OAUTH_CLIENT_ID"),
  readGoogleClientSecret: () => readSecret(GOOGLE_OAUTH_CLIENT_SECRET, "GOOGLE_OAUTH_CLIENT_SECRET"),
  readLinkEncryptionKey: () => readSecret(LINK_ENCRYPTION_KEY, "LINK_ENCRYPTION_KEY"),
  readOpenAiApiKey: () => readSecret(OPENAI_API_KEY, "OPENAI_API_KEY"),
  readGeminiApiKey: () => readSecret(GEMINI_API_KEY, "GEMINI_API_KEY"),
  readPublicEnv,
  readStudentAppBaseUrl,
  readFunctionsBaseUrl,
  CANONICAL_STUDENT_APP_BASE_URL,
  CANONICAL_FUNCTIONS_BASE_URL,
};
