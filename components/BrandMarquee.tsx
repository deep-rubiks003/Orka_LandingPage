const BRANDS = ["Garmin", "Apple", "Google Fit", "Whoop", "Oura"];

export default function BrandMarquee() {
  // duplicate the list so the translateX(-50%) loop is seamless
  const items = [...BRANDS, ...BRANDS];

  const fadeMask =
    "linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)";

  return (
    <div className="brand-marquee-wrapper relative z-10 flex-shrink-0 w-full bg-black/60 backdrop-blur-md border-t border-white/10 rounded-b-[40px] py-5">
      <p className="text-center text-white/50 text-xs font-semibold tracking-[0.3em] uppercase mb-3">
        Supports
      </p>

      <div
        className="brand-marquee-viewport mx-auto w-3/4 sm:w-2/3 lg:w-1/2 overflow-hidden"
        style={{
          maskImage: fadeMask,
          WebkitMaskImage: fadeMask,
        }}
      >
        <div className="brand-marquee-track flex items-center gap-8 lg:gap-12 w-max whitespace-nowrap">
          {items.map((brand, i) => (
            <span
              key={`${brand}-${i}`}
              className="text-white/70 text-lg lg:text-2xl font-bold tracking-wider"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
