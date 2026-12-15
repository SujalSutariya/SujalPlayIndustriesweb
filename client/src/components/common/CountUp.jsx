import { useEffect, useState } from "react";

export default function CountUp({ end, duration = 1.5, suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    if (end === undefined || start === end) return;

    const totalMilliseconds = duration * 1000;
    const startTime = performance.now();

    let timerId;

    const animate = (timestamp) => {
      const runtime = timestamp - startTime;
      const progress = Math.min(runtime / totalMilliseconds, 1);
      
      // Easing out quad: f(t) = t * (2 - t)
      const easeProgress = progress * (2 - progress);
      
      setCount(Math.floor(easeProgress * end));

      if (progress < 1) {
        timerId = requestAnimationFrame(animate);
      }
    };

    timerId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(timerId);
  }, [end, duration]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
}
