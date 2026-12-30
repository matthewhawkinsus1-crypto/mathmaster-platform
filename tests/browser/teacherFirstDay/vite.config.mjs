/*
 * The teacher-workflow harness (../teacherWorkflow/vite.config.mjs, the real app with in-memory fakes) with a new
 * teacher's first day switched on, for journeys.mjs. Test only: the app's own vite.config.js defines the switch
 * from src/platform/teacher/firstDay/firstDaySwitch.js, which stays false.
 */
import base from '../teacherWorkflow/vite.config.mjs';

export default {
  ...base,
  define: { ...base.define, 'globalThis.__TEACHER_FIRST_DAY__': 'true' },
  cacheDir: `${base.cacheDir}-first-day`,
  server: { ...base.server, port: Number(process.env.TEACHER_FIRST_DAY_PORT || 5191) },
};
