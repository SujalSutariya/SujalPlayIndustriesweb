import { useEffect } from "react";
import gsap from "gsap";

const useHeroAnimation = () => {
  useEffect(() => {
    const tl = gsap.timeline({
      defaults: {
        duration: 0.8,
        ease: "power3.out",
      },
    });

    tl.from("header", {
      y: -50,
      opacity: 0,
      duration: 1.0,
    })
      .from(
        ".hero-badge",
        {
          y: 20,
          opacity: 0,
        },
        "-=0.6"
      )
      .from(
        ".hero-title",
        {
          y: 40,
          opacity: 0,
        },
        "-=0.5"
      )
      .from(
        ".hero-description",
        {
          y: 25,
          opacity: 0,
        },
        "-=0.5"
      )
      .from(
        ".hero-buttons",
        {
          y: 20,
          opacity: 0,
        },
        "-=0.5"
      )
      .from(
        ".hero-image",
        {
          scale: 0.95,
          opacity: 0,
          duration: 1.5,
          ease: "power2.out",
        },
        "-=0.6"
      )
      .from(
        ".hero-stats",
        {
          y: 20,
          opacity: 0,
        },
        "-=0.8"
      );

    gsap.to(".floating-card", {
      y: -10,
      duration: 2,
      repeat: -1,
      yoyo: true,
      stagger: 0.3,
      ease: "sine.inOut",
    });

    gsap.to(".scroll-dot", {
      y: 40,
      duration: 1.4,
      repeat: -1,
      ease: "power1.inOut",
    });
  }, []);
};

export default useHeroAnimation;