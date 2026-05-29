import ScoreCircle from "./ScoreCircle";
import { VERDICT_TIERS, DISTANCE_REFS } from "./constants";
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

function scoreColor(s: number) {
  if (s >= 70) return "#16a34a";
  if (s >= 55) return "#eab308";
  if (s >= 30) return "#f97316";
  return "#dc2626";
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
  onReset,
}: ReadinessResultProps) {
  const isBeginner = runsPerWeek === 0;
  const isRaceWeek = weeks <= 1;

  let activeTier = VERDICT_TIERS.find((t) => score >= t.minScore && score <= t.maxScore)!;
  let verdictMessage = activeTier.message;

  if (activeTier.minScore === 30) {
    verdictMessage = activeTier.message.replace("{weeks}", weeks.toString());
  }
  if (goal === "podium" && runsPerWeek < 3.5) {
    verdictMessage = `${verdictMessage} Podium goals need near-daily training.`;
  }
  if (isBeginner) {
    activeTier = {
      minScore: 80,
      maxScore: 100,
      title: "Welcome to running",
      message: "Orka is built for beginners. Let's start with the basics.",
      color: "#16a34a",
    };
    verdictMessage = activeTier.message;
  }

  const shownScore = isBeginner ? 100 : score;

  const recommendations = isBeginner
    ? ["Aim for 3 easy run/walk sessions of 20-30 min per week to build a base."]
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

  const topTip = isRaceWeek ? "Race week - focus on rest, not training." : recommendations[0];

  const distanceLabel =
    DISTANCE_REFS.find((d) => d.key === distanceKey)?.label ?? distanceKey;

  const handleCtaClick = () => {
    console.log("analytics: readiness_cta_clicked", { distance: distanceKey, weeks, score });
  };

  const appCtaUrl = isBeginner
    ? "https://orka.run/download?level=beginner"
    : `https://orka.run/download?distance=${distanceKey}&weeks=${weeks}&score=${score}&longest=${longestRun}&runs_per_week=${runsPerWeek}&goal=${goal}`;

  return (
    <div className="flex flex-col gap-6 w-full h-full justify-between text-white">
      <div className="flex flex-col items-center text-center px-2 pt-1">
        <span className="text-[10px] uppercase font-bold text-white/35 tracking-[0.28em] block">
          Race Readiness
        </span>

        <div className="mt-2">
          <ScoreCircle score={shownScore} color={activeTier.color} />
        </div>

        <div className="mt-4 max-w-md">
          <h3 className="text-xl lg:text-2xl font-black leading-none" style={{ color: activeTier.color }}>
            {activeTier.title}
          </h3>
          <p className="mt-3 text-sm lg:text-base text-white/72 leading-relaxed font-medium">
            {verdictMessage}
          </p>
        </div>
      </div>

      <div className="w-full border-y border-white/10 py-4">
        <div className="grid grid-cols-3 divide-x divide-white/10">
          <div className="px-2 text-center">
            <span className="block text-[8px] sm:text-[9px] uppercase font-black text-white/35 tracking-[0.22em]">
              Target
            </span>
            <span className="mt-2 block text-sm sm:text-base font-semibold text-white truncate">
              {distanceLabel}
            </span>
          </div>
          <div className="px-2 text-center">
            <span className="block text-[8px] sm:text-[9px] uppercase font-black text-white/35 tracking-[0.22em]">
              Volume
            </span>
            <span
              className="mt-2 block text-sm sm:text-base font-semibold truncate"
              style={{ color: isBeginner ? "#75abc3" : scoreColor(volumeScore) }}
            >
              {isBeginner ? "—" : `${volumeScore}/100`}
            </span>
          </div>
          <div className="px-2 text-center">
            <span className="block text-[8px] sm:text-[9px] uppercase font-black text-white/35 tracking-[0.22em]">
              Timing
            </span>
            <span
              className="mt-2 block text-sm sm:text-base font-semibold truncate"
              style={{ color: isBeginner ? "#75abc3" : scoreColor(timeScore) }}
            >
              {isBeginner ? "—" : `${timeScore}/100`}
            </span>
          </div>
        </div>
      </div>

      {topTip && (
        <div className="flex items-start gap-2 justify-center">
          <span className="text-[#75abc3] font-bold shrink-0">Tip</span>
          <p className="text-sm lg:text-base text-white/68 leading-relaxed max-w-[36rem] text-left">
            {topTip}
          </p>
        </div>
      )}

      <a
        href={appCtaUrl}
        onClick={handleCtaClick}
        className="group mt-1 inline-flex w-full items-center justify-center gap-3 rounded-full bg-white text-black px-5 py-3.5 text-sm lg:text-base font-black transition-all duration-300 hover:bg-brand-main hover:text-white active:scale-[0.99]"
      >
        <span>Build plan in Orka</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-current transition-transform duration-300 group-hover:translate-x-0.5">
          →
        </span>
      </a>

      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => {
            console.log("analytics: readiness_retry_clicked");
            onReset();
          }}
          className="text-white/45 hover:text-white text-xs font-semibold underline cursor-pointer py-1 transition-colors"
        >
          Reset &amp; Calculate Again
        </button>
      </div>
    </div>
  );
}
