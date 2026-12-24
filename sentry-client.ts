// Lazy loader for the Sentry browser SDK.
//
// The SDK is imported dynamically so it stays out of the initial JS bundle:
// the performance budget (#11, scripts/check-budget.mjs) sums the gzip bytes
// of the scripts the exported HTML references, and the SDK costs ~79 KB gzip
// (~119 KB with Replay) — far over the +20 KB slack, which failed CI. Tradeoff:
// errors thrown before the SDK finishes loading are not captured.
//
// Both instrumentation-client.ts (page-load init, router transitions) and
// app/global-error.tsx (render errors) go through this module so the SDK is
// initialized at most once and only ever loaded on demand.

type SentryClient = typeof import("@sentry/nextjs");

let sentry: SentryClient | null = null;
let loading: Promise<SentryClient> | null = null;

export function getSentry(): SentryClient | null {
  return sentry;
}

export function loadSentry(): Promise<SentryClient> {
  if (!loading) {
    loading = import("@sentry/nextjs").then((Sentry) => {
      Sentry.init({
        dsn: "https://d63e843242c42704dd314c4db81bc770@o4512657200513024.ingest.de.sentry.io/4512657254514768",

        // Add optional integrations for additional features
        integrations: [Sentry.replayIntegration()],

        // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
        tracesSampleRate: 1,

        // Define how likely Replay events are sampled.
        // This sets the sample rate to be 10%. You may want this to be 100% while
        // in development and sample at a lower rate in production
        replaysSessionSampleRate: 0.1,

        // Define how likely Replay events are sampled when an error occurs.
        replaysOnErrorSampleRate: 1.0,

        // Turns off collection of data that could identify users. Adjust per category:
        // https://docs.sentry.io/platforms/javascript/configuration/options/#dataCollection
        dataCollection: {
          userInfo: false,
          graphQL: { document: false, variables: false },
          genAI: { inputs: false, outputs: false },
          databaseQueryData: false,
          queues: false,
          httpBodies: [],
          httpHeaders: {
            deny: ["forwarded", "-ip", "remote-", "via", "-user"],
          },
          cookies: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
          urlQueryParams: {
            deny: ["forwarded", "-ip", "remote-", "via", "-user"],
          },
        },
      });
      sentry = Sentry;
      return Sentry;
    });
  }
  return loading;
}

/** Capture an error, loading and initializing the SDK on demand if needed. */
export function captureException(error: unknown): void {
  void loadSentry().then((Sentry) => Sentry.captureException(error));
}
