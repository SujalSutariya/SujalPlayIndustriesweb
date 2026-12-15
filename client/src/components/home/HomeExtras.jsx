import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, School, Factory, Building2, Landmark, Trees, Mountain, MapPin, Quote, Star } from "lucide-react";
import { clients, presence, testimonials, industryImages, projects } from "../../data/homeData";
const asset = file => `${import.meta.env.BASE_URL}home/${file}`;
const visible = items => items.filter(item => item.published === true);
const previewPath = "M495.2,149.8 L496.4,155.9 L490.8,158.8 L492.1,168.7 L480.7,165.8 L460.0,176.8 L460.5,186.0 L451.7,199.4 L450.8,207.2 L443.7,220.4 L431.2,216.7 L430.6,233.3 L427.0,238.8 L428.7,245.5 L420.8,249.3 L412.3,224.0 L407.9,224.0 L405.3,234.2 L396.5,225.9 L401.5,216.8 L408.6,215.9 L416.0,202.4 L406.8,199.6 L392.0,199.9 L376.7,197.7 L375.3,186.6 L367.7,185.8 L355.0,178.9 L349.4,189.7 L360.9,198.2 L350.9,204.1 L347.4,210.0 L357.2,214.3 L354.5,223.9 L360.0,235.9 L362.5,249.1 L360.2,255.0 L349.3,254.7 L329.6,258.1 L330.5,270.1 L322.0,279.6 L299.0,290.3 L281.1,309.2 L269.0,319.3 L253.1,329.7 L253.1,337.1 L245.1,341.0 L230.7,346.8 L223.2,347.6 L218.4,359.8 L221.7,380.6 L222.6,393.9 L215.8,409.1 L215.7,436.3 L207.4,437.1 L200.2,449.3 L205.0,454.5 L190.4,459.1 L185.1,470.0 L178.6,474.6 L163.5,459.6 L156.1,437.2 L149.9,421.1 L144.3,413.5 L135.8,398.1 L131.9,378.1 L129.1,368.1 L114.5,346.1 L107.9,315.1 L103.1,294.7 L103.2,275.3 L100.1,260.3 L76.8,269.9 L65.5,268.0 L44.6,248.6 L52.3,242.8 L47.6,236.5 L28.8,222.9 L39.5,212.3 L74.7,212.3 L71.5,198.6 L62.5,190.4 L60.7,178.1 L50.2,170.9 L67.9,154.2 L86.4,155.4 L103.2,138.6 L113.2,122.4 L128.7,106.3 L128.5,94.9 L142.1,85.7 L129.2,77.8 L123.7,66.9 L118.0,52.9 L125.8,46.0 L150.1,49.9 L167.9,47.5 L183.4,34.1 L200.6,52.8 L199.0,65.9 L205.3,74.1 L204.8,82.3 L193.3,80.1 L197.8,97.7 L213.5,107.9 L235.8,119.1 L225.6,126.3 L219.4,141.3 L234.9,147.3 L250.0,155.2 L270.9,164.2 L292.8,166.2 L302.0,174.4 L314.4,175.9 L333.6,179.6 L347.0,179.4 L348.8,173.0 L346.7,162.9 L347.9,156.0 L357.7,152.6 L359.0,165.2 L359.4,168.4 L373.9,174.5 L384.0,172.0 L397.5,173.1 L410.5,172.6 L411.7,162.8 L405.1,157.7 L418.0,155.6 L432.6,143.7 L451.1,133.6 L464.5,137.5 L475.9,130.8 L483.4,140.7 L478.0,147.4 L495.2,149.8 Z";
const sectors = [
  { key: "corporate", name: "Corporates & Industries", Icon: Factory },
  { key: "schools", name: "Schools & Institutions", Icon: School },
  { key: "residential", name: "Builders & Developers", Icon: Building2 },
  { key: "government", name: "Government Bodies", Icon: Landmark },
  { key: "resorts", name: "Hotels & Resorts", Icon: Trees },
  { key: "recreation", name: "Recreation Parks", Icon: Mountain },
];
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
export function IndiaPresence() {
  const section=useRef(null);
  const [ready,setReady]=useState(()=>typeof window!=="undefined"&&!("IntersectionObserver" in window));
  const [selected,setSelected]=useState(null);
  const [paused,setPaused]=useState(false);
  const locations=presence.map?presence.locations.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100):[];
  const states=new Set(locations.map(p=>p.state)).size;
  const cities=new Set(locations.map(p=>`${p.state}/${p.city}`)).size;
  const showMap=Boolean(presence.map)||import.meta.env.DEV;
  const demo=!presence.map&&import.meta.env.DEV;
  const pins=demo?[{id:"demo-1",city:"Demo marker 1",state:"Preview only",x:21,y:48},{id:"demo-2",city:"Demo marker 2",state:"Preview only",x:42,y:36},{id:"demo-3",city:"Demo marker 3",state:"Preview only",x:40,y:77}]:locations;
  useEffect(()=>{const node=section.current;if(!node)return;if(!("IntersectionObserver" in window))return;const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setReady(true);observer.disconnect();}},{threshold:.15});observer.observe(node);return()=>observer.disconnect();},[]);
  return <section ref={section} className={`sh-section sh-presence ${ready?"is-ready":""} ${paused?"is-paused":""}`}><div className="sh-wrap sh-presence-grid"><div><p className="sh-kicker">OUR NATIONAL FOOTPRINT</p><h2>From Gujarat.<br/><em>Across India.</em></h2><p className="sh-presence-copy">Creating spaces for play, fitness and recreation. Explore our installation footprint as confirmed project locations are added.</p>{locations.length>0?<div className="sh-presence-stats">{[[states,"States"],[cities,"Cities"],[locations.length,"Installations"]].map(([n,label])=><div key={label}><strong>{n}</strong><span>{label}</span></div>)}</div>:<p className="sh-presence-note">Installation locations will be updated with confirmed project records.</p>}<Link className="sh-link" to="/projects">Explore our projects <ArrowUpRight/></Link></div>{showMap&&<div className="sh-map-panel"><div className="sh-map-head"><span>{presence.map?"INSTALLATION LOCATIONS":"MAP PREVIEW — NOT FOR PUBLICATION"}</span>{pins.length>0&&<button className="sh-icon" type="button" aria-label={paused?"Resume map animation":"Pause map animation"} onClick={()=>setPaused(p=>!p)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>}</div><div className="sh-map-canvas">{presence.map?<img src={asset(presence.map)} alt="India installation map" loading="lazy"/>:<svg viewBox="0 0 520 510" role="img" aria-label="Approximate geographic outline for development preview only"><path d={previewPath} fill="#e7dcd6" stroke="#a89b95" strokeWidth="1.5"/></svg>}{pins.map((p,i)=><button key={p.id} className={`sh-map-pin ${selected===p.id?"is-selected":""}`} style={{left:`${p.x}%`,top:`${p.y}%`,"--pin-delay":`${Math.min(i,20)*130}ms`}} type="button" aria-label={`${p.city}, ${p.state}`} aria-pressed={selected===p.id} onClick={()=>setSelected(p.id)}><MapPin size={26} fill="#c90012" color="#fff"/><span className="sh-pin-pulse"/></button>)}</div>{!presence.map&&<small>Development outline: Natural Earth, low resolution; boundaries and islands are not suitable for official Indian publication.</small>}{pins.length>0&&<div className="sh-map-locations" aria-label="Select an installation location">{pins.map(p=><button key={p.id} type="button" aria-pressed={selected===p.id} onClick={()=>setSelected(p.id)}>{p.city}, {p.state}</button>)}</div>}{pins.filter(p=>p.id===selected).map(p=><div className="sh-map-selected" key={p.id}><MapPin size={18}/><strong>{p.city}, {p.state}</strong></div>)}</div>}</div></section>;
}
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
