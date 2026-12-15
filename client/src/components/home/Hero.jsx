import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  ShieldCheck,
} from "lucide-react";
import "./Hero.css";

// Authentic high-resolution imagery from project assets
import heroSlide1 from "../../assets/products/multy.png";
import heroSlide2 from "../../assets/products/slide.png";
import heroSlide3 from "../../assets/products/seven.png";

const slides = [
  {
    id: 1,
    eyebrow: "WELCOME TO SUJAL PLAY INDUSTRIES",
    welcome: "Welcome to",
    line1: "Khushiyon Ka",
    line2: "Khajana.",
    description:
      "Where every moment becomes a happy memory. Discover thoughtfully designed playground and outdoor fitness solutions for communities across India.",
    image: heroSlide1,
    alt: "Vibrant multiplay playground system with joyful children playing",
    position: "center 40%",
  },
  {
    id: 2,
    eyebrow: "MADE FOR HAPPIER CHILDHOODS",
    welcome: null,
    line1: "Little Moments.",
    line2: "Big Memories.",
    description:
      "Creating inspiring spaces where imagination takes flight, friendships bloom, and every day brings a safe and thrilling new adventure.",
    image: heroSlide2,
    alt: "Happy children smiling and sliding down safe colorful outdoor wave slides",
    position: "center 30%",
  },
  {
    id: 3,
    eyebrow: "ENGINEERED FOR JOY & WELLNESS",
    welcome: null,
    line1: "Built for Play.",
    line2: "Designed for Safety.",
    description:
      "Commercial-grade outdoor fitness and playground equipment manufactured to stringent safety standards for schools, parks, townships, and public spaces.",
    image: heroSlide3,
    alt: "Adults and fitness enthusiasts exercising on outdoor park gym equipment",
    position: "center 45%",
  },
];

const stats = [
  { numeric: 1000, suffix: "+", label: "Installations Done" },
  { numeric: 300, suffix: "+", label: "Product Designs" },
  { numeric: 50, suffix: "+", label: "Cities Nationwide" },
  { numeric: 15, suffix: "+", label: "Years of Trust" },
];

const AUTOPLAY_DELAY = 5000;

// Dynamic animated count-up component for stats
function AnimatedCounter({ end, duration = 2000, suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    let animationFrame;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth ease-out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(ease * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };

    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const nextSlide = useCallback(() => {
    setActiveIndex((current) => (current + 1) % slides.length);
  }, []);

  const previousSlide = useCallback(() => {
    setActiveIndex(
      (current) => (current - 1 + slides.length) % slides.length
    );
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updatePreference = () => {
      setReducedMotion(media.matches);
      if (media.matches) setIsPaused(true);
    };

    updatePreference();
    media.addEventListener("change", updatePreference);

    return () => {
      media.removeEventListener("change", updatePreference);
    };
  }, []);

  useEffect(() => {
    if (isPaused || isHovered || reducedMotion) return;

    const timer = window.setInterval(nextSlide, AUTOPLAY_DELAY);
    return () => window.clearInterval(timer);
  }, [isPaused, isHovered, reducedMotion, nextSlide]);

  const activeSlide = slides[activeIndex];

  return (
    <section
      className="spi-cinematic-hero"
      aria-label="Sujal Play Industries Hero"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsHovered(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsHovered(false);
        }
      }}
    >
      {/* Full-screen background photographs with smooth Ken Burns transition */}
      <div className="spi-hero-background" aria-hidden="true">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`spi-hero-slide ${
              index === activeIndex ? "is-active" : ""
            }`}
          >
            <img
              src={slide.image}
              alt={slide.alt}
              className="spi-hero-photo"
              style={{ objectPosition: slide.position }}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          </div>
        ))}
      </div>

      {/* Cinematic multi-stop overlay for readability & photographic vibrancy */}
      <div className="spi-hero-overlay" aria-hidden="true" />

      {/* Main hero typography & CTAs */}
      <div className="spi-hero-content" key={activeIndex}>
        <div className="spi-hero-eyebrow">
          <ShieldCheck size={16} />
          <span>{activeSlide.eyebrow}</span>
        </div>

        <h1 className="spi-hero-heading">
          {activeSlide.welcome && (
            <span className="spi-welcome-line">{activeSlide.welcome}</span>
          )}

          <span className="spi-heading-line">{activeSlide.line1}</span>

          <span className="spi-heading-line spi-heading-accent">
            {activeSlide.line2}
          </span>
        </h1>

        <p className="spi-hero-description">{activeSlide.description}</p>

        <div className="spi-hero-actions">
          <a href="/products" className="spi-hero-button-primary">
            <span>Explore Products</span>
            <ArrowRight size={18} />
          </a>

          <a href="/contact" className="spi-hero-button-secondary">
            Get a Free Quote
          </a>
        </div>
      </div>

      {/* Grounded bottom dock: Stats (Left), Discover (Center), Controls (Right) */}
      <div className="spi-hero-bottom">
        {/* Animated Statistics Dock */}
        <div className="spi-hero-stats">
          {stats.map((stat) => (
            <div className="spi-stat" key={stat.label}>
              <strong className="spi-stat-number">
                <AnimatedCounter
                  end={stat.numeric}
                  suffix={stat.suffix}
                  duration={2200}
                />
              </strong>
              <span className="spi-stat-label">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Centered Scroll indicator without any stats overlap */}
        <a
          href="#about"
          className="spi-discover-link"
          aria-label="Scroll to discover more"
        >
          <span className="spi-discover-text">Discover More</span>
          <ArrowDown size={14} className="spi-discover-arrow" />
        </a>

        {/* Slide Controls & Counter Dock */}
        <div className="spi-slide-controls">
          <div className="spi-slide-count">
            <strong>{String(activeIndex + 1).padStart(2, "0")}</strong>
            <span> / </span>
            <span>{String(slides.length).padStart(2, "0")}</span>
          </div>

          <div className="spi-slide-dots">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={`spi-slide-dot ${
                  index === activeIndex ? "is-active" : ""
                }`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
              />
            ))}
          </div>

          <div className="spi-control-buttons">
            <button
              type="button"
              className="spi-control-button"
              onClick={previousSlide}
              aria-label="Previous slide"
            >
              <ArrowLeft size={16} />
            </button>

            <button
              type="button"
              className="spi-control-button"
              onClick={nextSlide}
              aria-label="Next slide"
            >
              <ArrowRight size={16} />
            </button>

            {!reducedMotion && (
              <button
                type="button"
                className="spi-control-button"
                onClick={() => setIsPaused((value) => !value)}
                aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
              >
                {isPaused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
