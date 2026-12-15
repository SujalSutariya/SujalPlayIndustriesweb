import { useEffect } from "react";
import gsap from "gsap";

export default function useHeroParallax() {
  useEffect(() => {
    const hero = document.querySelector(".hero");

    if (!hero) return;

    const move = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;

      gsap.to(".hero-image", {
        x,
        y,
        duration: 1,
        ease: "power3.out",
      });  

      gsap.to(".hero-content", {
        x: -x * 0.2,
        y: -y * 0.2,
        duration: 1,
        ease: "power3.out",
      });
    };

    hero.addEventListener("mousemove", move);

    return () => hero.removeEventListener("mousemove", move);
  }, []);
}