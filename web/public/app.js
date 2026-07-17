const state = { jobs: [], tab: "recommended" };

async function load() {
  const res = await fetch("/api/jobs");
  const data = await res.json();
  state.jobs = data.jobs || [];
  render();
}

let toastTimer;

const TOAST_ICONS = {
  applied:
    '<svg class="toast-icon" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm3.03 4.72-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.75.75 0 1 1 1.06-1.06L7 7.94l2.97-2.97a.75.75 0 0 1 1.06 1.06z"/></svg>',
  dismissed:
    '<svg class="toast-icon" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM5.47 5.47a.75.75 0 0 1 1.06 0L8 6.94l1.47-1.47a.75.75 0 1 1 1.06 1.06L9.06 8l1.47 1.47a.75.75 0 1 1-1.06 1.06L8 9.06l-1.47 1.47a.75.75 0 0 1-1.06-1.06L6.94 8 5.47 6.53a.75.75 0 0 1 0-1.06z"/></svg>',
};

function showToast(message, kind) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.className = `toast toast-${kind} show`;
  el.innerHTML = `${TOAST_ICONS[kind] || ""}<span>${message}</span>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
}

async function setStatus(id, status) {
  await fetch(`/api/jobs/${encodeURIComponent(id)}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const job = state.jobs.find((j) => j.id === id);
  if (job) {
    job.status = status;
    if (status === "applied") job.appliedAt = new Date().toISOString().slice(0, 10);
  }
  render();
  if (status === "applied") showToast("Marked as applied", "applied");
  else if (status === "dismissed") showToast("Dismissed", "dismissed");
}

function byStatus(status) {
  return state.jobs.filter((j) => j.status === status);
}

function fitRank(j) {
  return j.fit === "high" ? 0 : j.fit === "medium" ? 1 : 2;
}

function card(job) {
  const tpl = document.getElementById("card-tpl").content.cloneNode(true);
  const fit = tpl.querySelector(".fit");
  fit.textContent = job.fit || "";
  fit.className = `fit ${job.fit || "none"}`;

  const titleLink = document.createElement("a");
  titleLink.href = job.url || "#";
  titleLink.target = "_blank";
  titleLink.rel = "noopener";
  titleLink.textContent = job.title || "(untitled role)";
  tpl.querySelector(".title").appendChild(titleLink);

  const bits = [job.company, job.location, job.source]
    .filter(Boolean)
    .join("  ·  ");
  const dateBit =
    job.status === "applied" && job.appliedAt
      ? `  ·  applied ${job.appliedAt}`
      : job.posted
        ? `  ·  posted ${job.posted}`
        : "";
  tpl.querySelector(".meta").textContent = bits + dateBit;

  const reason = tpl.querySelector(".reason");
  if (job.fitReason) reason.textContent = job.fitReason;
  else reason.remove();

  const actions = tpl.querySelector(".actions");
  if (job.status === "recommended") {
    actions.appendChild(mkBtn("Mark as applied", "act apply", () => setStatus(job.id, "applied")));
    actions.appendChild(mkBtn("Dismiss", "act dismiss", () => setStatus(job.id, "dismissed")));
  } else if (job.status === "applied") {
    actions.appendChild(mkBtn("Undo", "act", () => setStatus(job.id, "recommended")));
  } else if (job.status === "dismissed") {
    actions.appendChild(mkBtn("Restore", "act", () => setStatus(job.id, "recommended")));
  }

  return tpl;
}

function mkBtn(label, cls, onClick) {
  const b = document.createElement("button");
  b.className = cls;
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

function render() {
  for (const s of ["recommended", "applied", "dismissed"]) {
    document.getElementById(`count-${s}`).textContent = byStatus(s).length;
  }
  document.querySelectorAll(".tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === state.tab);
  });

  const list = document.getElementById("list");
  list.innerHTML = "";
  const jobs = byStatus(state.tab).sort((a, b) =>
    state.tab === "recommended" ? fitRank(a) - fitRank(b) : 0,
  );

  const n = jobs.length;
  document.getElementById("results-count").textContent =
    n === 1 ? "1 result" : `${n} results`;

  if (jobs.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent =
      state.tab === "recommended"
        ? "No recommended jobs yet. Run search: in Cursor to find some."
        : `No ${state.tab} jobs.`;
    list.appendChild(empty);
    return;
  }
  for (const job of jobs) list.appendChild(card(job));
}

document.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => {
    state.tab = t.dataset.tab;
    render();
  }),
);

load();
