import { useState, useRef, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
  School,
  Factory,
  Building2,
  Landmark,
  Trees,
  Mountain,
  Quote,
  Star,
} from "lucide-react";
import {
  clients,
  testimonials,
  industryImages,
  projects,
} from "../../data/homeData";
import { industries } from "../../live/site";
const asset = (file) =>
  /^(https?:|\/)/.test(file) ? file : `${import.meta.env.BASE_URL}home/${file}`;
const visible = (items) => items.filter((item) => item.published === true);

const sectorTemplates = [
  { key: "corporate", name: "Corporates & Industries", Icon: Factory },
  { key: "schools", name: "Schools & Institutions", Icon: School },
  { key: "residential", name: "Builders & Developers", Icon: Building2 },
  { key: "government", name: "Government Bodies", Icon: Landmark },
  { key: "resorts", name: "Hotels & Resorts", Icon: Trees },
  { key: "recreation", name: "Recreation Parks", Icon: Mountain },
];
const sectors = industries.length ? industries.map((x, i) => ({
  ...sectorTemplates[i % sectorTemplates.length],
  name: x.name,
  key: x.slug,
})) : sectorTemplates;
export function Clientele() {
  const [paused, setPaused] = useState(false);

  const items = visible(clients);
  const draft = !items.length && import.meta.env.DEV;
  const display = draft ? clients : items;

  if (!display.length) return null;

  return (
    <section className="sh-section sh-clientele">
      <div className="sh-wrap">
        <div className="sh-clientele-heading">
          <p className="sh-kicker">
            {draft
              ? "CLIENTELE — DRAFT PREVIEW"
              : "RELATIONSHIPS BUILT ON TRUST"}
          </p>

          <h2>
            Our Esteemed <em>Clientele.</em>
          </h2>
        </div>
      </div>

      <div className="sh-marquee">
        <div className={`sh-marquee-track ${paused ? "is-paused" : ""}`}>
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="sh-marquee-set"
              aria-hidden={copy === 1 ? true : undefined}
            >
              {display.map((client) => (
                <div
                  className="sh-marquee-item sh-client-logo"
                  key={client.name}
                >
                  {client.logo ? (
                    <img
                      src={asset(client.logo)}
                      alt={client.name}
                      loading="lazy"
                    />
                  ) : (
                    <span>{client.name}</span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="sh-clientele-controls">
        <button
          type="button"
          className="sh-icon"
          aria-label={paused ? "Play client carousel" : "Pause client carousel"}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
    </section>
  );
}
export function Industries() {
  const track = useRef(null);
  const scroll = (direction) =>
    track.current?.scrollBy({
      left: direction * track.current.clientWidth * 0.7,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  return (
    <section className="sh-section sh-ivory">
      <div className="sh-wrap">
        <div className="sh-title-row">
          <div>
            <p className="sh-kicker">DESIGNED FOR EVERY SPACE</p>
            <h2>
              Industries <em>we serve.</em>
            </h2>
          </div>
          <div className="sh-controls">
            <button
              className="sh-icon"
              type="button"
              aria-label="Previous industries"
              onClick={() => scroll(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              className="sh-icon"
              type="button"
              aria-label="Next industries"
              onClick={() => scroll(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div
          className="sh-industry-track"
          ref={track}
          tabIndex={0}
          aria-label="Industries we serve"
        >
          {sectors.map(({ key, name, Icon }, i) => (
            <Link to="/products" className="sh-industry" key={key}>
              {industryImages[key] ? (
                <img src={asset(industryImages[key])} alt="" loading="lazy" />
              ) : (
                <Icon className="sh-industry-art" strokeWidth={0.9} />
              )}
              <span className="sh-industry-num">0{i + 1}</span>
              <div>
                <h3>{name}</h3>
                <ArrowUpRight size={20} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
export { default as IndiaPresence } from "./IndiaPresence";
export function FeaturedInstallations({ fallback = null }) {
  const items = visible(projects).filter((p) => p.image);
  if (!items.length) return fallback;
  return (
    <section className="sh-section sh-ivory">
      <div className="sh-wrap">
        <div className="sh-title-row">
          <div>
            <p className="sh-kicker">OUR WORK</p>
            <h2>
              Spaces we've <em>transformed.</em>
            </h2>
          </div>
          <Link className="sh-link" to="/projects">
            All projects <ArrowUpRight />
          </Link>
        </div>
        <div
          className="sh-gallery"
          tabIndex={0}
          aria-label="Featured installations"
        >
          {items.map((p) => (
            <Link to="/projects" className="sh-gallery-card" key={p.id}>
              <img src={asset(p.image)} alt={p.title} loading="lazy" />
              <div>
                <h3>{p.title}</h3>
                <span>
                  {p.client} · {p.city}
                </span>
                <ArrowUpRight />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Testimonials() {
  const items = visible(testimonials).filter((t) => t.quote && t.name);
  const [index, set] = useState(0),
    start = useRef(null);
  const scene=useRef(null)
  useLayoutEffect(()=>{
    const root=scene.current
    if(!root)return
    const pin=root.firstElementChild
    const panel=pin.querySelector('.voices')
    const mq=matchMedia('(prefers-reduced-motion:reduce)')
    let frame=0
    function measure(){
      const h=panel.offsetHeight
      root.classList.toggle('freeFlow',h>innerHeight-32||mq.matches)
      root.style.setProperty('--pinTop',Math.max(12,Math.round((innerHeight-h)*.5))+'px')
      tick()
    }
    function tick(){
      frame=0
      const rect=root.getBoundingClientRect()
      const span=rect.height-pin.offsetHeight
      const delta=parseFloat(root.style.getPropertyValue('--pinTop'))-rect.top
      const raw=span<=1?1:Math.min(1,Math.max(0,delta/(span*.86)))
      const p=raw*raw*(3-2*raw)
      root.style.setProperty('--open',p)
      root.style.setProperty('--ink',Math.min(1,Math.max(0,(p-.56)/.44)))
    }
    function request(){if(!frame)frame=requestAnimationFrame(tick)}
    const resize=new ResizeObserver(measure)
    resize.observe(panel)
    measure()
    addEventListener('resize',measure);addEventListener('scroll',request,{passive:true})
    mq.addEventListener('change',measure)
    return()=>{resize.disconnect();cancelAnimationFrame(frame);removeEventListener('resize',measure);removeEventListener('scroll',request);mq.removeEventListener('change',measure)}
  },[items.length])
  if (!items.length) return null;
  const i = index % items.length,
    item = items[i];
  const go = (n) => set((n + items.length) % items.length);
  const who = [item.designation, item.organization, item.city]
    .filter(Boolean)
    .join(" · ");
  return (
    <div ref={scene} className="spiStories">
    <div className="storyPin">
    <div className="storyLead" aria-hidden="true"><span>CLIENT STORIES</span><div>In their <em>words.</em></div><small>Scroll to read ↓</small></div>
    <section
      className="voices"
      aria-label="Client testimonials"
      onTouchStart={(e) => (start.current = e.touches[0])}
      onTouchEnd={(e) => {
        const a = start.current,
          b = e.changedTouches[0];
        if (!a) return;
        const dx = a.clientX - b.clientX;
        if (Math.abs(dx) > Math.max(45, Math.abs(a.clientY - b.clientY) * 1.5))
          go(i + Math.sign(dx));
      }}
    >
      <div className="voiceHead">
        <span>CLIENT STORIES</span>
        <span>
          {String(i + 1).padStart(2, "0")} /{" "}
          {String(items.length).padStart(2, "0")}
        </span>
      </div>
      <div className="voiceStage" aria-live="polite" aria-atomic="true">
        <article key={i}>
          <Quote size={44} fill="currentColor" />
          <blockquote className={item.quote.length > 155 ? "lengthy" : ""}>
            {item.quote
              .trim()
              .split(/\s+/)
              .map((w, j) => (
                <span
                  key={j}
                  style={{ "--delay": Math.min(j, 18) * 23 + "ms" }}
                >
                  {w}{" "}
                </span>
              ))}
          </blockquote>
          <strong>{item.name}</strong>
          {who && <p>{who}</p>}
          {Number.isInteger(item.rating) &&
            item.rating >= 1 &&
            item.rating <= 5 && (
              <div className="rating" aria-label={item.rating + " out of 5"}>
                {Array.from({ length: item.rating }, (_, j) => (
                  <Star key={j} size={15} fill="currentColor" />
                ))}
              </div>
            )}
        </article>
      </div>
      {items.length > 1 && (
        <div className="voiceRow">
          <button
            className="arrow"
            aria-label="Previous review"
            onClick={() => go(i - 1)}
          >
            <ArrowLeft />
          </button>
          <div className="people">
            {items.map((x, n) => {
              const photo = x.photograph?.url || x.photograph?.media?.url;
              return (
                <button
                  key={x.id || n}
                  aria-pressed={n === i}
                  aria-label={x.name}
                  onClick={() => go(n)}
                >
                  <span>
                    {x.name
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                    {photo && (
                      <img
                        alt=""
                        src={photo}
                        loading="lazy"
                        onError={(e) => (e.currentTarget.hidden = true)}
                      />
                    )}
                  </span>
                  <b>{x.name}</b>
                </button>
              );
            })}
          </div>
          <button
            className="arrow"
            aria-label="Next review"
            onClick={() => go(i + 1)}
          >
            <ArrowRight />
          </button>
        </div>
      )}
    </section>
    <div className="storyGlyph" aria-hidden="true"><Quote size={46} fill="currentColor"/></div>
    </div></div>
  )
}
