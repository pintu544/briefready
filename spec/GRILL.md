# GRILL — BriefReady Round 2 (window opens 5 Dec 2026 10:00 IST, closes 8 Dec 10:00 IST)
Approved by the maintainer 5 Dec 02:51 IST. Written inside the build window; first commit inside window. No BriefAgent code reused.

1. Completion evidence? Paste a vague request on the public link (no login) → Confirmed/Unclear/Missing each with verbatim quotes, checklist from confirmed only, prioritised questions, editable brief, copy works.
2. Stack? Dependency-free HTML/CSS/ES modules. Rationale: zero install/build failure modes, instant load, client text never leaves the browser (privacy), deterministic output judges can reproduce. Deviation from R1 plan (Next.js + hosted LLM): candidate generation is deterministic rules instead of an LLM, so every quote is verbatim by construction and there is no API key, cost, latency or downtime during judging. The R1 plan's verifier/fallback become the core.
3. Data/storage? None. No accounts, no persistence, no network calls with user text.
4. Boundary cases? Empty/short input, negation ("no online payment" = confirmed exclusion), hedging ("maybe a blog" = unclear), vague terms ("modern", "quickly" = unclear), conflicting values (two deadlines/page counts → unclear), very long input (cap + notice).
5. Deferred to Round 3 (named, not built): client-reply merge, Markdown export, Hinglish intake.
6. Deploy? Netlify static (personal account; company Vercel/Render keys must not be used). Verify public URL without login.
7. Repo? Public pintu544/briefready with description, homepage, topics; frequent commits inside window.
