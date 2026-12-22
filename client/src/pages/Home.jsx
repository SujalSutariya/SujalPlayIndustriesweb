import { galleryMedia } from "../data/galleryData";
import CompanyLocation from "../components/common/CompanyLocation";
import {
  Clientele,
  Industries,
  IndiaPresence,
  Testimonials,
} from "../components/home/HomeExtras";

import {
  Manufacturing,
  ProjectStack,
} from "../components/home/Showcase";
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Trees,
  Factory,
  HeartHandshake,
  Dumbbell,
  Blocks,
  Mountain,
  Trophy,
  Layers,
  DraftingCompass,
  ShieldCheck,
  Wrench,
  Package,
  Download,
} from "lucide-react";

import Hero from "../components/home/Hero";
import WhyChoose from "../components/home/WhyChoose";
import PageTransition from "../components/common/PageTransition";

import WhatsAppButton from "../components/common/WhatsAppButton";

import fitness from "../assets/products/seven.png";
import swings from "../assets/products/swing.png";
import slides from "../assets/products/slide.png";
import overview from "../assets/products/fourth.png";

import "./Home.css";
import "./HomeFlow.css";
import ProductPanels from "../components/home/ProductPanels";
import {Story, PlayStationArt} from "../components/home/HomeScenes";
import "./HomeSix.css";
import {useRef, useState} from "react";

import { sections } from "../live/site";
import { brand } from "../config/brand";
import { productCategories } from "../data/productCategories";

const story = sections.get("about");
const catalogue = typeof brand.catalogue === "string" && /^(https?:|\/)/.test(brand.catalogue)
  ? brand.catalogue : "";
const iconFor = slug => {
  if (/fitness|gym/.test(slug)) return Dumbbell;
  if (/indoor/.test(slug)) return Blocks;
  if (/adventure|climb/.test(slug)) return Mountain;
  if (/sport/.test(slug)) return Trophy;
  if (/floor|rubber/.test(slug)) return Layers;
  return Trees;
};
const categories = productCategories.map(c => ({
  Icon: iconFor(c.slug),
  name: c.name,
  image: c.image?.url || (typeof c.image === "string" ? c.image : ""),
  description: c.description,
  to: "/products/" + c.slug,
}));
const defaults = [
  {
    title: "Design & Planning",
    text: "We start with the site dimensions, the age group and the way people will move between play areas.",
    Icon: DraftingCompass,
    image: "",
  },
  {
    title: "Material Selection",
    text: "We select pipes, panels and fittings for each part of the approved design.",
    Icon: Layers,
    image: "",
  },
  {
    title: "Manufacturing",
    text: "The workshop team cuts and joins the frame, prepares the surfaces and applies the finish.",
    Icon: Factory,
    image: "",
  },
  {
    title: "Quality Inspection",
    text: "We check the assembly, joints and surface finish against the project requirements.",
    Icon: ShieldCheck,
    image: "",
  },
  {
    title: "Installation",
    text: "At the site, the team positions and assembles the equipment according to the layout.",
    Icon: Wrench,
    image: "",
  },
  {
    title: "Ready for Play",
    text: "A final walkthrough brings the project from installation to handover.",
    Icon: HeartHandshake,
    image: "",
  },
];

// Illustrative product gallery until actual completed project records are supplied.
const records = sections.get("manufacturing")?.items;
const validSteps = Array.isArray(records)
  ? records.filter((x) => x && typeof x === "object")
  : [];
const steps = validSteps.length
  ? validSteps.map((item, index) => ({
      id: item.id || item.itemKey || index,
      title: item.title || defaults[index]?.title || "Manufacturing",
      text: item.description || "",
      image: item.image?.url || "",
      Icon: defaults[index]?.Icon || Factory,
    }))
  : defaults;
const number = (n) => String(n).padStart(2, "0");
const samples = [
  { title: "Multiplay spaces", image: overview },
  { title: "Outdoor fitness", image: fitness },
  { title: "Swing collections", image: swings },
  { title: "Slide collections", image: slides },
];

function SectionTitle({ number, label, children, action }) {
  return (
    <div className="sh-title-row">
      <div>
        <p className="sh-kicker">
          {number} / {label}
        </p>
        <h2>{children}</h2>
      </div>
      {action}
    </div>
  );
}
function Gallery() {
  const viewer=useRef(null)
  const [selected,setSelected]=useState(0)
  function move(delta){setSelected(n=>(n+delta+gallery.length)%gallery.length)}
  const photos = galleryMedia
    .filter((x) => x.type !== "video" && x.src)
    .slice(0, 8);
  const gallery = photos.length
    ? photos.map((x) => ({ title: x.title || x.category, image: x.src }))
    : samples;
  const scroll = (direction) => {
    const track = document.getElementById("sh-gallery-track");
    if (track)
      track.scrollBy({
        left: direction * track.clientWidth * 0.72,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  };
  return (
    <section className="sh-section">
      <div className="sh-wrap">
        <SectionTitle
          number="05"
          label="PLAY SPACE INSPIRATION"
          action={
            <div className="sh-controls">
              <button
                type="button"
                className="sh-icon"
                aria-label="Previous images"
                onClick={() => scroll(-1)}
              >
                <ArrowLeft />
              </button>
              <button
                type="button"
                className="sh-icon"
                aria-label="Next images"
                onClick={() => scroll(1)}
              >
                <ArrowRight />
              </button>
            </div>
          }
        >
          Explore the <em>details.</em>
        </SectionTitle>
        <div
          id="sh-gallery-track"
          className="sh-gallery"
          tabIndex={0}
          aria-label="Product inspiration gallery"
        >
          {gallery.map((item, i) => (
            <button type="button" onClick={()=>{setSelected(i);viewer.current.showModal()}}
              key={i}
              className="sh-gallery-card"
            >
              <img src={item.image} alt="" loading="lazy" />
              <div>
                <span>{number(i + 1)}</span>
                <h3>{item.title}</h3>
                <ArrowUpRight />
              </div>
            </button>
          ))}
        </div>
        <dialog ref={viewer} className="spiViewer" aria-label="Photo gallery" onKeyDown={e=>{
          if(e.key==='ArrowLeft')move(-1)
          if(e.key==='ArrowRight')move(1)
        }}>
          <img key={selected} src={gallery[selected].image} alt={gallery[selected].title}/>
          <div><span aria-live="polite">{selected+1} / {gallery.length} · {gallery[selected].title}</span>
            <button aria-label="Previous photo" onClick={()=>move(-1)}><ArrowLeft/></button>
            <button aria-label="Next photo" onClick={()=>move(1)}><ArrowRight/></button>
            <button aria-label="Close gallery" onClick={()=>viewer.current.close()}>×</button>
          </div>
        </dialog>
        <Link className="sh-link sh-project-link" to={photos.length?"/gallery":"/projects"}>
          {photos.length?"See full gallery":"Explore our projects"} <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}
function Closing() {
  return (
    <section className="sh-section sh-closing">
      <div className="sh-wrap sh-closing-grid">
        <div>
          <p className="sh-kicker">06 / LET'S BUILD TOGETHER</p>
          <h2>
            Let’s plan your<br/>playground.
          </h2>
          <p>Tell us your city, the space available and who will use it. We’ll help you choose the equipment.</p>
          <div className="sh-actions">
            <Link className="sh-white-button" to="/contact">
              Get a free quote <ArrowUpRight size={18} />
            </Link>
            {catalogue ? (
              <a className="sh-download" href={catalogue} download>
                <Download size={18} /> Download catalogue
              </a>
            ) : (
              <Link className="sh-download" to="/products">
                <Package size={18} /> Explore catalogue
              </Link>
            )}
          </div>
        </div>
        <PlayStationArt />
      </div>
    </section>
  );
}
export default function Home() {
  return (
    <>
      <PageTransition />
      <div className="spi-home sh-home homeSix">
        <Hero />
        <Clientele />
        <Story story={story} photo={story?.image?.url || overview} backup={overview}/>
        <ProductPanels list={categories} />
        <Industries />
        <Manufacturing steps={steps} section={sections.get("manufacturing")} />
        <WhyChoose />
        <IndiaPresence />
        <ProjectStack />
        <Testimonials />
        <Gallery />
        <CompanyLocation />
        <Closing />
        <WhatsAppButton />
      </div>
    </>
  );
}
