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

function parseDate(raw) {
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  // Rebuild as UTC midnight so the calendar day never shifts with the
  // viewer's timezone (e.g. "Oct 10" must not render as "Oct 9").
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
  // 0 Sno, 1 race_name, 3 race_date, 5 location, 7 race_types_distances
  const name = (cols[1] || "").trim();
  const dateRaw = (cols[3] || "").trim();
  const location = (cols[5] || "").trim();
  const distancesRaw = (cols[7] || "").trim();

  if (!name) {
    skipped++;
    continue;
  }

  const date = parseDate(dateRaw);
  if (!date) {
    console.warn(`skip "${name}": unparseable date "${dateRaw}"`);
    skipped++;
    continue;
  }

  // location "Roland, AR" -> city "Roland", state "AR"
  let city = location;
  let state = "";
  const lastComma = location.lastIndexOf(",");
  if (lastComma !== -1) {
    city = location.slice(0, lastComma).trim();
    state = location.slice(lastComma + 1).trim();
  }

  const { distances, timedHours } = parseDistances(distancesRaw);
  const terrain = /trail/i.test(distancesRaw) ? "Trail" : "Road";
  const categories = deriveCategories(distances, terrain);
  const slug = uniqueSlug(slugify(name), seenSlugs);

  const frontmatter = {
    slug,
    name,
    city,
    country: "US",
    date,
    distances,
    terrain,
    heroImage: "/races/default.jpg",
    categories,
  };
  if (state) frontmatter.state = state;
  if (timedHours.length) frontmatter.timedHours = timedHours;

  races.push({ frontmatter, body: "" });
}

races.sort(
  (a, b) =>
    new Date(a.frontmatter.date).getTime() -
    new Date(b.frontmatter.date).getTime(),
);

fs.writeFileSync(OUT_PATH, JSON.stringify(races, null, 2) + "\n", "utf8");

console.log(`Wrote ${races.length} races -> ${path.relative(ROOT, OUT_PATH)}`);
if (skipped) console.log(`Skipped ${skipped} row(s).`);
