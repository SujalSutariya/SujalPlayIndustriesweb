import { base } from "./site";
export function count(event) {
  if (
    import.meta.env.VITE_SPI_TRAFFIC !== "true" ||
    navigator.doNotTrack === "1" ||
    navigator.globalPrivacyControl
  )
    return;
  const parts = location.pathname.split("/");
  const page =
    parts[1] === "products" && parts.length === 4
      ? location.pathname
      : "/" + (parts[1] || "");
  fetch(base + "/traffic", {
    method: "POST",
    credentials: "omit",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({ event, page }),
  }).catch(() => {});
}
export function clickMetric(e) {
  const link = e.target.closest("a");
  if (link?.hostname === "wa.me" || link?.hostname === "api.whatsapp.com")
    count("whatsapp");
  else if (
    link?.hasAttribute("download") &&
    /catalogue/i.test(link.download + link.textContent)
  )
    count("catalogue");
}
