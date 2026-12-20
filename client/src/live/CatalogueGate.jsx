import { useEffect, useState } from "react";
import { loadCatalogue } from "./site";
export default function CatalogueGate({ children }) {
  const [state, set] = useState("loading");
  useEffect(() => {
    let active = true;
    if (state === "loading")
      loadCatalogue()
        .then(() => active && set("loaded"))
        .catch(() => active && set("error"));
    return () => {
      active = false;
    };
  }, [state]);
  if (state === "loaded") return children;
  return (
    <section style={{ padding: "170px 7vw", minHeight: "75vh" }} role="status">
      {state === "error" ? (
        <button onClick={() => set("loading")}>
          Catalogue unavailable. Retry
        </button>
      ) : (
        <>
          <p>Loading products…</p>
          <div style={{ display: "flex", gap: 14 }}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  aspectRatio: 1,
                  borderRadius: 18,
                  background: "#f3f0eb",
                }}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
