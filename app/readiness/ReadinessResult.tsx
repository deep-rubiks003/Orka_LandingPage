import ScoreCircle from "./ScoreCircle";
import SubScoreBar from "./SubScoreBar";
import { VERDICT_TIERS } from "./constants";
import { getRecommendations } from "./logic";

interface ReadinessResultProps {
  distanceKey: string;
  weeks: number;
  longestRun: number;
  runsPerWeek: number;
  goal: string;
  score: number;
  volumeScore: number;
  timeScore: number;
  consistencyScore: number;
  baseScore: number;
  goalModifier: number;
  onReset: () => void;
}

export default function ReadinessResult({
  distanceKey,
  weeks,
  longestRun,
  runsPerWeek,
  goal,
  score,
  volumeScore,
  timeScore,
  consistencyScore,
  baseScore,
  goalModifier,
  onReset,
}: ReadinessResultProps) {
  const isBeginner = runsPerWeek === 0;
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

  // Append podium goal warning if applicable
  if (goal === "podium" && runsPerWeek < 3.5) {
    verdictMessage = `${verdictMessage} Podium goals require near-daily training. Adjust your goal in the app.`;
  }

  // Override for beginner edge case
  if (isBeginner) {
    activeTier = {
      minScore: 80,
      maxScore: 100,
      title: "Welcome to running",
      message: "Orka is built for beginners. Let's start with the basics.",
      color: "#16a34a",
    };
    verdictMessage = activeTier.message;
    emoji = "🟢";
  }

  // 2. Generate Recommendations (V2)
  const recommendations = isBeginner
    ? [
      "Focus on consistent walking/running intervals to build your foundation.",
      "Aim for 3 easy sessions per week of 20–30 minutes.",
    ]
    : getRecommendations(
      volumeScore,
      timeScore,
      consistencyScore,
      score,
      distanceKey,
      longestRun,
      runsPerWeek,
      goal,
      weeks
    );

  const handleCtaClick = () => {
    console.log("analytics: readiness_cta_clicked", {
      distance: distanceKey,
      weeks,
      score,
    });
  };

  // Primary CTA URL (V2)
  const appCtaUrl = isBeginner
    ? `https://orka.run/download?level=beginner`
    : `https://orka.run/download?distance=${distanceKey}&weeks=${weeks}&score=${score}&longest=${longestRun}&runs_per_week=${runsPerWeek}&goal=${goal}`;

  return (
    <div
      className="flex flex-col gap-4 border border-white/10 rounded-3xl p-5 lg:p-6 shadow-2xl text-white w-full transition-all duration-300 max-h-[92vh] overflow-y-auto"
      style={{
        backgroundColor: `rgba(${isBeginner
          ? "22, 163, 74"
          : activeTier.color === "#16a34a"
            ? "22, 163, 74"
            : activeTier.color === "#eab308"
              ? "234, 179, 8"
              : activeTier.color === "#f97316"
                ? "249, 115, 22"
                : "220, 38, 38"
          }, 0.05)`,
      }}
    >
      {/* HUD Page Title */}
      <div className="text-center">
        <span className="text-[10px] uppercase font-bold text-white/50 tracking-widest block mb-1">
          RACE READINESS
        </span>
      </div>

      {/* SVG score circle */}
      <ScoreCircle score={isBeginner ? 100 : score} color={activeTier.color} />

      {/* Verdict text */}
      <div className="text-center px-2">
        <h3 className="text-lg sm:text-xl font-black mb-1" style={{ color: activeTier.color }}>
          {activeTier.title} {emoji}
        </h3>
        <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-medium">{verdictMessage}</p>
      </div>

      <hr className="border-white/10" />

      {/* Subscores (only show if not beginner, since beginner skips scoring tiers) */}
      {!isBeginner && (
        <div className="flex flex-col gap-3">
          <SubScoreBar
            label="Weekly Volume Score"
            score={volumeScore}
            color={
              volumeScore >= 70
                ? "#16a34a"
                : volumeScore >= 55
                  ? "#eab308"
                  : volumeScore >= 30
                    ? "#f97316"
                    : "#dc2626"
            }
          />
          <SubScoreBar
            label="Time Remaining Score"
            score={timeScore}
            color={
              timeScore >= 70
                ? "#16a34a"
                : timeScore >= 55
                  ? "#eab308"
                  : timeScore >= 30
                    ? "#f97316"
                    : "#dc2626"
            }
          />
        </div>
      )}

      {/* Race week special note */}
      {isRaceWeek && (
        <p className="text-amber-400 text-center font-bold text-xs bg-amber-400/10 py-2 px-3 rounded-xl border border-amber-400/20">
          ℹ️ Race week — focus on rest, not training.
        </p>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-2">
          <h4 className="text-[10px] uppercase tracking-widest font-black text-white/50 mb-0.5">
            Personalized Tips
          </h4>
          <ul className="flex flex-col gap-1.5">
            {recommendations.map((rec, i) => (
              <li key={i} className="text-xs sm:text-sm text-white/90 flex gap-2 items-start leading-relaxed">
                <span className="text-[#75abc3] font-bold select-none">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Side-by-Side CTA and Reset */}
      <div className="flex gap-2.5 items-center mt-2 w-full">
        <a
          href={appCtaUrl}
          onClick={handleCtaClick}
          className="flex-grow bg-brand-main text-white py-3 rounded-full text-xs sm:text-sm font-bold hover:bg-white hover:text-brand-main transition text-center shadow-lg border border-transparent whitespace-nowrap"
        >
          Build plan in Orka →
        </a>
        <button
          type="button"
          onClick={() => {
            console.log("analytics: readiness_retry_clicked");
            onReset();
          }}
          className="px-4 py-3 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs sm:text-sm font-semibold rounded-full border border-white/10 transition flex-shrink-0 cursor-pointer"
        >
          ↻ Start Over
        </button>
      </div>
    </div>
  );
}
