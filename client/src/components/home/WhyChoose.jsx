import { useEffect, useRef } from "react";
import "./WhyChoose.css";

const advantages = [
  { title: "20+ Years of Industry Experience", text: "Established in 2005, with extensive experience in manufacturing playground and outdoor fitness equipment.", art: "experience", dark: true },
  { title: "Wide Range of Products", text: "Complete solutions including multiplay stations, swings, slides, climbers, see-saws, merry-go-rounds and outdoor gym equipment.", art: "play" },
  { title: "Quality Raw Materials", text: "Quality galvanized iron (GI) pipes and carefully selected materials for durability and outdoor performance.", art: "pipe" },
  { title: "Superior Finishing & Coating", text: "PU colour coating, smooth finishing and attention to joints, bolts and nuts for product quality and child safety.", art: "coating" },
  { title: "Safety-Focused Manufacturing", text: "Attention to safe construction, finishing, structural strength and children's playing requirements.", art: "safety" },
  { title: "In-House Manufacturing", text: "Manufacturing expertise, machinery and skilled technical manpower help maintain quality and production control.", art: "factory", dark: true },
  { title: "Experience Across Diverse Projects", text: "Experience serving schools, industries, CSR initiatives, government projects, gardens and institutional clients.", art: "projects" },
  { title: "Installation & Project Support", text: "Support for project execution, installation coordination and customer requirements.", art: "install" },
  { title: "Competitive & Value-for-Money Pricing", text: "Quality-focused products at competitive prices, helping customers get better value for their investment.", art: "value" },
  { title: "Customer-Centric Approach", text: "Understanding customer needs and providing practical solutions for different budgets, spaces and project requirements.", art: "customer" },
];

function Illustration({ type }) {
  return <svg className="wc-art" viewBox="0 0 180 90" fill="none" aria-hidden="true" focusable="false">
    <g className="wc-guides" strokeWidth="0.6" strokeDasharray="3 5"><path d="M8 15H172M8 45H172M8 75H172M30 5V85M90 5V85M150 5V85"/></g>
    <g className="wc-drawing" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {type === "experience" && <><path pathLength="1" d="M15 67H165M20 61V73M90 61V73M160 61V73M20 53Q90 5 160 23"/><circle className="wc-pop" cx="160" cy="67" r="4" fill="currentColor"/><text className="wc-pop wc-milestone" x="90" y="49" textAnchor="middle" stroke="none" fill="currentColor">20+</text><text x="20" y="85" className="wc-svg-label" textAnchor="middle">2005</text><text x="160" y="85" className="wc-svg-label" textAnchor="middle">TODAY</text></>}
      {type === "play" && <><path pathLength="1" d="M12 75V29L40 8L68 29V75M12 29H68M20 47H60M27 47V75M35 47V75M43 47V75M68 34C108 34 84 74 128 74M121 75L140 15L165 75M140 15H155L176 75M145 27V52M155 27V52M145 52H155M5 79H176"/><path className="wc-pop" d="M20 34H60V43H20Z" fill="currentColor" fillOpacity=".16"/></>}
      {type === "pipe" && <><path pathLength="1" d="M25 47L103 12Q126 9 130 34L52 72M25 47C4 55 29 85 52 72C74 63 47 38 25 47ZM31 53C18 59 34 76 46 67C58 61 42 47 31 53ZM132 13L158 4M139 39L165 30"/><g className="wc-pop" transform="translate(149 22) rotate(-40)"><ellipse rx="10" ry="17"/><ellipse rx="5" ry="9"/></g><path pathLength="1" d="M68 35L95 23M74 43L102 31" strokeDasharray="3 4"/></>}
      {type === "coating" && <><path pathLength="1" d="M12 23H48V43H12ZM48 28H62V38H48M20 43V68H36L42 43M10 18H35V23M119 10H142V75H119ZM142 10L154 17V68L142 75M125 16V69M132 16V69"/><g className="wc-pop"><path d="M69 28L110 12M69 33H110M69 38L110 54" strokeDasharray="2 5"/><circle cx="87" cy="23" r="2" fill="currentColor"/><circle cx="100" cy="42" r="2" fill="currentColor"/></g></>}
      {type === "safety" && <><path pathLength="1" d="M20 72V20Q20 10 30 10H63Q73 10 73 20V72M20 38H73M26 46H67M26 54H67M26 62H67M104 17L132 8L160 17V42Q153 65 132 75Q111 65 104 42Z"/><g className="wc-pop"><circle cx="26" cy="38" r="5"/><circle cx="67" cy="38" r="5"/><path d="M118 41L128 51L146 29" strokeWidth="3"/></g></>}
      {type === "factory" && <><path pathLength="1" d="M10 77V35L39 15V35L68 15V35L97 15V77ZM97 29H164V77H97M110 29V12H124V29M23 48H39V64H23ZM53 48H69V64H53ZM110 77V49H151V77M5 81H173"/><g className="wc-pop"><path d="M117 54H144M117 60H144M117 66H144"/><circle cx="83" cy="55" r="8"/><path d="M83 47V63M75 55H91"/></g></>}
      {type === "projects" && <><path pathLength="1" d="M8 77V37L38 16L68 37V77M14 37H62M28 77V53H48V77M77 77V18H111V77M83 26H105M83 37H105M83 48H105M120 77V44H171V77M120 44L137 30V44L154 30V44M5 81H175"/><g className="wc-pop"><path d="M12 13V25M6 19H18M154 53H163M154 61H163"/><circle cx="94" cy="8" r="3"/></g></>}
      {type === "install" && <><path pathLength="1" d="M15 76V17H105V76M15 29H105M24 29V76M96 29V76M5 80H175M115 54L146 23M138 15L146 23L155 14M112 57L104 65L113 74L123 64"/><g className="wc-pop"><circle cx="24" cy="29" r="4"/><circle cx="96" cy="29" r="4"/><path d="M141 55L149 63L166 46" strokeWidth="3"/></g></>}
      {type === "value" && <><path pathLength="1" d="M90 11V75M55 75H125M26 23H154M44 23L18 60H70ZM136 23L110 60H162Z"/><circle cx="90" cy="23" r="6"/><g className="wc-pop"><path d="M34 48L42 55L54 42" strokeWidth="2.5"/><text x="136" y="54" textAnchor="middle" fill="currentColor" stroke="none" fontSize="20" fontWeight="700">₹</text></g></>}
      {type === "customer" && <><path pathLength="1" d="M10 12H170V76H10ZM19 21H78V65H19ZM91 21H161V65H91M30 51V33L47 24L64 33V51M30 51H64M64 36Q78 36 78 52M100 55H150M105 49V31H145V49M110 31L125 23L140 31"/><g className="wc-pop"><circle cx="90" cy="44" r="8" fill="var(--wc-paper)"/><path d="M86 44L89 47L95 40" strokeWidth="2"/></g></>}
    </g>
  </svg>;
}

export default function WhyChoose() {
  const root = useRef(null);
  useEffect(() => {
    const section = root.current;
    if (!section || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = Array.from(section.querySelectorAll('.wc-card'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('wc-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    cards.forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, []);
  return <section ref={root} className="sh-section sh-ivory wc-section" aria-labelledby="wc-heading">
    <div className="sh-wrap">
      <header className="wc-heading">
        <p className="sh-kicker">BUILT ON EXPERIENCE. DRIVEN BY QUALITY.</p>
        <h2 id="wc-heading">Why Choose <em>Us?</em></h2>
        <span className="wc-underline" aria-hidden="true"/>
        <p className="wc-intro">Since 2005, we have combined manufacturing expertise, quality materials and thoughtful engineering to create durable, safety-focused playground and outdoor fitness equipment that delivers lasting value.</p>
      </header>
      <div className="wc-grid">
        {advantages.map((item, index) => <article key={item.art} className={`wc-card wc-card-${index + 1}${item.dark ? ' wc-dark' : ''}`} style={{ '--wc-delay': `${(index % 3) * 90}ms` }}>
          <span className="wc-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <div className="wc-visual"><Illustration type={item.art}/></div>
          <div className="wc-copy"><h3>{item.title}</h3><p>{item.text}</p></div>
        </article>)}
      </div>
    </div>
  </section>;
}
