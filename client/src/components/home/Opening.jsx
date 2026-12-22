import { useEffect, useRef } from "react";

export default function Opening({ close }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current,
      g = c.getContext("2d");
    if (!g) return;
    const icon = new Image();
    let frame,
      disposed = false;
    icon.onload = () => {
      if (disposed) return;
      const w = innerWidth,
        h = innerHeight,
        d = Math.min(devicePixelRatio, 1.75);
      const size = Math.min(w * 0.43, h * 0.32, 244),
        step = w < 640 ? 5 : 4;
      const mask = document.createElement("canvas");
      mask.width = mask.height = 200;
      const m = mask.getContext("2d", { willReadFrequently: true });
      m.drawImage(icon, 0, 0, 200, 200);
      const rgba = m.getImageData(0, 0, 200, 200).data;
      const pts = [];
      for (let y = 0; y < 200; y += step)
        for (let x = 0; x < 200; x += step) {
          const k = (200 * y + x) * 4;
          if (rgba[k + 3] < 100 || rgba[k + 1] > 160) continue;
          pts.push([
            ((x - 100) * size) / 200,
            ((y - 100) * size) / 200,
            Math.random() * 6.283,
            Math.random() * 0.24,
            0.23 + Math.random() * 0.52,
          ]);
        }
      c.width = w * d;
      c.height = h * d;
      g.scale(d, d);
      g.translate(w / 2, h * 0.45);
      const begin = performance.now();
      function draw(now) {
        const t = (now - begin) / 1000;
        g.clearRect(-w / 2, -h * 0.45, w, h);
        g.fillStyle = "#ff3347";
        g.beginPath();
        for (const [x, y, a, delay, r] of pts) {
          const u = Math.max(0, 1 - Math.max(0, t - delay) / 0.92) ** 2;
          const angle = a + u * 1.55,
            dist = u * r * Math.max(w, h);
          const px = x + Math.cos(angle) * dist,
            py = y + Math.sin(angle) * dist;
          const radius = (size / 200) * step * (0.44 + u * 0.25);
          g.moveTo(px + radius, py);
          g.arc(px, py, radius, 0, Math.PI * 2);
        }
        g.fill();
        if (t > 1) {
          g.globalAlpha = Math.min(1, (t - 1) * 5);
          g.drawImage(icon, -size / 2, -size / 2, size, size);
          g.globalAlpha = 1;
        }
        if (t < 1.25) frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    };
    icon.src = import.meta.env.BASE_URL + "brand/spi-icon.png";
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="spiOpening spiWindow" onClick={close}>
      <div className="leaves" aria-hidden="true">
        <span />
        <span />
      </div>
      <canvas ref={ref} aria-hidden="true" />
      <div className="windowName">
        <strong>Sujal Play Industries</strong>
        <small>KHUSHIYON KA KHAJANA</small>
      </div>
      <button type="button" onClick={close}>
        Skip intro ↗
      </button>
    </div>
  );
}
