/* node tests/arthur.test.js — no packages needed. Fixtures are made up; no real data. */
"use strict";
const assert = require("assert");
const A = require("../arthur/logic.js");
const { statusFor } = require("../attendance/logic.js");

let n = 0;
const t = (name, fn) => { fn(); n++; console.log("ok -", name); };
const T = "2026-12-07"; /* Monday */
const ids = list => list.map(i => i.id);

function fixture() {
  return {
    wh: {
      items: {
        late: { t: "task", text: "Fix irrigation", prop: "OXA", due: "2026-12-04", done: false },
        carried: { t: "task", text: "Hedge trim", prop: "OSL", due: T, carry: 2, done: false },
        mg: { t: "mtg", text: "Ask GM about budget", due: "", mgmt: true, pin: true, done: false },
        today: { t: "task", text: "Check nursery", due: T, done: false },
        soon: { t: "task", text: "Order compost", due: "2026-12-09", done: false },
        later: { t: "task", text: "Plan Q1", due: "2026-12-20", done: false },
        done: { t: "task", text: "Old job", due: "2026-12-01", done: true, doneAt: Date.UTC(2026, 11, 5) },
        monthly: { t: "doc", text: "Coconut report", day: 10, done: false },
        ongoing: { t: "task", text: "Daily walk", due: T, carry: 5, og: true, done: false }
      },
      meetings: { "2026-12-06": { date: "2026-12-06", title: "Team briefing", items: [{ x: "Clean pathway", done: false }, { x: "Done one", done: true }] } }
    },
    att: {
      cfg: {
        people: [{ id: "p1", name: "Worker A", grp: "TIT", off: 1 }, { id: "p2", name: "Worker B", grp: "TIT", off: 5 }],
        leaves: [{ id: "l1", pid: "p2", from: "2026-12-10", to: "2026-12-12", code: "AL" }, { id: "l2", pid: "p2", from: "2027-01-10", code: "AL" }]
      },
      months: {}
    },
    pr: { raised: [{ id: "r1", pr: "1001", res: "OXA", date: "2026-12-02", total: 1600, lines: [{ n: "Fertiliser NPK" }] }], manual: {}, budgetOver: {} },
    ar: A.cleanAR({
      buy: {
        b1: { item: "Hose 25 m", qty: 2, unit: "pcs", prop: "OXA", status: "requested", since: "2026-11-30", up: 1 },
        b2: { item: "Gloves", qty: 10, unit: "pairs", status: "needed", since: "2026-12-06", up: 1 },
        b3: { item: "Mower blade", status: "received", since: "2026-11-01", doneAt: Date.UTC(2026, 11, 6), up: 1 }
      },
      docs: { d1: { doc: "Training calendar", forWhom: "HR", due: "2026-12-11", status: "pending", up: 1 } },
      dl: {
        q: { title: "Quarterly coconut tree report", date: "2026-09-30", rec: "quarterly", last: "2026-09-30", up: 1 },
        y: { title: "Budget", date: "2026-12-05", rec: "none", up: 1 }
      }
    })
  };
}

t("dates", () => {
  assert.strictEqual(A.addMonths("2026-01-31", 1), "2026-02-28");
  assert.strictEqual(A.addMonths("2026-11-30", 3), "2027-02-28");
  assert.strictEqual(A.fmt("2026-12-07"), "07 Dec 2026");
  assert.strictEqual(A.diff("2026-12-09", T), 2);
});

t("nextDue: recurrence", () => {
  assert.strictEqual(A.nextDue({ date: "2026-09-30", rec: "quarterly", last: "2026-09-30" }), "2026-12-30");
  assert.strictEqual(A.nextDue({ date: "2026-09-30", rec: "quarterly" }), "2026-09-30");
  assert.strictEqual(A.nextDue({ date: "2026-12-05", rec: "none" }), "2026-12-05");
  assert.strictEqual(A.nextDue({ date: "2026-12-05", rec: "none", last: "2026-12-05" }), null);
  assert.strictEqual(A.nextDue({ date: "2026-12-07", rec: "weekly", last: "2026-12-14" }), "2026-12-21");
  assert.strictEqual(A.nextDue({ date: "2026-01-31", rec: "monthly", last: "2026-02-28" }), "2026-03-31");
  assert.strictEqual(A.nextDue({ date: "2026-02-29", rec: "yearly" }), "2026-02-29"); /* invalid input passes through untouched */
});

t("overdue and at-risk rules", () => {
  assert.ok(A.isOverdue({ due: "2026-12-06" }, T));
  assert.ok(!A.isOverdue({ due: T }, T));
  assert.ok(A.isOverdue({ src: "wh", due: T, carry: 1 }, T), "Work Hub carried tasks count as overdue");
  assert.ok(!A.isOverdue({ src: "wh", due: T, carry: 4, ongoing: true }, T), "ongoing tasks are not overdue");
  assert.ok(!A.isOverdue({ due: "2026-12-01", done: true }, T));
  assert.ok(A.isAtRisk({ due: "2026-12-09" }, T));
  assert.ok(!A.isAtRisk({ due: "2026-12-10" }, T));
  assert.ok(!A.isAtRisk({ due: T }, T), "due today is its own section");
});

t("briefing sections and order", () => {
  const b = A.briefing(fixture(), T, { statusFor });
  assert.deepStrictEqual(ids(b.overdue), ["late", "y", "carried"]);
  assert.strictEqual(b.badge, 3);
  assert.deepStrictEqual(ids(b.top), ["mg"]);
  assert.deepStrictEqual(ids(b.dueToday), ["today", "ongoing"], "each item shows once: carried is already in overdue");
  assert.deepStrictEqual(ids(b.atRisk), ["soon"]);
  assert.deepStrictEqual(ids(b.deadlines), ["monthly", "d1"]);
  assert.strictEqual(b.meeting.length, 1);
  assert.deepStrictEqual(b.off.map(o => o.name), ["Worker A"], "Monday fixed off");
  assert.deepStrictEqual(b.leave.map(l => l.from), ["2026-12-10"]);
  assert.deepStrictEqual(ids(b.buy), ["b1"], "only open items older than 3 days");
  assert.strictEqual(b.buy[0].age, 7);
  const oxa = b.budget.find(x => x.prop === "OXA");
  assert.strictEqual(oxa.spent, 1600); assert.strictEqual(oxa.pct, 91);
  assert.deepStrictEqual(b.budgetWarn.map(x => x.prop), ["OXA"]);
});

t("briefing on empty storage", () => {
  const empty = A.collect({ get: () => null, keys: () => [] });
  const b = A.briefing(empty, T, { statusFor });
  assert.strictEqual(b.badge, 0);
  assert.strictEqual(b.budget.length, 0);
  assert.strictEqual(b.off.length, 0);
});

t("Work Hub monthly deadline follows Work Hub rule", () => {
  const it = A.whItems({ items: { m: { t: "doc", day: 10, last: "2026-12" } } }, T)[0];
  assert.strictEqual(it.due, "2027-01-10"); assert.ok(it.done);
});

t("weekly review", () => {
  const w = A.weekReview(fixture(), T, { statusFor });
  assert.deepStrictEqual(ids(w.done).sort(), ["b3", "done"]);
  assert.deepStrictEqual(ids(w.slipped), ["late", "y", "carried"]);
  assert.deepStrictEqual(ids(w.waiting), [], "b1 is 7 days, waiting needs more than 7");
  assert.ok(ids(w.next).indexOf("later") < 0, "20 Dec is beyond 7 days");
  assert.deepStrictEqual(ids(w.next), ["soon", "monthly", "d1"]);
});

t("search across apps", () => {
  const d = fixture();
  assert.deepStrictEqual(A.search(d, "fert", T).map(r => r.app), ["PR Check"]);
  assert.deepStrictEqual(A.search(d, "worker b", T).map(r => r.app), ["Attendance"]);
  assert.deepStrictEqual(A.search(d, "coconut", T).map(r => r.app).sort(), ["Deadline", "Work Hub"]);
  assert.strictEqual(A.search(d, "x", T).length, 0, "one letter is too short");
});

t("mergeAR: newer wins, deletions stick", () => {
  const cur = { buy: { a: { item: "A", up: 5 }, b: { item: "B", up: 5 } }, meta: { tomb: { c: 9 } } };
  const inc = { buy: { a: { item: "A old", up: 1 }, b: { item: "B new", up: 8 }, c: { item: "C", up: 3 }, d: { item: "D", up: 1 } }, meta: { tomb: {} } };
  const m = A.mergeAR(cur, inc);
  assert.strictEqual(m.buy.a.item, "A"); assert.strictEqual(m.buy.b.item, "B new");
  assert.ok(!m.buy.c, "deleted here after that copy"); assert.strictEqual(m.buy.d.item, "D");
  const m2 = A.mergeAR({ buy: { x: { up: 1 } } }, { meta: { tomb: { x: 2 } } });
  assert.ok(!m2.buy.x, "deletion from another device removes it here");
});

t("file names and purchasing flow", () => {
  assert.strictEqual(A.fileName("OXA", "PurchasingList", T), "OXA_PurchasingList_Dec-2026.xlsx");
  assert.strictEqual(A.fileName("", "PurchasingList", T), "OXA-OSL_PurchasingList_Dec-2026.xlsx");
  assert.strictEqual(A.nextBuyStatus("ordered"), "received");
  assert.strictEqual(A.nextBuyStatus("received"), "needed");
});

console.log(n + " tests passed");
