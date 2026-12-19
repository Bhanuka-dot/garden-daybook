/* Garden Daybook · shared core (v64)
   One place for: on-device storage, file save/pick, backup of Notes, Attendance and PR in one file,
   restore from any older backup file, and the "new version ready" prompt.
   Works on Safari 15 (iPhone 7): no top-level await, no structuredClone. */
(function (g) {
  "use strict";
  var KEYS = {
    notes: "gd.notes.v1",              /* Notes (home page): {notes, tomb, set} */
    wh: "wh.cache.v1",                 /* old Work Hub (removed in v64): read once for the Coming up note */
    attCfg: "gl-att/att/config",       /* Attendance: {people, leaves, rota} */
    attMonth: "gl-att/months/",        /* + YYYY-MM: {o:{pid_DD:code}, c:{DD:true}} */
    prCat: "pr.catalog",               /* PR Planner catalogue (array) */
    prState: "oxa-osl-pr-planner-v1",  /* PR Planner lists, budgets, spend */
    lastBackup: "daybook.lastBackup"
  };
  var WH_KEEP = { task: 1, mail: 1, doc: 1, mtg: 1, nb: 1, req: 1 };
  var warned = false;

  function get(k) { try { var t = localStorage.getItem(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
  function set(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { if (!warned) { warned = true; note("Storage is full. Save a backup file now."); } return false; }
  }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function keys(prefix) { var out = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(prefix) === 0) out.push(k); } } catch (e) {} return out; }
  function note(msg) { try { if (typeof g.toast === "function") g.toast(msg); else console.warn(msg); } catch (e) {} }
  function pad(n) { return String(n).padStart(2, "0"); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  /* ---------- Work Hub data: keep only what v36 shows ---------- */
  function cleanWH(o) {
    o = o || {};
    var out = { items: {}, meetings: {}, briefs: {}, meta: o.meta && typeof o.meta === "object" ? o.meta : {} };
    var items = o.items || {};
    Object.keys(items).forEach(function (id) {
      var v = items[id]; if (!v) return;
      if (v.t === "inbox") { v = Object.assign({}, v, { t: "task", list: "Open" }); }
      if (WH_KEEP[v.t]) out.items[id] = v;
    });
    var cutoff = Date.now() - 45 * 864e5;
    var meetings = o.meetings || {};
    Object.keys(meetings).forEach(function (id) {
      var m = meetings[id]; if (!m) return;
      var open = (m.items || []).some(function (x) { return !x.done; });
      var d = m.date ? new Date(m.date).getTime() : 0;
      if ((m.items || []).length && (open || d >= cutoff)) out.meetings[id] = { date: m.date || id, title: m.title || "Team briefing", items: m.items || [], notes: m.notes || "", ord: m.ord || 0 };
    });
    var briefs = o.briefs || {}, b14 = Date.now() - 14 * 864e5;
    Object.keys(briefs).forEach(function (id) {
      var b = briefs[id]; if (!b || b.kind !== "morning" || !b.date) return;
      if (new Date(b.date).getTime() >= b14) out.briefs[id] = b;
    });
    return out;
  }
  function stamp(v) { return v ? (v.up || v.ts || 0) : 0; }
  function mergeNote(a, b, tomb) {
    var win = stamp(b) > stamp(a) ? b : a, lose = win === a ? b : a, out = Object.assign({}, win);
    [["drafts", "id"], ["points", "x"]].forEach(function (f) {
      var have = {}, list = (win[f[0]] || []).slice();
      list.forEach(function (x) { have[x.id] = 1; have[x[f[1]]] = 1; });
      (lose[f[0]] || []).forEach(function (x) { if (!have[x.id || x[f[1]]] && !have[x[f[1]]] && !tomb[x.id]) list.push(x); });
      if (win[f[0]] || list.length) out[f[0]] = list;
    });
    return out;
  }
  function mergeWH(cur, inc, replace) {
    inc = cleanWH(inc);
    if (replace || !cur) return Object.assign({ at: Date.now() }, inc);
    cur = Object.assign({ items: {}, meetings: {}, briefs: {}, meta: {} }, cur);
    var tomb = (cur.meta && cur.meta.tomb) || {}, n = 0;
    ["items", "meetings", "briefs"].forEach(function (col) {
      var src = inc[col] || {};
      Object.keys(src).forEach(function (id) {
        var a = cur[col][id], b = src[id];
        if (tomb[id] && tomb[id] >= stamp(b)) return;           /* deleted here after that copy was made */
        if (a && a.t === "nb" && b.t === "nb") {                  /* notes: keep drafts and points from both copies */
          var m = mergeNote(a, b, tomb);
          if (JSON.stringify(m) !== JSON.stringify(a)) { cur[col][id] = m; n++; }
        }
        else if (!a || stamp(b) > stamp(a)) { cur[col][id] = b; n++; }
      });
    });
    cur.at = Date.now(); cur._merged = n;
    return cur;
  }

  /* ---------- Attendance ---------- */
  function readAtt() {
    var months = {};
    keys(KEYS.attMonth).forEach(function (k) { months[k.slice(KEYS.attMonth.length)] = get(k) || { o: {}, c: {} }; });
    return { cfg: get(KEYS.attCfg) || { people: [], leaves: [], rota: [] }, months: months };
  }
  function writeAtt(att, replace) {
    var cur = replace ? { cfg: { people: [], leaves: [], rota: [] }, months: {} } : readAtt();
    if (replace) keys(KEYS.attMonth).forEach(del);
    var byId = function (a, b, key) { var m = new Map(); (a || []).forEach(function (x) { m.set(x[key], x); }); (b || []).forEach(function (x) { m.set(x[key], x); }); return Array.from(m.values()); };
    var cfg = {
      people: byId(cur.cfg.people, att.cfg.people, "id"),
      leaves: byId(cur.cfg.leaves, att.cfg.leaves, "id"),
      rota: byId(cur.cfg.rota, att.cfg.rota, "date"),
      plan: byId(cur.cfg.plan, att.cfg.plan, "id")
    };
    var rules = att.cfg.planRules || cur.cfg.planRules; if (rules) cfg.planRules = rules;
    /* people merged into another record (duplicates) stay merged on every device: {oldId: keptId} */
    var merged = Object.assign({}, cur.cfg.merged || {}, att.cfg.merged || {});
    if (Object.keys(merged).length) {
      cfg.merged = merged;
      cfg.people = cfg.people.filter(function (p) { return !merged[p.id]; });
      cfg.leaves.forEach(function (l) { if (merged[l.pid]) l.pid = merged[l.pid]; if (merged[l.rep]) l.rep = merged[l.rep]; });
      cfg.rota.forEach(function (r) { if (merged[r.pid]) r.pid = merged[r.pid]; });
    }
    set(KEYS.attCfg, cfg);
    var yms = Object.keys(att.months || {});
    var remap = function (md) { Object.keys(md.o || {}).forEach(function (k) { var id = k.slice(0, k.lastIndexOf("_")); if (merged[id]) { md.o[merged[id] + k.slice(id.length)] = md.o[k]; delete md.o[k]; } }); return md; };
    Object.keys(cur.months).forEach(function (ym) { if (yms.indexOf(ym) < 0 && Object.keys(merged).length) set(KEYS.attMonth + ym, remap(cur.months[ym])); });
    yms.forEach(function (ym) {
      var md = cur.months[ym] || { o: {}, c: {} }, src = att.months[ym] || {};
      md.o = Object.assign({}, md.o || {}, src.o || {}); md.c = Object.assign({}, md.c || {}, src.c || {});
      set(KEYS.attMonth + ym, remap(md));
    });
    return cfg.people.length + " people, " + yms.length + " months";
  }

  /* ---------- PR Planner ---------- */
  function writePR(pr, replace) {
    var cat = replace ? [] : (get(KEYS.prCat) || []), have = new Map();
    cat.forEach(function (c, i) { have.set(c.n, i); });
    (pr.catalog || []).forEach(function (c) { if (have.has(c.n)) cat[have.get(c.n)] = c; else cat.push(c); });
    set(KEYS.prCat, cat);
    var st = pr.state || {}, cur = replace ? null : get(KEYS.prState);
    if (!cur) { set(KEYS.prState, st); return cat.length + " catalogue items"; }
    ["OXA", "OSL"].forEach(function (r) {
      cur.lines = cur.lines || {}; cur.lines[r] = cur.lines[r] || [];
      ((st.lines || {})[r] || []).forEach(function (l) { if (!cur.lines[r].some(function (x) { return x.n === l.n; })) cur.lines[r].push(l); });
    });
    cur.hist = Object.assign({}, st.hist || {}, cur.hist || {});
    cur.custom = cur.custom || []; (st.custom || []).forEach(function (c) { if (!cur.custom.some(function (x) { return x.n === c.n; })) cur.custom.push(c); });
    cur.raised = cur.raised || []; (st.raised || []).forEach(function (x) { if (x && x.id && !cur.raised.some(function (y) { return y.id === x.id; })) cur.raised.push(x); });
    var fill = function (a, b) { if (!b || typeof b !== "object") return a; a = a && typeof a === "object" ? a : {}; Object.keys(b).forEach(function (k) { if (a[k] == null || a[k] === "") a[k] = b[k]; else if (typeof a[k] === "object" && typeof b[k] === "object") a[k] = fill(a[k], b[k]); }); return a; };
    ["spendBudget", "manual", "map", "budget", "budgetOver"].forEach(function (k) { if (st[k]) cur[k] = fill(cur[k], st[k]); });
    /* PR number table (v64): rows kept from both copies, matched by id */
    ["OXA", "OSL"].forEach(function (r) {
      var src = ((st.prTable || {})[r]) || []; if (!src.length) return;
      cur.prTable = cur.prTable || {}; cur.prTable[r] = cur.prTable[r] || [];
      src.forEach(function (x) { if (x && x.id && !cur.prTable[r].some(function (y) { return y.id === x.id; })) cur.prTable[r].push(x); });
    });
    /* confirmed month totals: the newer one wins */
    ["OXA", "OSL"].forEach(function (r) {
      var src = (st.actual || {})[r] || {};
      Object.keys(src).forEach(function (ym) {
        cur.actual = cur.actual || {}; cur.actual[r] = cur.actual[r] || {};
        var have = cur.actual[r][ym]; if (!have || (src[ym].at || 0) >= (have.at || 0)) cur.actual[r][ym] = src[ym];
      });
    });
    set(KEYS.prState, cur);
    return cat.length + " catalogue items";
  }

  /* ---------- Notes: the newest edit of each note wins, deleted notes stay deleted ---------- */
  function writeNotes(inc, replace) {
    var cur = replace ? null : get(KEYS.notes), n = 0;
    if (!cur || !cur.notes) { set(KEYS.notes, inc); return Object.keys(inc.notes).length + " notes"; }
    cur.tomb = cur.tomb || {};
    /* the same fixed note made on another device (other id, same name and kind): add the lines it doesn't have yet */
    var txt = function (i) { return String(i.x || "").trim().toLowerCase(); };
    Object.keys(inc.notes).forEach(function (id) {
      var b = inc.notes[id]; if (!b || !b.kind || cur.notes[id] || b.del) return;
      var a = null; Object.keys(cur.notes).forEach(function (k) { var x = cur.notes[k]; if (!a && x && !x.del && x.title === b.title && x.kind === b.kind) a = x; });
      if (!a) return;
      if (b.kind === "month") { if (!(a.months || []).some(function (m) { return (m.items || []).some(txt); })) a.months = b.months; }
      else { var have = {}; (a.items || []).forEach(function (i) { have[txt(i)] = 1; }); (b.items || []).forEach(function (i) { if (txt(i) && !have[txt(i)]) { a.items.push(i); have[txt(i)] = 1; } }); }
      a.up = Date.now(); delete inc.notes[id]; n++;
    });
    Object.keys(inc.tomb || {}).forEach(function (id) { var t = inc.tomb[id], a = cur.notes[id]; if (a && (a.up || 0) <= t) delete cur.notes[id]; cur.tomb[id] = Math.max(cur.tomb[id] || 0, t); });
    Object.keys(inc.notes).forEach(function (id) {
      var b = inc.notes[id], a = cur.notes[id]; if (!b || !b.kind) return;
      if (cur.tomb[id] && cur.tomb[id] >= (b.up || 0)) return;
      if (!a || (b.up || 0) > (a.up || 0)) { cur.notes[id] = b; n++; }
    });
    set(KEYS.notes, cur);
    return n + " updated";
  }

  /* ---------- one file for everything ---------- */
  function exportAll() {
    return {
      app: "daybook", v: 3, at: Date.now(),
      notes: get(KEYS.notes) || null,
      attendance: readAtt(),
      pr: { catalog: get(KEYS.prCat) || [], state: get(KEYS.prState) || null }
    };
  }
  /* Accepts the v64 file (Notes, Attendance, PR), older all-apps files, or any older single-app file. */
  function importAny(o, opts) {
    opts = opts || {}; var only = opts.only || null, done = [];
    if (!o || typeof o !== "object") throw new Error("That file is not a Daybook backup");
    var wh = null, att = null, pr = null, nt = null;
    if (o.app === "daybook") { wh = o.workhub; att = o.attendance; pr = o.pr; nt = o.notes; }
    else if (o.app === "attendance" || (o.cfg && o.months)) att = { cfg: o.cfg, months: o.months };
    else if (o.app === "pr" || Array.isArray(o.catalog)) pr = { catalog: o.catalog, state: o.state };
    else if (o.items) wh = o;
    if (!wh && !att && !pr && !nt) throw new Error("That file is not a Daybook backup");
    if (nt && nt.notes && (!only || only === "notes")) done.push("Notes " + writeNotes(nt, opts.replace));
    if (wh && (!only || only === "wh")) { var m = mergeWH(get(KEYS.wh), wh, opts.replace); delete m._merged; set(KEYS.wh, m); done.push("old Work Hub items for Coming up"); }
    if (att && att.cfg && (!only || only === "att")) done.push("Attendance " + writeAtt(att, opts.replace));
    if (pr && (!only || only === "pr")) done.push("PR " + writePR(pr, opts.replace));
    if (!done.length) throw new Error("This file has nothing for this app");
    return done.join(" · ");
  }

  /* ---------- files ---------- */
  function downloadBlob(name, blob) {
    var u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
  }
  function saveFile(name, blob) {
    try {
      var f = new File([blob], name, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && /iPhone|iPad|iPod/.test(navigator.userAgent)) {
        navigator.share({ files: [f] }).catch(function (err) { if (!err || err.name !== "AbortError") downloadBlob(name, blob); });
        return;
      }
    } catch (e) {}
    downloadBlob(name, blob);
  }
  function pickFile(accept) {
    return new Promise(function (res, rej) {
      var i = document.createElement("input"); i.type = "file"; i.accept = accept || ".json,application/json"; i.style.display = "none";
      document.body.appendChild(i);
      i.onchange = function () {
        var f = i.files && i.files[0]; if (!f) { i.remove(); return; }
        var r = new FileReader(); r.onload = function () { i.remove(); res(String(r.result)); }; r.onerror = function () { i.remove(); rej(r.error); }; r.readAsText(f);
      };
      i.click();
    });
  }
  function backupAll() {
    var o = exportAll();
    saveFile("OXA-OSL_DaybookBackup_" + today() + ".json", new Blob([JSON.stringify(o)], { type: "application/json" }));
    set(KEYS.lastBackup, Date.now());
  }
  function restoreFromFile(opts) {
    return pickFile().then(function (txt) {
      var o; try { o = JSON.parse(txt); } catch (e) { throw new Error("That file is not a backup"); }
      return importAny(o, opts);
    });
  }
  function daysSinceBackup() { var t = get(KEYS.lastBackup); return t ? Math.floor((Date.now() - t) / 864e5) : null; }

  /* ---------- keep data safe + offline updates ---------- */
  function persist() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {} }
  function registerSW(path, onUpdate) {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(path).then(function (reg) {
        reg.addEventListener("updatefound", function () {
          var w = reg.installing; if (!w) return;
          w.addEventListener("statechange", function () {
            if (w.state === "installed" && navigator.serviceWorker.controller && onUpdate) onUpdate();
          });
        });
      }).catch(function () {});
    });
  }
  function version() {
    try { return caches.keys().then(function (k) { var v = k.filter(function (x) { return /^daybook-v\d+$/.test(x); }).map(function (x) { return +x.slice(9); }).sort(function (a, b) { return b - a; })[0]; return v ? "v" + v : ""; }); }
    catch (e) { return Promise.resolve(""); }
  }

  g.Daybook = {
    KEYS: KEYS, get: get, set: set, del: del, today: today,
    cleanWH: cleanWH, mergeWH: mergeWH, exportAll: exportAll, importAny: importAny,
    saveFile: saveFile, pickFile: pickFile, backupAll: backupAll, restoreFromFile: restoreFromFile,
    daysSinceBackup: daysSinceBackup, persist: persist, registerSW: registerSW, version: version
  };
})(window);

/* iPhone Safari only shows pressed styles when the page listens for touches */
document.addEventListener("touchstart",function(){},{passive:true});

/* Cards fade up when a screen opens or a tab changes, not on every tick or edit. */

