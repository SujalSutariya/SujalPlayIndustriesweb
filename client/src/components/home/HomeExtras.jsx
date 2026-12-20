import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, School, Factory, Building2, Landmark, Trees, Mountain, Quote, Star } from "lucide-react";
import { clients, testimonials, industryImages, projects } from "../../data/homeData";
import {industries} from "../../live/site";
const asset = file => /^https?:/.test(file)?file: `${import.meta.env.BASE_URL}home/${file}`;
const visible = items => items.filter(item => item.published === true);

const sectorTemplates = [
  { key: "corporate", name: "Corporates & Industries", Icon: Factory },
  { key: "schools", name: "Schools & Institutions", Icon: School },
  { key: "residential", name: "Builders & Developers", Icon: Building2 },
  { key: "government", name: "Government Bodies", Icon: Landmark },
  { key: "resorts", name: "Hotels & Resorts", Icon: Trees },
  { key: "recreation", name: "Recreation Parks", Icon: Mountain },
];
const sectors=industries.map((x,i)=>({...sectorTemplates[i%sectorTemplates.length],name:x.name,key:x.slug}));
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

                <div
                    className={`sh-marquee-track ${
                        paused ? "is-paused" : ""
                    }`}
                >

                    {[0, 1].map(copy => (

                        <div
                            key={copy}
                            className="sh-marquee-set"
                            aria-hidden={copy === 1 ? true : undefined}
                        >

                            {display.map(client => (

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
                    aria-label={
                        paused
                            ? "Play client carousel"
                            : "Pause client carousel"
                    }
                    onClick={() => setPaused(p => !p)}
                >
                    {paused
                        ? <Play size={15} />
                        : <Pause size={15} />
                    }
                </button>

            </div>

        </section>
    );
}
export function Industries() {
  const track=useRef(null);
  const scroll=direction=>track.current?.scrollBy({left:direction*track.current.clientWidth*.7,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  return <section className="sh-section sh-ivory"><div className="sh-wrap"><div className="sh-title-row"><div><p className="sh-kicker">DESIGNED FOR EVERY SPACE</p><h2>Industries <em>we serve.</em></h2></div><div className="sh-controls"><button className="sh-icon" type="button" aria-label="Previous industries" onClick={()=>scroll(-1)}><ArrowLeft/></button><button className="sh-icon" type="button" aria-label="Next industries" onClick={()=>scroll(1)}><ArrowRight/></button></div></div><div className="sh-industry-track" ref={track} tabIndex={0} aria-label="Industries we serve">{sectors.map(({key,name,Icon},i)=><Link to="/products" className="sh-industry" key={key}>{industryImages[key]?<img src={asset(industryImages[key])} alt="" loading="lazy"/>:<Icon className="sh-industry-art" strokeWidth={.9}/>}<span className="sh-industry-num">0{i+1}</span><div><h3>{name}</h3><ArrowUpRight size={20}/></div></Link>)}</div></div></section>;
}
export { default as IndiaPresence } from "./IndiaPresence";
export function FeaturedInstallations({ fallback = null }) {
  const items=visible(projects).filter(p=>p.image);
  if(!items.length)return fallback;
  return <section className="sh-section sh-ivory"><div className="sh-wrap"><div className="sh-title-row"><div><p className="sh-kicker">OUR WORK</p><h2>Spaces we've <em>transformed.</em></h2></div><Link className="sh-link" to="/projects">All projects <ArrowUpRight/></Link></div><div className="sh-gallery" tabIndex={0} aria-label="Featured installations">{items.map(p=><Link to="/projects" className="sh-gallery-card" key={p.id}><img src={asset(p.image)} alt={p.title} loading="lazy"/><div><h3>{p.title}</h3><span>{p.client} · {p.city}</span><ArrowUpRight/></div></Link>)}</div></div></section>;
}
export function Testimonials() {
  const items=visible(testimonials).filter(t=>t.quote&&t.name);
  const [index,setIndex]=useState(0);
  if(!items.length)return null;
  const item=items[index%items.length];
  return <section className="sh-section"><div className="sh-wrap"><div className="sh-title-row"><div><p className="sh-kicker">VOICES OF TRUST</p><h2>Happiness. <em>In their words.</em></h2></div><div className="sh-controls"><button type="button" className="sh-icon" disabled={items.length<2} aria-label="Previous review" onClick={()=>setIndex(i=>(i+items.length-1)%items.length)}><ArrowLeft/></button><button type="button" className="sh-icon" disabled={items.length<2} aria-label="Next review" onClick={()=>setIndex(i=>(i+1)%items.length)}><ArrowRight/></button></div></div><article className="sh-review" key={item.id} aria-live="polite"><Quote size={42}/>{Number.isInteger(item.rating)&&item.rating>=1&&item.rating<=5&&<div className="sh-review-stars" aria-label={`${item.rating} out of 5 stars`}>{Array.from({length:item.rating},(_,i)=><Star key={i} size={18} fill="currentColor"/>)}</div>}<blockquote>{item.quote}</blockquote><strong>{item.name}</strong><span>{[item.organization,item.city].filter(Boolean).join(" · ")}</span></article></div></section>;
}
