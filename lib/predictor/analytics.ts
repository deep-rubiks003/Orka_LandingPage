/* Provider-agnostic analytics. Forwards events to whichever tool is present
   on the page (gtag / GTM dataLayer / Plausible / PostHog) and always emits a
   DOM CustomEvent so any listener can pick it up. Safe no-op if none exist. */

type Payload = Record<string, unknown>;

interface AnalyticsWindow extends Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  plausible?: (event: string, opts?: { props?: Payload }) => void;
  posthog?: { capture?: (event: string, props?: Payload) => void };
}

export function track(event: string, payload: Payload = {}): void {
  if (typeof window === "undefined") return;
  const w = window as AnalyticsWindow;

  try {
    if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event, ...payload });
  } catch {
    /* ignore */
  }
  try {
    if (typeof w.gtag === "function") w.gtag("event", event, payload);
  } catch {
    /* ignore */
  }
  try {
    if (typeof w.plausible === "function") w.plausible(event, { props: payload });
  } catch {
    /* ignore */
  }
  try {
    w.posthog?.capture?.(event, payload);
  } catch {
    /* ignore */
  }
  try {
    window.dispatchEvent(new CustomEvent("orka:analytics", { detail: { event, payload } }));
  } catch {
    /* ignore */
  }

  if (process.env.NODE_ENV !== "production") {
    console.debug("[analytics]", event, payload);
  }
}
