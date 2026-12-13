// What a deployment's environment holds, for this suite's own process, set before the functions load: where the
// functions answer (a local address no call reaches) and the key launch links are sealed with (a made-up test key).
// As tests/integration/callableIsolation/callableIsolationRunner.mjs sets them.
process.env.FUNCTIONS_BASE_URL ||= 'http://127.0.0.1:5999/demo-break-rehearsal/us-central1';
process.env.LINK_ENCRYPTION_KEY ||= 'cd'.repeat(32);
