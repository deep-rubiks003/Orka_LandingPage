"use client";

import { useState } from "react";
import { formatSeconds, formatPace, getContextMessage } from "./logic";
import { DISTANCE_OPTIONS } from "./constants";

interface PredictorResultProps {
  recentKey: string;
  targetKey: string;
  recentSeconds: number;
  predictedSeconds: number;
  paceSeconds: number;
  onReset: () => void;
}

export default function PredictorResult({
  recentKey,
  targetKey,
  recentSeconds,
  predictedSeconds,
  paceSeconds,
  onReset,
}: PredictorResultProps) {
  const [email, setEmail] = useState("");
  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const recentOpt = DISTANCE_OPTIONS.find((o) => o.key === recentKey);
  const targetOpt = DISTANCE_OPTIONS.find((o) => o.key === targetKey);

  const isSameDistance = recentKey === targetKey;
  const isShorterFromLonger = recentOpt && targetOpt && targetOpt.km < recentOpt.km;

  const displayTime = isSameDistance ? recentSeconds : predictedSeconds;
  const displayPace = isSameDistance ? recentSeconds / recentOpt!.km : paceSeconds;

  const contextMessage = getContextMessage(displayTime, targetKey);

  const handleCtaClick = () => {
    // Fire analytics
    console.log("analytics: predictor_cta_clicked", {
      target_distance: targetKey,
      predicted_seconds: displayTime,
      pace_seconds: displayPace,
    });
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;

    setSubmitStatus("loading");
    try {
      const resultData = {
        recent_distance: recentKey,
        target_distance: targetKey,
        recent_time_seconds: recentSeconds,
        predicted_time_seconds: predictedSeconds,
        pace_seconds: paceSeconds,
      };

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseAnonKey) {
        const response = await fetch(`${supabaseUrl}/rest/v1/leads`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": supabaseAnonKey,
            "Authorization": `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            email,
            tool_name: "time_predictor",
            result_data: resultData,
          }),
        });
        if (!response.ok) throw new Error();
      } else {
        // Local fallback / logging
        console.log("Mock lead submission saved locally:", { email, resultData });
        await new Promise((resolve) => setTimeout(resolve, 600));
      }

      console.log("analytics: predictor_email_submitted", { email });
      setSubmitStatus("success");
      setEmail("");
    } catch {
      setSubmitStatus("error");
    }
  };

  return (
    <div className="flex flex-col gap-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl text-white w-full">
      {/* 1. Header Label */}
      <div className="text-center">
        <span className="text-[10px] uppercase font-bold text-white/50 tracking-widest block mb-1">
          {isSameDistance ? "YOUR CURRENT TIME" : "YOUR PREDICTED TIME"}
        </span>
        {/* 2. Big Bold Predicted Time */}
        <h2 className="text-5xl sm:text-6xl font-black text-[#75abc3] tracking-tighter my-3 select-all transition-all duration-300">
          {formatSeconds(displayTime)}
        </h2>
        {/* 3. Target Race Name */}
        <span className="text-base font-bold text-white/80">
          {targetOpt?.label}
        </span>
      </div>

      <hr className="border-white/10" />

      {/* 4. Details / Stats */}
      <div className="flex flex-col gap-2.5">
        <div className="flex justify-between items-center text-sm">
          <span className="text-white/60">Predicted Pace</span>
          <span className="font-bold text-white">{formatPace(displayPace)} /km</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-white/60">Basis</span>
          <span className="font-semibold text-white/90">
            Recent {recentOpt?.label} in {formatSeconds(recentSeconds)}
          </span>
        </div>
        {contextMessage && (
          <div className="flex justify-between items-center text-sm">
            <span className="text-white/60">Milestone</span>
            <span className="font-semibold text-[#75abc3]">{contextMessage}</span>
          </div>
        )}
      </div>

      {/* Warning if going from longer to shorter */}
      {isShorterFromLonger && !isSameDistance && (
        <p className="text-white/50 text-[10px] text-center bg-white/5 py-2 px-3 rounded-xl border border-white/5">
          ℹ️ Predictions are most accurate going shorter to longer.
        </p>
      )}

      {/* 5. Primary CTA */}
      <div className="mt-2">
        <a
          href={`https://orka.run/download?distance=${targetKey}&predicted=${Math.round(displayTime)}&pace=${Math.round(displayPace)}`}
          onClick={handleCtaClick}
          className="w-full bg-brand-main text-white py-3.5 rounded-full text-base font-bold hover:bg-white hover:text-brand-main transition text-center shadow-lg block border border-transparent"
        >
          Beat this with Orka →
        </a>
      </div>

      {/* 6. Optional Email Capture */}
      <div className="border-t border-white/10 pt-5">
        <p className="text-xs text-white/50 mb-2 font-medium">
          Email me my prediction (optional)
        </p>
        <form onSubmit={handleEmailSubmit} className="flex gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitStatus === "loading"}
            placeholder="your@email.com"
            className="flex-1 bg-white/5 border border-white/10 text-white placeholder-white/30 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:bg-white/10 focus:border-white/30 transition"
          />
          <button
            type="submit"
            disabled={submitStatus === "loading"}
            className="bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-4 py-2.5 rounded-full border border-white/10 transition flex-shrink-0 cursor-pointer min-h-[44px]"
          >
            {submitStatus === "loading" ? "Sending..." : "Send"}
          </button>
        </form>
        {submitStatus === "success" && (
          <p className="text-emerald-400 text-xs mt-2 font-semibold">
            Sent! Check your inbox 📬
          </p>
        )}
        {submitStatus === "error" && (
          <p className="text-amber-400 text-xs mt-2 font-medium">
            ⚠️ Submission failed, please try again.
          </p>
        )}
      </div>

      {/* 7. Reset Link */}
      <div className="text-center mt-1">
        <button
          type="button"
          onClick={() => {
            console.log("analytics: predictor_retry_clicked");
            onReset();
          }}
          className="text-white/60 hover:text-white text-xs font-semibold underline cursor-pointer"
        >
          ↻ Try a different race
        </button>
      </div>
    </div>
  );
}
