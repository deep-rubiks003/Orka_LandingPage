"use client";

import { useEffect, useState } from "react";

interface SubScoreBarProps {
  label: string;
  score: number;
  color: string;
}

export default function SubScoreBar({ label, score, color }: SubScoreBarProps) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(score);
    }, 150);
    return () => clearTimeout(timer);
  }, [score]);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1 text-xs">
        <span className="text-white/65 font-medium">{label}</span>
        <span className="font-bold text-xs" style={{ color }}>
          {score}%
        </span>
      </div>
      <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden border border-white/5">
        <div
          className="h-full rounded-full transition-all duration-[1200ms] ease-out"
          style={{ width: `${width}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
