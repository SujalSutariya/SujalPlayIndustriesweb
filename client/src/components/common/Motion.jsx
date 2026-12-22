import { useLayoutEffect, useEffect, useState, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import "./Motion.css";
const target =
  ".spiCopy a,.spiCopy button,.spiControls button,.sh-icon,.sh-white-button,.sh-download,.sh-link,.spn-top-quote,.spn-catalogue-button,.voices button.arrow,.reason button span,.spiViewer button,.sip-primary,.sip-secondary";
export default function Motion() {
  const { pathname, hash } = useLocation(),
    navigation = useNavigationType();
  const previous = useRef(pathname);
  const [cover, setCover] = useState(null);
  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (!hash && navigation !== "POP")
      window.scrollTo({ top: 0, behavior: "instant" });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const name = pathname.split("/")[1] || "Home";
    setCover({ name: name.replaceAll("-", " "), key: pathname });
    const id = setTimeout(() => setCover(null), 780);
    return () => clearTimeout(id);
  }, [pathname]);
  useEffect(() => {
    const fine = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let el;
    function clear() {
      if (el) {
        el.style.removeProperty("translate");
        el = null;
      }
    }
    function move(e) {
      const next = e.target.closest?.(target);
      if (el !== next) clear();
      if (!next || !fine.matches || next.disabled || e.pointerType !== "mouse")
        return;
      el = next;
      const b = el.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5,
        y = (e.clientY - b.top) / b.height - 0.5;
      el.style.translate = x * 13 + "px " + y * 10 + "px";
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", clear);
    window.addEventListener("blur", clear);
    window.addEventListener("scroll", clear, { passive: true });
    return () => {
      clear();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", clear);
      window.removeEventListener("scroll", clear);
      window.removeEventListener("blur", clear);
    };
  }, []);
  return cover ? (
    <div aria-hidden="true" className="spiPass" key={cover.key}>
      <span>
        {cover.name}
        <i>.</i>
      </span>
    </div>
  ) : null;
}
