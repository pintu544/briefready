// BriefReady engine — deterministic assumption firewall.
// Every Confirmed/Unclear item carries a quote that is verified as an exact
// substring of the user's input. Anything unverifiable is dropped, never shown.
// No network, no storage: the pasted request never leaves the browser.

export const CORE_FIELDS = [
  { id: "deliverable", label: "Deliverable", priority: 1, question: "What exactly should be delivered (website, app, logo, …)?" },
  { id: "scope", label: "Scope / pages & features", priority: 1, question: "Which pages or features are in scope? Please list them." },
  { id: "deadline", label: "Deadline", priority: 1, question: "What is the deadline date?" },
  { id: "budget", label: "Budget", priority: 2, question: "What budget range should the estimate fit?" },
  { id: "content", label: "Content owner", priority: 2, question: "Who provides the text, logo and photos — you, or should they be created?" },
  { id: "audience", label: "Audience", priority: 3, question: "Who is this for (customers, students, internal team, …)?" },
  { id: "design", label: "Design direction", priority: 3, question: "Any design reference, colours or example sites you like?" },
  { id: "platform", label: "Platform / technology", priority: 3, question: "Any required platform or technology (WordPress, Shopify, custom, …)?" },
  { id: "acceptance", label: "Acceptance criteria", priority: 2, question: "What counts as done — how will you check and accept the work?" },
];

const VAGUE = ["modern", "quickly", "soon", "asap", "urgent", "premium", "attractive", "user-friendly", "user friendly",
  "best", "nice", "good looking", "professional looking", "simple and clean", "eye-catching", "stunning", "world-class",
  "high quality", "high-quality", "fast loading", "something like", "etc", "and more", "whatever", "impressive"];
const HEDGE = ["maybe", "might", "probably", "ideally", "if possible", "perhaps", "i think", "not sure", "could also", "optionally"];
const NEGATION = /\b(no|not|never|without|don't|do not|doesn't|won't|no need for|not needed)\b/i;

const DELIVERABLES = ["landing page", "e-commerce website", "ecommerce website", "online store", "website", "web app",
  "mobile app", "android app", "ios app", "app", "dashboard", "logo", "poster", "brochure", "portfolio", "blog",
  "booking system", "inventory system", "crm", "chatbot", "video", "banner", "flyer", "menu card"];
const FEATURES = ["contact form", "online payment", "payment gateway", "payment", "login", "sign up", "signup", "booking",
  "appointment", "gallery", "photo gallery", "blog section", "search", "shopping cart", "cart", "checkout",
  "admin panel", "whatsapp button", "google map", "map", "testimonials", "pricing page", "about page", "home page",
  "services page", "product pages", "products page", "newsletter", "live chat", "chat", "file upload", "upload",
  "notifications", "multi-language", "multilingual", "dark mode", "reviews", "faq section", "faq", "social media links",
  "instagram feed", "order tracking", "user accounts", "registration form", "enquiry form", "inquiry form"];
const PLATFORMS = ["wordpress", "shopify", "wix", "webflow", "react", "next.js", "nextjs", "flutter", "react native",
  "php", "laravel", "django", "node.js", "nodejs", "html", "custom code"];
const INTEGRATIONS = ["razorpay", "stripe", "paypal", "whatsapp", "google maps", "instagram", "youtube",
  "google analytics", "mailchimp", "zoho", "tally", "sms", "email notifications"];
const COLOURS = ["blue", "green", "red", "black", "white", "orange", "purple", "pink", "yellow", "teal", "maroon", "gold", "grey", "gray"];

function clauses(text) {
  // Split on sentence enders and newlines, keeping exact substrings for quotes.
  const out = [];
  const re = /[^.!?\n]+[.!?]?/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const raw = m[0];
    const trimmed = raw.trim();
    if (trimmed.length >= 3) out.push(trimmed);
  }
  return out;
}

const has = (hay, needle) => new RegExp(`(^|[^a-z])${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i").test(hay);

function classify(clause) {
  const lower = clause.toLowerCase();
  if (HEDGE.some((h) => lower.includes(h))) return { status: "unclear", reason: "Hedged wording — not yet a commitment." };
  const vague = VAGUE.filter((v) => lower.includes(v));
  return { status: "confirmed", vague };
}

export function analyse(input) {
  const text = String(input ?? "");
  const items = [];
  const seen = new Set();
  const push = (item) => {
    const key = `${item.field}|${item.value.toLowerCase()}|${item.status}`;
    if (seen.has(key)) return;
    // Verbatim verification: the quote must occur exactly in the input.
    if (!item.quote || !text.includes(item.quote)) return;
    seen.add(key);
    items.push(item);
  };

  for (const clause of clauses(text)) {
    const lower = clause.toLowerCase();
    const negated = NEGATION.test(clause);
    const { status, reason, vague } = classify(clause);

    const add = (field, label, value, forceStatus, forceReason) => {
      let s = forceStatus || status;
      let r = forceReason || reason || "";
      if (negated && s === "confirmed") { value = `Excluded: ${value}`; r = "Client explicitly said no — confirmed exclusion."; }
      if (s === "confirmed" && vague && vague.length && field === "design") {
        s = "unclear"; r = `Vague wording (“${vague[0]}”) — needs a concrete reference.`;
      }
      push({ field, label, value, status: s, quote: clause, reason: r });
    };

    const providing = /\b(provide|share|send|give)\b/i.test(clause) && !/\b(need|want|build|make|create|develop|design)\b/i.test(clause);
    if (!providing) for (const d of DELIVERABLES) if (has(lower, d)) { add("deliverable", "Deliverable", cap(d)); break; }
    const matchedFeatures = FEATURES.filter((f) => has(lower, f))
      .filter((f, _i, all) => !all.some((other) => other !== f && other.includes(f)));
    for (const f of matchedFeatures) add("scope", "Feature", cap(f));
    for (const p of PLATFORMS) if (has(lower, p)) add("platform", "Platform", cap(p));
    for (const i of INTEGRATIONS) if (has(lower, i) && !matchedFeatures.some((f) => f.includes(i))) add("scope", "Integration", cap(i));

    const pages = lower.match(/\b(\d{1,3})\s*(pages?|screens?|products?|items?)\b/);
    if (pages) add("scope", "Scope size", `${pages[1]} ${pages[2]}`);

    const deadlines = [...clause.matchAll(/\b(?:by|before|deadline(?:\s+is)?[:\s]*|due(?:\s+date)?(?:\s+is)?[:\s]*)\s*(\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*\d{0,4}|\d{1,2}[\/-]\d{1,2}(?:[\/-]\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?)/gi)]
      .map((m) => m[1].trim());
    if (!deadlines.length) {
      const rel = clause.match(/\b(?:within|in)\s+(\d+\s*(?:days?|weeks?|months?))\b/i);
      if (rel) deadlines.push(rel[1]);
    }
    for (const d of deadlines) add("deadline", "Deadline", d);
    if (!deadlines.length && /\b(asap|urgent|quickly|soon|immediately)\b/i.test(clause))
      add("deadline", "Deadline", "Wants it fast — no date given", "unclear", "Urgency without a date cannot be estimated or scheduled.");

    const budgets = [...clause.matchAll(/(?:₹|rs\.?|inr|\$|usd)\s*([\d,]+(?:\.\d+)?\s*(?:k|lakh|lakhs)?)/gi)].map((m) => m[0].trim());
    if (!budgets.length) {
      const b = clause.match(/budget[^0-9]{0,20}([\d,]+(?:\.\d+)?\s*(?:k|lakh|lakhs)?)/i);
      if (b) budgets.push(b[0].trim());
    }
    for (const b of budgets) add("budget", "Budget", b);

    if (/\b(i|we)\s+(will|can|shall)\s+(provide|share|send|give)\b/i.test(clause) || /\bcontent\s+(is\s+)?ready\b/i.test(clause))
      add("content", "Content", "Client provides content");
    else if (/\byou\s+(write|create|make|handle)\b[^.]*\b(content|text|copy|logo|photos?|images?)\b/i.test(clause))
      add("content", "Content", "Provider creates content");
    else if (/\b(content|logo|photos?|images?|text)\b/i.test(clause) && /\b(provide|share|send|ready|write|create)\b/i.test(clause))
      add("content", "Content", "Content mentioned — owner unclear", "unclear", "Content is mentioned but who provides it is not stated.");

    const audience = clause.match(/\bfor\s+(my\s+|our\s+|the\s+)?(customers?|clients?|students?|patients?|users?|team|staff|visitors?|buyers?|audience|shop|clinic|restaurant|school|business)\b/i);
    if (audience) add("audience", "Audience", cap(audience[0].replace(/^for\s+/i, "")));

    const colours = COLOURS.filter((c) => has(lower, c));
    if (colours.length) add("design", "Colours", colours.map(cap).join(", "));
    if (/\blike\s+([a-z0-9.-]+\.(?:com|in|io|co|net|org))\b/i.test(clause))
      add("design", "Design reference", clause.match(/\blike\s+([a-z0-9.-]+\.(?:com|in|io|co|net|org))\b/i)[1]);
    const vagueHere = VAGUE.filter((v) => lower.includes(v));
    if (vagueHere.length && !colours.length)
      add("design", "Design direction", `“${vagueHere[0]}” — undefined`, "unclear", "Subjective wording; ask for a reference or example.");

    if (/\b(mobile|responsive|phone)\b/i.test(clause) && /\b(work|works|friendly|responsive|support)\b/i.test(clause))
      add("acceptance", "Acceptance", "Must work on mobile");
    if (/\b(revisions?|rounds?\s+of\s+changes?)\b/i.test(clause)) {
      const n = clause.match(/(\d+)\s*(revisions?|rounds?)/i);
      add("acceptance", "Revisions", n ? `${n[1]} ${n[2]}` : "Revisions mentioned — count unclear", n ? undefined : "unclear",
        n ? undefined : "Revision count affects price; pin it down.");
    }
    if (/\b(domain|hosting)\b/i.test(clause))
      add("platform", "Domain / hosting", /\b(already|have|own|existing)\b/i.test(clause) ? "Client already has domain/hosting" : "Domain/hosting mentioned — owner unclear",
        /\b(already|have|own|existing)\b/i.test(clause) ? undefined : "unclear",
        /\b(already|have|own|existing)\b/i.test(clause) ? undefined : "Who buys and owns the domain/hosting?");
  }

  // Conflict withholding: same field, two different confirmed values for
  // single-valued fields -> both become unclear.
  for (const field of ["deadline", "budget"]) {
    const confirmed = items.filter((i) => i.field === field && i.status === "confirmed" && !i.value.startsWith("Excluded"));
    const values = new Set(confirmed.map((i) => i.value.toLowerCase().replace(/\s+/g, "")));
    if (values.size > 1) for (const i of confirmed) { i.status = "unclear"; i.reason = "Conflicting values in the request — client must pick one."; }
  }
  const pageCounts = items.filter((i) => i.label === "Scope size" && i.status === "confirmed");
  if (new Set(pageCounts.map((i) => i.value)).size > 1)
    for (const i of pageCounts) { i.status = "unclear"; i.reason = "Conflicting scope sizes — client must confirm one."; }

  const confirmed = items.filter((i) => i.status === "confirmed");
  const unclear = items.filter((i) => i.status === "unclear");
  const covered = new Set(items.map((i) => i.field));
  const missing = CORE_FIELDS.filter((f) => !covered.has(f.id))
    .map((f) => ({ field: f.id, label: f.label, value: "Not mentioned", status: "missing", quote: "", reason: "Absent from the request — do not assume it." }));

  const questions = [];
  for (const f of [...CORE_FIELDS].sort((a, b) => a.priority - b.priority)) {
    const unc = unclear.filter((i) => i.field === f.id);
    if (missing.some((m) => m.field === f.id)) questions.push({ priority: f.priority, field: f.id, text: f.question });
    else if (unc.length) questions.push({ priority: f.priority, field: f.id, text: `Please clarify ${f.label.toLowerCase()}: ${unc.map((u) => `“${u.quote}”`).join("; ")}` });
  }

  const checklist = confirmed.map((i) => ({ text: `${i.label}: ${i.value}`, quote: i.quote }));
  const confirmedFields = new Set(confirmed.map((i) => i.field));
  const readiness = { confirmed: CORE_FIELDS.filter((f) => confirmedFields.has(f.id)).length, total: CORE_FIELDS.length };

  const briefLines = ["PROJECT BRIEF (draft — edit before sending)", ""];
  for (const f of CORE_FIELDS) {
    const c = confirmed.filter((i) => i.field === f.id);
    briefLines.push(`${f.label}: ${c.length ? c.map((i) => i.value).join("; ") : "To be confirmed"}`);
  }
  if (unclear.length) { briefLines.push("", "Unclear — needs client clarification:"); for (const u of unclear) briefLines.push(`- ${u.label}: ${u.value} (client said: “${u.quote}”)`); }
  briefLines.push("", "Evidence: every confirmed item above is quoted verbatim from the client's request in BriefReady.");

  return { confirmed, unclear, missing, questions, checklist, readiness, brief: briefLines.join("\n") };
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
