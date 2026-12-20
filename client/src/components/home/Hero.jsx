import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import multiplay from '../../assets/products/multy.png';
import fitness from '../../assets/products/seven.png';
import swings from '../../assets/products/swing.png';
import slidesImage from '../../assets/products/slide.png';
import climbers from '../../assets/products/fifth.png';
import './Hero.css';

// IMAGE MANAGEMENT: set any value below to a filename in client/public/hero/.
// Leave it empty to use the existing bundled photograph.
const heroImages = {
  multiplay: '', // Example: 'multiplay.webp'
  fitness: '',
  swings: '',
  slides: '',
  climbers: '',
};
const heroImage = (filename, fallback) => filename
  ? `${import.meta.env.BASE_URL}hero/${filename}`
  : fallback;

const slides = [
  { name: 'Multiplay Stations', image: heroImage(heroImages.multiplay, multiplay), position: '32% 50%', eyebrow: 'WELCOME TO SUJAL PLAY INDUSTRIES', lines: ['Khushiyon Ka', 'Khajana.'], description: 'Creating spaces for happiness, movement and imagination.', to: '/products/outdoor-playground' },
  { name: 'Outdoor Fitness', image: heroImage(heroImages.fitness, fitness), position: '30% 50%', eyebrow: 'MOVEMENT FOR EVERY GENERATION', lines: ['Built for', 'Movement.'], description: 'Explore outdoor fitness equipment for active communities.', to: '/products/outdoor-fitness' },
  { name: 'Swings', image: heroImage(heroImages.swings, swings), position: '28% 50%', eyebrow: 'THE JOY OF PLAY', lines: ['Little Moments.', 'Big Smiles.'], description: 'Discover playful spaces that bring people together.', to: '/products/outdoor-playground' },
  { name: 'Slides', image: heroImage(heroImages.slides, slidesImage), position: '35% 50%', eyebrow: 'LET IMAGINATION PLAY', lines: ['More Adventure.', 'More Joy.'], description: 'Explore our range of colorful playground slides.', to: '/products/outdoor-playground' },
  { name: 'Climbers', image: heroImage(heroImages.climbers, climbers), position: '30% 42%', eyebrow: 'EXPLORE NEW POSSIBILITIES', lines: ['Reach Higher.', 'Play Beyond.'], description: 'Discover climbing equipment for exciting play experiences.', to: '/products/outdoor-playground' },
];
// Existing placeholder figures; verify with SPI before public release.
import {sections} from "../../live/site"
const hero=sections.get('hero')
if(hero){
 const words=hero.heading?.trim().split(/\s+/)||[]
 const split=Math.ceil(words.length/2)
 if(words.length)slides[0].lines=[words.slice(0,split).join(" "),words.slice(split).join(" ")]
 if(hero.kicker)slides[0].eyebrow=hero.kicker
 if(hero.description)slides[0].description=hero.description
 if(hero.image?.url)slides[0].image=hero.image.url
}
const stats = [ [1000, 'Installations'], [300, 'Product Designs'], [50, 'Cities Served'], [15, 'Years of Trust'] ];
const DELAY = 8000;
const SPEED = 28;

function Counter({ end, reduced }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (reduced) return;
    let start, frame;
    function tick(now) {
      start ??= now;
      const p = Math.min((now - start) / 1800, 1);
      setValue(Math.round(end * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [end, reduced]);
  return <span aria-hidden="true">{(reduced ? end : value).toLocaleString('en-IN')}+</span>;
}

export default function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [railHover, setRailHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hidden, setHidden] = useState(() => document.hidden);
  const root = useRef(null);
  const rail = useRef(null);
  const manualUntil = useRef(0);
  const slide = slides[active];
  const stopped = paused || focused || reduced || hidden;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    const visibility = () => setHidden(document.hidden);
    media.addEventListener('change', change);
    document.addEventListener('visibilitychange', visibility);
    return () => { media.removeEventListener('change', change); document.removeEventListener('visibilitychange', visibility); };
  }, []);

  useEffect(() => {
    if (stopped || railHover) return;
    const timer = window.setTimeout(() => setActive(i => (i + 1) % slides.length), DELAY);
    return () => window.clearTimeout(timer);
  }, [active, stopped, railHover]);

  // Three identical groups allow native touch scrolling and seamless wrapping.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const middle = () => el.children[1].offsetLeft - el.children[0].offsetLeft;
    el.scrollLeft = reduced ? 0 : middle();
    const observer = new ResizeObserver(() => { el.scrollLeft = reduced ? 0 : middle(); });
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    const el = rail.current;
    if (!el || stopped || railHover) return;
    let frame, last, carry = 0;
    const tick = now => {
      const dt = last == null ? 0 : Math.min(now - last, 50);
      last = now;
      if (now >= manualUntil.current) {
        const width = el.children[1].offsetLeft - el.children[0].offsetLeft;
        if (width > 0) {
          carry += dt * SPEED / 1000;
          const pixels = Math.floor(carry);
          carry -= pixels;
          let next = el.scrollLeft + pixels;
          while (next >= width * 2) next -= width;
          while (next < width) next += width;
          el.scrollLeft = next;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stopped, railHover]);

  function move(delta) { setActive(i => (i + delta + slides.length) % slides.length); }
  function deferRail() { manualUntil.current = performance.now() + 2200; }
  function discover() { root.current?.nextElementSibling?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' }); }

  return (
    <section ref={root} className="spi-world-hero" aria-label="Featured Sujal Play Industries collections" onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <div className="spi-world-media" aria-hidden="true">
        {slides.map((item, i) => <img key={item.name} className={`spi-world-photo ${i === active ? 'is-active' : ''}`} src={item.image} alt="" style={{ objectPosition: item.position }} fetchPriority={i === 0 ? 'high' : 'low'} decoding="async" />)}
      </div>
      <div className="spi-world-shade" aria-hidden="true" />
      <div className="spi-world-inner">
        <div className="spi-world-main">
          <div className="spi-world-copy">
            <div key={slide.name} className="spi-world-message" aria-live={stopped ? 'polite' : 'off'}>
              <p className="spi-world-eyebrow spi-world-reveal">{slide.eyebrow}</p>
              <h1 className="spi-world-heading" aria-label={slide.lines.join(' ')}>
                {slide.lines.map((line, lineIndex) => (
                  <span key={lineIndex} className={`spi-world-mask ${lineIndex ? 'spi-world-accent' : ''}`} aria-hidden="true">
                    {line.split(' ').map((word, wordIndex) => (
                      <span className="spi-world-word" key={wordIndex}>
                        {Array.from(word).map((letter, letterIndex, letters) => {
                          const distance = letterIndex - (letters.length - 1) / 2;
                          return (
                            <span key={letterIndex} className="spi-world-letter" style={{
                              '--spread': `${distance * 22}px`,
                              '--rotation': `${distance * 4}deg`,
                              '--delay': `${lineIndex * 180 + wordIndex * 90 + Math.abs(distance) * 35}ms`,
                            }}>{letter}</span>
                          );
                        })}
                      </span>
                    ))}
                  </span>
                ))}
              </h1>
              <p className="spi-world-description spi-world-reveal" style={{ '--delay': '330ms' }}>{slide.description}</p>
            </div>
            <div className="spi-world-actions">
              <Link to={slide.to} className="spi-world-primary">Explore Products <ArrowUpRight size={17}/></Link>
              <Link to="/contact" className="spi-world-secondary">Get a Quote</Link>
            </div>
          </div>
          <div className="spi-world-collection">
            <div className="spi-world-rail-head">
              <span>{String(active + 1).padStart(2, '0')}</span>
              <div className="spi-world-progress" aria-hidden="true"><span style={{ width: `${(active + 1) / slides.length * 100}%` }}/></div>
              <span>{String(slides.length).padStart(2, '0')}</span>
              <div className="spi-world-controls">
                <button type="button" onClick={() => move(-1)} aria-label="Previous collection"><ArrowLeft size={16}/></button>
                <button type="button" onClick={() => move(1)} aria-label="Next collection"><ArrowRight size={16}/></button>
                {!reduced && <button type="button" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Resume automatic motion' : 'Pause automatic motion'}>{paused ? <Play size={15}/> : <Pause size={15}/>}</button>}
              </div>
            </div>
            <div className="spi-world-track" ref={rail} aria-label="Featured collections" data-lenis-prevent onPointerEnter={e => { if (e.pointerType === 'mouse') setRailHover(true); }} onPointerLeave={() => setRailHover(false)} onPointerDown={deferRail} onPointerMove={e => { if (e.pointerType === 'touch' || e.buttons) deferRail(); }} onPointerUp={deferRail} onPointerCancel={deferRail} onWheel={deferRail}>
              {[0, 1, 2].map(group => <div className="spi-world-set" key={group}>{slides.map((item, i) => <button type="button" key={item.name} tabIndex={group === (reduced ? 0 : 1) ? 0 : -1} className={`spi-world-card ${active === i ? 'is-active' : ''}`} onClick={e => { setActive(i); deferRail(); if (e.detail > 0) e.currentTarget.blur(); }} aria-pressed={active === i}><img src={item.image} alt="" decoding="async" draggable="false"/><span>{item.name}</span></button>)}</div>)}
            </div>
          </div>
        </div>
        <div className="spi-world-bottom">
          <div className="spi-world-stats" aria-label="Company statistics">
            {stats.map(([number, label]) => <div className="spi-world-stat" key={label}><strong><span className="sr-only">{number}+</span><Counter end={number} reduced={reduced}/></strong><span>{label}</span></div>)}
          </div>
          <button className="spi-world-discover" type="button" onClick={discover}>Discover more <ArrowDown size={16}/></button>
        </div>
      </div>
    </section>
  );
}
