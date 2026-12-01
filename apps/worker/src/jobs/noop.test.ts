import { describe, expect, it, vi } from 'vitest';
import { handleNoop } from './noop';

describe('noop job', () => {
  it('logs that it ran, with IDs only', async () => {
    const log = vi.fn();
    await handleNoop({ id: 'job-1', data: { requestedAt: '2026-12-02T00:00:00.000Z' } }, log);
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.parse(log.mock.calls[0]?.[0] as string)).toMatchObject({ event: 'job_ran', jobId: 'job-1' });
  });

  it('rejects a payload that fails the contract schema', async () => {
    await expect(handleNoop({ id: 'job-2', data: { nope: true } }, vi.fn())).rejects.toThrow();
  });
});
