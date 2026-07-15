// freehire.dev Discovery source: public, unauthenticated REST API.
// Docs: https://freehire.dev/docs/api  — GET /api/v1/jobs/search
// No API key, CORS-open, no ToS restriction on reads.
// Self-hostable (strelov1/freehire): set FREEHIRE_API_URL to your own instance.

import { fetchText, normalizeUrl } from "./lib.mjs";

const BASE =
  (process.env.FREEHIRE_API_URL || "https://freehire.dev/api/v1").replace(/\/$/, "");

/**
 * @param {object} opts
 * @param {string} [opts.query]   free-text over title/company/description
 * @param {string} [opts.country] ISO country code facet, e.g. "DE"
 * @param {string} [opts.region]  region facet: global|north_america|latam|eu|uk|mena|africa|apac|cis
 * @param {string} [opts.remote]  work_mode facet: "remote" | "hybrid" | "onsite"
 * @param {number} [opts.limit]
 */
export async function searchFreehire({ query, country, region, remote, limit = 20 }) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (country) params.set("countries", country);
  if (region) params.set("regions", region);
  if (remote) params.set("work_mode", remote);
  params.set("sort", "posted_at");
  params.set("order", "desc");
  params.set("limit", String(Math.min(limit, 100)));

  const raw = await fetchText(`${BASE}/jobs/search?${params.toString()}`);
  const body = JSON.parse(raw);
  const rows = Array.isArray(body.data) ? body.data : [];

  return rows.slice(0, limit).map((j) => ({
    source: "freehire",
    title: j.title || "",
    company: j.company || "",
    location: j.location || [j.work_mode, (j.countries || []).join(", ")].filter(Boolean).join(" · "),
    url: normalizeUrl(j.url || `https://freehire.dev/jobs/${j.public_slug}`),
    posted: (j.posted_at || "").slice(0, 10),
    skills: j.skills || [],
    seniority: j.enrichment?.seniority || "",
  }));
}
