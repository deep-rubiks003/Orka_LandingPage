"use client";

import { useEffect } from "react";

export default function HeroSection() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return; // desktop-only
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const gsapMod = await import("gsap");
      const stMod = await import("gsap/ScrollTrigger");
      if (cancelled) return;

      const gsap = gsapMod.gsap ?? gsapMod.default;
      const ScrollTrigger = stMod.ScrollTrigger ?? stMod.default;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        gsap.to(".hero-content, .scroll-indicator", {
          scrollTrigger: {
            trigger: "#races-section",
            start: "top bottom",
            end: "top 20%",
            scrub: true,
          },
          y: -50,
          opacity: 0,
          ease: "none",
        });
      });
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div className="relative w-full h-[100vh] z-0">
      <section
        id="hero-section"
        className="sticky top-0 w-full h-screen flex flex-col justify-center items-center px-6 lg:px-16 overflow-hidden"
      >
        <div className="hero-content w-full flex flex-col items-center text-center pointer-events-auto -mt-8 lg:-mt-16 px-2">
          <h1 className="font-rajdhani text-5xl sm:text-6xl md:text-7xl lg:text-[90px] font-normal tracking-tighter leading-[1.05] mb-4 text-white break-words">
            built to finish <span className="text-[#75abc3]">strong</span>
            <span className="text-[#75abc3] blinking-dot">.</span>
          </h1>

          <p className="text-xs sm:text-sm md:text-base lg:text-3xl text-[#75abc3] font-rajdhani mb-6 whitespace-nowrap">
            adaptive endurance intelligence
          </p>

          <button className="bg-brand-main text-white px-6 py-3 lg:px-8 lg:py-3.5 rounded-full text-xs lg:text-lg font-rajdhani font-semibold hover:bg-white hover:text-brand-main transition shadow-xl border border-transparent mb-3">
            Start Your Free Trial
          </button>

          <p className="text-l font-normal text-white/90">
            free for first 1000 users
          </p>
        </div>

        <div className="scroll-indicator absolute bottom-10 lg:bottom-12 left-0 w-full hidden lg:flex justify-center text-center pointer-events-auto">
          <a
            href="#races-section"
            className="bounce-arrow text-white font-semibold tracking-tight opacity-90 text-sm sm:text-base lg:text-xl hover:opacity-100 transition-opacity px-4 text-center"
          >
            Scroll down to train for your race
          </a>
        </div>
      </section>
    </div>
  );
}
