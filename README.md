# BriefReady

Turn a vague client request into an evidence-backed project brief — without inventing scope.

Paste a request like *"make a modern website quickly"* and BriefReady separates:

- **Confirmed** — stated clearly, each item with a **verbatim quote** from the client's own words
- **Unclear** — vague wording ("modern", "premium"), hedges ("maybe a blog"), urgency without a date, and conflicting values (two deadlines) are withheld from Confirmed
- **Missing** — core decisions absent from the request (deadline, budget, content owner, …), never assumed

From that it builds a **deliverables checklist from confirmed items only**, an **editable brief** (open fields read "To be confirmed"), and **prioritised client questions** (estimation blockers first). Brief, checklist and questions copy separately.

## Why deterministic, not an LLM call?
The assumption firewall is the product. Extraction is rule-based and every quote is verified as an exact substring of the input before it can be shown — unverifiable items are dropped. Negations become confirmed exclusions ("no online payment"). The pasted request never leaves the browser: no accounts, no storage, no API key, no downtime during judging, and identical input always gives identical output.

## Run / test
Open `index.html` via any static server. Tests: `node --test` (engine: vague, detailed, negation, hedge, conflict, empty, verbatim-quote invariant).

## Round 3 improvements (named in Round 2)
1. **Client-reply merge** — paste the client's answers; resolved Unclear/Missing items move to Confirmed with verbatim quotes from the reply, showing what changed.
2. **Markdown export** — download the brief, checklist and questions as a Markdown file.
3. **Hinglish intake** — understand mixed Hindi-English requests while keeping quote verification verbatim.

## Disclosure
Built inside the CodeCrafters India 2026 Round 2 window (5–8 Dec 2026) by Team Tech Bro (the maintainer, solo). AI coding assistance (Muse) was used and is disclosed per event rules. No pre-built project code was reused; libraries: none (dependency-free HTML/CSS/ES modules).
