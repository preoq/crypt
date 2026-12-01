import { JOB_NAMES, noopJobPayloadSchema } from '@crypt/contract';

export const NOOP_QUEUE = JOB_NAMES.noop;

/** Logs IDs only. Jobs must be idempotent and safe to retry; this one does nothing. */
export async function handleNoop(
  job: { id: string; data: unknown },
  log: (line: string) => void = console.log,
): Promise<void> {
  const payload = noopJobPayloadSchema.parse(job.data); // validate at the boundary
  log(JSON.stringify({ event: 'job_ran', job: NOOP_QUEUE, jobId: job.id, requestedAt: payload.requestedAt }));
}
