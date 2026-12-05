import { test } from "node:test";
import assert from "node:assert/strict";
import { analyse } from "../engine.js";

const vague = "Hi, I need a modern website for my shop quickly. It should look premium and attractive. Please make it soon.";
const detailed = "I need a 5 pages website for my clinic. Include a contact form, gallery and WhatsApp button. No online payment. I will provide the content and logo. Budget is ₹25000. Need it by 20 Dec 2026. It must work on mobile. Blue and white colours.";
const conflict = "Build a landing page by 10 Dec. Actually deadline is 25 Dec. Maybe add a blog section.";

test("vague request: deliverable confirmed, modern/quickly not confirmed", () => {
  const r = analyse(vague);
  assert.ok(r.confirmed.some((i) => i.field === "deliverable"));
  assert.ok(!r.confirmed.some((i) => /modern|premium|quickly/i.test(i.value)));
  assert.ok(r.unclear.length >= 2);
  assert.ok(r.missing.some((m) => m.field === "budget"));
  assert.ok(r.questions.length >= 3);
});

test("every quote is a verbatim substring", () => {
  for (const src of [vague, detailed, conflict]) {
    const r = analyse(src);
    for (const i of [...r.confirmed, ...r.unclear]) assert.ok(src.includes(i.quote), i.quote);
  }
});

test("detailed: negation is confirmed exclusion, checklist only from confirmed", () => {
  const r = analyse(detailed);
  assert.ok(r.confirmed.some((i) => i.value.startsWith("Excluded: Online payment")));
  assert.ok(r.confirmed.some((i) => i.field === "budget"));
  assert.ok(r.confirmed.some((i) => i.field === "deadline"));
  assert.equal(r.checklist.length, r.confirmed.length);
  assert.ok(r.readiness.confirmed >= 6);
});

test("conflicting deadlines and hedges are withheld from confirmed", () => {
  const r = analyse(conflict);
  assert.ok(!r.confirmed.some((i) => i.field === "deadline"));
  assert.ok(r.unclear.some((i) => i.field === "deadline"));
  assert.ok(!r.confirmed.some((i) => /blog/i.test(i.value)));
});

test("empty input: no fake brief items, all core fields missing", () => {
  const r = analyse("");
  assert.equal(r.confirmed.length, 0);
  assert.equal(r.missing.length, 9);
  assert.match(r.brief, /To be confirmed/);
});

test("questions prioritised: blocking fields first", () => {
  const r = analyse(vague);
  assert.equal(r.questions[0].priority, 1);
});

test("same-clause conflicts and plain payment negation", () => {
  const r = analyse("I need a website by 5 Jan and by 9 Jan. No payment.");
  assert.ok(!r.confirmed.some((i) => i.field === "deadline"));
  assert.ok(r.confirmed.some((i) => i.value === "Excluded: Payment"));
  const b = analyse("Budget ₹10,000 but also $500 for a logo.");
  assert.ok(!b.confirmed.some((i) => i.field === "budget"));
});

test("no duplicate integration or provided-asset deliverable", () => {
  const r = analyse(detailed);
  assert.ok(!r.confirmed.some((i) => i.value === "Whatsapp"));
  assert.ok(!r.confirmed.some((i) => i.value === "Logo"));
});
