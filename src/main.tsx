import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/baloo-2/vietnamese-700.css";
import "@fontsource/baloo-2/vietnamese-800.css";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-800.css";
import "@fontsource/nunito/vietnamese-600.css";
import "@fontsource/nunito/vietnamese-700.css";
import "@fontsource/nunito/vietnamese-800.css";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "./styles.css";
import { App } from "./app";
import { watchKeyboard } from "./lib/keyboard";

watchKeyboard();
// Ask the browser not to clear our localStorage when space runs low (Safari especially).
void navigator.storage?.persist?.();
// Offline after the first visit when the app is served from a web address (not file://).
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && import.meta.env.PROD) {
  void navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
}

const root = document.getElementById("root");
if (!root) throw new Error("#root missing");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
