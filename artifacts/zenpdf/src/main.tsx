import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
root.render(<App />);

// Fade out the splash overlay after React's first render.
// rAF ensures we're past the browser's paint, the 80 ms delay
// lets React flush its initial commit so the app frame is visible
// before the overlay disappears.
requestAnimationFrame(() => {
  setTimeout(() => {
    const overlay = document.getElementById("splash-overlay");
    if (!overlay) return;
    overlay.style.opacity = "0";
    overlay.style.visibility = "hidden";
    overlay.addEventListener("transitionend", () => overlay.remove(), {
      once: true,
    });
  }, 80);
});
