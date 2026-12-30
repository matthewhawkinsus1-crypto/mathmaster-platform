// A NEW TEACHER'S FIRST DAY: the build folds it from its one switch (src/platform/teacher/firstDay/firstDaySwitch.js).
// Without this line the screens still draw as before, but their code stays in what a teacher downloads.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('vite.config.js defines the constant from the switch', () => {
  const config = readFileSync(new URL('../../vite.config.js', import.meta.url), 'utf8');
  assert.match(config, /^import \{ TEACHER_FIRST_DAY \} from '\.\/src\/platform\/teacher\/firstDay\/firstDaySwitch\.js'$/m);
  assert.match(config, /^\s*'globalThis\.__TEACHER_FIRST_DAY__': JSON\.stringify\(TEACHER_FIRST_DAY\),$/m);
});
