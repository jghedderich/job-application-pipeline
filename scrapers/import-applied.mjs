// Import jobs already applied to before the dashboard existed.
//
// Sources (in order):
//   1. applications/<company>_<role>/ folders (reads job.txt for company/title)
//   2. data/applied-manual.json — optional list of { company, title?, url?, appliedAt? }
//
// With --match-companies, any *recommended* job whose company matches an applied
// company is also marked applied (useful when you applied once but search found
// other roles at the same company).
//
// Usage:
//   node scrapers/import-applied.mjs
//   node scrapers/import-applied.mjs --match-companies

import { readdir, readFile, access } from "node:fs/promises";
import { join } from "node:path";
import { loadJobs, saveJobs, jobId, todayISO, REPO_ROOT, normalizeCompany } from "./lib.mjs";

const MATCH_COMPANIES = process.argv.includes("--match-companies");
const APPLICATIONS_DIR = join(REPO_ROOT, "applications");
const MANUAL_PATH = join(REPO_ROOT, "data", "applied-manual.json");

function cleanCompany(name) {
  return (name || "")
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s*—.*$/, "")
    .trim();
}

function parseJobTxt(text) {
  const company = cleanCompany(text.match(/^Company:\s*(.+)$/m)?.[1]?.trim() || "");
  const title = text.match(/^Role:\s*(.+)$/m)?.[1]?.trim() || "";
  return { company, title };
}

function slugToCompany(slug) {
  const i = slug.indexOf("_");
  const raw = i === -1 ? slug : slug.slice(0, i);
  return raw.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

async function readManual() {
  try {
    await access(MANUAL_PATH);
    const raw = await readFile(MANUAL_PATH, "utf8");
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

async function fromApplications() {
  const entries = [];
  let dirs;
  try {
    dirs = await readdir(APPLICATIONS_DIR, { withFileTypes: true });
  } catch {
    return entries;
  }

  for (const d of dirs) {
    if (!d.isDirectory() || d.name.startsWith(".")) continue;
    let company = slugToCompany(d.name);
    let title = d.name.includes("_") ? d.name.slice(d.name.indexOf("_") + 1).replace(/-/g, " ") : "";
    title = title.replace(/\b\w/g, (c) => c.toUpperCase());

    try {
      const jobTxt = await readFile(join(APPLICATIONS_DIR, d.name, "job.txt"), "utf8");
      const parsed = parseJobTxt(jobTxt);
      if (parsed.company) company = parsed.company;
      if (parsed.title) title = parsed.title;
    } catch {
      /* folder without job.txt */
    }

    entries.push({
      company,
      title,
      url: "",
      appliedAt: null,
      source: "import:applications",
      applicationFolder: d.name,
    });
  }
  return entries;
}

function makeAppliedRecord(entry) {
  const company = cleanCompany(entry.company || "");
  const title = entry.title || "Application";
  const url = entry.url || "";
  const id = url
    ? jobId({ url, company, title })
    : `manual:${normalizeCompany(company)}:${normalizeCompany(title)}`;

  return {
    id,
    source: entry.source || "import:manual",
    title,
    company,
    location: entry.location || "",
    url,
    posted: null,
    fit: entry.fit || "",
    fitReason: entry.fitReason || "Imported as already applied.",
    status: "applied",
    firstSeen: entry.appliedAt || todayISO(),
    appliedAt: entry.appliedAt || todayISO(),
    dismissedAt: null,
    applicationFolder: entry.applicationFolder || null,
  };
}

const store = await loadJobs();
const existingIds = new Set(store.jobs.map((j) => j.id));
const appliedCompanies = new Set(
  store.jobs.filter((j) => j.status === "applied").map((j) => normalizeCompany(j.company)),
);

const incoming = [...(await fromApplications()), ...(await readManual())];
let added = 0;
let updated = 0;

for (const entry of incoming) {
  const rec = makeAppliedRecord(entry);
  appliedCompanies.add(normalizeCompany(rec.company));

  const idxByFolder = entry.applicationFolder
    ? store.jobs.findIndex((j) => j.applicationFolder === entry.applicationFolder)
    : -1;
  const idx = idxByFolder !== -1 ? idxByFolder : store.jobs.findIndex((j) => j.id === rec.id);
  if (idx === -1 && !existingIds.has(rec.id)) {
    store.jobs.push(rec);
    existingIds.add(rec.id);
    added++;
    continue;
  }
  if (idx !== -1) {
    const cur = store.jobs[idx];
    cur.company = rec.company;
    cur.title = rec.title;
    if (cur.status !== "applied") {
      cur.status = "applied";
      cur.appliedAt = cur.appliedAt || rec.appliedAt;
      updated++;
    }
  }
}

if (MATCH_COMPANIES) {
  for (const job of store.jobs) {
    if (job.status !== "recommended") continue;
    const co = normalizeCompany(job.company);
    if (!co || !appliedCompanies.has(co)) continue;
    job.status = "applied";
    job.appliedAt = job.appliedAt || todayISO();
    job.fitReason = (job.fitReason || "") + " Same company already applied.";
    updated++;
  }
}

await saveJobs(store);
console.error(
  `import-applied: added ${added}, updated ${updated}, total ${store.jobs.length}.` +
    (MATCH_COMPANIES ? " (--match-companies)" : ""),
);
