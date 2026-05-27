// Converts data/races.csv -> content/races.json
// Run with: npm run build:races
// Output shape matches what lib/races.ts returns: [{ frontmatter, body }]
//
// Source columns (note the empty spacer columns):
//   Sno., race_name, , race_date, , location, , race_types_distances

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const CSV_PATH = path.join(ROOT, "data", "races.csv");
const OUT_PATH = path.join(ROOT, "content", "races.json");
const SEARCH_OUT_PATH = path.join(ROOT, "public", "races-search.json");

const MILES_TO_KM = 1.609344;

/* ── quote-aware CSV parser (handles commas inside "quoted" fields) ── */
function parseCsv(text) {
  const rows = [];
  let row = [];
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
      // ignore; newline handled by \n
    } else {
      field += c;
    }
  }
  // trailing field/row
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/* ── slug helper + dedupe ── */
function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function uniqueSlug(base, seen) {
  let slug = base || "race";
  if (!seen.has(slug)) {
    seen.set(slug, 1);
    return slug;
  }
  const n = seen.get(slug) + 1;
  seen.set(slug, n);
  return `${slug}-${n}`;
}

/* ── distance parsing ──
   tokens look like "26.2M", "13.1M run", "5K", "50K", "10H", "26.2M relay".
   M = miles -> km, K = km, H = timed hours (not a distance). */
function parseDistances(raw) {
  const distances = new Set();
  const timedHours = new Set();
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

function parseDate(raw, name) {
  let str = (raw || "").trim();
  if (!str) return null;

  // Handle Griffith Park Trail Races TBD date (actual Spring edition is March 28, 2026)
  if (str === "????" && name && name.toLowerCase().includes("griffith park")) {
    return new Date(Date.UTC(2026, 2, 28)).toISOString();
  }

  // Handle ISO date format (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const d = new Date(str);
    if (!Number.isNaN(d.getTime())) {
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString();
    }
  }

  // Handle Excel serial numbers (e.g. 46229, 46249, 46257)
  if (/^\d+$/.test(str)) {
    const serial = parseInt(str, 10);
    const ms = (serial - 25569) * 86400 * 1000;
    const d = new Date(ms);
    if (!Number.isNaN(d.getTime())) {
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString();
    }
  }

  // Handle date ranges (e.g. "22 Aug - 23 Aug", "31 May - 30 May", "31-May", "07-Jun")
  if (str.includes("-")) {
    const parts = str.split("-").map(p => p.trim());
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

  // Standard date parsing: append 2026 if month/day exists but no year is present
  if (/[a-zA-Z]/.test(str) && !/\b20\d{2}\b/.test(str)) {
    str = `${str}, 2026`;
  }

  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return null;

  return new Date(
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()),
  ).toISOString();
}

function deriveCategories(distances, terrain) {
  const cats = new Set();
  if (distances.includes(42)) cats.add("marathon");
  if (distances.includes(21)) cats.add("half");
  if (terrain === "Trail") cats.add("trail");
  if (cats.size === 0) cats.add("marathon"); // fallback for ultras / odd distances
  return [...cats];
}

/* ── main ── */
const csv = fs.readFileSync(CSV_PATH, "utf8");
const rows = parseCsv(csv);
const header = rows.shift(); // discard header row
void header;

const seenSlugs = new Map();
const races = [];
let skipped = 0;

for (const cols of rows) {
  // Columns by index (empty spacer columns at 2, 4, 6):
  // 0 Sno, 1 race_name, 3 race_date, 5 location, 7 race_types_distances, ... 15 registration_url
  const name = (cols[1] || "").trim();
  const dateRaw = (cols[3] || "").trim();
  const location = (cols[5] || "").trim();
  const distancesRaw = (cols[7] || "").trim();
  const registrationUrl = (cols[15] || "").trim();

  if (!name) {
    skipped++;
    continue;
  }

  const date = parseDate(dateRaw, name);
  if (!date) {
    console.warn(`skip "${name}": unparseable date "${dateRaw}"`);
    skipped++;
    continue;
  }

  // Detect country based on registration link and city indicators (hardcoded "US" fallback)
  const country = (registrationUrl.includes("indiarunning.com") || 
                   (!location.includes(",") && /mumbai|indore|pune|delhi|bangalore|bengaluru|hyderabad|chennai|kolkata|goa|india/i.test(location))) ? "IN" : "US";

  // location "Roland, AR" -> city "Roland", state "AR"
  let city = location;
  let state = "";
  if (country === "US") {
    const lastComma = location.lastIndexOf(",");
    if (lastComma !== -1) {
      city = location.slice(0, lastComma).trim();
      state = location.slice(lastComma + 1).trim();
    }
  }

  const { distances, timedHours } = parseDistances(distancesRaw);
  const terrain = /trail/i.test(distancesRaw) ? "Trail" : "Road";
  const categories = deriveCategories(distances, terrain);
  const slug = uniqueSlug(slugify(name), seenSlugs);

  const frontmatter = {
    slug,
    name,
    city,
    country,
    date,
    distances,
    terrain,
    heroImage: "/races/default.jpg",
    categories,
  };
  if (state) frontmatter.state = state;
  if (timedHours.length) frontmatter.timedHours = timedHours;
  if (registrationUrl) frontmatter.registrationUrl = registrationUrl;

  races.push({ frontmatter, body: "" });
}

races.sort(
  (a, b) =>
    new Date(a.frontmatter.date).getTime() -
    new Date(b.frontmatter.date).getTime(),
);

fs.writeFileSync(OUT_PATH, JSON.stringify(races, null, 2) + "\n", "utf8");

// Save minified frontmatters for dynamic client-side search index
const searchRaces = races.map(r => r.frontmatter);
fs.writeFileSync(SEARCH_OUT_PATH, JSON.stringify(searchRaces) + "\n", "utf8");

console.log(`Wrote ${races.length} races -> ${path.relative(ROOT, OUT_PATH)}`);
console.log(`Wrote ${searchRaces.length} search entries -> ${path.relative(ROOT, SEARCH_OUT_PATH)}`);
if (skipped) console.log(`Skipped ${skipped} row(s).`);
