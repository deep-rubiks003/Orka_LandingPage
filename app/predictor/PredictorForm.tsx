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
}: PredictorFormProps) {
  return (
    <div className="flex flex-col gap-6 bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl text-white w-full">
      {/* Input 1: Recent Race Distance */}
      <div>
        <label className="block text-xs uppercase text-white/60 tracking-wider font-bold mb-3">
          1. Recent Race Distance
        </label>
        <div className="flex flex-wrap gap-2 p-1 bg-white/5 rounded-full border border-white/10">
          {DISTANCE_OPTIONS.map((opt) => {
            const isSelected = recentKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setRecentKey(opt.key)}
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

      {/* Input 2: Finish Time */}
      <div>
        <label className="block text-xs uppercase text-white/60 tracking-wider font-bold mb-3">
          2. Your Finish Time
        </label>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[10px] uppercase text-white/50 tracking-wider mb-1 text-center font-semibold">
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
              className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-2 py-3 text-center text-xl font-bold focus:outline-none focus:bg-white/10 focus:border-white/30 transition [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              inputMode="numeric"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase text-white/50 tracking-wider mb-1 text-center font-semibold">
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
              className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-2 py-3 text-center text-xl font-bold focus:outline-none focus:bg-white/10 focus:border-white/30 transition [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              inputMode="numeric"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase text-white/50 tracking-wider mb-1 text-center font-semibold">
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
              className="w-full bg-white/5 border border-white/10 text-white rounded-2xl px-2 py-3 text-center text-xl font-bold focus:outline-none focus:bg-white/10 focus:border-white/30 transition [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              inputMode="numeric"
            />
          </div>
        </div>
        {validationError && (
          <p className="text-amber-400 text-xs mt-2 text-center font-medium">
            ⚠️ {validationError}
          </p>
        )}
      </div>

      {/* Input 3: Target Race Distance */}
      <div>
        <label className="block text-xs uppercase text-white/60 tracking-wider font-bold mb-3">
          3. Target Race Distance
        </label>
        <div className="flex flex-wrap gap-2 p-1 bg-white/5 rounded-full border border-white/10">
          {DISTANCE_OPTIONS.map((opt) => {
            const isSelected = targetKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTargetKey(opt.key)}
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
    </div>
  );
}
