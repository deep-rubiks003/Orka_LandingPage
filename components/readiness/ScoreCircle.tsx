"use client";

import { useEffect, useState } from "react";

interface ScoreCircleProps {
  score: number;
  color: string;
}

export default function ScoreCircle({ score, color }: ScoreCircleProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = 70;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    let start = 0;
    const end = score;
    if (end === 0) {
      const timer = setTimeout(() => {
        setAnimatedScore(0);
      }, 0);
      return () => clearTimeout(timer);
    }
    const duration = 1200; // 1.2s animation as spec specifies
    const stepTime = Math.abs(Math.floor(duration / end));

    const timer = setInterval(() => {
      start += 1;
      setAnimatedScore(start);
      if (start >= end) {
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [score]);

  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-40 h-40 mx-auto">
      <svg className="w-full h-full transform -rotate-90">
        {/* Background Circle */}
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="transparent"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth={strokeWidth}
        />
        {/* Animated Progress Circle */}
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-100 ease-out"
        />
      </svg>
      {/* Score Text */}
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-4xl sm:text-5xl font-black tracking-tight" style={{ color }}>
          {animatedScore}
        </span>
        <span className="text-[10px] uppercase text-white/50 tracking-widest font-bold mt-1">Readiness</span>
      </div>
    </div>
  );
}
