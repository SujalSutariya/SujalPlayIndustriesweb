import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Shapes } from "lucide-react";

const number = n => String(n).padStart(2,"0");

function Art({item}) {
  const [failed, setFailed] = useState(false);
  const Icon = item.Icon || Shapes;
  if (!item.image || failed) return <div className="ppFallback"><Icon strokeWidth={1.1}/></div>;
  return <img src={item.image} loading="lazy" decoding="async" alt="" onError={()=>setFailed(true)}/>;
}

export default function ProductPanels({list}) {
  const [active,setActive] = useState(0);
  const rail = useRef(null);
  const reduce = useReducedMotion();
  const count = list.length;
  const index = Math.min(active,count-1);
  const [compact,setCompact] = useState(false);
  useEffect(()=>{
    const el = rail.current;
    if(!el) return;
    const query=matchMedia("(max-width: 900px), (hover: none)");
    function layout(){
      setCompact(query.matches || count>6);
    }
    layout();
    query.addEventListener("change",layout);
    return ()=>query.removeEventListener("change",layout);
  },[count]);
  useEffect(()=>{
    const el=rail.current;
    if(!compact || !el) return;
    let frame;
    function sync(){
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const stride=el.children[1]?.offsetLeft-el.children[0].offsetLeft;
        if(stride) setActive(Math.max(0,Math.min(count-1,Math.round(el.scrollLeft/stride))));
      });
    }
    sync();
    el.addEventListener("scroll",sync,{passive:true});
    return ()=>{cancelAnimationFrame(frame);el.removeEventListener("scroll",sync)};
  },[compact,count]);
  if(!count) return null;

  function select(i,focus=false){
    const el=rail.current, n=(i+count)%count, card=el.children[n];
    if(focus) card.focus({preventScroll:true});
    if(compact){
      el.scrollTo({left:card.offsetLeft-el.children[0].offsetLeft,behavior:reduce||focus?"instant":"smooth"});
    }else setActive(n);
  }
  return <section className="productPanels" aria-labelledby="ppTitle" id="collections">
    <div className="ppCap"><span>02 / Product collections</span>
      <Link to="/products">All products <ArrowUpRight size={17}/></Link>
    </div>
    <div className="ppHead">
      <h2 id="ppTitle">Explore our <em>range.</em></h2>
      {count>1 && <div className="ppNav">
        <span aria-live="polite" aria-atomic="true">{number(index+1)} / {number(count)}</span>
        <button type="button" onClick={()=>select(index-1)} aria-label="Previous category"><ArrowLeft size={18}/></button>
        <button type="button" onClick={()=>select(index+1)} aria-label="Next category"><ArrowRight size={18}/></button>
      </div>}
    </div>
    <div className={'ppRail'+(compact?' ppCompact':'')} ref={rail}
      onKeyDown={event=>{
        if(event.altKey || event.ctrlKey || event.metaKey) return;
        const at=[...rail.current.children].indexOf(event.target);
        if(at<0) return;
        const keys={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:count-1};
        if(Object.hasOwn(keys,event.key)){event.preventDefault();select(keys[event.key],true)}
      }}>
      {list.map((item,i)=>{
        const description=typeof item.description==="string"?item.description.trim():"";
        return <Link key={item.to} to={item.to} className="ppPanel" aria-label={item.name}
          data-open={i===index} data-art={i%6} title={item.name}
          onPointerMove={event=>{
            if(compact || reduce || event.pointerType!=="mouse")return;
            const el=event.currentTarget;
            const rect=el.getBoundingClientRect();
            el.style.setProperty("--floatX",((event.clientX-rect.left)/rect.width-.5)*10+"px");
            el.style.setProperty("--floatY",((event.clientY-rect.top)/rect.height-.5)*10+"px");
          }}
          onPointerLeave={event=>{
            event.currentTarget.style.removeProperty("--floatX");
            event.currentTarget.style.removeProperty("--floatY");
          }}
          onPointerEnter={e=>{if(!compact && e.pointerType==="mouse")setActive(i)}}
          onFocus={e=>{if(!compact)setActive(i);else if(e.currentTarget.matches(":focus-visible"))select(i)}}>
          <Art key={item.image} item={item}/>
          <span className="ppShade"/>
          <span className="ppNo">{number(i+1)}</span>
          <span className="ppVertical" aria-hidden="true">{item.name}</span>
          <div className="ppCaption">
            <h3>{item.name}</h3>
            {description && <p>{description}</p>}
            <span>Explore collection <ArrowUpRight size={17}/></span>
          </div>
        </Link>
      })}
    </div>
    {count>1 && <div className="ppTrack" aria-hidden="true">
      <motion.div animate={{x:(index*100)+"%"}} style={{width:(100/count)+"%"}} transition={{duration:reduce?0:.42,ease:[.22,1,.36,1]}}/>
    </div>}
  </section>;
}
