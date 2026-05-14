/**
 * Lazy mixpanel client. The mixpanel-browser bundle is ~1MB — too heavy to
 * sit on the critical path of every page load. Instead, we import it
 * dynamically the first time a tracking call is made (after first paint).
 *
 * Pending events fired before the SDK is loaded are queued and flushed
 * once the module resolves.
 */

type MP = typeof import("mixpanel-browser").default;

let mpPromise: Promise<MP> | null = null;
const pending: Array<(mp: MP) => void> = [];

function getMixpanel(): Promise<MP> {
  if (mpPromise) return mpPromise;
  if (typeof window === "undefined") return Promise.reject(new Error("server"));

  mpPromise = import("mixpanel-browser").then((m) => {
    const mp = m.default;
    mp.init(
      process.env.NEXT_PUBLIC_MIXPANEL_TOKEN || "YOUR_MIXPANEL_TOKEN",
      {
        debug: process.env.NODE_ENV === "development",
        track_pageview: false, // we instrument navigation ourselves via Tracker
        persistence: "localStorage",
      }
    );
    // Flush anything queued during the load
    for (const cb of pending.splice(0)) cb(mp);
    return mp;
  });
  return mpPromise;
}

/**
 * Schedule mixpanel init to run AFTER first paint. Caller is meant to be the
 * Tracker mounted in the protected layout — by then the page is interactive.
 */
export function initMixpanel() {
  if (typeof window === "undefined") return;
  if ("requestIdleCallback" in window) {
    (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(
      () => {
        void getMixpanel();
      }
    );
  } else {
    setTimeout(() => void getMixpanel(), 800);
  }
}

export function trackEvent(
  eventName: string,
  properties?: Record<string, unknown>
) {
  if (typeof window === "undefined") return;
  if (mpPromise) {
    void mpPromise.then((mp) => mp.track(eventName, properties));
    return;
  }
  // Not loaded yet — queue, will flush when getMixpanel() resolves
  pending.push((mp) => mp.track(eventName, properties));
  void getMixpanel();
}

export function identifyUser(
  userId: string,
  properties?: Record<string, unknown>
) {
  if (typeof window === "undefined") return;
  const run = (mp: MP) => {
    mp.identify(userId);
    if (properties) mp.people.set(properties);
  };
  if (mpPromise) {
    void mpPromise.then(run);
  } else {
    pending.push(run);
    void getMixpanel();
  }
}

export function setUserProperties(properties: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const run = (mp: MP) => mp.people.set(properties);
  if (mpPromise) {
    void mpPromise.then(run);
  } else {
    pending.push(run);
    void getMixpanel();
  }
}
