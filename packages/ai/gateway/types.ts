/** Interfaces only. Feature code depends on these, never on a vendor SDK. */

export type ModelPurpose = 'answer' | 'themes' | 'embeddings' | 'link-reason';

export interface ModelRequest {
  userId: string;
  purpose: ModelPurpose;
}

/** Opaque handle to a resolved model (Crypt Cloud or BYOK). Shape grows with the gateway. */
export interface ModelHandle {
  source: 'crypt-cloud' | 'byok';
  modelId: string;
}

export interface ModelGateway {
  forRequest(request: ModelRequest): Promise<ModelHandle>;
}

export interface RetrievedPassage {
  id: string;
  url: string;
  title: string;
  text: string;
}

export interface Retriever {
  search(query: { text: string; limit?: number }): Promise<RetrievedPassage[]>;
}

export interface EnqueueOptions {
  /** Use a per-user singletonKey for anything that can burst. */
  singletonKey?: string;
}

export interface JobQueue {
  enqueue(name: string, payload: unknown, options?: EnqueueOptions): Promise<void>;
}

export interface BlobStore {
  put(key: string, body: Uint8Array, contentType?: string): Promise<void>;
  get(key: string): Promise<Uint8Array | null>;
  delete(key: string): Promise<void>;
}

/** Span attributes carry IDs and counts only, never note text (private or not). */
export type SpanAttributes = Record<string, string | number | boolean>;

export interface Span {
  setAttributes(attributes: SpanAttributes): void;
  end(): void;
}

export interface Tracer {
  startSpan(name: string, attributes?: SpanAttributes): Span;
}
