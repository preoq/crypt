import { describe, expect, it } from 'vitest';
import {
  notImplementedJobQueue,
  notImplementedModelGateway,
  notImplementedRetriever,
  notImplementedTracer,
  NotImplementedError,
} from './index';

describe('not-implemented adapters', () => {
  it('reject instead of calling any vendor', async () => {
    await expect(notImplementedModelGateway.forRequest({ userId: 'u', purpose: 'answer' })).rejects.toBeInstanceOf(
      NotImplementedError,
    );
    await expect(notImplementedRetriever.search({ text: 'q' })).rejects.toThrow(/not implemented/);
    await expect(notImplementedJobQueue.enqueue('noop', {})).rejects.toThrow(/not implemented/);
    expect(() => notImplementedTracer.startSpan('x')).toThrow(/not implemented/);
  });
});
