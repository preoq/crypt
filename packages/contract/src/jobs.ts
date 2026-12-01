import { z } from 'zod';

/** Job names and payload schemas. Enqueue through JobQueue.enqueue(); validate again in the consumer. */
export const JOB_NAMES = { noop: 'noop' } as const;
export type JobName = (typeof JOB_NAMES)[keyof typeof JOB_NAMES];

export const noopJobPayloadSchema = z.object({ requestedAt: z.iso.datetime() });
export type NoopJobPayload = z.infer<typeof noopJobPayloadSchema>;
