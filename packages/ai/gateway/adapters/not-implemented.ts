import type { BlobStore, JobQueue, ModelGateway, Retriever, Tracer } from '../types';

export class NotImplementedError extends Error {
  constructor(what: string) {
    super(`${what} is not implemented yet`);
    this.name = 'NotImplementedError';
  }
}

const fail = (what: string) => (): never => {
  throw new NotImplementedError(what);
};
const failAsync = (what: string) => async (): Promise<never> => {
  throw new NotImplementedError(what);
};

export const notImplementedModelGateway: ModelGateway = {
  forRequest: failAsync('ModelGateway.forRequest'),
};
export const notImplementedRetriever: Retriever = { search: failAsync('Retriever.search') };
export const notImplementedJobQueue: JobQueue = { enqueue: failAsync('JobQueue.enqueue') };
export const notImplementedBlobStore: BlobStore = {
  put: failAsync('BlobStore.put'),
  get: failAsync('BlobStore.get'),
  delete: failAsync('BlobStore.delete'),
};
export const notImplementedTracer: Tracer = { startSpan: fail('Tracer.startSpan') };
