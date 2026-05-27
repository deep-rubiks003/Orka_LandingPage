import { DISTANCE_REFS, RUNS_PER_WEEK_OPTIONS, GOAL_OPTIONS } from "./constants";

interface ReadinessFormProps {
  distanceKey: string;
  setDistanceKey: (k: string) => void;
  weeks: string;
  setWeeks: (w: string) => void;
  longestRun: number;
  setLongestRun: (r: number) => void;
  runsPerWeek: number;
  setRunsPerWeek: (r: number) => void;
  goal: string;
  setGoal: (g: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function ReadinessForm({
  distanceKey,
  setDistanceKey,
  weeks,
  setWeeks,
  longestRun,
  setLongestRun,
  runsPerWeek,
  setRunsPerWeek,
  goal,
  setGoal,
  onSubmit,
}: ReadinessFormProps) {
  const weeksNum = parseInt(weeks) || 0;
  const isLongestRunWarning = longestRun === 0 && runsPerWeek > 0;
  const isLongestRunInvalid = longestRun < 0 || longestRun > 50;
  const isWeeksInvalid = weeksNum < 1 || weeksNum > 52;

  const isDisabled =
    isLongestRunWarning ||
    isLongestRunInvalid ||
    isWeeksInvalid ||
    weeks === "";

  const sliderPercent = ((longestRun - 0) / (50 - 0)) * 100;

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 bg-white/5 border border-white/10 rounded-3xl p-5 lg:p-6 shadow-xl text-white w-full max-h-[92vh] overflow-y-auto"
    >
      {/* Race Distance */}
      <div>
        <label className="block text-xs uppercase text-white/60 tracking-wider font-bold mb-2.5">
          Target Race Distance
        </label>
        <div className="flex flex-wrap gap-2 p-1 bg-white/5 rounded-full border border-white/10">
          {DISTANCE_REFS.map((opt) => {
            const isSelected = distanceKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setDistanceKey(opt.key)}
                className={`flex-1 min-w-[70px] px-3 py-2 rounded-full text-xs font-semibold text-center transition-all cursor-pointer ${isSelected
                  ? "bg-white text-black shadow-md"
                  : "text-white/70 hover:text-white hover:bg-white/5"
                  }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Weeks until race */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-xs uppercase text-white/60 tracking-wider font-bold">
            Weeks Until Race
          </label>
          <span className="text-sm font-bold text-[#75abc3]">
            {weeks} {parseInt(weeks) === 1 ? "week" : "weeks"}
          </span>
        </div>
        <div className="flex items-center gap-4 mt-2">
          <input
            type="range"
            min="1"
            max="52"
            value={weeks}
            onChange={(e) => setWeeks(e.target.value)}
            className="flex-1 accent-white bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
          <input
            type="number"
            min="1"
            max="52"
            value={weeks}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "" || (parseInt(val) >= 1 && parseInt(val) <= 52)) {
                setWeeks(val);
              }
            }}
            className="w-16 bg-white/5 border border-white/10 text-white rounded-xl px-2 py-2 text-center text-sm font-bold focus:outline-none focus:bg-white/10 focus:border-white/30 transition [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            inputMode="numeric"
          />
        </div>
      </div>

      {/* Longest run in the last 2 weeks */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-xs uppercase text-white/60 tracking-wider font-bold">
            Longest run in the last 2 weeks
          </label>
          <span className="text-sm font-bold text-[#75abc3]">{longestRun} km</span>
        </div>
        <div className="relative pt-6 mt-2">
          {/* Bubble above thumb */}
          <div
            className="absolute top-0 -translate-x-1/2 bg-brand-main text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md pointer-events-none after:content-[''] after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-4 after:border-transparent after:border-t-brand-main transition-all duration-75"
            style={{ left: `${sliderPercent}%` }}
          >
            {longestRun} km
          </div>
          <input
            type="range"
            min="0"
            max="50"
            step="1"
            value={longestRun}
            onChange={(e) => setLongestRun(parseInt(e.target.value) || 0)}
            className="w-full accent-white bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
        </div>
        <p className="text-[10px] text-white/45 mt-1.5 ml-1">km</p>

        {isLongestRunWarning && (
          <p className="text-amber-400 text-xs mt-2 font-semibold">
            ⚠️ Drag the slider to your longest recent run.
          </p>
        )}
      </div>

      {/* Runs per week */}
      <div>
        <label className="block text-xs uppercase text-white/60 tracking-wider font-bold mb-3">
          Runs per week
        </label>
        <div className="flex gap-2 w-full">
          {RUNS_PER_WEEK_OPTIONS.map((opt) => {
            const isSelected = runsPerWeek === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRunsPerWeek(opt.value)}
                className={`flex-1 py-2 rounded-full text-xs sm:text-sm font-semibold border text-center transition-all cursor-pointer ${isSelected
                  ? "bg-brand-main text-white border-brand-main shadow-md"
                  : "border-white/20 text-white/70 hover:border-white/40 hover:text-white bg-transparent"
                  }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* What's your goal? */}
      <div>
        <label className="block text-xs uppercase text-white/60 tracking-wider font-bold mb-3">
          What&apos;s your goal?
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
          {GOAL_OPTIONS.map((opt) => {
            const isSelected = goal === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setGoal(opt.key)}
                className={`py-2 px-1.5 rounded-full text-xs font-semibold border text-center transition-all cursor-pointer ${isSelected
                  ? "bg-brand-main text-white border-brand-main shadow-md"
                  : "border-white/20 text-white/70 hover:border-white/40 hover:text-white bg-transparent"
                  }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Button */}
      <div className="mt-2">
        <button
          type="submit"
          disabled={isDisabled}
          className={`w-full py-3 rounded-full text-sm font-bold transition text-center shadow-lg border border-transparent cursor-pointer ${isDisabled
            ? "bg-white/10 text-white/40 cursor-not-allowed shadow-none"
            : "bg-brand-main text-white hover:bg-white hover:text-brand-main"
            }`}
        >
          Get my score
        </button>
      </div>
    </form>
  );
}

