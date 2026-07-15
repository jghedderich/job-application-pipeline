// Local dashboard server. Zero dependencies; runs under `node web/server.mjs`
// or `bun web/server.mjs`. Serves the static page and a small JSON API over
// data/jobs.json — the single source of truth shared with the agent (ADR-0002).

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadJobs, saveJobs, todayISO } from "../scrapers/lib.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = resolve(HERE, "public");
const PORT = Number(process.env.PORT) || 4319;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

const VALID_STATUS = new Set(["recommended", "applied", "dismissed"]);

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

async function serveStatic(res, urlPath) {
  const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const filePath = join(PUBLIC_DIR, rel);
  if (!filePath.startsWith(PUBLIC_DIR)) return send(res, 403, "Forbidden", "text/plain");
  try {
    const buf = await readFile(filePath);
    send(res, 200, buf, MIME[extname(filePath)] || "application/octet-stream");
  } catch {
    send(res, 404, "Not found", "text/plain");
  }
}

async function setStatus(id, status) {
  if (!VALID_STATUS.has(status)) throw new Error("invalid status");
  const store = await loadJobs();
  const job = store.jobs.find((j) => j.id === id);
  if (!job) throw new Error("not found");
  job.status = status;
  job.appliedAt = status === "applied" ? todayISO() : null;
  job.dismissedAt = status === "dismissed" ? todayISO() : null;
  await saveJobs(store);
  return job;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const path = url.pathname;

    if (req.method === "GET" && path === "/api/jobs") {
      const store = await loadJobs();
      return send(res, 200, JSON.stringify(store));
    }

    const statusMatch = path.match(/^\/api\/jobs\/(.+)\/status$/);
    if (req.method === "POST" && statusMatch) {
      const id = decodeURIComponent(statusMatch[1]);
      const { status } = await readBody(req);
      try {
        const job = await setStatus(id, status);
        return send(res, 200, JSON.stringify(job));
      } catch (err) {
        const code = err.message === "not found" ? 404 : 400;
        return send(res, code, JSON.stringify({ error: err.message }));
      }
    }

    if (req.method === "GET") return serveStatic(res, path);
    send(res, 405, JSON.stringify({ error: "method not allowed" }));
  } catch (err) {
    send(res, 500, JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
  }
});

server.listen(PORT, () => {
  console.log(`Dashboard on http://localhost:${PORT}`);
});
