/* One process of the whole-bank check: takes jobs from run.mjs and answers each. */
import '../operatorLoadGuard.mjs';

// Loaded when the first job of its kind comes: the lesson side brings every tool's grader.
let pathRows = null;
let lessonItems = null;

process.on('message', async ({ index, job }) => {
  try {
    if (job.kind === 'path') pathRows ??= await import('./pathRows.mjs');
    else lessonItems ??= await import('./lessonItems.mjs');
    const result = job.kind === 'path' ? await pathRows.checkPathDocument(job.document, job.options)
      : job.kind === 'lesson' ? lessonItems.checkLesson(job.file, job.options)
        : lessonItems.checkFamily(job.key, job.options);
    process.send({ index, result });
  } catch (error) {
    process.send({ index, error: String(error?.stack || error).slice(0, 600) });
  }
});
