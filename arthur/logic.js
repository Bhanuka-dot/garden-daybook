/* Arthur · pure logic. Reads Work Hub, Attendance and PR Check data (never writes to them)
   plus Arthur's own lists (purchasing, documents required, fixed deadlines).
   Shared by arthur/index.html and tests/arthur.test.js. Safari 15 safe: no lookbehind, no toSorted, no Array.at. */
(function (g) {
  "use strict";

  var AR_KEY = "ar.data.v1";
  /* PR Check's default monthly budgets (USD) — keep in step with BUDGET in pr/index.html */
  var PR_BUDGET = { OXA: 1760, OSL: 800 };
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var BUY_FLOW = ["needed", "requested", "ordered", "received"];
  var REC = { none: 0, weekly: 1, monthly: 1, quarterly: 1, yearly: 1 };

  /* ---------- dates (YYYY-MM-DD strings, UTC maths so time zones never shift a day) ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toT(s) { var p = String(s).split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2] || 1); }
  function fromT(t) { var d = new Date(t); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function addDays(s, n) { return fromT(toT(s) + n * 864e5); }
  function diff(a, b) { return Math.round((toT(a) - toT(b)) / 864e5); }
  function addMonths(s, n) {
    var p = s.split("-"), y = +p[0], m = +p[1] - 1 + n, d = +p[2];
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return y + "-" + pad(m + 1) + "-" + pad(Math.min(d, last));
  }
  function localToday(now) { var d = now || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  /* 07 Dec 2026 */
  function fmt(s) { if (!s) return ""; var p = s.split("-"); return p[2] + " " + MON[+p[1] - 1] + " " + p[0]; }
  function fmtMonth(s) { var p = s.split("-"); return MON[+p[1] - 1] + "-" + p[0]; }

  /* ---------- Arthur's own store ---------- */
  function emptyAR() { return { buy: {}, docs: {}, dl: {}, meta: { tomb: {} } }; }
  function cleanAR(o) {
    var out = emptyAR(); o = o && typeof o === "object" ? o : {};
    ["buy", "docs", "dl"].forEach(function (c) { var src = o[c] || {}; Object.keys(src).forEach(function (id) { if (src[id]) out[c][id] = src[id]; }); });
    out.meta.tomb = (o.meta && o.meta.tomb) || {};
    return out;
  }
  /* merge by id, newer `up` wins, deletions (tomb) stick */
  function mergeAR(cur, inc, replace) {
    inc = cleanAR(inc);
    if (replace || !cur) return inc;
    cur = cleanAR(cur);
    var tomb = cur.meta.tomb, n = 0;
    Object.keys(inc.meta.tomb).forEach(function (id) { if (!tomb[id] || inc.meta.tomb[id] > tomb[id]) tomb[id] = inc.meta.tomb[id]; });
    ["buy", "docs", "dl"].forEach(function (c) {
      Object.keys(inc[c]).forEach(function (id) {
        var a = cur[c][id], b = inc[c][id];
        if (tomb[id] && tomb[id] >= (b.up || 0)) { delete cur[c][id]; return; }
        if (!a || (b.up || 0) > (a.up || 0)) { cur[c][id] = b; n++; }
      });
      Object.keys(cur[c]).forEach(function (id) { if (tomb[id] && tomb[id] >= (cur[c][id].up || 0)) delete cur[c][id]; });
    });
    cur._merged = n;
    return cur;
  }

  /* ---------- read every app (storage = {get(key), keys(prefix)}) ---------- */
  function collect(st) {
    var months = {};
    st.keys("gl-att/months/").forEach(function (k) { months[k.slice(14)] = st.get(k) || { o: {}, c: {} }; });
    return {
      wh: st.get("wh.cache.v1") || { items: {}, meetings: {} },
      att: { cfg: st.get("gl-att/att/config") || { people: [], leaves: [] }, months: months },
      pr: st.get("oxa-osl-pr-planner-v1") || null,
      ar: cleanAR(st.get(AR_KEY))
    };
  }

  /* ---------- Work Hub ---------- */
  /* monthly deadline in Work Hub (doc without `once`): same rule as docNext in workhub/index.html */
  function whDocNext(it, today) {
    var ym = today.slice(0, 7), day = it.day || (it.rule === "w1" ? 7 : 18);
    if (it.last === ym) return { due: addMonths(ym + "-" + pad(day), 1), done: true };
    return { due: ym + "-" + pad(day), done: false };
  }
  function whItems(wh, today) {
    var items = (wh && wh.items) || {};
    return Object.keys(items).map(function (id) {
      var i = items[id]; if (!i || !i.t) return null;
      var monthly = i.t === "doc" && !i.once, due = i.due || "", done = !!i.done;
      if (monthly) { var n = whDocNext(i, today); due = n.due; done = n.done; }
      return {
        src: "wh", id: id, kind: i.t, monthly: monthly, text: i.text || "", prop: i.prop || "",
        due: due, done: done, doneAt: i.doneAt || 0, carry: i.carry || 0, ongoing: !!i.og,
        pri: i.mgmt ? "mg" : i.pin ? "imp" : "", link: "../workhub/#" + (due && due > today ? "up" : "today")
      };
    }).filter(Boolean);
  }
  function meetingPoints(wh) {
    var out = [], ms = (wh && wh.meetings) || {};
    Object.keys(ms).forEach(function (id) {
      var m = ms[id] || {};
      (m.items || []).forEach(function (x, ix) { if (x && !x.done) out.push({ src: "meet", id: id + "#" + ix, text: x.x || "", date: m.date || id, title: m.title || "Team briefing", link: "../workhub/#meet" }); });
    });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }

  /* ---------- Attendance ---------- */
  function offOn(att, date, statusFor) {
    if (!statusFor || !att || !att.cfg) return [];
    var out = [];
    (att.cfg.people || []).forEach(function (p) {
      var s = statusFor(p, date, att.cfg, att.months || {});
      if (s.code && s.code !== "P") out.push({ src: "att", id: p.id, name: p.name || "", code: s.code, why: s.why, link: "../attendance/" });
    });
    return out;
  }
  function leaveAhead(att, today, days) {
    if (!att || !att.cfg) return [];
    var end = addDays(today, days), names = {};
    (att.cfg.people || []).forEach(function (p) { names[p.id] = p.name; });
    return (att.cfg.leaves || []).filter(function (l) { var to = l.to || l.from; return l.from && l.from > today && l.from <= end && to >= l.from; })
      .map(function (l) { return { src: "att", id: l.id, name: names[l.pid] || "?", code: l.code || "AL", from: l.from, to: l.to || l.from, link: "../attendance/" }; })
      .sort(function (a, b) { return a.from < b.from ? -1 : 1; });
  }

  /* ---------- PR Check ---------- */
  function num(v) { var n = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(/,/g, "")); return isFinite(n) ? n : null; }
  function prMonth(pr, today) {
    if (!pr) return [];
    var ym = today.slice(0, 7);
    return ["OXA", "OSL"].map(function (res) {
      var over = num((pr.budgetOver || {})[res]), budget = over != null ? over : PR_BUDGET[res];
      var spent = 0;
      (pr.raised || []).forEach(function (r) { if (r && r.res === res && String(r.date).slice(0, 7) === ym) spent += num(r.total) || 0; });
      var m = ((pr.manual || {})[res] || {})[ym];
      if (m != null) { if (typeof m === "object") Object.keys(m).forEach(function (k) { spent += num(m[k]) || 0; }); else spent += num(m) || 0; }
      spent = Math.round(spent * 100) / 100;
      return { src: "pr", id: res, prop: res, spent: spent, budget: budget, pct: budget ? Math.round(spent / budget * 100) : 0, link: "../pr/" };
    });
  }

  /* ---------- Arthur deadlines: {title, prop, date (first due), rec, last (last occurrence done)} ---------- */
  function step(s, rec, k) {
    if (rec === "weekly") return addDays(s, 7 * k);
    if (rec === "monthly") return addMonths(s, k);
    if (rec === "quarterly") return addMonths(s, 3 * k);
    if (rec === "yearly") return addMonths(s, 12 * k);
    return s;
  }
  /* next occurrence not yet done; can be in the past (= overdue). null when a one-off is done. */
  function nextDue(d) {
    if (!d || !d.date) return null;
    var rec = REC[d.rec] ? d.rec : "none";
    if (rec === "none") return d.last ? null : d.date;
    if (!d.last) return d.date;
    for (var k = 0, s = d.date; k < 2000; k++, s = step(d.date, rec, k)) if (s > d.last) return s;
    return null;
  }

  /* ---------- normalised list of everything with a date ---------- */
  function arItems(ar, today) {
    var out = [];
    Object.keys(ar.dl).forEach(function (id) {
      var d = ar.dl[id], due = nextDue(d);
      out.push({ src: "dl", id: id, kind: "deadline", text: d.title || "", prop: d.prop || "", due: due || "", done: !due, rec: d.rec || "none", pri: "", link: "#dl" });
    });
    Object.keys(ar.docs).forEach(function (id) {
      var d = ar.docs[id];
      out.push({ src: "doc", id: id, kind: "document", text: d.doc || "", prop: d.prop || "", forWhom: d.forWhom || "", due: d.due || "", done: d.status === "submitted", doneAt: d.doneAt || 0, pri: "", link: "#lists" });
    });
    return out;
  }
  function purchasing(ar, today) {
    return Object.keys(ar.buy).map(function (id) {
      var b = ar.buy[id], since = b.since || b.requested || today;
      return { src: "buy", id: id, text: b.item || "", qty: b.qty, unit: b.unit || "", prop: b.prop || "", status: b.status || "needed", since: since, age: Math.max(0, diff(today, since)), done: b.status === "received", doneAt: b.doneAt || 0, note: b.note || "", link: "#lists" };
    });
  }

  var PRI_RANK = { mg: 0, imp: 1, "": 2 };
  function byDue(a, b) {
    var p = PRI_RANK[a.pri || ""] - PRI_RANK[b.pri || ""]; if (p) return p;
    if (a.due !== b.due) return !a.due ? 1 : !b.due ? -1 : a.due < b.due ? -1 : 1;
    return 0;
  }
  function openDated(data, today) {
    return whItems(data.wh, today).concat(arItems(data.ar, today)).filter(function (i) { return !i.done; });
  }
  function isOverdue(i, today) { return !i.done && ((i.due && i.due < today) || (i.src === "wh" && !i.ongoing && i.carry > 0)); }
  function isAtRisk(i, today) { return !i.done && !!i.due && i.due > today && diff(i.due, today) <= 2; }

  /* ---------- the morning briefing ---------- */
  /* opts.statusFor = attendance statusFor (browser: global from ../attendance/logic.js) */
  function briefing(data, today, opts) {
    opts = opts || {};
    var open = openDated(data, today), seen = {};
    var take = function (list) { return list.filter(function (i) { var k = i.src + ":" + i.id; if (seen[k]) return false; seen[k] = 1; return true; }).sort(byDue); };
    var overdue = take(open.filter(function (i) { return isOverdue(i, today); }));
    var top = take(open.filter(function (i) { return i.src === "wh" && i.pri && (!i.due || i.due <= addDays(today, 7)); }));
    var dueToday = take(open.filter(function (i) { return i.due === today; }));
    var atRisk = take(open.filter(function (i) { return isAtRisk(i, today); }));
    var week = take(open.filter(function (i) { return i.src !== "wh" || i.kind === "doc" ? i.due && i.due > today && diff(i.due, today) <= 7 : false; }));
    var buy = purchasing(data.ar, today).filter(function (b) { return !b.done && b.age > 3; }).sort(function (a, b) { return b.age - a.age; });
    var budget = prMonth(data.pr, today);
    return {
      today: today,
      overdue: overdue,
      top: top,
      dueToday: dueToday,
      atRisk: atRisk,
      deadlines: week,
      meeting: meetingPoints(data.wh),
      off: offOn(data.att, today, opts.statusFor),
      leave: leaveAhead(data.att, today, 7),
      buy: buy,
      budget: budget,
      budgetWarn: budget.filter(function (b) { return b.pct >= 90; }),
      badge: overdue.length
    };
  }

  /* ---------- weekly review (last 7 days back, next 7 days ahead) ---------- */
  function weekReview(data, today, opts) {
    var from = addDays(today, -6), fromT = toT(from), to = addDays(today, 7);
    var wh = whItems(data.wh, today), ar = arItems(data.ar, today), buy = purchasing(data.ar, today);
    var doneIn = function (i) { return i.done && i.doneAt && i.doneAt >= fromT; };
    return {
      from: from, to: to,
      done: wh.concat(ar, buy).filter(doneIn),
      slipped: wh.concat(ar).filter(function (i) { return isOverdue(i, today); }).sort(byDue),
      waiting: buy.filter(function (b) { return (b.status === "requested" || b.status === "ordered") && b.age > 7; }),
      next: wh.concat(ar).filter(function (i) { return !i.done && i.due && i.due > today && i.due <= to; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }),
      leave: leaveAhead(data.att, today, 7),
      off: offOn(data.att, today, opts && opts.statusFor)
    };
  }

  /* ---------- one search across every app ---------- */
  function search(data, q, today) {
    q = String(q || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (q.length < 2) return [];
    var hit = function (s) { return String(s || "").toLowerCase().indexOf(q) >= 0; };
    var out = [];
    whItems(data.wh, today).forEach(function (i) { if (hit(i.text) || hit(i.prop)) out.push({ app: "Work Hub", text: i.text, sub: (i.done ? "done" : i.due ? fmt(i.due) : "no date") + (i.prop ? " · " + i.prop : ""), link: i.link }); });
    meetingPoints(data.wh).forEach(function (m) { if (hit(m.text)) out.push({ app: "Meeting", text: m.text, sub: fmt(m.date), link: m.link }); });
    ((data.att.cfg && data.att.cfg.people) || []).forEach(function (p) { if (hit(p.name) || hit(p.pos) || hit(p.emp)) out.push({ app: "Attendance", text: p.name, sub: p.pos || "", link: "../attendance/" }); });
    ((data.pr && data.pr.raised) || []).forEach(function (r) {
      var lines = (r.lines || []).filter(function (l) { return hit(l.n); });
      if (hit(r.pr) || lines.length) out.push({ app: "PR Check", text: lines.length ? lines.map(function (l) { return l.n; }).join(", ") : "PR " + r.pr, sub: (r.res || "") + " · " + fmt(String(r.date).slice(0, 10)), link: "../pr/" });
    });
    purchasing(data.ar, today).forEach(function (b) { if (hit(b.text) || hit(b.note)) out.push({ app: "Purchasing", text: b.text, sub: b.status + (b.prop ? " · " + b.prop : ""), link: "#lists" }); });
    arItems(data.ar, today).forEach(function (i) { if (hit(i.text) || hit(i.forWhom)) out.push({ app: i.src === "dl" ? "Deadline" : "Document", text: i.text, sub: i.done ? "done" : fmt(i.due), link: i.link }); });
    return out.slice(0, 60);
  }

  /* ---------- Excel file name: [Property]_[ContentType]_[Period].xlsx ---------- */
  function fileName(prop, type, today) { return (prop === "OXA" || prop === "OSL" ? prop : "OXA-OSL") + "_" + type + "_" + fmtMonth(today) + ".xlsx"; }
  function nextBuyStatus(s) { var i = BUY_FLOW.indexOf(s); return BUY_FLOW[(i + 1) % BUY_FLOW.length]; }

  var api = {
    AR_KEY: AR_KEY, BUY_FLOW: BUY_FLOW, PR_BUDGET: PR_BUDGET,
    pad: pad, addDays: addDays, addMonths: addMonths, diff: diff, localToday: localToday, fmt: fmt, fmtMonth: fmtMonth,
    emptyAR: emptyAR, cleanAR: cleanAR, mergeAR: mergeAR, collect: collect,
    whItems: whItems, meetingPoints: meetingPoints, offOn: offOn, leaveAhead: leaveAhead, prMonth: prMonth,
    nextDue: nextDue, purchasing: purchasing, arItems: arItems, isOverdue: isOverdue, isAtRisk: isAtRisk,
    briefing: briefing, weekReview: weekReview, search: search, fileName: fileName, nextBuyStatus: nextBuyStatus
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else g.Arthur = api;
})(typeof window !== "undefined" ? window : this);
