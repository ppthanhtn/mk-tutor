// Automatic updates of the installed app (Android Chrome "Install app" / Home Screen).
//
// Every deploy ships a service worker with a new build id, so the browser sees a new version
// when it checks: at every start, whenever the app comes back to the screen, and every 30 minutes.
// The new worker takes over at once; the page then reloads itself the next time the child is on
// the map, so a level is never cut off. Saved data lives in localStorage of the same address and
// is untouched by an update (old saves are read by the same schema, new fields get defaults).
import { useEffect, useState } from "react";

const EVERY = 30 * 60 * 1000;
const RESUME = "mk-tutor:resume";

/** True when this page load is the app reloading itself for an update (read once, at start). */
export const RESUMED_AFTER_UPDATE = (() => {
  try {
    const yes = sessionStorage.getItem(RESUME) === "map";
    sessionStorage.removeItem(RESUME);
    return yes;
  } catch {
    return false;
  }
})();

export function useAutoUpdate(safe: boolean) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sw = "serviceWorker" in navigator ? navigator.serviceWorker : undefined;
    // No worker in control yet (first visit, file://, dev): nothing to switch from.
    if (!sw?.controller) return;
    const onChange = () => setReady(true);
    const check = () => {
      sw.getRegistration()
        .then((r) => r?.update())
        .catch(() => {
          // Offline or the site is down: try again next time.
        });
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    sw.addEventListener("controllerchange", onChange);
    document.addEventListener("visibilitychange", onVisible);
    const id = setInterval(check, EVERY);
    return () => {
      sw.removeEventListener("controllerchange", onChange);
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (ready && safe) {
      // Come back straight to the map, not the name screen.
      sessionStorage.setItem(RESUME, "map");
      location.reload();
    }
  }, [ready, safe]);
}
