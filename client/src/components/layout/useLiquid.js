import { useRef, useLayoutEffect } from "react";
export default function useLiquid(ref, path, vertical = false) {
  const last = useRef(null);
  useLayoutEffect(() => {
    const nav = ref.current;
    const canvas = nav.querySelector(".water"),
      ctx = canvas.getContext("2d");
    const tabs = [
      ...nav.querySelectorAll(
        vertical
          ? ":scope > .spn-mobile-link"
          : ":scope > a,:scope > .spnGroup",
      ),
    ];
    const current = tabs.findIndex(
      (b) =>
        b.matches("[aria-current=page],.spnCurrent") ||
        b.querySelector("[aria-current=page]"),
    );
    if (!ctx || current < 0) return;
    const line = canvas,
      reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let previous = last.current,
      frame,
      busy = false;
    const clamp = (x) => Math.min(1, Math.max(x, 0));
    const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
    function box() {
      const b = tabs[current];
      return {
        x: b.offsetLeft + b.offsetWidth / 2,
        y: b.offsetTop + b.offsetHeight / 2,
        w: b.offsetWidth,
        h: b.offsetHeight,
      };
    }
    function reset() {
      tabs.forEach((b) => (b.style.translate = "0px 0px"));
      line.style.translate = "0px 0px";
    }
    function marker(instant = false) {
      cancelAnimationFrame(frame);
      reset();
      busy = false;
      nav.classList.remove("flowing");
      if (!nav.offsetWidth) {
        previous = null;
        return;
      }
      const d = Math.min(devicePixelRatio * 1.5, 3);
      canvas.width = (nav.offsetWidth + (vertical ? 0 : 70)) * d;
      canvas.height = (nav.offsetHeight + (vertical ? 0 : 40)) * d;
      canvas.style.width = nav.offsetWidth + (vertical ? 0 : 70) + "px";
      canvas.style.height = nav.offsetHeight + (vertical ? 0 : 40) + "px";
      ctx.scale(d, d);
      if (!vertical) ctx.translate(35, 20);
      const to = box(),
        from = previous || to;
      const dist = vertical ? to.y - from.y : to.x - from.x,
        sign = Math.sign(dist) || 1;
      const start = performance.now(),
        duration = vertical ? 470 : 690;
      const labels = tabs.map((b) => ({
        x: b.offsetLeft + b.offsetWidth / 2,
        y: b.offsetTop + b.offsetHeight / 2,
        b,
      }));
      function paint(t) {
        const p = t >= 1 ? 1 : clamp(t);
        const wave = Math.sin(Math.PI * smooth(p / 0.78));
        const middle = smooth(p / 0.77);
        const jiggle =
          p > 0.58
            ? Math.sin(((p - 0.58) * Math.PI * 2) / 0.42) *
              Math.sin(((p - 0.58) * Math.PI) / 0.42)
            : 0;
        const span = Math.min(Math.abs(dist) * 0.68, 96) * wave;
        const w = from.w + (to.w - from.w) * middle;
        const h = to.h;
        const cx =
          from.x +
          (to.x - from.x) * middle +
          (vertical ? 0 : sign * jiggle * 7);
        const cy =
          from.y +
          (to.y - from.y) * middle +
          (vertical ? sign * jiggle * 4 : 0);
        last.current = previous = { x: cx, y: cy, w, h };
        ctx.clearRect(-35, -20, canvas.width + 35, canvas.height + 20);
        ctx.save();
        ctx.translate(cx, cy);
        if (vertical) ctx.rotate(Math.PI / 2);
        ctx.scale(sign, 1);
        const thickness = vertical ? w * (1 - wave) + 42 * wave : h;
        const r = (thickness / 2) * (1 - 0.19 * wave - 0.08 * jiggle);
        const half = (vertical ? h : w) / 2 + span * 0.54 + jiggle * 6;
        const tail = r * (1 - 0.29 * wave),
          headR = r * (1 + 0.14 * wave);
        const l = -half + tail,
          rgt = half - headR;
        const x1 = l + (rgt - l) * 0.19,
          x2 = l + (rgt - l) * 0.7;
        const waist = r * (1 - 0.81 * wave);
        function edge(k) {
          ctx.bezierCurveTo(
            x1,
            -k * tail,
            x1,
            -k * waist,
            (l + rgt) * 0.5,
            -k * waist,
          );
          ctx.bezierCurveTo(x2, -k * waist, x2, -k * headR, rgt, -k * headR);
        }
        ctx.beginPath();
        if (vertical && wave < 0.97) {
          const a = half,
            b = r,
            c = Math.min(a, b);
          ctx.moveTo(-a + c, -b);
          ctx.lineTo(a - c, -b);
          ctx.quadraticCurveTo(a, -b, a, -b + c);
          ctx.lineTo(a, b - c);
          ctx.quadraticCurveTo(a, b, a - c, b);
          ctx.lineTo(-a + c, b);
          ctx.quadraticCurveTo(-a, b, -a, b - c);
          ctx.lineTo(-a, -b + c);
          ctx.quadraticCurveTo(-a, -b, -a + c, -b);
        } else {
          ctx.moveTo(l, -tail);
          edge(1);
          ctx.arc(rgt, 0, headR, -Math.PI / 2, Math.PI / 2);
          ctx.bezierCurveTo(x2, headR, x2, waist, (l + rgt) * 0.5, waist);
          ctx.bezierCurveTo(x1, waist, x1, tail, l, tail);
          ctx.arc(l, 0, tail, Math.PI / 2, Math.PI * 1.5);
        }
        ctx.closePath();
        ctx.restore();
        ctx.fillStyle = "#fff";
        ctx.fill();
        for (const { x, y, b } of labels)
          b.classList.toggle(
            "ink",
            ctx.isPointInPath(
              (x + (vertical ? 0 : 35)) * d,
              (y + (vertical ? 0 : 20)) * d,
            ),
          );
      }
      if (instant || !dist || reduced.matches) {
        paint(1);
        return;
      }
      busy = true;
      nav.classList.add("flowing");
      function tick(now) {
        const t = clamp((now - start) / duration);
        paint(t);
        if (t < 1) frame = requestAnimationFrame(tick);
        else {
          busy = false;
          nav.classList.remove("flowing");
        }
      }
      paint(0);
      frame = requestAnimationFrame(tick);
    }
    function move(e) {
      if (busy || reduced.matches || vertical || e.pointerType !== "mouse")
        return;
      const b = tabs.find((el) => el.contains(e.target));
      if (!b) return reset();
      const r = nav.getBoundingClientRect();
      const x = (e.clientX - r.left - b.offsetLeft) / b.offsetWidth - 0.5,
        y = (e.clientY - r.top - b.offsetTop) / b.offsetHeight - 0.5;
      tabs.forEach(
        (el) =>
          (el.style.translate =
            el === b ? x * 9 + "px " + y * 7 + "px" : "0px 0px"),
      );
      line.style.translate =
        b === tabs[current] ? x * 9 + "px " + y * 7 + "px" : "0px 0px";
    }
    nav.addEventListener("pointermove", move);
    nav.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);

    marker();
    let size = nav.offsetWidth + ":" + nav.offsetHeight;
    const ro = new ResizeObserver(() => {
      const next = nav.offsetWidth + ":" + nav.offsetHeight;
      if (next !== size) {
        size = next;
        marker(true);
      }
    });
    ro.observe(nav);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      reset();
      nav.classList.remove("flowing");
      nav.removeEventListener("pointermove", move);
      nav.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, [path, ref, vertical]);
}
