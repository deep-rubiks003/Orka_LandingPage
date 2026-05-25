"use client";

import { useState } from "react";
import ScoreCircle from "./ScoreCircle";
import SubScoreBar from "./SubScoreBar";
import { VERDICT_TIERS } from "./constants";
import { getRecommendations } from "./logic";

interface ReadinessResultProps {
  distanceKey: string;
  weeks: number;
  mileage: number;
  score: number;
  volumeScore: number;
  timeScore: number;
  onReset: () => void;
}

export default function ReadinessResult({
  distanceKey,
  weeks,
  mileage,
  score,
  volumeScore,
  timeScore,
  onReset,
}: ReadinessResultProps) {
  const [email, setEmail] = useState("");
  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const isBeginner = mileage === 0;
  const isRaceWeek = weeks <= 1;

  // 1. Get Verdict Tier info
  let activeTier = VERDICT_TIERS.find((t) => score >= t.minScore && score <= t.maxScore)!;
  let verdictMessage = activeTier.message;
  let emoji = "🟢";

  if (activeTier.minScore === 55) emoji = "🟡";
  else if (activeTier.minScore === 30) {
    emoji = "🟠";
    // Inject the user's actual weeks-remaining number into "Behind schedule" verdict message
    verdictMessage = activeTier.message.replace("{weeks}", weeks.toString());
  } else if (activeTier.minScore === 0) {
    emoji = "🔴";
  }

  // Override for beginner edge case
  if (isBeginner) {
    activeTier = {
      minScore: 80,
      maxScore: 100,
      title: "Welcome to running",
      message: "Orka is built for beginners — let's start with the basics.",
      color: "#16a34a",
    };
    verdictMessage = activeTier.message;
    emoji = "🟢";
  }

  // 2. Generate Recommendations
  const recommendations = isBeginner
    ? [
        "Focus on consistent walking/running intervals to build your foundation.",
        "Aim for 3 easy sessions per week of 20–30 minutes.",
      ]
    : getRecommendations(volumeScore, timeScore, distanceKey, mileage, weeks);

  const handleCtaClick = () => {
    console.log("analytics: readiness_cta_clicked", {
      distance: distanceKey,
      weeks,
      score,
    });
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;

    setSubmitStatus("loading");
    try {
      const resultData = {
        distance: distanceKey,
        weeks_remaining: weeks,
        weekly_mileage_km: mileage,
        readiness_score: score,
        volume_score: volumeScore,
        time_score: timeScore,
        verdict: activeTier.title,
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
            tool_name: "readiness_score",
            result_data: resultData,
          }),
        });
        if (!response.ok) throw new Error();
      } else {
        // Mock fallback
        console.log("Mock lead submission saved locally:", { email, resultData });
        await new Promise((resolve) => setTimeout(resolve, 600));
      }

      console.log("analytics: readiness_email_submitted", { email });
      setSubmitStatus("success");
      setEmail("");
    } catch {
      setSubmitStatus("error");
    }
  };

  return (
    <div
      className="flex flex-col gap-6 border border-white/10 rounded-3xl p-6 shadow-2xl text-white w-full transition-all duration-300"
      style={{ backgroundColor: `rgba(${isBeginner ? "22, 163, 74" : activeTier.color === "#16a34a" ? "22, 163, 74" : activeTier.color === "#eab308" ? "234, 179, 8" : activeTier.color === "#f97316" ? "249, 115, 22" : "220, 38, 38"}, 0.05)` }}
    >
      {/* HUD Page Title */}
      <div className="text-center">
        <span className="text-[10px] uppercase font-bold text-white/50 tracking-widest block mb-4">
          RACE READINESS
        </span>
      </div>

      {/* SVG score circle */}
      <ScoreCircle score={isBeginner ? 100 : score} color={activeTier.color} />

      {/* Verdict text */}
      <div className="text-center px-2">
        <h3 className="text-xl sm:text-2xl font-black mb-1.5" style={{ color: activeTier.color }}>
          {activeTier.title} {emoji}
        </h3>
        <p className="text-sm text-white/80 leading-relaxed font-medium">{verdictMessage}</p>
      </div>

      <hr className="border-white/10" />

      {/* Subscores (only show if not beginner, since beginner skips scoring tiers) */}
      {!isBeginner && (
        <div className="flex flex-col gap-4">
          <SubScoreBar label="Weekly Volume Score" score={volumeScore} color={volumeScore >= 70 ? "#16a34a" : volumeScore >= 55 ? "#eab308" : volumeScore >= 30 ? "#f97316" : "#dc2626"} />
          <SubScoreBar label="Time Remaining Score" score={timeScore} color={timeScore >= 70 ? "#16a34a" : timeScore >= 55 ? "#eab308" : timeScore >= 30 ? "#f97316" : "#dc2626"} />
        </div>
      )}

      {/* Race week special note */}
      {isRaceWeek && (
        <p className="text-amber-400 text-center font-bold text-xs bg-amber-400/10 py-2.5 px-3 rounded-xl border border-amber-400/20">
          ℹ️ Race week — focus on rest, not training.
        </p>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-2.5">
          <h4 className="text-[10px] uppercase tracking-widest font-black text-white/50 mb-1">
            Personalized Tips
          </h4>
          <ul className="flex flex-col gap-2">
            {recommendations.map((rec, i) => (
              <li key={i} className="text-xs sm:text-sm text-white/90 flex gap-2 items-start leading-relaxed">
                <span className="text-[#75abc3] font-bold select-none">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Primary CTA */}
      <div className="mt-1">
        <a
          href={`https://orka.run/download?distance=${distanceKey}&weeks=${weeks}&score=${score}`}
          onClick={handleCtaClick}
          className="w-full bg-brand-main text-white py-3.5 rounded-full text-base font-bold hover:bg-white hover:text-brand-main transition text-center shadow-lg block border border-transparent"
        >
          Build my full plan in Orka →
        </a>
      </div>

      {/* Optional Email Capture */}
      <div className="border-t border-white/10 pt-5">
        <p className="text-xs text-white/50 mb-2 font-medium">
          Email me this result (optional)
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

      {/* Try Again Link */}
      <div className="text-center mt-1">
        <button
          type="button"
          onClick={() => {
            console.log("analytics: readiness_retry_clicked");
            onReset();
          }}
          className="text-white/60 hover:text-white text-xs font-semibold underline cursor-pointer"
        >
          ↻ Try again with different inputs
        </button>
      </div>
    </div>
  );
}
