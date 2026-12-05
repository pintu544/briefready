# SPEC — BriefReady
Problem: freelancers/small teams get vague chat requests ("make a modern website quickly") and must not invent scope before estimating. BriefReady is an assumption firewall: it separates what the client actually said from what is vague or absent.
Users: solo freelancer; small agency intake; client answering questions.

Requirements (SHALL):
R1 Paste a request (or load a sample) and analyse it in-browser, no login, no text sent anywhere.
R2 Output Confirmed, Unclear and Missing groups. Every Confirmed/Unclear item SHALL carry a verbatim quote that is an exact substring of the input (verified in code; unverifiable items are dropped).
R3 Vague terms, hedges and conflicting values SHALL NOT appear as Confirmed; negated items SHALL appear as confirmed exclusions.
R4 Deliverables checklist SHALL be built only from Confirmed items.
R5 Client questions SHALL be prioritised by how much they block estimation/delivery, derived from Missing/Unclear fields.
R6 The assembled brief and the questions SHALL be editable and copyable (brief, checklist and questions separately).
R7 A readiness indicator SHALL show how many core fields are confirmed; open fields read "To be confirmed".
R8 Empty/too-short input SHALL produce guidance, not a fake brief.

Non-functional: works offline after load; analysis <100ms for 10k chars; mobile usable; no storage of input.
Out of scope (Round 3 named improvements): client-reply merge, Markdown export, Hinglish intake. Also out: accounts, history, integrations, payments.

Judging map (R2): core workflow 30 → R1–R6; technical depth 25 → verbatim verifier, hedge/negation/conflict withholding, deterministic assembly, tests; progress vs plan 20 → R1 workflow delivered, stack deviation justified in GRILL; three named improvements 15 → README/footer; usability 10 → samples, copy, mobile.
