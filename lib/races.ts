import fs from "node:fs";
import path from "node:path";

const RACES_JSON = path.join(process.cwd(), "content", "races.json");

export type Country = "IN" | "US" | "UK" | "AU" | "NZ";

export type RaceCategory = "marathon" | "half" | "trail";

export interface RaceFrontmatter {
  slug: string;
  name: string;
  displayName?: string;
  city: string;
  state?: string;
  country: Country;
  date: string;
  distances: number[];
  timedHours?: number[];
  terrain: string;
  elevationGainM?: number;
  heroImage?: string;
  registrationUrl?: string;
  categories: RaceCategory[];
  seo?: {
    title?: string;
    description?: string;
  };
}

export interface Race {
  frontmatter: RaceFrontmatter;
  body: string;
}

/* Parsed once per server process — content/races.json is generated at build
   time by scripts/build-races.mjs and is already sorted by date ascending. */
let cache: Race[] | null = null;

function loadRaces(): Race[] {
  if (cache) return cache;
  if (!fs.existsSync(RACES_JSON)) {
    cache = [];
    return cache;
  }
  const raw = fs.readFileSync(RACES_JSON, "utf8");
  cache = JSON.parse(raw) as Race[];
  return cache;
}

export function getAllRaces(): Race[] {
  return loadRaces();
}

export function getRaceBySlug(slug: string): Race | undefined {
  return loadRaces().find((r) => r.frontmatter.slug === slug);
}

export function getAllRaceSlugs(): string[] {
  return loadRaces().map((r) => r.frontmatter.slug);
}

/* Soonest-upcoming subset for the homepage carousel (keeps the GSAP pin
   region small). Falls back to the earliest races if none are upcoming. */
export function getFeaturedRaces(n = 25): Race[] {
  const all = loadRaces();
  const now = Date.now();
  const upcoming = all.filter(
    (r) => new Date(r.frontmatter.date).getTime() >= now,
  );
  const source = upcoming.length >= n ? upcoming : all;
  return source.slice(0, n);
}
