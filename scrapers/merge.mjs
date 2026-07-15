// Merge agent-tagged jobs into data/jobs.json with deterministic dedup.
//
// Reads a JSON array of jobs from stdin (or a file path arg). Each job should
// already carry the agent's fit read: { fit: "high"|"medium", fitReason: "..." }.
// Only high/medium fit jobs are stored (low-fit is dropped at the source).
//
// Dedup: a job whose id already exists in jobs.json is skipped regardless of its
// current status, so applied/dismissed jobs never reappear as recommended.
//
// Usage:
//   node scrapers/search.mjs ... | (agent adds fit) | node scrapers/merge.mjs
//   node scrapers/merge.mjs results.json

import { readFile } from "node:fs/promises";
import { loadJobs, saveJobs, jobId, todayISO } from "./lib.mjs";

async function readInput() {
  const fileArg = process.argv[2];
  if (fileArg) return readFile(fileArg, "utf8");
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

const raw = await readInput();
let incoming;
try {
  const parsed = JSON.parse(raw);
  incoming = Array.isArray(parsed) ? parsed : parsed.results || [];
} catch (err) {
  console.error(`merge: could not parse input JSON: ${err.message}`);
  process.exit(1);
}

const store = await loadJobs();
const existing = new Set(store.jobs.map(jobId));

let added = 0;
let skipped = 0;
const dropped = [];

for (const job of incoming) {
  const fit = (job.fit || "").toLowerCase();
  if (fit !== "high" && fit !== "medium") {
    dropped.push(job.title || jobId(job));
    continue;
  }
  const id = jobId(job);
  if (existing.has(id)) {
    skipped++;
    continue;
  }
  existing.add(id);
  store.jobs.push({
    id,
    source: job.source || "unknown",
    title: job.title || "",
    company: job.company || "",
    location: job.location || "",
    url: job.url || "",
    posted: job.posted || null,
    fit,
    fitReason: job.fitReason || "",
    status: "recommended",
    firstSeen: todayISO(),
    appliedAt: null,
    dismissedAt: null,
  });
  added++;
}

await saveJobs(store);
console.error(
  `merge: added ${added} recommended, skipped ${skipped} already-known, dropped ${dropped.length} low-fit. Total ${store.jobs.length}.`,
);
