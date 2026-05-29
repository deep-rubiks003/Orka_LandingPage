"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import BrandMarquee from "@/components/BrandMarquee";

// Readiness Imports
import ReadinessForm from "@/components/readiness/ReadinessForm";
import ReadinessResult from "@/components/readiness/ReadinessResult";
import { calculateReadiness } from "@/components/readiness/logic";

// Predictor Imports
import PredictorForm from "@/components/predictor/PredictorForm";
import PredictorResult from "@/components/predictor/PredictorResult";
import { predictTime } from "@/components/predictor/logic";
import { DISTANCE_OPTIONS } from "@/components/predictor/constants";

export default function TrackerPage() {
  const [activeTool, setActiveTool] = useState<"readiness" | "predictor">("readiness");

  /* â”€â”€â”€ Race Readiness Score States & Logic â”€â”€â”€ */
  const [distanceKey, setDistanceKey] = useState("marathon");
  const [weeks, setWeeks] = useState("12");
  const [longestRun, setLongestRun] = useState(8);
  const [runsPerWeek, setRunsPerWeek] = useState(3.5);
  const [goal, setGoal] = useState("pr");
  const [readinessStarted, setReadinessStarted] = useState(false);
  const [readinessLoading, setReadinessLoading] = useState(false);
  const [readinessShowResult, setReadinessShowResult] = useState(false);

  const weeksNum = parseInt(weeks) || 0;

  const {
    score,
    volumeScore,
    timeScore,
    consistencyScore,
    baseScore,
    goalModifier,
  } = calculateReadiness(distanceKey, weeksNum, longestRun, runsPerWeek, goal);

  const triggerReadinessStarted = () => {
    if (!readinessStarted) {
      console.log("analytics: readiness_quiz_started");
      setReadinessStarted(true);
    }
  };

  const handleDistanceKeyChange = (key: string) => {
    setDistanceKey(key);
    triggerReadinessStarted();
  };

  const handleWeeksChange = (w: string) => {
    setWeeks(w);
    triggerReadinessStarted();
  };

  const handleLongestRunChange = (r: number) => {
    setLongestRun(r);
    triggerReadinessStarted();
  };

  const handleRunsPerWeekChange = (r: number) => {
    setRunsPerWeek(r);
    triggerReadinessStarted();
  };

  const handleGoalChange = (g: string) => {
    setGoal(g);
    triggerReadinessStarted();
    console.log("analytics: readiness_quiz_goal_selected", { goal_type: g });
  };

  const handleReadinessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReadinessLoading(true);
    setTimeout(() => {
      setReadinessLoading(false);
      setReadinessShowResult(true);
    }, 1200); // 1.2s build-anticipation delay
  };

  const handleReadinessReset = () => {
    setDistanceKey("marathon");
    setWeeks("12");
    setLongestRun(8);
    setRunsPerWeek(3.5);
    setGoal("pr");
    setReadinessStarted(false);
    setReadinessShowResult(false);
    setReadinessLoading(false);
  };

  useEffect(() => {
    if (readinessShowResult) {
      console.log("analytics: readiness_calculated", {
        final_score: score,
        race_distance: distanceKey,
        weeks_until_race: weeksNum,
        goal_type: goal,
        runs_per_week: runsPerWeek,
        longest_run_km: longestRun,
      });
    }
  }, [readinessShowResult, score, distanceKey, weeksNum, goal, runsPerWeek, longestRun]);


  /* â”€â”€â”€ Race Time Predictor States & Logic â”€â”€â”€ */
  const [recentKey, setRecentKey] = useState("10k");
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("50");
  const [seconds, setSeconds] = useState("0");
  const [targetKey, setTargetKey] = useState("marathon");
  const [predictorStarted, setPredictorStarted] = useState(false);

  const [calcRecentKey, setCalcRecentKey] = useState("10k");
  const [calcHours, setCalcHours] = useState("0");
  const [calcMinutes, setCalcMinutes] = useState("50");
  const [calcSeconds, setCalcSeconds] = useState("0");
  const [calcTargetKey, setCalcTargetKey] = useState("marathon");

  const [predictorStep, setPredictorStep] = useState<"input" | "loading" | "result">("input");

  const hNum = parseInt(hours) || 0;
  const mNum = parseInt(minutes) || 0;
  const sNum = parseInt(seconds) || 0;
  const totalRecentSeconds = hNum * 3600 + mNum * 60 + sNum;

  // Validation Logic based on editing states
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

  // Calculated states mapping
  const calcHNum = parseInt(calcHours) || 0;
  const calcMNum = parseInt(calcMinutes) || 0;
  const calcSNum = parseInt(calcSeconds) || 0;
  const totalCalcSeconds = calcHNum * 3600 + calcMNum * 60 + calcSNum;

  const calcRecentOpt = DISTANCE_OPTIONS.find((o) => o.key === calcRecentKey);
  const calcTargetOpt = DISTANCE_OPTIONS.find((o) => o.key === calcTargetKey);

  const calcPredictedSeconds = totalCalcSeconds > 0 && calcRecentOpt && calcTargetOpt
    ? predictTime(totalCalcSeconds, calcRecentOpt.km, calcTargetOpt.km)
    : 0;

  const calcPaceSeconds = calcPredictedSeconds && calcTargetOpt ? calcPredictedSeconds / calcTargetOpt.km : 0;

  const handleRecentKeyChange = (key: string) => {
    setRecentKey(key);
    if (!predictorStarted) {
      console.log("analytics: predictor_quiz_started");
      setPredictorStarted(true);
    }
  };

  const handleHoursChange = (h: string) => {
    setHours(h);
    if (!predictorStarted) {
      console.log("analytics: predictor_quiz_started");
      setPredictorStarted(true);
    }
  };

  const handleMinutesChange = (m: string) => {
    setMinutes(m);
    if (!predictorStarted) {
      console.log("analytics: predictor_quiz_started");
      setPredictorStarted(true);
    }
  };

  const handleSecondsChange = (s: string) => {
    setSeconds(s);
    if (!predictorStarted) {
      console.log("analytics: predictor_quiz_started");
      setPredictorStarted(true);
    }
  };

  const handleTargetKeyChange = (key: string) => {
    setTargetKey(key);
    if (!predictorStarted) {
      console.log("analytics: predictor_quiz_started");
      setPredictorStarted(true);
    }
  };

  const handlePredictorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validationError) return;

    setPredictorStep("loading");
    setTimeout(() => {
      setCalcRecentKey(recentKey);
      setCalcHours(hours);
      setCalcMinutes(minutes);
      setCalcSeconds(seconds);
      setCalcTargetKey(targetKey);
      setPredictorStep("result");

      const recentOpt = DISTANCE_OPTIONS.find((o) => o.key === recentKey);
      const targetOpt = DISTANCE_OPTIONS.find((o) => o.key === targetKey);
      if (totalRecentSeconds > 0 && recentOpt && targetOpt) {
        const predSeconds = predictTime(totalRecentSeconds, recentOpt.km, targetOpt.km);
        console.log("analytics: predictor_calculated", {
          input_distance: recentKey,
          output_distance: targetKey,
          predicted_seconds: Math.round(predSeconds),
        });
      }
    }, 750);
  };

  const handlePredictorReset = () => {
    setRecentKey("10k");
    setHours("0");
    setMinutes("50");
    setSeconds("0");
    setTargetKey("marathon");

    setCalcRecentKey("10k");
    setCalcHours("0");
    setCalcMinutes("50");
    setCalcSeconds("0");
    setCalcTargetKey("marathon");

    setPredictorStarted(false);
    setPredictorStep("input");
  };

  return (
    <>
      <Header />
      <main className="h-screen w-full pt-14 lg:pt-16 pb-4 bg-[#0d1520] flex flex-col justify-between text-white overflow-hidden">
        {/* Inject CSS Animations dynamically */}
        <style>{`
          @keyframes loading-progress {
            0% { width: 0%; }
            100% { width: 100%; }
          }
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(6px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 450ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        `}</style>

        {/* Content Area wrapper - centered layout on desktop with absolute side text */}
        <div className="relative w-full flex-grow flex flex-col lg:flex-row items-center justify-center overflow-hidden">

          {/* Left column: Interactive Toggle Buttons */}
          <div className="w-full lg:absolute lg:left-6 xl:left-12 lg:top-1/2 lg:-translate-y-1/2 lg:w-[280px] xl:w-[340px] flex-shrink-0 px-6 lg:px-0 pt-6 lg:pt-0 flex flex-col justify-center gap-3.5 animate-fade-in z-10">
            {/* Readiness Toggle Button */}
            <button
              onClick={() => setActiveTool("readiness")}
              className={`w-full text-left p-4 rounded-2xl transition-all duration-300 border cursor-pointer ${
                activeTool === "readiness"
                  ? "bg-white/5 border-white/10 text-white shadow-lg"
                  : "bg-transparent border-transparent text-white/40 hover:text-white/70 hover:bg-white/[0.02]"
              }`}
            >
              <h2 className="text-lg lg:text-xl font-black tracking-tight leading-tight mb-2">
                Race Readiness Score
              </h2>
              <p className={`text-xs lg:text-sm leading-relaxed transition-colors duration-300 ${activeTool === "readiness" ? "text-white/60" : "text-white/30"}`}>
                Evaluate your training volume and timeline readiness to receive a custom 0â€“100 score and personalized coaching tips.
              </p>
            </button>

            {/* Predictor Toggle Button */}
            <button
              onClick={() => setActiveTool("predictor")}
              className={`w-full text-left p-4 rounded-2xl transition-all duration-300 border cursor-pointer ${
                activeTool === "predictor"
                  ? "bg-white/5 border-white/10 text-white shadow-lg"
                  : "bg-transparent border-transparent text-white/40 hover:text-white/70 hover:bg-white/[0.02]"
              }`}
            >
              <h2 className="text-lg lg:text-xl font-black tracking-tight leading-tight mb-2">
                Race Time Predictor
              </h2>
              <p className={`text-xs lg:text-sm leading-relaxed transition-colors duration-300 ${activeTool === "predictor" ? "text-white/60" : "text-white/30"}`}>
                Enter a recent finish time and choose a target distance to calculate your predicted race time, target pace, and training metrics.
              </p>
            </button>
          </div>

          {/* Right column: Interactive Tool */}
          <div className="w-full max-w-sm lg:max-w-md flex flex-col justify-center px-6 lg:px-8 overflow-hidden pt-4 lg:pt-6 pb-8 lg:mt-2">
            {activeTool === "readiness" ? (
              // --- Render Race Readiness Tool ---
              <div key="readiness" className="w-full">
                {readinessLoading ? (
                  <div className="flex flex-col items-center justify-center text-center p-6 w-full animate-fade-in">
                    <div className="flex flex-col items-center gap-4">
                      <span className="text-[10px] tracking-[0.25em] font-black text-[#75abc3] uppercase animate-pulse">
                        Analyzing Training Metrics
                      </span>
                      <div className="w-48 h-[2px] bg-white/5 rounded-full overflow-hidden relative">
                        <div 
                          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#75abc3] to-white/90 rounded-full"
                          style={{
                            animation: "loading-progress 1200ms cubic-bezier(0.4, 0, 0.2, 1) forwards"
                          }}
                        ></div>
                      </div>
                      <span className="text-[9px] tracking-wider text-white/30 uppercase font-mono mt-1">
                        Running calculations for your target {distanceKey.toUpperCase()} race...
                      </span>
                    </div>
                  </div>
                ) : readinessShowResult ? (
                  <div className="animate-fade-in w-full">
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
                      onReset={handleReadinessReset}
                    />
                  </div>
                ) : (
                  <div className="animate-fade-in w-full">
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
                      onSubmit={handleReadinessSubmit}
                      onReset={handleReadinessReset}
                    />
                  </div>
                )}
              </div>
            ) : (
              // --- Render Race Time Predictor Tool ---
              <div key="predictor" className="w-full">
                {predictorStep === "loading" ? (
                  <div className="flex flex-col items-center justify-center text-center p-6 w-full animate-fade-in">
                    <div className="flex flex-col items-center gap-4">
                      <span className="text-[10px] tracking-[0.25em] font-black text-[#75abc3] uppercase animate-pulse">
                        Analyzing Performance
                      </span>
                      <div className="w-48 h-[2px] bg-white/5 rounded-full overflow-hidden relative">
                        <div 
                          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#75abc3] to-white/90 rounded-full"
                          style={{
                            animation: "loading-progress 750ms cubic-bezier(0.4, 0, 0.2, 1) forwards"
                          }}
                        ></div>
                      </div>
                      <span className="text-[9px] tracking-wider text-white/30 uppercase font-mono mt-1">
                        Running Orka Pace Algorithms...
                      </span>
                    </div>
                  </div>
                ) : predictorStep === "result" ? (
                  <div className="animate-fade-in w-full">
                    <PredictorResult
                      recentKey={calcRecentKey}
                      targetKey={calcTargetKey}
                      recentSeconds={totalCalcSeconds}
                      predictedSeconds={calcPredictedSeconds}
                      paceSeconds={calcPaceSeconds}
                      onReset={handlePredictorReset}
                    />
                  </div>
                ) : (
                  <div className="animate-fade-in w-full">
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
                      onSubmit={handlePredictorSubmit}
                      onReset={handlePredictorReset}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Brand Marquee Footer */}
        <BrandMarquee />
      </main>
    </>
  );
}
