import {
    Clientele,
    Industries,
    IndiaPresence,
    FeaturedInstallations,
    Testimonials
} from "../components/home/HomeExtras";

import { useState } from "react";
import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    ArrowLeft,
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
    Download
} from "lucide-react";

import Hero from "../components/home/Hero";
import WhyChoose from "../components/home/WhyChoose";
import PageTransition from "../components/common/PageTransition";

import WhatsAppButton from "../components/common/WhatsAppButton";

import playground from "../assets/products/multy.png";
import fitness from "../assets/products/seven.png";
import climber from "../assets/products/fifth.png";
import swings from "../assets/products/swing.png";
import slides from "../assets/products/slide.png";
import overview from "../assets/products/fourth.png";

import "./Home.css";

// Optional: enter filenames from client/public/home/ after uploading real assets.
import {sections} from "../live/site"
import {brand} from "../config/brand"
const asset = (file) => /^https?:/.test(file)?file: file ? `${import.meta.env.BASE_URL}home/${file}` : "";
const media = { factory: "", indoor: "", adventure: "", sports: "", flooring: "", catalogue: "", catalogueCover: "" };
import {productCategories} from "../data/productCategories";
const templates = [
  { name: "Playground Equipment", image: playground, Icon: Trees, to: "/products/outdoor-playground" },
  { name: "Outdoor Fitness", image: fitness, Icon: Dumbbell, to: "/products/outdoor-fitness" },
  { name: "Indoor Play", image: asset(media.indoor), Icon: Blocks, to: "/products/indoor-play" },
  { name: "Adventure Play", image: asset(media.adventure) || climber, Icon: Mountain, to: "/products" },
  { name: "Sports Equipment", image: asset(media.sports), Icon: Trophy, to: "/products" },
  { name: "Rubber Flooring", image: asset(media.flooring), Icon: Layers, to: "/products" },
];
const story=sections.get('about')
if(story?.image?.url)media.factory=story.image.url
if(/^https?:/.test(brand.catalogue))media.catalogue=brand.catalogue
const categories=productCategories.map((c,i)=>({...templates[i%templates.length],name:c.name,image:c.image,to:"/products/"+c.slug}));
const defaults = [
  { title: "Design & Planning", text: "Understand the space, intended users and project requirements.", Icon: DraftingCompass, image: "" },
  { title: "Material Selection", text: "Select materials and components for the intended application.", Icon: Layers, image: "" },
  { title: "Manufacturing", text: "Turn the design into finished equipment.", Icon: Factory, image: "" },
  { title: "Quality Inspection", text: "Review finishing, assembly and product requirements.", Icon: ShieldCheck, image: "" },
  { title: "Installation", text: "Bring the planned recreational space to life.", Icon: Wrench, image: "" },
  { title: "Ready for Play", text: "Create a welcoming space for movement and recreation.", Icon: HeartHandshake, image: "" },
];

// Illustrative product gallery until actual completed project records are supplied.
const records = sections.get("manufacturing")?.items;
const validSteps = Array.isArray(records) ? records.filter(x=>x && typeof x==="object") : [];
const steps = validSteps.length ? validSteps.map((item,index)=>({
  id:item.id || item.itemKey || index,
  title:item.title || defaults[index]?.title || "Manufacturing",
  text:item.description || "",
  image:item.image?.url || "",
  Icon:defaults[index]?.Icon || Factory
})) : defaults;
const number = n => String(n).padStart(2,"0");
const gallery = [{ title: "Multiplay spaces", image: overview }, { title: "Outdoor fitness", image: fitness }, { title: "Swing collections", image: swings }, { title: "Slide collections", image: slides }];

function SectionTitle({ number, label, children, action }) {
  return <div className="sh-title-row"><div><p className="sh-kicker">{number} / {label}</p><h2>{children}</h2></div>{action}</div>;
}
function About() {
  return <section id="about" className="sh-section sh-ivory sh-about"><div className="sh-wrap sh-about-grid">
    <div className="sh-about-visual"><span className="sh-outline" aria-hidden="true">PLAY</span><img className="sh-about-main" src={asset(media.factory) || overview} alt={media.factory ? "Sujal Play manufacturing facility" : "Outdoor playground equipment illustration"} loading="lazy"/><img className="sh-about-inset" src={swings} alt="Outdoor swing equipment" loading="lazy"/><div className="sh-about-stamp">DESIGN.<br/>BUILD.<br/>PLAY.</div></div>
    <div className="sh-about-copy"><p className="sh-kicker">01 / OUR STORY</p><h2>{story?.heading||<>More than<br/>just <em>equipment.</em></>}</h2><p>{story?.description||<>At Sujal Play Industries, we bring play, fitness and recreation together. Explore equipment for schools, parks, residential communities and public spaces.</>}</p><div className="sh-mini-line"><span>Designed with purpose</span><span>Made for movement</span></div><Link className="sh-link" to="/about">Discover our story <ArrowUpRight/></Link></div>
  </div></section>;
}
function Collections() {
  return <section className="sh-section"><div className="sh-wrap"><SectionTitle number="02" label="OUR COLLECTION" action={<Link className="sh-link" to="/products">View all products <ArrowUpRight/></Link>}>Six worlds.<br/><em>Endless play.</em></SectionTitle>
    <div className="sh-bento">{categories.map(({name,image,Icon,to},i) => <Link className={`sh-tile sh-tile-${i+1} ${image ? "" : "sh-tile-art"}`} to={to} key={name}>{image ? <img src={image} alt="" loading="lazy"/> : <Icon className="sh-tile-symbol" strokeWidth={0.8} aria-hidden="true"/>}<span className="sh-tile-num">0{i+1}</span><div className="sh-tile-label"><h3>{name}</h3><span><ArrowUpRight size={19}/></span></div></Link>)}</div>
  </div></section>;
}
function Manufacturing() {
  const [active, setActive] = useState(0);
  const step = steps[active];
  return <section className="sh-section sh-dark"><div className="sh-wrap"><SectionTitle number="03" label="BEHIND THE PRODUCT">From idea<br/>to <em>installation.</em></SectionTitle><div className="sh-process-grid">
    <div className="sh-process-visual" key={active}>{step.image ? <img src={asset(step.image)} alt={step.title} loading="lazy"/> : <><div className="sh-blueprint" aria-hidden="true"/><span className="sh-process-number" aria-hidden="true">{number(active+1)}</span><step.Icon className="sh-process-icon" strokeWidth={0.8}/></>}<span className="sh-process-caption">STEP {number(active+1)} / {number(steps.length)}</span></div>
    <div className="sh-process-list">{steps.map((s,i) => <button key={s.id ?? s.title} type="button" className={`sh-process-step ${active===i ? "is-active" : ""}`} aria-expanded={active===i} onClick={() => setActive(i)}><span>{number(i+1)}</span><div><h3>{s.title}</h3>{active===i && <p>{s.text}</p>}</div><ArrowRight size={19}/></button>)}</div>
  </div></div></section>;
}

function Gallery() {
  const scroll = (direction) => { const track = document.getElementById("sh-gallery-track"); if (track) track.scrollBy({left: direction * track.clientWidth * 0.72, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"}); };
  return <section className="sh-section"><div className="sh-wrap"><SectionTitle number="05" label="PLAY SPACE INSPIRATION" action={<div className="sh-controls"><button type="button" className="sh-icon" aria-label="Previous images" onClick={() => scroll(-1)}><ArrowLeft/></button><button type="button" className="sh-icon" aria-label="Next images" onClick={() => scroll(1)}><ArrowRight/></button></div>}>Spaces for <em>happiness.</em></SectionTitle><div id="sh-gallery-track" className="sh-gallery" tabIndex={0} aria-label="Product inspiration gallery">{gallery.map((item,i) => <Link to="/products" key={item.title} className="sh-gallery-card"><img src={item.image} alt="" loading="lazy"/><div><span>{number(i+1)}</span><h3>{item.title}</h3><ArrowUpRight/></div></Link>)}</div><Link className="sh-link sh-project-link" to="/projects">Explore our projects <ArrowUpRight/></Link></div></section>;
}
function Closing() {
  return <section className="sh-section sh-closing"><div className="sh-wrap sh-closing-grid"><div><p className="sh-kicker">06 / LET'S BUILD TOGETHER</p><h2>Your space.<br/>Our expertise.</h2><p>Tell us what you are planning.</p><div className="sh-actions"><Link className="sh-white-button" to="/contact">Get a free quote <ArrowUpRight size={18}/></Link>{media.catalogue ? <a className="sh-download" href={asset(media.catalogue)} download><Download size={18}/> Download catalogue</a> : <Link className="sh-download" to="/products"><Package size={18}/> Explore catalogue</Link>}</div></div><div className="sh-closing-visual">{media.catalogueCover ? <img src={asset(media.catalogueCover)} alt="Sujal Play catalogue cover" loading="lazy"/> : <><div className="sh-book"><span>SPI</span><strong>Spaces<br/>for play.</strong><img src={playground} alt="" loading="lazy"/><small>SUJAL PLAY INDUSTRIES</small></div></>}</div></div></section>;
}
export default function Home() {
  return <><PageTransition/><div className="spi-home sh-home"><Hero/><Clientele/><About/><Collections/><Industries/><Manufacturing/><WhyChoose /><IndiaPresence/><FeaturedInstallations fallback={<Gallery/>}/><Testimonials/><Closing/><WhatsAppButton /></div></>;
}
