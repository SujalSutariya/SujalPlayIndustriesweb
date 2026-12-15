import { useEffect } from "react";
import gsap from "gsap";

const useHeroEffects = () => {
  useEffect(() => {
    // Scroll Indicator
    gsap.to(".scroll-line", {
      y: 15,
      repeat: -1,
      yoyo: true,
      duration: 0.8,
      ease: "power1.inOut",
    });

  }, []);
};

export default useHeroEffects;