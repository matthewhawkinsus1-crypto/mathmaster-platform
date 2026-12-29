// Deliberately dependency-free: everything here is pure crypto, validation and
// Firestore-shaped data, so it can be unit tested without a Functions runtime.
const crypto = require("crypto");
const { districtStampFor } = require("./districtStamp");

// Collections that only the Admin SDK may touch. `firestore.rules` denies all
// client access to every one of them; the helpers below are the single place
// where their shapes are defined.
const CREDENTIALS_COLLECTION = "studentCredentials";
const DIRECTORY_COLLECTION = "studentDirectory";
const ALIAS_COLLECTION = "studentAliases";
const TEACHER_COLLECTION = "teacherDirectory";
const JOIN_CODE_COLLECTION = "classJoinCodes";
const THROTTLE_COLLECTION = "authThrottle";
const ADMIN_AUDIT_COLLECTION = "adminAuditLog";

// MathMaster has one immutable root administrator. This identity is not
// bootstrapped from an environment variable: removing INITIAL_TEACHER_EMAILS
// after rollout must never strand the platform without an administrator.
// Additional staff are granted the ordinary teacher role by this account.
//
// It is declared once, as a fingerprint, in functions/shared/rolePolicyIdentity.cjs.
const rootAdministrator = require("../shared/rolePolicyIdentity.cjs");

const STUDENT_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{1,63}$/;
const PASSCODE_PATTERN = /^\d{4,8}$/;

// Sign-in throttling. A class of thirty students fat-fingering a PIN should
// never trip the lockout, but an automated guesser should stall almost
// immediately.
const MAX_FAILED_ATTEMPTS = 8;
const LOCKOUT_MS = 10 * 60 * 1000;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
// A whole class sets up together and mistypes: several mistakes for every
// student of a large class.
const MAX_CLASS_SETUP_MISSES = 100;
// A teacher's Reset PIN lets a student choose a PIN for this long.
const PIN_RESET_STANDS_MS = 7 * 24 * 60 * 60 * 1000;
const PIN_RESET_TOO_OLD = "Your teacher reset your PIN more than 7 days ago. Ask them to press Reset PIN again";

// Join codes are read aloud in a classroom and typed on phones, so the
// alphabet drops every character pair that sounds or looks alike
// (0/O, 1/I/L, 2/Z, 5/S, 8/B).
const JOIN_CODE_ALPHABET = "ACDEFGHJKMNPQRTUVWXY34679";
const JOIN_CODE_LENGTH = 6;

// A set-up code: one student's own, from their teacher, used once (docs/plans/2026-12-28-student-set-up-code-design.md).
const SETUP_CODE_LENGTH = 8;
const SETUP_CODE_CLASS_MS = 14 * 24 * 60 * 60 * 1000;
const SETUP_CODE_ONE_MS = 7 * 24 * 60 * 60 * 1000;
const SETUP_CODES_FLAG = "studentSetupCodes";
const SETUP_CODE_REFUSED = "That code did not work. Check it, or ask your teacher for a new one.";

// PINs a student would pick in three seconds and an attacker would guess in
// one. Rejected at the point they are chosen rather than at sign-in.
const BANNED_PASSCODES = new Set([
  "0000", "1111", "2222", "3333", "4444", "5555", "6666", "7777", "8888", "9999",
  "1234", "12345", "123456", "1234567", "12345678", "4321", "54321", "654321",
  "1212", "0123", "1122", "1010", "2020", "2468", "1379", "1004", "6969",
]);

class AuthInputError extends Error {
  constructor(code, message, details = undefined) {
    super(message);
    this.name = "AuthInputError";
    this.code = code;
    this.details = details;
  }
}

/**
 * Validates a typed student ID and returns it with surrounding whitespace
 * removed but its casing intact. Existing `grades` documents are keyed by
 * whatever a teacher originally typed, so the raw form stays authoritative for
 * data; `studentIdKey` below is what makes sign-in case-insensitive.
 */
function normalizeStudentId(value) {
  const cleaned = String(value ?? "").trim();
  if (!STUDENT_ID_PATTERN.test(cleaned)) {
    throw new AuthInputError(
      "invalid-argument",
      "Student ID must be 2-64 letters, numbers, dots, dashes or underscores.",
    );
  }
  return cleaned;
}

/**
 * The case-insensitive lookup key for a student ID. Credentials, aliases,
 * throttling and the Firebase UID all hang off this, so `ab-12`, `AB-12` and
 * `Ab-12` are one account no matter how a student types it on a phone.
 */
function studentIdKey(value) {
  return normalizeStudentId(value).toUpperCase();
}

/** Emails are the document ID for directory lookups, so they get one canonical form. */
function normalizeEmail(value) {
  const cleaned = String(value ?? "").trim().toLowerCase();
  if (!cleaned || !cleaned.includes("@") || cleaned.includes("/") || cleaned.length > 320) {
    throw new AuthInputError("invalid-argument", "A valid email address is required.");
  }
  return cleaned;
}

function isRootAdminEmail(value) {
  try {
    return rootAdministrator.isRootAdminEmail(normalizeEmail(value));
  } catch {
    return false;
  }
}

function normalizeJoinCode(value) {
  const cleaned = String(value ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (cleaned.length < 4 || cleaned.length > 12) {
    throw new AuthInputError("invalid-argument", "That class code does not look right.");
  }
  return cleaned;
}

function assertPasscodeShape(value) {
  const cleaned = String(value ?? "").trim();
  if (!PASSCODE_PATTERN.test(cleaned)) {
    throw new AuthInputError("invalid-argument", "Choose a PIN of 4 to 8 digits.");
  }
  if (BANNED_PASSCODES.has(cleaned) || /^(\d)\1+$/.test(cleaned)) {
    throw new AuthInputError("invalid-argument", "That PIN is too easy to guess. Pick a different one.");
  }
  return cleaned;
}

function randomCode(length) {
  const bytes = crypto.randomBytes(length);
  let code = "";
  for (let index = 0; index < length; index += 1) {
    code += JOIN_CODE_ALPHABET[bytes[index] % JOIN_CODE_ALPHABET.length];
  }
  return code;
}
const generateJoinCode = () => randomCode(JOIN_CODE_LENGTH);

/**
 * scrypt with a per-credential salt. PINs have a tiny keyspace, so the work
 * factor plus the sign-in lockout — not the hash alone — is what makes offline
 * and online guessing expensive.
 */
function hashPasscode(passcode, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(String(passcode), salt, 64).toString("hex");
  return { algorithm: "scrypt", salt, hash: derived, version: 1 };
}

function verifyPasscode(passcode, credential) {
  if (!credential || !credential.hash || !credential.salt) return false;
  const stored = Buffer.from(credential.hash, "hex");
  const derived = crypto.scryptSync(String(passcode), credential.salt, stored.length || 64);
  if (stored.length !== derived.length) return false;
  return crypto.timingSafeEqual(stored, derived);
}

/** Emails allowed to become teachers before anyone has been invited in-app. */
function bootstrapTeacherEmails() {
  return String(process.env.INITIAL_TEACHER_EMAILS || "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Fixed-window counter keyed by student ID. Returns the remaining lockout in
 * milliseconds when the caller must be turned away without a hash comparison.
 */
async function checkThrottle(db, key, now = Date.now()) {
  const snapshot = await db.collection(THROTTLE_COLLECTION).doc(key).get();
  if (!snapshot.exists) return { locked: false, retryAfterMs: 0 };

  const data = snapshot.data() || {};
  const lockedUntil = Number(data.lockedUntil || 0);
  if (lockedUntil > now) return { locked: true, retryAfterMs: lockedUntil - now };
  return { locked: false, retryAfterMs: 0 };
}

async function recordFailedAttempt(db, key, now = Date.now(), { maxFailures = MAX_FAILED_ATTEMPTS } = {}) {
  const ref = db.collection(THROTTLE_COLLECTION).doc(key);
  const stamp = await districtStampFor(null, { guessCounter: true });
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.exists ? snapshot.data() || {} : {};
    const windowStart = Number(data.windowStart || 0);
    const withinWindow = now - windowStart < ATTEMPT_WINDOW_MS;
    const failures = (withinWindow ? Number(data.failures || 0) : 0) + 1;
    const locked = failures >= maxFailures;

    transaction.set(ref, stamp(ref, {
      failures: locked ? 0 : failures,
      windowStart: withinWindow ? windowStart || now : now,
      lockedUntil: locked ? now + LOCKOUT_MS : 0,
      updatedAt: now,
    }, { stored: snapshot }));

    return {
      locked,
      attemptsRemaining: Math.max(0, maxFailures - failures),
      retryAfterMs: locked ? LOCKOUT_MS : 0,
    };
  });
}

async function clearThrottle(db, key) {
  await db.collection(THROTTLE_COLLECTION).doc(key).delete().catch(() => {});
}

function describeLockout(retryAfterMs) {
  const minutes = Math.max(1, Math.ceil(retryAfterMs / 60000));
  return `Too many incorrect PINs. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}, or ask your teacher to reset it.`;
}

/** The counter of a student's own wrong tries, however they were made. */
const studentThrottleKey = (key) => `student_${key}`;
/** The counter of a class code's first-time set-ups. */
const classSetupThrottleKey = (code) => `classSetup_${code}`;

const minutesFrom = (retryAfterMs) => {
  const minutes = Math.max(1, Math.ceil(retryAfterMs / 60000));
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
};
function describeClassSetupPause(retryAfterMs) {
  return `Too many student IDs were typed wrong with this class code. Ask your teacher for a new class code, or try again in ${minutesFrom(retryAfterMs)}.`;
}

/** Whether this credential holds a PIN the student signs in with now. */
const pinIsSet = (credential) => Boolean(credential?.hash) && credential.resetRequired !== true;

/** A stored time in milliseconds; NaN for none. */
const storedMillis = (value) => (typeof value?.toMillis === "function" ? value.toMillis() : Date.parse(value));

/** Whether the teacher's Reset PIN is recent enough to choose a new PIN. */
const pinResetStands = (credential, now = Date.now()) => credential?.resetRequired === true
  && now - storedMillis(credential.updatedAt) <= PIN_RESET_STANDS_MS;

const NOT_IN_A_CLASS = "This student ID is not in a class yet. Ask your teacher to add you to their class.";

/** The Google address the roster has for a student (from the Classroom roster); "" for none. */
const rosterGoogleEmail = (record) => String(record?.googleEmail || "").trim().toLowerCase();

/* ------------------------------ set-up codes ------------------------------ */

/** Whether set-up codes are in use (platformFlags/studentSetupCodes, the administrator's switch). Off with no record. */
async function setupCodesOn(db) {
  const flag = await db.collection("platformFlags").doc(SETUP_CODES_FLAG).get();
  return flag.exists && flag.data()?.on === true;
}

const scryptText = (text, salt) => new Promise((resolve, reject) => {
  crypto.scrypt(String(text), salt, 64, (error, derived) => (error ? reject(error) : resolve(derived)));
});

/** A new code for a student of `teacher`: as printed, and what is stored of it. */
async function makeSetupCode(teacher, { lastsMs, now = Date.now() }) {
  const code = randomCode(SETUP_CODE_LENGTH);
  const salt = crypto.randomBytes(16).toString("hex");
  return {
    code: `${code.slice(0, 4)}-${code.slice(4)}`,
    stored: {
      setupCode: { hash: (await scryptText(code, salt)).toString("hex"), salt, expiresAtMs: now + lastsMs, madeAtMs: now, teacher },
    },
  };
}

/** Whether `typed` is the student's code, not yet used, in date, and from the teacher they still have. */
async function setupCodeOpens(credential, teacher, typed, now = Date.now()) {
  const held = credential?.setupCode;
  const cleaned = String(typed ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  // Worked out whether or not there is a code.
  const derived = await scryptText(cleaned, held?.salt || "no-code");
  const stored = Buffer.from(String(held?.hash || ""), "hex");
  return stored.length === derived.length && crypto.timingSafeEqual(stored, derived)
    && Number(held.expiresAtMs) > now && held.teacher === teacher;
}

/** The code a student has been given and not used, for their teacher's list: its dates, never the code. */
const setupCodeDates = (credential, now = Date.now()) => (credential?.setupCode && Number(credential.setupCode.expiresAtMs) > now
  ? { madeAt: new Date(credential.setupCode.madeAtMs).toISOString(), expiresAt: new Date(credential.setupCode.expiresAtMs).toISOString() }
  : null);

module.exports = {
  AuthInputError,
  ALIAS_COLLECTION,
  ADMIN_AUDIT_COLLECTION,
  CREDENTIALS_COLLECTION,
  DIRECTORY_COLLECTION,
  TEACHER_COLLECTION,
  JOIN_CODE_COLLECTION,
  THROTTLE_COLLECTION,
  LOCKOUT_MS,
  MAX_FAILED_ATTEMPTS,
  MAX_CLASS_SETUP_MISSES,
  NOT_IN_A_CLASS,
  PIN_RESET_TOO_OLD,
  SETUP_CODES_FLAG,
  SETUP_CODE_CLASS_MS,
  SETUP_CODE_ONE_MS,
  SETUP_CODE_REFUSED,
  assertPasscodeShape,
  bootstrapTeacherEmails,
  checkThrottle,
  classSetupThrottleKey,
  clearThrottle,
  describeClassSetupPause,
  describeLockout,
  generateJoinCode,
  hashPasscode,
  isRootAdminEmail,
  normalizeEmail,
  normalizeJoinCode,
  normalizeStudentId,
  pinIsSet,
  pinResetStands,
  recordFailedAttempt,
  rosterGoogleEmail,
  makeSetupCode,
  setupCodeDates,
  setupCodeOpens,
  setupCodesOn,
  studentIdKey,
  studentThrottleKey,
  verifyPasscode,
};
