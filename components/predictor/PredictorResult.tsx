import { formatSeconds, formatPace, getContextMessage } from "./logic";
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
  const contextMessage = getContextMessage(displayTime, targetKey);

  const handleCtaClick = () => {
    console.log("analytics: predictor_cta_clicked", {
      target_distance: targetKey,
      predicted_seconds: displayTime,
      pace_seconds: displayPace,
    });
  };

  const appUrl = `https://orka.run/download?distance=${targetKey}&predicted=${Math.round(displayTime)}&pace=${Math.round(displayPace)}`;

  return (
    <div className="flex flex-col gap-6 w-full h-full justify-between text-white">
      <div className="flex flex-col items-center text-center px-2 pt-1">
        <span className="text-[10px] uppercase font-bold text-white/35 tracking-[0.28em] block">
          {isSameDistance ? "Current Time" : "Predicted Time"}
        </span>

        <h2 className="mt-3 text-5xl lg:text-6xl font-black tracking-tighter text-[#75abc3] select-all leading-none">
          {formatSeconds(displayTime)}
        </h2>

        <p className="mt-3 text-sm lg:text-base font-semibold text-white/80">
          {targetOpt?.label}
        </p>

        <p className="mt-3 max-w-md text-sm lg:text-base text-white/68 leading-relaxed">
          {contextMessage || `Based on your ${recentOpt?.label?.toLowerCase()} result, this is the projected target pace.`}
        </p>
      </div>

      <div className="w-full border-y border-white/10 py-4">
        <div className="grid grid-cols-3 divide-x divide-white/10">
          <div className="px-2 text-center">
            <span className="block text-[8px] sm:text-[9px] uppercase font-black text-white/35 tracking-[0.22em]">
              Target
            </span>
            <span className="mt-2 block text-sm sm:text-base font-semibold text-white truncate">
              {targetOpt?.label}
            </span>
          </div>
          <div className="px-2 text-center">
            <span className="block text-[8px] sm:text-[9px] uppercase font-black text-white/35 tracking-[0.22em]">
              Pace
            </span>
            <span className="mt-2 block text-sm sm:text-base font-semibold text-white truncate">
              {formatPace(displayPace)}/km
            </span>
          </div>
          <div className="px-2 text-center">
            <span className="block text-[8px] sm:text-[9px] uppercase font-black text-white/35 tracking-[0.22em]">
              Basis
            </span>
            <span className="mt-2 block text-sm sm:text-base font-semibold text-[#75abc3] truncate">
              {recentOpt?.label} ({formatSeconds(recentSeconds)})
            </span>
          </div>
        </div>
      </div>

      <a
        href={appUrl}
        onClick={handleCtaClick}
        className="group mt-1 inline-flex w-full items-center justify-center gap-3 rounded-full bg-white text-black px-5 py-3.5 text-sm lg:text-base font-black transition-all duration-300 hover:bg-brand-main hover:text-white active:scale-[0.99]"
      >
        <span>Beat this with Orka</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-current transition-transform duration-300 group-hover:translate-x-0.5">
          &gt;
        </span>
      </a>

      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onReset}
          className="text-white/45 hover:text-white text-xs font-semibold underline cursor-pointer py-1 transition-colors"
        >
          Reset &amp; Calculate Again
        </button>
      </div>
    </div>
  );
}
