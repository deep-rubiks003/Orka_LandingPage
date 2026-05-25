"use client";

import { DISTANCE_REFS } from "./constants";

interface ReadinessFormProps {
  distanceKey: string;
  setDistanceKey: (k: string) => void;
  weeks: string;
  setWeeks: (w: string) => void;
  mileage: string;
  setMileage: (m: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function ReadinessForm({
  distanceKey,
  setDistanceKey,
  weeks,
  setWeeks,
  mileage,
  setMileage,
  onSubmit,
}: ReadinessFormProps) {
  const mileageNum = parseFloat(mileage) || 0;
  const weeksNum = parseInt(weeks) || 0;

  const isMileageTooHigh = mileageNum > 200;
  const isMileageInvalid = mileageNum < 0;
  const isWeeksInvalid = weeksNum < 1 || weeksNum > 52;

  const isDisabled = isMileageTooHigh || isMileageInvalid || isWeeksInvalid || mileage === "" || weeks === "";

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-6 bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl text-white w-full"
    >
      {/* 1. Race Distance */}
      <div>
        <label className="block text-xs uppercase text-white/60 tracking-wider font-bold mb-3">
          1. Target Race Distance
        </label>
        <div className="flex flex-wrap gap-2 p-1 bg-white/5 rounded-full border border-white/10">
          {DISTANCE_REFS.map((opt) => {
            const isSelected = distanceKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setDistanceKey(opt.key)}
                className={`flex-1 min-w-[70px] px-3 py-2 rounded-full text-xs font-semibold text-center transition-all ${
                  isSelected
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

      {/* 2. Weeks until race */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-xs uppercase text-white/60 tracking-wider font-bold">
            2. Weeks Until Race
          </label>
          <span className="text-sm font-bold text-[#75abc3]">{weeks} {parseInt(weeks) === 1 ? "week" : "weeks"}</span>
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

      {/* 3. Weekly Mileage */}
      <div>
        <label className="block text-xs uppercase text-white/60 tracking-wider font-bold mb-2">
          3. Current Weekly Mileage (km)
        </label>
        <input
          type="number"
          min="0"
          max="200"
          placeholder="e.g. 30"
          value={mileage}
          onChange={(e) => {
            const val = e.target.value;
            // Allow typing numbers or empty
            if (val === "" || parseFloat(val) >= 0) {
              setMileage(val);
            }
          }}
          className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-4 py-3 text-lg font-bold focus:outline-none focus:bg-white/10 focus:border-white/30 transition"
          inputMode="numeric"
        />
        <p className="text-[10px] text-white/45 mt-1.5 ml-1">
          *Calculations are based on kilometers.
        </p>

        {isMileageTooHigh && (
          <p className="text-amber-400 text-xs mt-2 font-semibold">
            ⚠️ Whoa — make sure that&apos;s km, not steps.
          </p>
        )}
        {isMileageInvalid && (
          <p className="text-amber-400 text-xs mt-2 font-semibold">
            ⚠️ Please enter a valid mileage (0 or more).
          </p>
        )}
      </div>

      {/* Submit Button */}
      <div className="mt-2">
        <button
          type="submit"
          disabled={isDisabled}
          className={`w-full py-3.5 rounded-full text-base font-bold transition text-center shadow-lg border border-transparent cursor-pointer ${
            isDisabled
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
