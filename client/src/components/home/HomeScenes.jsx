import {useRef} from "react";
import {Link} from "react-router-dom";
import {motion,useReducedMotion,useScroll,useTransform,useMotionValue,useSpring} from "framer-motion";
import {ArrowUpRight} from "lucide-react";

export function Story({story,photo,backup}){
  const root=useRef(null);
  const reduced=useReducedMotion();
  const {scrollYProgress}=useScroll({target:root,offset:["start 92%","end 45%"]});
  const inset=useTransform(scrollYProgress,[0,.28,.95],[54,49,0]);
  const zoom=useTransform(scrollYProgress,[0,1],[1.14,1]);
  return <section ref={root} className="storySix" id="about">
    <div className="storyScene">
      <motion.div className="storyPhoto" style={{"--crop":reduced?0:inset}}>
        <motion.img src={photo} alt="" loading="lazy" style={{scale:reduced?1:zoom}}
          onError={e=>{if(e.currentTarget.getAttribute("src")!==backup)e.currentTarget.src=backup}}/>
      </motion.div>
      <div className="storyText">
        <p className="storyTag">01 / Our story</p>
        <h2>{story?.heading || <>Made in Bharuch.<br/><em>Built for India.</em></>}</h2>
        <p>{story?.description || "Since 2005, our team in Gujarat has designed, manufactured and installed playground equipment for schools, parks and housing societies across India."}</p>
        <Link to="/about">Discover our story <ArrowUpRight size={19}/></Link>
      </div>
    </div>
  </section>
}

// Original vector play station. Pointer tilt is decorative and never captures scrolling.
export function PlayStationArt(){
  const reduced=useReducedMotion();
  const x=useMotionValue(0), y=useMotionValue(0);
  const rotateY=useSpring(x,{stiffness:120,damping:18});
  const rotateX=useSpring(y,{stiffness:120,damping:18});
  function tilt(e){
    if(reduced || e.pointerType!=="mouse")return;
    const r=e.currentTarget.getBoundingClientRect();
    x.set(24*((e.clientX-r.left)/r.width-.5));
    y.set(-18*((e.clientY-r.top)/r.height-.5));
  }
  return <div className="stationArt" aria-hidden="true" onPointerMove={tilt} onPointerLeave={()=>{x.set(0);y.set(0)}}>
    <motion.svg viewBox="0 0 530 330" style={{rotateY,rotateX}} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="261" cy="282" rx="238" ry="23" fill="#470015" opacity=".24"/>
      <g stroke="#fff" strokeWidth="2" opacity=".65">
        <path d="M420 48v36m-18-18h36M74 125v24m-12-12h24M351 33v18m-9-9h18"/>
        <circle cx="117" cy="79" r="6"/><circle cx="475" cy="151" r="5"/>
      </g>
      <g stroke="#ffbba7" strokeWidth="10">
        <path d="M220 111H417L472 271M360 271L417 111"/>
      </g>
      <motion.g style={{transformOrigin:"334px 111px"}} initial={false}
        whileInView={reduced?{rotate:0}:{rotate:[0,9,-8,5,-3,0]}} transition={{duration:4,ease:"easeInOut"}}>
        <path stroke="#fff8e9" strokeWidth="4" d="M308 112v111m52-111v111"/>
        <rect x="296" y="218" width="76" height="13" rx="6" fill="#ffe387"/>
      </motion.g>
      <g stroke="#fff7e6" strokeWidth="10"><path d="M165 276V106m98 0v170"/></g>
      <g stroke="#ffbaa6" strokeWidth="7"><path d="M182 111v65m21-65v65m21-65v65m21-65v65"/></g>
      <path d="M139 106L213 29l78 77Z" fill="#ffcc56"/><path d="M213 29l78 77h-56Z" fill="#ff873d"/>
      <rect x="136" y="101" width="158" height="13" rx="6" fill="#fff8ea"/>
      <rect x="151" y="171" width="126" height="14" rx="6" fill="#ffcc56"/>
      <path d="M165 175C107 175 127 256 49 256H34v21h25c81 0 70-79 106-79Z" fill="#ffcd61"/>
      <path d="M165 175C107 175 127 256 49 256H34" stroke="#fff7ea" strokeWidth="7"/>
      <path d="M263 183l46 92m-76-92 46 92m-33-69h28m-18 19h28m-18 19h28m-18 19h28" stroke="#ffdf9f" strokeWidth="6"/>
    </motion.svg>
  </div>;
}
