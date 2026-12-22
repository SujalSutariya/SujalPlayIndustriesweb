import { useRef, useEffect } from "react";
import { company } from "../../config/company";
import { productCategories } from "../../data/productCategories";
import { indiaPresence } from "../../data/indiaPresence";

function Count({ value, label }) {
  const n = useRef(null);
  useEffect(() => {
    const el = n.current;
    if (
      label === "Established" ||
      !/^\d+/.test(value) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const end = parseInt(value),
      suffix = String(value).slice(String(end).length);
    let frame;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        function step(now) {
          const p = Math.min(1, Math.max(0, (now - start) / 1350));
          el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + suffix;
          if (p < 1) frame = requestAnimationFrame(step);
        }
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, label]);
  return (
    <div>
      <strong aria-label={String(value)}>
        <span ref={n} aria-hidden="true">
          {value}
        </span>
      </strong>
      {label}
    </div>
  );
}
export default function Facts() {
  const established = Number(company.established) || 2005;
  const cities = new Set(
    indiaPresence.locations
      .filter((x) => x.published && x.city)
      .map((x) => x.city.trim().toLowerCase()),
  ).size;
  return (
    <section className="spiFacts">
      <Count value={established} label="Established" />
      <Count
        value={Math.max(0, new Date().getFullYear() - established - 1) + "+"}
        label="Years in manufacturing"
      />
      <Count
        value={productCategories.length || "Bharuch"}
        label={
          productCategories.length ? "Product categories" : "Gujarat, India"
        }
      />
      <Count
        value={cities || "Pan-India"}
        label={cities ? "Cities on our map" : "Installation support"}
      />
    </section>
  );
}
