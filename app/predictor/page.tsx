"use client";

import { useState } from "react";
import Header from "@/components/Header";
import PredictorForm from "./PredictorForm";
import PredictorResult from "./PredictorResult";
import { DISTANCE_OPTIONS } from "./constants";
import { predictTime } from "./logic";
import BrandMarquee from "@/components/BrandMarquee";

export default function PredictorPage() {
  // Editing states (modified immediately by input changes)
  const [recentKey, setRecentKey] = useState("10k");
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("50");
  const [seconds, setSeconds] = useState("0");
  const [targetKey, setTargetKey] = useState("marathon");
  const [started, setStarted] = useState(false);

  // Calculated/displayed states (rendered in results)
  const [calcRecentKey, setCalcRecentKey] = useState("10k");
  const [calcHours, setCalcHours] = useState("0");
  const [calcMinutes, setCalcMinutes] = useState("50");
  const [calcSeconds, setCalcSeconds] = useState("0");
  const [calcTargetKey, setCalcTargetKey] = useState("marathon");

  // Step state: 'input' | 'loading' | 'result'
  const [step, setStep] = useState<"input" | "loading" | "result">("input");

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validationError) return;

    setStep("loading");
    setTimeout(() => {
      setCalcRecentKey(recentKey);
      setCalcHours(hours);
      setCalcMinutes(minutes);
      setCalcSeconds(seconds);
      setCalcTargetKey(targetKey);
      setStep("result");

      // Trigger analytics upon successful calculation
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

  const handleReset = () => {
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

    setStarted(false);
    setStep("input");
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

          {/* Left column: Heading + subtitle — same left boundary as Orka Run logo */}
          <div className="w-full lg:absolute lg:left-6 xl:left-12 lg:top-1/2 lg:-translate-y-1/2 lg:w-[260px] xl:w-[300px] flex-shrink-0 px-6 lg:px-0 pt-6 lg:pt-0 flex flex-col justify-center animate-fade-in z-10">
            <h1 className="text-2xl lg:text-3xl font-black tracking-tight leading-tight text-white mb-2">
              Race Time Predictor
            </h1>
            <p className="text-white/50 text-xs lg:text-sm max-w-[220px] lg:max-w-[240px] leading-relaxed">
              Enter a recent finish time and choose a target distance to calculate your predicted race time, target pace, and training metrics.
            </p>
          </div>

          {/* Right column: Interactive Tool - horizontally centered on the page */}
          <div className="w-full max-w-sm lg:max-w-md flex flex-col justify-center px-6 lg:px-8 overflow-hidden pt-4 lg:pt-0 pb-4">
            
            {/* Step 1: Input Screen */}
            {step === "input" && (
              <div className="flex flex-col w-full animate-fade-in">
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
                  onSubmit={handleSubmit}
                  onReset={handleReset}
                />
              </div>
            )}

            {/* Step 2: Sleek Loading Screen */}
            {step === "loading" && (
              <div className="flex flex-col items-center justify-center text-center p-6 w-full animate-fade-in">
                <div className="flex flex-col items-center gap-4">
                  <span className="text-[10px] tracking-[0.25em] font-black text-[#75abc3] uppercase animate-pulse">
                    Analyzing Performance
                  </span>
                  
                  {/* Minimal progress bar */}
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
            )}

            {/* Step 3: Predicted Time Screen */}
            {step === "result" && (
              <div className="flex flex-col w-full justify-center animate-fade-in">
                <PredictorResult
                  recentKey={calcRecentKey}
                  targetKey={calcTargetKey}
                  recentSeconds={totalCalcSeconds}
                  predictedSeconds={calcPredictedSeconds}
                  paceSeconds={calcPaceSeconds}
                  onReset={handleReset}
                />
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

