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
  onReset?: () => void;
}

/* Shared pill style, matching the Race Time Predictor form */
const pill = (selected: boolean) =>
  `px-2 py-2 rounded-full text-[11px] font-bold text-center transition-all cursor-pointer border ${
    selected
      ? "bg-white text-black border-white shadow-lg"
      : "bg-transparent text-white/60 border-white/10 hover:text-white hover:border-white/30"
  }`;

const sectionLabel =
  "block text-[10px] uppercase text-white/40 tracking-wider font-bold mb-1.5";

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
  onReset,
}: ReadinessFormProps) {
  const weeksNum = parseInt(weeks) || 0;
  const isLongestRunWarning = longestRun === 0 && runsPerWeek > 0;
  const isLongestRunInvalid = longestRun < 0 || longestRun > 50;
  const isWeeksInvalid = weeksNum < 1 || weeksNum > 52;

  const isDisabled =
    isLongestRunWarning || isLongestRunInvalid || isWeeksInvalid || weeks === "";

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col justify-between h-full bg-transparent border-none text-white w-full gap-3 lg:gap-4"
    >
      {/* Target Race Distance */}
      <div>
        <label className={sectionLabel}>Target Race Distance</label>
        <div className="grid grid-cols-4 gap-2">
          {DISTANCE_REFS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setDistanceKey(opt.key)}
              className={pill(distanceKey === opt.key)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Weeks until race + Longest run — two big numeric inputs, predictor-style */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-[9px] uppercase text-white/40 tracking-wider mb-1 text-center font-semibold">
            Weeks to race
          </label>
          <input
            type="number"
            min={1}
            max={52}
            placeholder="0"
            value={weeks}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "" || (parseInt(val) >= 1 && parseInt(val) <= 52)) {
                setWeeks(val);
              }
            }}
            className="w-full bg-transparent border-b-2 border-white/10 text-white py-1 text-center text-2xl lg:text-3xl font-black focus:outline-none focus:border-[#75abc3] transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            inputMode="numeric"
          />
        </div>
        <div>
          <label className="block text-[9px] uppercase text-white/40 tracking-wider mb-1 text-center font-semibold">
            Longest run (km)
          </label>
          <input
            type="number"
            min={0}
            max={50}
            placeholder="0"
            value={longestRun === 0 ? "" : longestRun}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "") {
                setLongestRun(0);
              } else {
                const n = parseInt(val);
                if (n >= 0 && n <= 50) setLongestRun(n);
              }
            }}
            className="w-full bg-transparent border-b-2 border-white/10 text-white py-1 text-center text-2xl lg:text-3xl font-black focus:outline-none focus:border-[#75abc3] transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            inputMode="numeric"
          />
        </div>
      </div>

      {isLongestRunWarning && (
        <p className="text-amber-400 text-xs text-center font-medium -mt-1">
          ⚠️ Enter your longest recent run.
        </p>
      )}

      {/* Runs per week */}
      <div>
        <label className={sectionLabel}>Runs per week</label>
        <div className="grid grid-cols-4 gap-2">
          {RUNS_PER_WEEK_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRunsPerWeek(opt.value)}
              className={pill(runsPerWeek === opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Goal */}
      <div>
        <label className={sectionLabel}>What&apos;s your goal?</label>
        <div className="grid grid-cols-4 gap-2">
          {GOAL_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setGoal(opt.key)}
              className={pill(goal === opt.key)}
              title={opt.label}
            >
              {opt.short}
            </button>
          ))}
        </div>
      </div>

      {/* Action Buttons — identical pattern to the predictor */}
      <div className="flex flex-col gap-2 mt-1 w-full flex-shrink-0">
        <button
          type="submit"
          disabled={isDisabled}
          className={`w-full py-3 rounded-full text-xs lg:text-sm font-black uppercase tracking-wider transition-all shadow-lg border border-transparent ${
            isDisabled
              ? "bg-white/10 text-white/40 cursor-not-allowed shadow-none"
              : "bg-[#75abc3] text-white hover:bg-white hover:text-black cursor-pointer"
          }`}
        >
          Calculate now
        </button>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="text-white/60 hover:text-white text-xs font-semibold underline text-center cursor-pointer py-1"
          >
            Reset
          </button>
        )}
      </div>
    </form>
  );
}
