"use strict";

/**
 * THE CHILD PROCESS THAT READS A LESSON PDF (lib/lessonPdfText.js readInChildProcess). It takes the file's bytes on its
 * standard input, reads them with the library in this process, and writes one line of JSON after a marker on its standard
 * output. The parent watches its memory and its time and kills it if either passes its limit. It reads nothing else, writes
 * nothing else and touches no database, and it is started with a bare environment (a PATH and its limits).
 */
const { readLessonPdfTextInProcess, LessonPdfError, LESSON_PDF_LIMITS } = require("./lessonPdfText");

const MARK = "\n@@LESSON_PDF_RESULT@@";
const chunks = [];
process.stdin.on("data", (chunk) => chunks.push(chunk));
process.stdin.on("end", async () => {
  let answer;
  try {
    let limits = LESSON_PDF_LIMITS;
    try { limits = { ...LESSON_PDF_LIMITS, ...JSON.parse(process.env.LESSON_PDF_LIMITS || "{}") }; } catch { limits = LESSON_PDF_LIMITS; }
    answer = { ok: true, result: await readLessonPdfTextInProcess(Buffer.concat(chunks), { limits }) };
  } catch (error) {
    answer = error instanceof LessonPdfError
      ? { ok: false, code: error.code, message: error.message }
      : { ok: false, code: "unreadable", message: "That PDF could not be read." };
  }
  process.stdout.write(MARK + JSON.stringify(answer), () => process.exit(0));
});
