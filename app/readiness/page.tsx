"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import ReadinessForm from "./ReadinessForm";
import ReadinessResult from "./ReadinessResult";
import { calculateReadiness } from "./logic";

export default function ReadinessPage() {
  const [distanceKey, setDistanceKey] = useState("marathon");
  const [weeks, setWeeks] = useState("12");
  const [mileage, setMileage] = useState("30");
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const weeksNum = parseInt(weeks) || 0;
  const mileageNum = parseFloat(mileage) || 0;

  // 1. Core scoring calculations
  const { score, volumeScore, timeScore } = calculateReadiness(distanceKey, weeksNum, mileageNum);

  // 2. Custom wrapper setters for starting analytics
  const handleDistanceKeyChange = (key: string) => {
    setDistanceKey(key);
    if (!started) {
      console.log("analytics: readiness_quiz_started");
      setStarted(true);
    }
  };

  const handleWeeksChange = (w: string) => {
    setWeeks(w);
    if (!started) {
      console.log("analytics: readiness_quiz_started");
      setStarted(true);
    }
  };

  const handleMileageChange = (m: string) => {
    setMileage(m);
    if (!started) {
      console.log("analytics: readiness_quiz_started");
      setStarted(true);
    }
  };

  // 3. Form submit handles loading transition
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowResult(true);
    }, 1500); // 1.5s build-anticipation delay
  };

  // 4. Analytics trigger for completed quiz
  useEffect(() => {
    if (showResult) {
      console.log("analytics: readiness_quiz_completed", {
        score,
        distance: distanceKey,
        weeks: weeksNum,
      });
    }
  }, [showResult, score, distanceKey, weeksNum]);

  const handleReset = () => {
    setDistanceKey("marathon");
    setWeeks("12");
    setMileage("30");
    setStarted(false);
    setShowResult(false);
    setLoading(false);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen w-full pt-20 lg:pt-24 pb-16 bg-[#0a1118]/95 flex flex-col justify-center items-center px-6 lg:px-12 text-white">
        <div className="w-full max-w-5xl">
          {/* Header intro */}
          <div className="text-center mb-8 max-w-2xl mx-auto">
            <h1 className="text-3xl lg:text-5xl font-black tracking-tight leading-tight text-white mb-3">
              Race Readiness Score
            </h1>
            <p className="text-white/60 text-sm lg:text-base">
              Evaluate your training volume and timeline readiness to receive a custom 0–100 score and personalized coaching tips.
            </p>
          </div>

          {/* Core Layout container */}
          <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start justify-center w-full min-h-[420px]">
            {loading ? (
              /* anticipation loading screen */
              <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[350px] shadow-2xl animate-pulse">
                <div className="w-16 h-16 border-4 border-[#75abc3]/30 border-t-[#75abc3] rounded-full animate-spin mb-6" />
                <h3 className="text-lg font-bold mb-1 text-white/90">Analyzing training metrics...</h3>
                <p className="text-xs text-white/50 max-w-xs mx-auto">
                  Running calculations and formatting coaching tips for your target {distanceKey.toUpperCase()} race.
                </p>
              </div>
            ) : showResult ? (
              /* results view HUD card */
              <div className="w-full max-w-md flex justify-center">
                <ReadinessResult
                  distanceKey={distanceKey}
                  weeks={weeksNum}
                  mileage={mileageNum}
                  score={score}
                  volumeScore={volumeScore}
                  timeScore={timeScore}
                  onReset={handleReset}
                />
              </div>
            ) : (
              /* inputs form */
              <div className="w-full max-w-md flex justify-center">
                <ReadinessForm
                  distanceKey={distanceKey}
                  setDistanceKey={handleDistanceKeyChange}
                  weeks={weeks}
                  setWeeks={handleWeeksChange}
                  mileage={mileage}
                  setMileage={handleMileageChange}
                  onSubmit={handleSubmit}
                />
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
