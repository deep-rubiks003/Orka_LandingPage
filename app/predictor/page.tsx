"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import PredictorForm from "./PredictorForm";
import PredictorResult from "./PredictorResult";
import { DISTANCE_OPTIONS } from "./constants";
import { predictTime } from "./logic";

export default function PredictorPage() {
  const [recentKey, setRecentKey] = useState("10k");
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("50");
  const [seconds, setSeconds] = useState("0");
  const [targetKey, setTargetKey] = useState("marathon");
  const [started, setStarted] = useState(false);

  const recentOpt = DISTANCE_OPTIONS.find((o) => o.key === recentKey);
  const targetOpt = DISTANCE_OPTIONS.find((o) => o.key === targetKey);

  const hNum = parseInt(hours) || 0;
  const mNum = parseInt(minutes) || 0;
  const sNum = parseInt(seconds) || 0;
  const totalRecentSeconds = hNum * 3600 + mNum * 60 + sNum;

  // 1. Validation Logic
  let validationError: string | null = null;
  if (totalRecentSeconds > 0) {
    if (recentKey === "5k" && totalRecentSeconds < 12 * 60) {
      validationError = "Please double-check your time (too fast for 5K).";
    } else if (recentKey === "10k" && totalRecentSeconds < 25 * 60) {
      validationError = "Please double-check your time (too fast for 10K).";
    } else if (recentKey === "half" && totalRecentSeconds < 55 * 60) {
      validationError = "Please double-check your time (too fast for Half Marathon).";
    } else if (recentKey === "marathon" && totalRecentSeconds < 120 * 60) {
      validationError = "Please double-check your time (too fast for Marathon).";
    }
  }

  // 2. Prediction calculations
  const hasValidTime = totalRecentSeconds > 0 && !validationError;
  const predictedSeconds = hasValidTime && recentOpt && targetOpt
    ? predictTime(totalRecentSeconds, recentOpt.km, targetOpt.km)
    : 0;

  const paceSeconds = predictedSeconds && targetOpt ? predictedSeconds / targetOpt.km : 0;

  const handleRecentKeyChange = (key: string) => {
    setRecentKey(key);
    if (!started) {
      console.log("analytics: predictor_quiz_started");
      setStarted(true);
    }
  };

  const handleHoursChange = (h: string) => {
    setHours(h);
    if (!started) {
      console.log("analytics: predictor_quiz_started");
      setStarted(true);
    }
  };

  const handleMinutesChange = (m: string) => {
    setMinutes(m);
    if (!started) {
      console.log("analytics: predictor_quiz_started");
      setStarted(true);
    }
  };

  const handleSecondsChange = (s: string) => {
    setSeconds(s);
    if (!started) {
      console.log("analytics: predictor_quiz_started");
      setStarted(true);
    }
  };

  const handleTargetKeyChange = (key: string) => {
    setTargetKey(key);
    if (!started) {
      console.log("analytics: predictor_quiz_started");
      setStarted(true);
    }
  };

  // 4. Analytics trigger for calculations
  useEffect(() => {
    if (hasValidTime && recentOpt && targetOpt && predictedSeconds > 0) {
      console.log("analytics: predictor_calculated", {
        input_distance: recentKey,
        output_distance: targetKey,
        predicted_seconds: Math.round(predictedSeconds),
      });
    }
  }, [recentKey, targetKey, hasValidTime, recentOpt, targetOpt, predictedSeconds]);

  const handleReset = () => {
    setRecentKey("10k");
    setHours("0");
    setMinutes("50");
    setSeconds("0");
    setTargetKey("marathon");
    setStarted(false);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen w-full pt-20 lg:pt-24 pb-16 bg-[#0a1118]/95 flex flex-col justify-center items-center px-6 lg:px-12 text-white">
        <div className="w-full max-w-5xl">
          {/* Header intro */}
          <div className="text-center mb-8 max-w-2xl mx-auto">
            <h1 className="text-3xl lg:text-5xl font-black tracking-tight leading-tight text-white mb-3">
              Race Time Predictor
            </h1>
            <p className="text-white/60 text-sm lg:text-base">
              Enter a recent finish time and choose a target distance to calculate your predicted race time, target pace, and training metrics.
            </p>
          </div>

          {/* Core single-page layout (2 columns on desktop, stacked on mobile) */}
          <div className="flex flex-col lg:flex-row gap-8 items-start w-full min-h-[400px]">
            {/* Left side: Inputs */}
            <div className="w-full lg:w-1/2 flex flex-col gap-6">
              <PredictorForm
                recentKey={recentKey}
                setRecentKey={handleRecentKeyChange}
                hours={hours}
                setHours={handleHoursChange}
                minutes={minutes}
                setMinutes={handleMinutesChange}
                seconds={seconds}
                setSeconds={handleSecondsChange}
                targetKey={targetKey}
                setTargetKey={handleTargetKeyChange}
                validationError={validationError}
              />
            </div>

            {/* Right side: Results HUD */}
            <div className="w-full lg:w-1/2 flex flex-col gap-6">
              {totalRecentSeconds === 0 ? (
                <div className="bg-white/5 border border-white/10 border-dashed rounded-3xl p-12 text-center text-white/40 flex flex-col items-center justify-center min-h-[300px]">
                  <span className="text-5xl mb-4">⏱️</span>
                  <h3 className="text-lg font-bold mb-1 text-white/70">Enter your time</h3>
                  <p className="text-xs max-w-xs mx-auto">
                    Fill in your recent finish time above to instantly view your target pace and predicted race results.
                  </p>
                </div>
              ) : (
                <PredictorResult
                  recentKey={recentKey}
                  targetKey={targetKey}
                  recentSeconds={totalRecentSeconds}
                  predictedSeconds={predictedSeconds}
                  paceSeconds={paceSeconds}
                  onReset={handleReset}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
