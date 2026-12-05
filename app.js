import { analyse } from "./engine.js";

const SAMPLES = {
  vague: "Hi, I need a modern website for my shop quickly. It should look premium and attractive, with all the usual pages etc. Please make it soon and keep the budget reasonable.",
  detailed: "I need a 5 pages website for my clinic. Include a contact form, gallery and WhatsApp button. No online payment. I will provide the content and logo. Budget is ₹25000. Need it by 20 Dec 2026. It must work on mobile. Blue and white colours. We already have a domain.",
  conflict: "Build a landing page by 10 Dec. Actually the deadline is 25 Dec. Maybe add a blog section if possible. Something like example.com but more premium.",
};

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function renderItems(el, items, emptyText) {
  el.innerHTML = items.length ? items.map((i) => `
    <div class="item"><div class="label">${esc(i.label)}</div><div class="value">${esc(i.value)}</div>
    ${i.quote ? `<blockquote>“${esc(i.quote)}”</blockquote>` : ""}
    ${i.reason ? `<div class="reason">${esc(i.reason)}</div>` : ""}</div>`).join("")
    : `<p class="empty">${emptyText}</p>`;
}

let last = null;
function run() {
  const text = $("input").value.trim();
  if (text.length < 15) {
    $("notice").textContent = "Paste a fuller client request (at least a sentence or two), or try a sample — BriefReady will not invent a brief from nothing.";
    $("results").hidden = true; $("readiness").hidden = true; return;
  }
  $("notice").textContent = "";
  last = analyse(text);
  $("results").hidden = false;
  const pct = Math.round((last.readiness.confirmed / last.readiness.total) * 100);
  $("readiness").hidden = false;
  $("readiness").innerHTML = `Estimate readiness: ${last.readiness.confirmed}/${last.readiness.total} core fields confirmed (${pct}%)<div class="bar"><i style="width:${pct}%"></i></div>`;
  $("n-confirmed").textContent = `(${last.confirmed.length})`;
  $("n-unclear").textContent = `(${last.unclear.length})`;
  $("n-missing").textContent = `(${last.missing.length})`;
  renderItems($("list-confirmed"), last.confirmed, "Nothing confirmed yet — every claim needs evidence in the request.");
  renderItems($("list-unclear"), last.unclear, "Nothing vague or conflicting detected.");
  renderItems($("list-missing"), last.missing, "All core fields are mentioned. Still confirm the unclear ones.");
  $("checklist").innerHTML = last.checklist.length ? last.checklist.map((c) => `
    <label class="check"><input type="checkbox"><span>${esc(c.text)}<small>Client said: “${esc(c.quote)}”</small></span></label>`).join("")
    : `<p class="empty">No confirmed items yet, so the checklist stays empty — that is the firewall working.</p>`;
  $("brief").value = last.brief;
  $("questions").value = last.questions.length
    ? "Hi, before I estimate, please confirm:\n" + last.questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n")
    : "No open questions — everything core is confirmed.";
}

async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); }
  catch { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); }
  const old = btn.textContent; btn.textContent = "Copied ✓"; setTimeout(() => (btn.textContent = old), 1600);
}

$("analyse").addEventListener("click", run);
document.querySelectorAll("[data-sample]").forEach((b) => b.addEventListener("click", () => { $("input").value = SAMPLES[b.dataset.sample]; run(); }));
$("copy-brief").addEventListener("click", (e) => copy($("brief").value, e.target));
$("copy-questions").addEventListener("click", (e) => copy($("questions").value, e.target));
$("copy-checklist").addEventListener("click", (e) => copy(
  last && last.checklist.length ? last.checklist.map((c) => `- [ ] ${c.text}`).join("\n") : "Checklist is empty — no confirmed items yet.", e.target));
