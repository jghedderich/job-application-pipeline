// Discovery search CLI. Emits normalized job results as JSON to stdout.
// The agent (search: skill) reads this, adds a fit read, and calls merge.mjs.
//
// Usage:
//   node scrapers/search.mjs --query "react" --location "Berlin, Germany" \
//       --source all --jobage 14 --limit 20
//
// Flags:
//   --query, -q     keyword(s)                (recommended)
//   --location, -l  place string for LinkedIn (default "Berlin, Germany")
//   --country       ISO code for freehire     (default "DE")
//   --source        linkedin | freehire | all (default "all")
//   --remote        remote | hybrid | onsite
//   --jobage        posted within N days (LinkedIn)
//   --limit, -n     max results per source    (default 20)

import { searchLinkedIn } from "./linkedin.mjs";
import { searchFreehire } from "./freehire.mjs";

function parseArgs(argv) {
  const alias = { q: "query", l: "location", n: "limit" };
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i];
    if (!a.startsWith("--") && !a.startsWith("-")) continue;
    let key = a.replace(/^-+/, "");
    key = alias[key] || key;
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("-")) {
      out[key] = true;
    } else {
      out[key] = next;
      i++;
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const query = args.query && args.query !== true ? String(args.query) : "";
const location = args.location && args.location !== true ? String(args.location) : "Berlin, Germany";
const country = args.country && args.country !== true ? String(args.country) : "DE";
const source = args.source && args.source !== true ? String(args.source) : "all";
const remote = args.remote && args.remote !== true ? String(args.remote) : undefined;
const jobage = args.jobage && args.jobage !== true ? Number(args.jobage) : undefined;
const limit = args.limit && args.limit !== true ? Number(args.limit) : 20;

const errors = [];
const results = [];

async function run(name, fn) {
  try {
    const rows = await fn();
    results.push(...rows);
  } catch (err) {
    errors.push({ source: name, message: err instanceof Error ? err.message : String(err) });
  }
}

const tasks = [];
if (source === "all" || source === "linkedin") {
  tasks.push(run("linkedin", () => searchLinkedIn({ query, location, jobage, remote, limit })));
}
if (source === "all" || source === "freehire") {
  tasks.push(run("freehire", () => searchFreehire({ query, country, remote, limit })));
}

await Promise.all(tasks);

process.stdout.write(
  JSON.stringify({ meta: { count: results.length, query, location }, errors, results }, null, 2) + "\n",
);
if (results.length === 0 && errors.length > 0) process.exit(1);
