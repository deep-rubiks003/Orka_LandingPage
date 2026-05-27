"use client";

import { DISTANCE_OPTIONS } from "./constants";

interface PredictorFormProps {
  recentKey: string;
  setRecentKey: (k: string) => void;
  hours: string;
  setHours: (h: string) => void;
  minutes: string;
  setMinutes: (m: string) => void;
  seconds: string;
  setSeconds: (s: string) => void;
  targetKey: string;
  setTargetKey: (k: string) => void;
  validationError: string | null;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
}

export default function PredictorForm({
  recentKey,
  setRecentKey,
  hours,
  setHours,
  minutes,
  setMinutes,
  seconds,
  setSeconds,
  targetKey,
  setTargetKey,
  validationError,
  onSubmit,
  onReset,
}: PredictorFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col justify-between h-full bg-transparent border-none text-white w-full gap-3 lg:gap-4"
    >
      {/* Input 1: Recent Race Distance */}
      <div>
        <label className="block text-[10px] uppercase text-white/40 tracking-wider font-bold mb-1.5">
          Recent Race Distance
        </label>
        <div className="grid grid-cols-4 gap-2">
          {DISTANCE_OPTIONS.map((opt) => {
            const isSelected = recentKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setRecentKey(opt.key)}
                className={`px-2 py-2 rounded-full text-[11px] font-bold text-center transition-all cursor-pointer border ${
                  isSelected
                    ? "bg-white text-black border-white shadow-lg"
                    : "bg-transparent text-white/60 border-white/10 hover:text-white hover:border-white/30"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Input 2: Finish Time */}
      <div>
        <label className="block text-[10px] uppercase text-white/40 tracking-wider font-bold mb-1.5">
          Your Finish Time
        </label>
        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="block text-[9px] uppercase text-white/40 tracking-wider mb-1 text-center font-semibold">
              Hours
            </label>
            <input
              type="number"
              min={0}
              max={10}
              placeholder="0"
              value={hours}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 10)) {
                  setHours(val);
                }
              }}
              className="w-full bg-transparent border-b-2 border-white/10 text-white py-1 text-center text-2xl lg:text-3xl font-black focus:outline-none focus:border-[#75abc3] transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              inputMode="numeric"
            />
          </div>
          <div>
            <label className="block text-[9px] uppercase text-white/40 tracking-wider mb-1 text-center font-semibold">
              Minutes
            </label>
            <input
              type="number"
              min={0}
              max={59}
              placeholder="00"
              value={minutes}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 59)) {
                  setMinutes(val);
                }
              }}
              className="w-full bg-transparent border-b-2 border-white/10 text-white py-1 text-center text-2xl lg:text-3xl font-black focus:outline-none focus:border-[#75abc3] transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              inputMode="numeric"
            />
          </div>
          <div>
            <label className="block text-[9px] uppercase text-white/40 tracking-wider mb-1 text-center font-semibold">
              Seconds
            </label>
            <input
              type="number"
              min={0}
              max={59}
              placeholder="00"
              value={seconds}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 59)) {
                  setSeconds(val);
                }
              }}
              className="w-full bg-transparent border-b-2 border-white/10 text-white py-1 text-center text-2xl lg:text-3xl font-black focus:outline-none focus:border-[#75abc3] transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              inputMode="numeric"
            />
          </div>
        </div>
        {validationError && (
          <p className="text-amber-400 text-xs mt-3 text-center font-medium">
            ⚠️ {validationError}
          </p>
        )}
      </div>

      {/* Input 3: Target Race Distance */}
      <div>
        <label className="block text-[10px] uppercase text-white/40 tracking-wider font-bold mb-1.5">
          Target Race Distance
        </label>
        <div className="grid grid-cols-4 gap-2">
          {DISTANCE_OPTIONS.map((opt) => {
            const isSelected = targetKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTargetKey(opt.key)}
                className={`px-2 py-2 rounded-full text-[11px] font-bold text-center transition-all cursor-pointer border ${
                  isSelected
                    ? "bg-white text-black border-white shadow-lg"
                    : "bg-transparent text-white/60 border-white/10 hover:text-white hover:border-white/30"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2 mt-1 w-full flex-shrink-0">
        <button
          type="submit"
          className="w-full bg-[#75abc3] text-white hover:bg-white hover:text-black py-3 rounded-full text-xs lg:text-sm font-black uppercase tracking-wider transition-all shadow-lg border border-transparent cursor-pointer"
        >
          Calculate now
        </button>
        <button
          type="button"
          onClick={onReset}
          className="text-white/60 hover:text-white text-xs font-semibold underline text-center cursor-pointer py-1"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
