"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import ReadinessForm from "./ReadinessForm";
import ReadinessResult from "./ReadinessResult";
import { calculateReadiness } from "./logic";
import BrandMarquee from "@/components/BrandMarquee";

export default function ReadinessPage() {
  const [distanceKey, setDistanceKey] = useState("marathon");
  const [weeks, setWeeks] = useState("12");
  const [longestRun, setLongestRun] = useState(8);
  const [runsPerWeek, setRunsPerWeek] = useState(3.5);
  const [goal, setGoal] = useState("pr");
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const weeksNum = parseInt(weeks) || 0;

  // 1. Core scoring calculations (V2)
  const {
    score,
    volumeScore,
    timeScore,
    consistencyScore,
    baseScore,
    goalModifier,
  } = calculateReadiness(distanceKey, weeksNum, longestRun, runsPerWeek, goal);

  const triggerStarted = () => {
    if (!started) {
      console.log("analytics: readiness_quiz_started");
      setStarted(true);
    }
  };

  // 2. Custom wrapper setters for starting analytics
  const handleDistanceKeyChange = (key: string) => {
    setDistanceKey(key);
    triggerStarted();
  };

  const handleWeeksChange = (w: string) => {
    setWeeks(w);
    triggerStarted();
  };

  const handleLongestRunChange = (r: number) => {
    setLongestRun(r);
    triggerStarted();
  };

  const handleRunsPerWeekChange = (r: number) => {
    setRunsPerWeek(r);
    triggerStarted();
  };

  const handleGoalChange = (g: string) => {
    setGoal(g);
    triggerStarted();
    console.log("analytics: readiness_quiz_goal_selected", { goal_type: g });
  };

  // 3. Form submit handles loading transition
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowResult(true);
    }, 1200); // 1.2s build-anticipation delay
  };

  // 4. Analytics trigger for completed calculations
  useEffect(() => {
    if (showResult) {
      console.log("analytics: readiness_calculated", {
        final_score: score,
        race_distance: distanceKey,
        weeks_until_race: weeksNum,
        goal_type: goal,
        runs_per_week: runsPerWeek,
        longest_run_km: longestRun,
      });
    }
  }, [showResult, score, distanceKey, weeksNum, goal, runsPerWeek, longestRun]);

  const handleReset = () => {
    setDistanceKey("marathon");
    setWeeks("12");
    setLongestRun(8);
    setRunsPerWeek(3.5);
    setGoal("pr");
    setStarted(false);
    setShowResult(false);
    setLoading(false);
  };

  return (
    <>
      <Header />
      <main className="h-screen w-full pt-14 lg:pt-16 pb-4 bg-[#0d1520] flex flex-col justify-between items-center text-white overflow-hidden">
        {/* Main Content Area */}
        <div className="w-full max-w-md flex flex-col justify-start pt-6 lg:pt-10 px-4 flex-grow overflow-hidden">
          {/* Header intro */}
          <div className="text-center mb-5 max-w-xs sm:max-w-sm mx-auto flex-shrink-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white mb-1.5">
              Race Readiness Score
            </h1>
            <p className="text-white/60 text-xs sm:text-sm">
              Evaluate your training volume and timeline readiness to receive a custom 0–100 score and personalized coaching tips.
            </p>
          </div>

          {/* Core Layout container */}
          <div className="flex flex-col items-center justify-center w-full overflow-hidden flex-grow mb-4">
            {loading ? (
              /* anticipation loading screen */
              <div className="w-full bg-white/5 border border-white/10 rounded-3xl p-8 text-center flex flex-col items-center justify-center shadow-2xl animate-pulse">
                <div className="w-12 h-12 border-4 border-[#75abc3]/30 border-t-[#75abc3] rounded-full animate-spin mb-4" />
                <h3 className="text-base font-bold mb-1 text-white/90">Analyzing training metrics...</h3>
                <p className="text-xs text-white/50 max-w-xs mx-auto">
                  Running calculations and formatting coaching tips for your target {distanceKey.toUpperCase()} race.
                </p>
              </div>
            ) : showResult ? (
              /* results view HUD card */
              <ReadinessResult
                distanceKey={distanceKey}
                weeks={weeksNum}
                longestRun={longestRun}
                runsPerWeek={runsPerWeek}
                goal={goal}
                score={score}
                volumeScore={volumeScore}
                timeScore={timeScore}
                consistencyScore={consistencyScore}
                baseScore={baseScore}
                goalModifier={goalModifier}
                onReset={handleReset}
              />
            ) : (
              /* inputs form */
              <ReadinessForm
                distanceKey={distanceKey}
                setDistanceKey={handleDistanceKeyChange}
                weeks={weeks}
                setWeeks={handleWeeksChange}
                longestRun={longestRun}
                setLongestRun={handleLongestRunChange}
                runsPerWeek={runsPerWeek}
                setRunsPerWeek={handleRunsPerWeekChange}
                goal={goal}
                setGoal={handleGoalChange}
                onSubmit={handleSubmit}
              />
            )}
          </div>
        </div>

        {/* Brand Marquee Footer */}
        <BrandMarquee />
      </main>
    </>
  );
}
