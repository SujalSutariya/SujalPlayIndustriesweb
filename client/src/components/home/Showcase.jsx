import Workshop from "./Workshop";
import { useRef, useState, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import { projects } from "../../data/homeData";
import "./Showcase.css";
const num = (n) => String(n).padStart(2, "0");
function Cap({ children, to, text }) {
  return (
    <div className="studioCap">
      <span>{children}</span>
      {to && (
        <Link to={to}>
          {text} <ArrowUpRight size={17} />
        </Link>
      )}
    </div>
  );
}
function Picture({ src, Icon, alt = "" }) {
  const [bad, setBad] = useState(false);
  return src && !bad ? (
    <img alt={alt} src={src} loading="lazy" onError={() => setBad(true)} />
  ) : (
    <Icon className="diagram" strokeWidth={1} aria-hidden="true" />
  );
}
function Plate({ step, index }) {
  return (
    <div className="steelPlate">
      {step.image ? (
        <Picture src={step.image} Icon={step.Icon} alt={step.title} />
      ) : (
        <Workshop index={index} />
      )}
      <div className="plateTop">
        <span>SPI / {num(index + 1)}</span>
        <Plus />
      </div>
      <div className="plateBase">
        <Plus />
        <span>BHARUCH, IN</span>
      </div>
    </div>
  );
}
export function Manufacturing({ steps, section }) {
  const ref = useRef(null);
  const [index, set] = useState(0);
  const [picked, pick] = useState(null);
  const current = picked ?? index;
  const currentRef = useRef(null);
  function selectStage(i){
    currentRef.current = window.scrollY;
    pick(i);
  }
  useLayoutEffect(() => {
    const el = ref.current;
    const nodes = [...el.querySelectorAll("article")];
    let raf = 0;
    function paint() {
      raf = 0;
      const line = innerHeight * (innerWidth <= 780 ? 0.71 : 0.53);
      let at = 0;
      const rects = nodes.map((n) => n.getBoundingClientRect());
      rects.forEach((r, i) => {
        if (r.top <= line) at = i;
      });
      const box = rects[at];
      el.style.setProperty(
        "--meter",
        Math.max(
          0,
          Math.min(1, (at + (line - box.top) / box.height) / nodes.length),
        ),
      );
      if(currentRef.current !== null && Math.abs(window.scrollY-currentRef.current)>56){
        currentRef.current=null;
        pick(null);
      }
      set(at);
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    const ro = new ResizeObserver(request);
    ro.observe(document.body);
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    paint();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("resize", request);
      removeEventListener("scroll", request);
    };
  }, [steps]);
  return (
    <section className="studio forge">
      <Cap>{section?.kicker || "03 / Manufacturing"}</Cap>
      <h2>
        {section?.heading || (
          <>
            From layout to <em>installation.</em>
          </>
        )}
      </h2>
      <div className="processTour" ref={ref}>
        <aside className="processView" aria-hidden="true">
          <Plate key={current} step={steps[current]} index={current} />
          <div className="processReadout">
            <strong>{num(current + 1)}</strong>
            <i style={picked===null?undefined:{"--meter":(current+1)/steps.length}}/>
            <span>{num(steps.length)}</span>
          </div>
        </aside>
        <div className="processRows">
          {steps.map((step, i) => (
            <article
              className={current === i ? "current" : ""}
              key={step.id || i}
            >
              <Plate step={step} index={i} />
              <small>
                STAGE {num(i + 1)} / {num(steps.length)}
              </small>
              <h3><button type="button" aria-pressed={current===i} onClick={()=>selectStage(i)}>{step.title}</button></h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export function ProjectStack() {
  const list = projects.filter((p) => p.published && p.image).slice(0, 3);
  if (!list.length) return null;
  return (
    <section className="studio built">
      <Cap to="/projects" text="View all projects">
        04 / Featured installations
      </Cap>
      <h2>
        Places we’ve <em>built.</em>
      </h2>
      <div className="builtStack">
        {list.map((p, i) => (
          <Link
            className="builtCard"
            key={p.id || i}
            to={p.slug ? "/projects/" + p.slug : "/projects"}
          >
            <Picture src={p.image} Icon={Plus} />
            <div className="builtMeta">
              <span>
                {num(i + 1)} / {num(list.length)}
              </span>
              <span>{[p.city, p.state].filter(Boolean).join(", ")}</span>
            </div>
            <div className="builtCaption">
              <div>
                <small>{p.client || p.category}</small>
                <h3>{p.title}</h3>
              </div>
              <span>
                <ArrowUpRight />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
