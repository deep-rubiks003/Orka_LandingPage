import { formatSeconds, formatPace } from "./logic";
import { DISTANCE_OPTIONS } from "./constants";

interface PredictorResultProps {
  recentKey: string;
  targetKey: string;
  recentSeconds: number;
  predictedSeconds: number;
  paceSeconds: number;
  onReset: () => void;
}

export default function PredictorResult({
  recentKey,
  targetKey,
  recentSeconds,
  predictedSeconds,
  paceSeconds,
  onReset,
}: PredictorResultProps) {
  const recentOpt = DISTANCE_OPTIONS.find((o) => o.key === recentKey);
  const targetOpt = DISTANCE_OPTIONS.find((o) => o.key === targetKey);

  const isSameDistance = recentKey === targetKey;

  const displayTime = isSameDistance ? recentSeconds : predictedSeconds;
  const displayPace = isSameDistance ? recentSeconds / recentOpt!.km : paceSeconds;

  const handleCtaClick = () => {
    // Fire analytics
    console.log("analytics: predictor_cta_clicked", {
      target_distance: targetKey,
      predicted_seconds: displayTime,
      pace_seconds: displayPace,
    });
  };

  return (
    <div className="flex flex-col gap-4 w-full h-full justify-between">
      {/* Top Large Card */}
      <div className="flex flex-col justify-between flex-grow bg-white/5 border border-white/10 rounded-3xl p-5 lg:p-6 shadow-2xl text-white">
        <div className="text-center">
          <span className="text-[10px] uppercase font-bold text-white/50 tracking-widest block mb-1">
            {isSameDistance ? "YOUR CURRENT TIME" : "YOUR PREDICTED TIME"}
          </span>
          {/* Big Bold Predicted Time */}
          <h2 className="text-4xl lg:text-5xl font-black text-[#75abc3] tracking-tighter my-2 select-all transition-all duration-300">
            {formatSeconds(displayTime)}
          </h2>
          {/* Target Race Name */}
          <span className="text-sm lg:text-base font-bold text-white/80">
            {targetOpt?.label}
          </span>
        </div>

        {/* Primary CTA */}
        <div className="mt-4 w-full">
          <a
            href={`https://orka.run/download?distance=${targetKey}&predicted=${Math.round(displayTime)}&pace=${Math.round(displayPace)}`}
            onClick={handleCtaClick}
            className="w-full bg-brand-main text-white py-2.5 px-4 rounded-full text-xs lg:text-sm font-bold hover:bg-white hover:text-brand-main transition-all text-center shadow-lg block border border-transparent cursor-pointer"
          >
            Beat this with Orka →
          </a>
        </div>
      </div>

      {/* Bottom 3-Card Row */}
      <div className="grid grid-cols-3 gap-3 w-full flex-shrink-0">
        {/* Card 1: Target Distance */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
          <span className="text-[8px] sm:text-[9px] uppercase font-black text-white/40 tracking-widest block">
            Target
          </span>
          <span className="text-xs sm:text-sm font-bold text-white block mt-1 truncate">
            {targetOpt?.label}
          </span>
        </div>

        {/* Card 2: Target Pace */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
          <span className="text-[8px] sm:text-[9px] uppercase font-black text-white/40 tracking-widest block">
            Pace
          </span>
          <span className="text-xs sm:text-sm font-bold text-white block mt-1 truncate">
            {formatPace(displayPace)}/km
          </span>
        </div>

        {/* Card 3: Basis */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
          <span className="text-[8px] sm:text-[9px] uppercase font-black text-white/40 tracking-widest block">
            Basis
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#75abc3] block mt-1 truncate">
            {recentOpt?.label} ({formatSeconds(recentSeconds)})
          </span>
        </div>
      </div>

      {/* Reset Link */}
      <div className="flex justify-center mt-4">
        <button
          type="button"
          onClick={onReset}
          className="text-white/50 hover:text-white text-xs font-semibold underline cursor-pointer py-1 transition-all"
        >
          Reset & Calculate Again
        </button>
      </div>
    </div>
  );
}
