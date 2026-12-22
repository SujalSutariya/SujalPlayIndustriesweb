import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import { sections } from "../../live/site";
import Opening from "./Opening";
import Facts from "./Facts";
let opened = false;
function introSeen(){
  try {return sessionStorage.getItem("spi-intro")==="seen"} catch {return false}
}
import "./Hero.css";
const hero = sections.get("hero") || {};
const images = hero.items?.filter((x) => x.image?.url) || [];
const portrait = (x) => /^mobile [1-4]$/i.test(x.title?.trim());
const items = images.filter((x) => !portrait(x));
const mobile = images.filter(portrait);

const base = import.meta.env.BASE_URL + "hero/";
const stock = ["courtyard", "seven", "sunrise", "park"].map(
  (x) => base + x + ".webp",
);
const cards = [
  ["Play. Learn. Grow", "Sujal Play Industries · Since 2005", "52%"],
  ["Move outdoors", "Outdoor fitness", "50%"],
  ["Slide into play", "Slides", "50%"],
  ["Made to explore", "Play spaces", "50%"],
].map(([title, label, focus], i) => {
  const r = i
    ? items[i - 1]
    : {
        title: hero.heading,
        subtitle: hero.kicker,
        image: hero.image,
        description: hero.description,
      };
  return {
    title: r?.title || title,
    label: r?.subtitle || label,
    src: r?.image?.url || stock[i],
    focus,
    description: r?.description || (i === 0 ? "We make and install playground and outdoor fitness equipment across India." : ""),
  };
});
export default function Hero() {
  const [index, set] = useState(0),
    [paused, pause] = useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [open, view] = useState(false),
    [hidden, hide] = useState(false);
  const start = useRef(),
    box = useRef(),
    dialog = useRef(),
    dir = useRef(1);
  const card = cards[index];
  function move(d) {
    dir.current = d;
    set((i) => (i + d + 4) % 4);
  }
  const [intro, showIntro] = useState(
    () =>
      !opened && !introSeen() &&
      scrollY < 10 &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (!intro) return;
    opened = true;
    try { sessionStorage.setItem("spi-intro", "seen"); } catch { /* private browsing */ }
    const finish = () => showIntro(false);
    const timeout = setTimeout(finish, 2840);
    window.addEventListener("keydown", finish);
    window.addEventListener("scroll", finish, { once: true });
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("scroll", finish);
    };
  }, [intro]);
  useEffect(() => {
    const hero = box.current,
      stage = hero.closest(".spiStage"),
      root = stage.parentElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const nodes = [
      ...root.querySelectorAll(
        ".spiFacts>div, h2, .sh-tile,.sh-about-visual,.sh-process-step,.sh-gallery-card,.sh-process-grid",
      ),
    ];
    const limit = (x) => Math.min(1, Math.max(0, x));
    let frame = 0;
    function paint() {
      frame = 0;
      const bounds = stage.getBoundingClientRect();
      const p =
        motion.matches || innerHeight <= 610
          ? 0
          : limit(
              (parseFloat(getComputedStyle(hero.parentElement).top) -
                bounds.top) /
                Math.max(1, bounds.height - hero.parentElement.offsetHeight),
            );
      const values = nodes.map((el) =>
        limit(
          (innerHeight - el.getBoundingClientRect().top) / (innerHeight * 0.37),
        ),
      );
      stage.style.setProperty("--p", p);
      stage.style.setProperty("--typeScale", p);
      const gone = p > 0.34;
      hero.inert = gone;
      hide(document.hidden || gone || bounds.bottom < 0);
      nodes.forEach((el, i) => {
        el.classList.add("spiIn");
        el.style.setProperty("--left", motion.matches ? 0 : 1 - values[i]);
      });
    }
    function sync() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    paint();
    const resize = new ResizeObserver(sync);
    resize.observe(root);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);
  const stopped = paused || open || hidden || intro;
  const words = card.title.trim().replace(/[.]$/, "").split(" "),
    last = words.pop();
  return (
    <>
      {intro && <Opening close={() => showIntro(false)} />}
      <div className="spiStage">
        <div className="spiPin">
          <div className="spiVerse" aria-hidden="true">
            <small>SUJAL PLAY INDUSTRIES &nbsp; / &nbsp; EST. 2005</small>
            <b>Play.</b>
            <b>Learn.</b>
            <b>Grow.</b>
          </div>
          <section
            ref={box}
            className="spiHero"
            aria-label="Equipment showcase"
            onTouchStart={(e) => {
              start.current = e.touches[0];
            }}
            onTouchEnd={(e) => {
              const a = start.current,
                b = e.changedTouches[0];
              if (
                a &&
                Math.abs(a.clientX - b.clientX) >
                  Math.max(45, Math.abs(a.clientY - b.clientY) * 1.4)
              )
                move(a.clientX > b.clientX ? 1 : -1);
            }}
          >
            {cards.map((x, i) => (
              <picture
                key={i}
                className={i === index ? "current" : ""}
                aria-hidden={i !== index}
                style={{
                  "--focus": x.focus,
                  "--side": dir.current > 0 ? "0 0 0 100%" : "0 100% 0 0",
                }}
              >
                <source
                  media="(max-width:700px)"
                  srcSet={
                    mobile.find((m) => m.title.trim().endsWith(String(i + 1)))
                      ?.image.url || x.src
                  }
                />
                <img
                  src={x.src}
                  fetchPriority={i === 0 ? "high" : "low"}
                  alt={x.label}
                  onError={(e) => {
                    const el = e.currentTarget;
                    if (!el.dataset.retry) {
                      el.dataset.retry = 1;
                      el.parentNode
                        .querySelector("source")
                        .removeAttribute("srcset");
                      el.src =
                        el.currentSrc === new URL(x.src, location.href).href
                          ? stock[i]
                          : x.src;
                    } else if (el.dataset.retry === "1") {
                      el.dataset.retry = 2;
                      el.src = stock[i];
                    }
                  }}
                />
              </picture>
            ))}
            <div className="spiCopy">
              <small key={"k" + index}>{card.label}</small>
              <h1 className={card.title.length > 19 ? "long" : ""} key={index}>
                {words.length > 0 && (
                  <>
                    {words.join(" ")}
                    <br />
                  </>
                )}
                {last}
                <span>.</span>
              </h1>
              {card.description && <p>{card.description}</p>}
              <Link to="/products">
                Explore products <ArrowUpRight size={18} />
              </Link>
              <Link className="spiQuote52" to="/contact">Get a quote <ArrowUpRight size={18} /></Link>
              <button
                aria-label="Full photo"
                onClick={() => {
                  view(true);
                  dialog.current.showModal();
                }}
              >
                <Maximize2 size={18} />
              </button>
            </div>
            <div className="spiControls">
              <strong>0{index + 1}</strong>
              <i>
                <b
                  onAnimationEnd={() => {
                    if (!stopped) move(1);
                  }}
                  key={index}
                  style={{ animationPlayState: stopped ? "paused" : "running" }}
                />
              </i>
              04
              <button aria-label="Previous photo" onClick={() => move(-1)}>
                <ArrowLeft />
              </button>
              <button aria-label="Next photo" onClick={() => move(1)}>
                <ArrowRight />
              </button>
              <button
                aria-label={paused ? "Play" : "Pause"}
                onClick={() => pause(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            </div>
            <dialog
              ref={dialog}
              onClose={() => view(false)}
              aria-label="Full photograph"
            >
              {open && <img src={card.src} alt={card.label} />}
              <button
                aria-label="Close photo"
                onClick={() => dialog.current.close()}
              >
                <X />
              </button>
            </dialog>
          </section>
        </div>
      </div>
      <Facts />
    </>
  );
}
