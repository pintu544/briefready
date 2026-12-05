# DESIGN — BriefReady
Architecture: index.html + styles.css + app.js (UI) + engine.js (pure, testable). No build step, no dependencies, no backend.
Engine pipeline: normalise whitespace (keep original for quotes) → clause split with offsets → field extractors (deliverable, scope/features, audience, deadline, budget, content, design, platform, integrations, acceptance) → classify (confirmed / unclear via vague-term, hedge and conflict rules; negation → confirmed exclusion) → verbatim quote verification (exact substring, else drop) → missing-field detection over core fields → prioritised questions → deterministic brief + checklist assembly from confirmed only.
Data: Item {field,label,value,status,quote,reason}; Result {confirmed,unclear,missing,questions,checklist,brief,readiness}.
API: analyse(text) -> Result. Pure function; node:test covers it.
Decisions: deterministic rules over hosted LLM (privacy, reliability, verbatim guarantee; see GRILL). Static Netlify deploy on personal account.
Risks: extractor misses phrasing → samples + editable brief + missing questions still useful; judges expect AI → README explains firewall design and that no assumption is generated; scope creep → R3 items named, not built.
