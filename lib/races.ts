import fs from "node:fs";
import path from "node:path";

const CSV_PATH = path.join(process.cwd(), "data", "races.csv");
const RACES_JSON = path.join(process.cwd(), "content", "races.json");
const SEARCH_JSON = path.join(process.cwd(), "public", "races-search.json");

const MILES_TO_KM = 1.609344;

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
  elevationGainM?: number;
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

/* ─── quote-aware CSV parser ─── */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];

    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"'; // escaped quote
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
      continue;
    }

    if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c === "\r") {
      // ignore
    } else {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/* ─── slug helper + dedupe ─── */
function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function uniqueSlug(base: string, seen: Map<string, number>): string {
  const slug = base || "race";
  if (!seen.has(slug)) {
    seen.set(slug, 1);
    return slug;
  }
  const n = seen.get(slug)! + 1;
  seen.set(slug, n);
  return `${slug}-${n}`;
}

/* ─── distance parsing ─── */
function parseDistances(raw: string): { distances: number[]; timedHours: number[] } {
  const distances = new Set<number>();
  const timedHours = new Set<number>();
  const text = (raw || "").toLowerCase();

  const re = /(\d+(?:\.\d+)?)\s*([mkh])\b/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const value = parseFloat(m[1]);
    const unit = m[2];
    if (!Number.isFinite(value)) continue;
    if (unit === "h") {
      timedHours.add(value);
    } else if (unit === "k") {
      distances.add(Math.round(value));
    } else if (unit === "m") {
      distances.add(Math.round(value * MILES_TO_KM));
    }
  }

  return {
    distances: [...distances].filter((d) => d > 0).sort((a, b) => a - b),
    timedHours: [...timedHours].sort((a, b) => a - b),
  };
}

/* ─── date parsing ─── */
function parseDate(raw: string, name: string): string | null {
  let str = (raw || "").trim();
  if (!str) return null;

  if (str === "????" && name && name.toLowerCase().includes("griffith park")) {
    return new Date(Date.UTC(2026, 2, 28)).toISOString();
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const d = new Date(str);
    if (!Number.isNaN(d.getTime())) {
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString();
    }
  }

  if (/^\d+$/.test(str)) {
    const serial = parseInt(str, 10);
    const ms = (serial - 25569) * 86400 * 1000;
    const d = new Date(ms);
    if (!Number.isNaN(d.getTime())) {
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString();
    }
  }

  if (str.includes("-")) {
    const parts = str.split("-").map((p) => p.trim());
    let partToParse = parts[0];

    const dayOnlyMatch = partToParse.match(/^\d+$/);
    if (dayOnlyMatch && parts[1]) {
      const monthMatch = parts[1].match(/[a-zA-Z]+/);
      if (monthMatch) {
        partToParse = `${partToParse} ${monthMatch[0]}`;
      }
    }

    if (!/\b20\d{2}\b/.test(partToParse)) {
      partToParse = `${partToParse}, 2026`;
    }

    const d = new Date(partToParse);
    if (!Number.isNaN(d.getTime())) {
      return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString();
    }
  }

  if (/[a-zA-Z]/.test(str) && !/\b20\d{2}\b/.test(str)) {
    str = `${str}, 2026`;
  }

  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return null;

  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString();
}

function deriveCategories(distances: number[]): RaceCategory[] {
  const cats = new Set<RaceCategory>();
  if (distances.includes(42)) cats.add("marathon");
  if (distances.includes(21)) cats.add("half");
  if (cats.size === 0) cats.add("marathon"); // fallback
  return [...cats];
}

function formatBody(body: string): string {
  if (!body) return "";
  return body
    .split(/\r?\n/)
    .map((line) => {
      // Headers starting with ?? or ???
      const headingMatch = line.match(/^(\?+)\s*(.*)/);
      if (headingMatch) {
        const title = headingMatch[2].trim();
        let emoji = "";
        const t = title.toLowerCase();
        if (t.includes("why run")) emoji = "🏃 ";
        else if (t.includes("distances") || t.includes("events")) emoji = "🏁 ";
        else if (t.includes("details")) emoji = "📅 ";
        else if (t.includes("tips")) emoji = "💡 ";
        else if (t.includes("highlights") || t.includes("course")) emoji = "🗺️ ";
        
        const cleanTitle = title.replace(/:$/, "");
        return `## ${emoji}${cleanTitle}`;
      }

      // Bullet points
      if (/^[•\u2022\uFFFD\-]\s*/.test(line)) {
        return line.replace(/^[•\u2022\uFFFD\-]\s*/, "- ");
      }

      return line;
    })
    .join("\n");
}

/* ─── compile CSV to JSON files ─── */
function compileCsvToFiles(): Race[] {
  if (!fs.existsSync(CSV_PATH)) {
    throw new Error(`CSV file not found at ${CSV_PATH}`);
  }

  const csvBuffer = fs.readFileSync(CSV_PATH);
  const decoder = new TextDecoder("windows-1252");
  const csv = decoder.decode(csvBuffer);
  const rows = parseCsv(csv);
  rows.shift(); // discard header row

  const seenSlugs = new Map<string, number>();
  const races: Race[] = [];

  for (const cols of rows) {
    // Indexes:
    // 0: Sno.
    // 1: race_name
    // 3: race_date
    // 4: Country
    // 5: Location
    // 6: Event_Description
    // 7: race_types_distances
    // 12: Event_Website
    const name = (cols[1] || "").trim();
    if (!name) continue;

    const dateRaw = (cols[3] || "").trim();
    const date = parseDate(dateRaw, name);
    if (!date) {
      console.warn(`skip "${name}": unparseable date "${dateRaw}"`);
      continue;
    }

    const countryRaw = (cols[4] || "").trim();
    let country: Country = "US";
    if (/india/i.test(countryRaw) || countryRaw.toUpperCase() === "IN") {
      country = "IN";
    } else if (/australia/i.test(countryRaw) || countryRaw.toUpperCase() === "AU") {
      country = "AU";
    } else if (/united kingdom|uk|great britain|gb/i.test(countryRaw)) {
      country = "UK";
    } else if (/new zealand|nz/i.test(countryRaw)) {
      country = "NZ";
    } else if (/united states|usa|us/i.test(countryRaw)) {
      country = "US";
    }

    const location = (cols[5] || "").trim();
    let city = location;
    let state = "";
    if (country === "US") {
      const lastComma = location.lastIndexOf(",");
      if (lastComma !== -1) {
        city = location.slice(0, lastComma).trim();
        state = location.slice(lastComma + 1).trim();
      }
    }

    const rawBody = (cols[6] || "").trim();
    const body = formatBody(rawBody);
    const distancesRaw = (cols[7] || "").trim();
    const registrationUrl = (cols[12] || "").trim();

    const { distances, timedHours } = parseDistances(distancesRaw);
    const categories = deriveCategories(distances);
    const slug = uniqueSlug(slugify(name), seenSlugs);

    const frontmatter: RaceFrontmatter = {
      slug,
      name,
      city,
      country,
      date,
      distances,
      categories,
    };
    if (state) frontmatter.state = state;
    if (timedHours.length) frontmatter.timedHours = timedHours;
    if (registrationUrl) frontmatter.registrationUrl = registrationUrl;

    races.push({ frontmatter, body });
  }

  races.sort(
    (a, b) =>
      new Date(a.frontmatter.date).getTime() -
      new Date(b.frontmatter.date).getTime()
  );

  // Write content/races.json
  fs.mkdirSync(path.dirname(RACES_JSON), { recursive: true });
  fs.writeFileSync(RACES_JSON, JSON.stringify(races, null, 2) + "\n", "utf8");

  // Write public/races-search.json
  fs.mkdirSync(path.dirname(SEARCH_JSON), { recursive: true });
  fs.writeFileSync(
    SEARCH_JSON,
    JSON.stringify(races.map((r) => r.frontmatter)) + "\n",
    "utf8"
  );

  console.log(`[lib/races] Wrote ${races.length} races successfully.`);
  return races;
}

/* ─── Cache & Load ─── */
let cache: Race[] | null = null;
let lastCsvMtime = 0;

function loadRaces(): Race[] {
  if (fs.existsSync(CSV_PATH)) {
    try {
      const stats = fs.statSync(CSV_PATH);
      const mtime = stats.mtimeMs;
      if (mtime > lastCsvMtime || !cache) {
        const races = compileCsvToFiles();
        cache = races;
        lastCsvMtime = mtime;
        return cache;
      }
    } catch (err) {
      console.error("[lib/races] Error checking or compiling CSV:", err);
    }
  }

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

export function getFeaturedRaces(n = 25): Race[] {
  const all = loadRaces();
  const now = Date.now();
  const upcoming = all.filter(
    (r) => new Date(r.frontmatter.date).getTime() >= now
  );
  const source = upcoming.length >= n ? upcoming : all;
  return source.slice(0, n);
}
