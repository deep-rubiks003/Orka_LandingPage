// Converts data/races.csv -> content/races.json
// Run with: npm run build:races
// Output shape matches what lib/races.ts returns: [{ frontmatter, body }]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const CSV_PATH = path.join(ROOT, "data", "races.csv");
const OUT_PATH = path.join(ROOT, "content", "races.json");
const SEARCH_OUT_PATH = path.join(ROOT, "public", "races-search.json");

const MILES_TO_KM = 1.609344;

/* ── quote-aware CSV parser ── */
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

/* ── slug helper + dedupe ── */
function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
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

/* ── distance parsing ── */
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

/* ── date parsing ── */
function parseDate(raw, name) {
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

function deriveCategories(distances) {
  const cats = new Set();
  if (distances.includes(42)) cats.add("marathon");
  if (distances.includes(21)) cats.add("half");
  if (cats.size === 0) cats.add("marathon"); // fallback
  return [...cats];
}

function formatBody(body) {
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

/* ── main ── */
if (!fs.existsSync(CSV_PATH)) {
  console.error(`CSV file not found at ${CSV_PATH}`);
  process.exit(1);
}

const csvBuffer = fs.readFileSync(CSV_PATH);
const decoder = new TextDecoder("windows-1252");
const csv = decoder.decode(csvBuffer);
const rows = parseCsv(csv);
const header = rows.shift(); // discard header row
void header;

const seenSlugs = new Map();
const races = [];
let skipped = 0;

for (const cols of rows) {
  const name = (cols[1] || "").trim();
  if (!name) {
    skipped++;
    continue;
  }

  const dateRaw = (cols[3] || "").trim();
  const date = parseDate(dateRaw, name);
  if (!date) {
    console.warn(`skip "${name}": unparseable date "${dateRaw}"`);
    skipped++;
    continue;
  }

  const countryRaw = (cols[4] || "").trim();
  let country = "US";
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

  const frontmatter = {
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
    new Date(b.frontmatter.date).getTime(),
);

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(races, null, 2) + "\n", "utf8");

const searchRaces = races.map((r) => r.frontmatter);
fs.mkdirSync(path.dirname(SEARCH_OUT_PATH), { recursive: true });
fs.writeFileSync(SEARCH_OUT_PATH, JSON.stringify(searchRaces) + "\n", "utf8");

console.log(`Wrote ${races.length} races -> ${path.relative(ROOT, OUT_PATH)}`);
console.log(`Wrote ${searchRaces.length} search entries -> ${path.relative(ROOT, SEARCH_OUT_PATH)}`);
if (skipped) console.log(`Skipped ${skipped} row(s).`);
