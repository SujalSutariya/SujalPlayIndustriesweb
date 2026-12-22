
import playPhoto from "../assets/products/multy.png";
import { useState } from "react";

import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  Factory,
  Building2,
  ImageOff,
  UserRound,
  Footprints,
  Brain,
  Users
} from "lucide-react";

import {
  motion,
  useReducedMotion
} from "framer-motion";

import PageTransition from "../components/common/PageTransition";

import { Clientele } from "../components/home/HomeExtras";

import CompanyLocation from "../components/common/CompanyLocation";

import { aboutData } from "../data/aboutData";

import "./Home.css";
import "./About.css";


/* =========================================
   REUSABLE SCROLL ANIMATION
========================================= */

function Reveal({
  children,
  className = "",
  delay = 0
}) {

  const reduced = useReducedMotion();

  return (

    <motion.div
      className={className}
      initial={
        reduced
          ? false
          : { opacity: 0, y: 28 }
      }
      whileInView={{
        opacity: 1,
        y: 0
      }}
      viewport={{
        once: true,
        amount: .12
      }}
      transition={{
        duration: reduced ? 0 : .7,
        delay: reduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1]
      }}
    >
      {children}
    </motion.div>

  );
}


/* =========================================
   SAFE IMAGE COMPONENT
========================================= */

function AboutImage({
  src,
  alt,
  className = "",
  Icon = ImageOff,
  backup = "",
  eager = false
}) {

  const [failedSrc, setFailedSrc] =
    useState("");

  if(className==="spa-intro-inset" && (!src || failedSrc===src))return null;
  const display=failedSrc && failedSrc===backup ? "" : src && failedSrc!==src ? src : backup;
  return (

    <div
      className={`spa-image ${className}`}
    >

      {display && failedSrc!==display ? (

        <img
          src={display}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          onError={() => setFailedSrc(display)}
        />

      ) : (

        <div className="spa-image-placeholder">

          <Icon
            size={64}
            strokeWidth={.8}
          />

          <span>Sujal Play Industries</span>

        </div>

      )}

    </div>

  );
}


/* =========================================
   SECTION HEADING
========================================= */

function SectionHeading({
  number,
  label,
  children,
  description
}) {

  return (

    <Reveal className="spa-section-heading">

      <div>

        <p className="spa-kicker">
          {number} / {label}
        </p>

        <h2>{children}</h2>

      </div>

      {description && (
        <p className="spa-section-description">
          {description}
        </p>
      )}

    </Reveal>

  );
}


/* =========================================
   HERO
========================================= */

function AboutHero() {

  const reduced = useReducedMotion();

  return (

    <section className="spa-hero">

      <AboutImage
        src={aboutData.hero.image}
        alt="Sujal Play Industries factory exterior"
        className="spa-hero-background"
        Icon={Factory}
        eager
      />

      <div className="spa-hero-overlay" />

      <div className="spa-wrap spa-hero-content">

        <nav
          className="spa-breadcrumb"
          aria-label="Breadcrumb"
        >
          <Link to="/">Home</Link>

          <ChevronRight size={14} />

          <span aria-current="page">
            About Us
          </span>
        </nav>

        <motion.div
          initial={
            reduced
              ? false
              : { opacity: 0, y: 35 }
          }
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            duration: reduced ? 0 : .9
          }}
        >

          <p className="spa-kicker">
            {aboutData.hero.kicker}
          </p>

          <h1>
            {aboutData.hero.title}
            <br />
            <em>
              {aboutData.hero.highlight}
            </em>
          </h1>

          <p className="spa-hero-description">
            {aboutData.hero.description}
          </p>

        </motion.div>

        <div className="spa-hero-bottom">

          <span>
            SUJAL PLAY INDUSTRIES
          </span>

          <a href="#spa-about">
            Discover our story
            <ArrowRight size={17} />
          </a>

        </div>

      </div>

    </section>

  );
}


/* =========================================
   COMPANY INTRODUCTION
========================================= */

function CompanyIntroduction() {

  return (

    <section
      id="spa-about"
      className="spa-section spa-introduction"
    >

      <div className="spa-wrap">

        <SectionHeading
          number="01"
          label="WHO WE ARE"
          description="Building happiness through play, fitness and innovation."
        >
          More than a
          <br />
          <em>manufacturer.</em>
        </SectionHeading>

        <div className="spa-intro-grid">

          <Reveal className="spa-intro-visual">

            <AboutImage
              src={
                aboutData.introPhoto || aboutData.facilities[0]?.image
              }
              alt="Sujal Play Industries office"
              Icon={Building2}
              className="spa-intro-main"
            />

            <AboutImage
              src={
                aboutData.factoryPhoto || aboutData.facilities[1]?.image || aboutData.infrastructure.image
              }
              alt="Our manufacturing facility"
              Icon={Factory}
              className="spa-intro-inset"
            />

            <div className="spa-established-stamp">

              <span>ESTABLISHED</span>

              <strong>2005</strong>

              <span>BHARUCH, INDIA</span>

            </div>

          </Reveal>

          <Reveal
            className="spa-intro-copy"
            delay={.1}
          >

            <h3>
              Sujal Play Industries
            </h3>

            {aboutData.introduction.map(
              (paragraph, index) => (

                <p key={index}>
                  {paragraph}
                </p>

              )
            )}

          </Reveal>

        </div>

      </div>

    </section>

  );
}


/* =========================================
   COMPANY STATISTICS
========================================= */

function CompanyStatistics() {

  return (

    <section className="spa-statistics">

      <div className="spa-wrap spa-stat-grid">

        {aboutData.statistics.map(
          (stat, index) => (

            <Reveal
              key={stat.label}
              className="spa-stat"
              delay={index * .07}
            >

              <span className="spa-stat-index">
                0{index + 1}
              </span>

              <strong>{stat.value}</strong>

              <p>{stat.label}</p>

            </Reveal>

          )
        )}

      </div>

    </section>

  );
}


/* =========================================
   OFFICE & FACTORY
========================================= */

function CompanyFacilities() {

  return (

    <section className="spa-section spa-ivory">

      <div className="spa-wrap">

        <SectionHeading
          number="02"
          label="OUR FACILITIES"
          description="The spaces, people and infrastructure behind Sujal Play Industries."
        >
          Built for
          <br />
          <em>excellence.</em>
        </SectionHeading>

        <div className="spa-facilities-grid">

          {aboutData.facilities.map(
            (facility, index) => (

              <Reveal
                className="spa-facility"
                key={facility.number}
                delay={index * .1}
              >

                <div className="spa-facility-visual">

                  <AboutImage
                    src={facility.image}
                    alt={facility.title}
                    Icon={
                      index === 0
                        ? Building2
                        : Factory
                    }
                  />

                  <span>
                    {facility.number}
                  </span>

                </div>

                <div className="spa-facility-copy">

                  <h3>
                    {facility.title}
                  </h3>

                  <strong>
                    {facility.subtitle}
                  </strong>

                  <p>
                    {facility.description}
                  </p>

                </div>

              </Reveal>

            )
          )}

        </div>

      </div>

    </section>

  );
}


/* =========================================
   COMPANY JOURNEY
========================================= */

function CompanyJourney() {

  const reduced = useReducedMotion();

  return (

    <section className="spa-section spa-journey">

      <div className="spa-wrap">

        <SectionHeading
          number="03"
          label="OUR JOURNEY"
        >
          Two decades of
          <br />
          <em>dedication.</em>
        </SectionHeading>

        <div className="spa-timeline">

          <motion.div
            className="spa-timeline-line"
            initial={
              reduced
                ? false
                : { scaleX: 0 }
            }
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: reduced ? 0 : 1.5
            }}
          />

          {aboutData.journey.map(
            (milestone, index) => (

              <Reveal
                key={milestone.year}
                delay={index * .16}
                className="spa-milestone"
              >

                <span className="spa-milestone-year">
                  {milestone.year}
                </span>

                <div className="spa-timeline-node">
                  <span />
                </div>

                <h3>{milestone.title}</h3>

                <p>
                  {milestone.description}
                </p>

              </Reveal>

            )
          )}

        </div>

      </div>

    </section>

  );
}


/* =========================================
   MANUFACTURING INFRASTRUCTURE
========================================= */

function ManufacturingInfrastructure() {

  const [active, setActive] = useState(0);

  const units =
    aboutData.infrastructure.units;

  const unit = units[active];

  return (

    <section className="spa-section spa-dark">

      <div className="spa-wrap">

        <SectionHeading
          number="04"
          label="MANUFACTURING INFRASTRUCTURE"
          description="Combining experience, machinery and skilled workmanship."
        >
          Behind every
          <br />
          <em>product.</em>
        </SectionHeading>

        <div className="spa-infra-intro">

          <Reveal>

            <AboutImage
              src={
                aboutData.infrastructure.image
              }
              alt="Our factory infrastructure"
              Icon={Factory}
              className="spa-infra-main"
            />

          </Reveal>

          <Reveal
            className="spa-infra-copy"
            delay={.1}
          >

            {aboutData.infrastructure.paragraphs.map(
              (paragraph, index) => (

                <p key={index}>
                  {paragraph}
                </p>

              )
            )}

          </Reveal>

        </div>

        <div className="spa-manufacturing-showcase">

          <motion.div
            key={unit.number}
            className="spa-showcase-visual"
            initial={{ opacity: .4 }}
            animate={{ opacity: 1 }}
            transition={{ duration: .45 }}
          >

            <AboutImage
              key={unit.id || unit.title}
              src={unit.image}
              alt={unit.title}
              Icon={Factory}
            />

            <span className="spa-showcase-number">
              {unit.number}
            </span>

            <div className="spa-showcase-caption">
              <h3>{unit.title}</h3>
              <p>{unit.description}</p>
            </div>

          </motion.div>

          <div className="spa-showcase-list">

            {units.map((item, index) => (

              <button
                type="button"
                key={item.number}
                aria-pressed={active === index}
                className={
                  active === index
                    ? "is-active"
                    : ""
                }
                onClick={() => setActive(index)}
              >

                <span>{item.number}</span>

                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                <ArrowUpRight size={20} />

              </button>

            ))}

          </div>

        </div>

      </div>

    </section>

  );
}


/* =========================================
   COMPANY LEADERSHIP
========================================= */

function CompanyLeadership() {

  return (

    <section className="spa-section spa-leadership">

      <div className="spa-wrap spa-leadership-grid">

        <Reveal className="spa-leader-visual">

          <AboutImage
            src={aboutData.leadership.image}
            alt={aboutData.leadership.name}
            Icon={UserRound}
          />

          <span>
            LEADERSHIP / SPI
          </span>

        </Reveal>

        <Reveal
          className="spa-leader-copy"
          delay={.12}
        >

          <p className="spa-kicker">
            05 / OUR LEADERSHIP
          </p>

          <h2>
            Guided by
            <br />
            <em>experience.</em>
          </h2>

          <p>
            {aboutData.leadership.description}
          </p>

          <div className="spa-leader-name">

            <h3>
              {aboutData.leadership.name}
            </h3>

            <span>
              {aboutData.leadership.designation}
              {" — "}
              Sujal Play Industries
            </span>

          </div>

        </Reveal>

      </div>

    </section>

  );
}


/* =========================================
   CUSTOM PURPOSE ILLUSTRATIONS
========================================= */

function PurposeArt({ type }) {

  return (

    <svg
      viewBox="0 0 240 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >

      <g opacity=".15">

        <path d="M20 80H220M120 15V145" />
        <circle cx="120" cy="80" r="64" />
        <circle cx="120" cy="80" r="48" />

      </g>

      {type === "vision" && (

        <g>
          <path d="M25 80Q120-5 215 80Q120 165 25 80Z" />
          <circle cx="120" cy="80" r="30" />
          <circle cx="120" cy="80" r="14" />
          <path d="M120 25V10M120 150V135M40 25L55 40M185 40L200 25" />
        </g>

      )}

      {type === "mission" && (

        <g>
          <path d="M30 130V65L80 20L130 65V130" />
          <path d="M30 65H130M45 80H115V110H45Z" />
          <path d="M130 85C180 85 155 130 220 130" />
          <path d="M65 110V145M85 110V145M65 122H85M65 135H85" />
          <path d="M15 145H230" />
        </g>

      )}

      {type === "goal" && (

        <g>
          <circle cx="120" cy="80" r="57" />
          <circle cx="120" cy="80" r="36" />
          <circle cx="120" cy="80" r="15" />
          <path d="M120 80L205 20M175 20H205V50" />
          <path d="M35 145H205" strokeDasharray="4 5" />
        </g>

      )}

    </svg>

  );
}


/* =========================================
   VISION, MISSION & GOAL
========================================= */

function CompanyPurpose() {

  return (

    <section className="spa-section spa-ivory">

      <div className="spa-wrap">

        <SectionHeading
          number="06"
          label="OUR PURPOSE"
        >
          What drives
          <br />
          <em>us forward.</em>
        </SectionHeading>

        <div className="spa-purpose-grid">

          {aboutData.purpose.map(
            (item, index) => (

              <Reveal
                className={`spa-purpose-card spa-purpose-${item.type}`}
                key={item.type}
                delay={index * .1}
              >

                <div className="spa-purpose-top">

                  <span>{item.number}</span>

                  <PurposeArt
                    type={item.type}
                  />

                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

              </Reveal>

            )
          )}

        </div>

      </div>

    </section>

  );
}


/* =========================================
   PLAY. LEARN. GROW.
========================================= */

function CompanyPhilosophy() {

  const development = [
    {
      title: "Physical Development",
      description:
        "Strength, movement and coordination.",
      Icon: Footprints
    },
    {
      title: "Mental Development",
      description:
        "Creativity, curiosity and confidence.",
      Icon: Brain
    },
    {
      title: "Social Development",
      description:
        "Friendship, cooperation and interaction.",
      Icon: Users
    }
  ];

  return (

    <section className="spa-philosophy">

      <div className="spa-philosophy-banner">

        <AboutImage
          src={aboutData.philosophy.image}
          backup={playPhoto}
          alt="Children enjoying playground equipment"
        />

        <div className="spa-philosophy-overlay" />

        <div className="spa-wrap spa-philosophy-title">

          <Reveal>

            <p className="spa-kicker">
              {aboutData.philosophy.kicker || "MORE THAN JUST PLAY"}
            </p>

            <h2>
              Play.
              <br />
              Learn.
              <br />
              <em>Grow.</em>
            </h2>

          </Reveal>

        </div>

      </div>

      <div className="spa-wrap spa-philosophy-content">

        <Reveal className="spa-philosophy-copy">

          <p className="spa-kicker">
            07 / OUR PHILOSOPHY
          </p>

          <h3>
            Manufacturing happiness.
          </h3>

          {aboutData.philosophy.paragraphs.map(
            (paragraph, index) => (

              <p key={index}>
                {paragraph}
              </p>

            )
          )}

          <strong className="spa-slogan">
            “{aboutData.philosophy.slogan}”
          </strong>

        </Reveal>

        <div className="spa-development-grid">

          {development.map(
            ({ title, description, Icon }, index) => (

              <Reveal
                className="spa-development-card"
                key={title}
                delay={index * .1}
              >

                <Icon
                  size={35}
                  strokeWidth={1.3}
                />

                <h3>{title}</h3>

                <p>{description}</p>

              </Reveal>

            )
          )}

        </div>

      </div>

    </section>

  );
}


/* =========================================
   CLOSING CTA
========================================= */

function AboutClosing() {

  return (

    <section className="spa-closing">

      <div className="spa-wrap">

        <Reveal className="spa-closing-inner">

          <div>

            <p className="spa-kicker">
              LET'S BUILD TOGETHER
            </p>

            <h2>
              Your space.
              <br />
              Our expertise.
            </h2>

            <p>
              Let's create a space that inspires
              play, movement and happiness.
            </p>

          </div>

          <div className="spa-closing-actions">

            <Link
              to="/contact"
              className="spa-white-button"
            >
              Connect with us
              <ArrowUpRight size={20} />
            </Link>

            <Link
              to="/products"
              className="spa-outline-button"
            >
              Explore our products
              <ArrowRight size={18} />
            </Link>

          </div>

        </Reveal>

      </div>

    </section>

  );
}


/* =========================================
   MAIN ABOUT PAGE
========================================= */

export default function About() {

  return (

    <>
      <PageTransition />

      <main className="spa-page">

        <AboutHero />

        <CompanyIntroduction />

        <CompanyStatistics />

        <CompanyFacilities />

        <CompanyJourney />

        <ManufacturingInfrastructure />

        <CompanyLeadership />

        <CompanyPurpose />

        <CompanyPhilosophy />

        <div className="spi-home sh-home spa-clientele-wrapper">
          {aboutData.certificates?.length>0&&<section className="spa-wrap spi-cert"><h2>Our certifications</h2><div>{aboutData.certificates.map(c=><article key={c.id}><span>SPI / CERTIFICATION</span><h3>{c.name}</h3><strong>{c.issuer}</strong><p>{c.scope}</p></article>)}</div></section>}
          <Clientele />
        </div>

        <CompanyLocation />

        <AboutClosing />

      </main>

    </>

  );
}
