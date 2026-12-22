// The school, and an untimed 25-question Test assigned to seven students (910001 to 910007). TZ=America/Chicago node seedTestForAll.mjs
import { seed } from './seed.mjs'; import { seedTest } from './extras.mjs'; import { teacherToken, callAs } from './teacher.mjs';
await seed('questions=real'); await seedTest({ students: ['910001', '910002', '910003', '910004', '910005', '910006', '910007'] });
const r = await callAs(await teacherToken())('assignTestCycleSessions', { assignmentId: 'lane-test', classId: 'c-alg2-p3' }); console.log('sessions', r.createdSessions); process.exit(0);
