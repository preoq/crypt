/**
 * OpenTelemetry setup. A no-op unless OTEL_EXPORTER_OTLP_ENDPOINT is set. Vendor SDK imports
 * stay in this adapter folder and are loaded lazily so the no-op path pulls in nothing.
 */
export async function startOtel(endpoint: string | undefined): Promise<() => Promise<void>> {
  if (!endpoint) return async () => {};
  const [{ NodeSDK }, { OTLPTraceExporter }] = await Promise.all([
    import('@opentelemetry/sdk-node'),
    import('@opentelemetry/exporter-trace-otlp-http'),
  ]);
  const sdk = new NodeSDK({
    serviceName: 'crypt-api',
    traceExporter: new OTLPTraceExporter({ url: `${endpoint.replace(/\/$/, '')}/v1/traces` }),
  });
  sdk.start();
  return () => sdk.shutdown();
}
