import type { EnqueueOptions, JobQueue } from '@crypt/ai';
import { PgBoss } from 'pg-boss';

/**
 * The only place pg-boss is imported. Job tables live in the agent schema (our Postgres, no
 * Redis). The schema already exists from the migration, so pg-boss must not try to create it.
 */
export function createBoss(connectionString: string) {
  return new PgBoss({ connectionString, schema: 'agent', createSchema: false });
}

export type Boss = ReturnType<typeof createBoss>;

export function createPgBossJobQueue(boss: Boss): JobQueue {
  return {
    async enqueue(name: string, payload: unknown, options?: EnqueueOptions) {
      await boss.send(name, payload as object, options?.singletonKey ? { singletonKey: options.singletonKey } : {});
    },
  };
}

export interface ConsumedJob {
  id: string;
  data: unknown;
}

export async function registerConsumer(
  boss: Boss,
  name: string,
  handler: (job: ConsumedJob) => Promise<void>,
) {
  await boss.createQueue(name);
  await boss.work(name, async (jobs) => {
    for (const job of jobs) await handler({ id: job.id, data: job.data });
  });
}
