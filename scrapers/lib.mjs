// Shared helpers for Discovery scrapers and the jobs.json store.
// Zero dependencies; runs under Node 18+ or Bun (global fetch, ESM).

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(HERE, "..");
export const JOBS_PATH = resolve(REPO_ROOT, "data/jobs.json");

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";

/** Strip query/hash and trailing slash so the same posting dedupes to one id. */
export function normalizeUrl(url) {
  try {
    const u = new URL(url);
    u.hash = "";
    u.search = "";
    return u.toString().replace(/\/$/, "");
  } catch {
    return (url || "").trim();
  }
}

/** Stable dedup id for a job: normalized URL when present, else source+company+title. */
export function jobId(job) {
  if (job.url) return normalizeUrl(job.url);
  return `${job.source}:${(job.company || "").toLowerCase()}:${(job.title || "").toLowerCase()}`;
}

export async function fetchText(url, { retries = 3 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA, Accept: "text/html,application/json" },
      });
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status}`);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * 2 ** attempt));
      }
    }
  }
  throw lastErr;
}

export async function loadJobs() {
  try {
    const raw = await readFile(JOBS_PATH, "utf8");
    const data = JSON.parse(raw);
    if (!Array.isArray(data.jobs)) data.jobs = [];
    return data;
  } catch {
    return { version: 1, jobs: [] };
  }
}

export async function saveJobs(data) {
  await mkdir(dirname(JOBS_PATH), { recursive: true });
  await writeFile(JOBS_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/** Normalized company name for dedup/matching (lowercase, no legal suffix noise). */
export function normalizeCompany(name) {
  return (name || "")
    .replace(/\s*\([^)]*\)/g, "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "")
    .replace(/gmbh|gbr|kg|ag|inc|ltd|llc/gi, "");
}
