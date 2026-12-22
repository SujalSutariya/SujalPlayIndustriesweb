import ReactDOM from "react-dom/client";
import { boot } from "./live/site";

import "./index.css";

import Lenis from "lenis";

const lenis = new Lenis({
  duration: 1.2,
  smoothWheel: !matchMedia("(prefers-reduced-motion: reduce)").matches,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

const root = document.getElementById("root");
root.innerHTML =
  '<div class="spi-load" role="status"><div class="spi-reveal" aria-hidden="true"></div><strong>Sujal Play Industries</strong><span>Khushiyon Ka Khajana</span><i></i></div>';
if (
  location.pathname === "/" &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
)
  root.innerHTML =
    '<div role="status" aria-label="Loading Sujal Play Industries" style="min-height:100svh;background:#151517;display:grid;place-items:center;color:white"><span class="spiPreparing">Loading…</span></div>';
for (const event of ["contextmenu", "dragstart"])
  document.addEventListener(event, (e) => {
    if (e.target instanceof HTMLImageElement) e.preventDefault();
  });
boot()
  .then(async (failed) => {
    const { default: App } = await import("./App");
    if (failed.length) {
      console.warn("Unavailable public data", failed);
      const banner = document.createElement("button");
      banner.textContent =
        "Data unavailable · " + failed.join(", ") + " · Retry";
      banner.style.cssText =
        "max-width:90vw;position:fixed;bottom:14px;left:12px;background:#222;color:white;z-index:9999;border:0;border-radius:9px;padding:12px;cursor:pointer";
      banner.onclick = () => location.reload();
      document.body.append(banner);
    }
    ReactDOM.createRoot(document.getElementById("root")).render(<App />);
  })
  .catch((e) => {
    console.error(e);
    root.textContent = "Could not load website. Please reload.";
  });
