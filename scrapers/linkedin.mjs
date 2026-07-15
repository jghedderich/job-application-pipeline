// LinkedIn Discovery source: public, unauthenticated jobs-guest endpoint.
//
// PERSONAL USE ONLY. Automated access is against LinkedIn's Terms of Service.
// Keep volume low; do not use commercially or for bulk collection. See ADR-0002.

import { fetchText, normalizeUrl } from "./lib.mjs";

const SEARCH_URL =
  "https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search";

function tpr(days) {
  return days ? `r${days * 86400}` : "";
}

function workType(remote) {
  return { onsite: "1", remote: "2", hybrid: "3" }[remote] || "";
}

function decode(s) {
  return (s || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function pick(block, re) {
  const m = block.match(re);
  return m ? decode(m[1]) : "";
}

/** Parse the HTML list of <li> job cards returned by the guest endpoint. */
function parseCards(html) {
  const jobs = [];
  const blocks = html.split(/<li[\s>]/i).slice(1);
  for (const block of blocks) {
    const url = normalizeUrl(
      pick(block, /href="(https:\/\/[^"]*?\/jobs\/view\/[^"]+)"/i),
    );
    if (!url) continue;
    jobs.push({
      source: "linkedin",
      title: pick(block, /base-search-card__title"[^>]*>([\s\S]*?)<\//i),
      company: pick(block, /base-search-card__subtitle"[^>]*>[\s\S]*?>([\s\S]*?)<\//i),
      location: pick(block, /job-search-card__location"[^>]*>([\s\S]*?)<\//i),
      url,
      posted: pick(block, /datetime="([^"]+)"/i),
    });
  }
  return jobs;
}

export async function searchLinkedIn({ query, location, jobage, remote, limit = 20 }) {
  const params = new URLSearchParams();
  if (query) params.set("keywords", query);
  if (location) params.set("location", location);
  const t = tpr(jobage);
  if (t) params.set("f_TPR", t);
  const w = workType(remote);
  if (w) params.set("f_WT", w);
  params.set("start", "0");

  const html = await fetchText(`${SEARCH_URL}?${params.toString()}`);
  return parseCards(html).slice(0, limit);
}
