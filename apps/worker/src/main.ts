import { loadWorkerEnv } from '@crypt/config/env';
import { JOB_NAMES } from '@crypt/contract';
import { createBoss, createPgBossJobQueue, registerConsumer } from './adapters/pg-boss';
import { handleNoop, NOOP_QUEUE } from './jobs/noop';

const env = loadWorkerEnv(); // never parses DATABASE_URL_APP
const boss = createBoss(env.DATABASE_URL_AI);
boss.on('error', (err) => console.error(JSON.stringify({ event: 'pg_boss_error', name: err.name })));

await boss.start();
await registerConsumer(boss, NOOP_QUEUE, (job) => handleNoop(job));
console.log(JSON.stringify({ event: 'worker_started', queues: [NOOP_QUEUE] }));

if (env.NODE_ENV !== 'production') {
  // Proves the loop end to end in dev: enqueue one noop job and watch it run.
  await createPgBossJobQueue(boss).enqueue(
    JOB_NAMES.noop,
    { requestedAt: new Date().toISOString() },
    { singletonKey: 'dev-startup-noop' },
  );
}

const shutdown = async () => {
  await boss.stop({ graceful: true });
  process.exit(0);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
