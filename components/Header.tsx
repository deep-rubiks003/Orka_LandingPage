"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerOpacity, setHeaderOpacity] = useState(1);
  const [toolsOpen, setToolsOpen] = useState(false);
  const isRacePage = pathname.startsWith("/races");

  // Close tools dropdown on click outside
  useEffect(() => {
    if (!toolsOpen) return;
    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest("#tools-nav-item")) {
        setToolsOpen(false);
      }
    }
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, [toolsOpen]);

  function handleRacesClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (pathname === "/") {
      e.preventDefault();
      const el = document.getElementById("races-section");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      e.preventDefault();
      router.push("/races#races-section");
    }
    setMenuOpen(false);
  }

  // close on Esc only — outside-click is handled by an in-DOM backdrop
  useEffect(() => {
    if (!menuOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Handle fading out header on scroll
  useEffect(() => {
    if (pathname === "/races" || pathname === "/predictor") return;
    const handleScroll = () => {
      // Fade out completely by the time user scrolls 300px
      const scrollPos = window.scrollY;
      const opacity = Math.max(1 - scrollPos / 300, 0);
      setHeaderOpacity((prev) => (prev !== opacity ? opacity : prev));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const opacity = pathname === "/races" || pathname === "/predictor" ? 1 : headerOpacity;

  return (
    <header
      id="site-header"
      className="fixed top-0 left-0 w-full z-50 px-6 lg:px-12 py-3 lg:py-4 flex items-center justify-between pointer-events-none transition-all duration-300"
      style={{
        opacity: opacity,
        visibility: opacity > 0 ? "visible" : "hidden"
      }}
    >
      {/* Left section: Logo */}
      <div className="flex-1 flex items-center pointer-events-auto leading-none">
        <Link
          href="/"
          className="bg-white text-black px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-lg flex items-center gap-2 border border-transparent hover:bg-white hover:text-black hover:scale-[1.02] active:scale-[0.98]"
        >
          <Image
            src="/logo.png"
            alt="Orka Run Logo"
            width={24}
            height={24}
            className="h-5 w-5 lg:h-6 lg:w-6 object-contain"
            priority
          />
          Orka Run
        </Link>
      </div>

      {/* Center section: Desktop Nav */}
      <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-8 text-lg font-medium text-white pointer-events-auto leading-none py-4">
        {isRacePage ? (
          <Link
            href="/"
            className="group/home relative hover:text-white transition-colors flex items-center gap-1 z-10"
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60px] h-[60px] bg-[#75abc3] rounded-full blur-[20px] opacity-0 group-hover/home:opacity-50 transition-opacity duration-400 pointer-events-none" />
            <span className="relative z-10">Home</span>
          </Link>
        ) : (
          <>
            <Link
              href="/races"
              onClick={handleRacesClick}
              className="group/races relative hover:text-white transition-colors flex items-center gap-1 z-10"
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60px] h-[60px] bg-[#75abc3] rounded-full blur-[20px] opacity-0 group-hover/races:opacity-50 transition-opacity duration-400 pointer-events-none" />
              <span className="relative z-10">Races</span>
            </Link>
            <div id="tools-nav-item" className="relative group/tools flex items-center">
              <button
                type="button"
                onClick={() => setToolsOpen(!toolsOpen)}
                className="hover:text-white transition-colors flex items-center gap-1 z-10 text-white/80 cursor-pointer font-medium text-lg leading-none py-4"
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60px] h-[60px] bg-[#75abc3] rounded-full blur-[20px] opacity-0 group-hover/tools:opacity-50 transition-opacity duration-400 pointer-events-none" />
                <span className="relative z-10">Tools</span>
                <svg className={`w-4 h-4 transition-transform duration-200 ${toolsOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {toolsOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-56 bg-black/90 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl py-2 flex flex-col pointer-events-auto">
                  <Link
                    href="/predictor"
                    onClick={() => setToolsOpen(false)}
                    className="px-4 py-3 text-white text-sm font-semibold hover:bg-white/10 transition rounded-xl mx-1"
                  >
                    Race Time Predictor
                  </Link>
                  <Link
                    href="/readiness"
                    onClick={() => setToolsOpen(false)}
                    className="px-4 py-3 text-white text-sm font-semibold hover:bg-white/10 transition rounded-xl mx-1"
                  >
                    Race Readiness Score
                  </Link>
                </div>
              )}
            </div>
          </>
        )}
      </nav>

      {/* Right section: Desktop CTA */}
      <div className="flex-1 hidden lg:flex justify-end pointer-events-auto">
        <button className="bg-white text-brand-main px-5 py-2 rounded-full text-sm font-semibold hover:bg-brand-main hover:text-white transition shadow-lg flex items-center gap-2 border border-transparent">
          Get App
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </button>
      </div>

      {/* Mobile hamburger button — just the button, dropdown is rendered as siblings below */}
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        className="lg:hidden pointer-events-auto cursor-pointer w-12 h-12 rounded-full flex items-center justify-center bg-white/15 backdrop-blur-md border border-white/25 text-white active:bg-white/25 transition"
        style={{ touchAction: "manipulation" }}
      >
        {menuOpen ? (
          <svg className="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        )}
      </button>

      {/* Mobile menu dropdown — fixed-positioned siblings, viewport-anchored */}
      {menuOpen && (
        <>
          {/* Backdrop catches outside clicks */}
          <div
            onClick={() => setMenuOpen(false)}
            className="lg:hidden fixed inset-0 z-[55] pointer-events-auto"
            aria-hidden
          />
          {/* Dropdown menu — centered horizontally on the page */}
          <div className="lg:hidden fixed top-[76px] left-1/2 -translate-x-1/2 w-56 z-[60] bg-black/85 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl py-2 flex flex-col pointer-events-auto">
            {isRacePage ? (
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="px-5 py-3 text-white text-base font-semibold text-center hover:bg-white/10 transition"
              >
                Home
              </Link>
            ) : (
              <>
                <Link
                  href="/races"
                  onClick={() => setMenuOpen(false)}
                  className="px-5 py-3 text-white text-base font-semibold text-center hover:bg-white/10 transition"
                >
                  Races
                </Link>
                <Link
                  href="/predictor"
                  onClick={() => setMenuOpen(false)}
                  className="px-5 py-3 text-white text-sm font-semibold text-center hover:bg-white/10 transition border-t border-white/5"
                >
                  ⏱️ Race Predictor
                </Link>
                <Link
                  href="/readiness"
                  onClick={() => setMenuOpen(false)}
                  className="px-5 py-3 text-white text-sm font-semibold text-center hover:bg-white/10 transition"
                >
                  📊 Readiness Score
                </Link>
              </>
            )}
            <div className="px-3 pt-2 pb-1">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="w-full bg-brand-main text-white py-2.5 rounded-full text-base font-bold hover:bg-white hover:text-brand-main transition shadow-lg"
              >
                Get App
              </button>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
