import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";
import "./shared/theme/tokens.css";
import "./styles/base.css";
import "./shared/ui/ui.css";
import "./app/app.css";
import { App } from "./app/App";
import { installAudio } from "./shared/audio/audio";
import { requestPersistence } from "./shared/storage/storage";

installAudio();
requestPersistence();
// iPad Safari ignores user-scalable=no, so stop page pinch-zoom here. Games handle their own.
document.addEventListener("gesturestart", (event) => event.preventDefault());
document.addEventListener("contextmenu", (event) => event.preventDefault());
// A page left open across an update may ask for a file that has been replaced: fetch the new version.
window.addEventListener("vite:preloadError", () => location.reload());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
