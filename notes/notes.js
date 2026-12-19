/* Garden Daybook · Notes (the home page)
   A few fixed work notes that each work the way Bhanuka works:
   New tasks sends 10 ticked to Completed works (done / ongoing lines go to Meeting note, OXA or OSL side),
   Team briefing keeps the last 5 ticked, Purchasing runs month by month, Coming up holds what is ahead.
   Data stays on this device (localStorage); the one Daybook backup file holds it with Attendance and PR. */
(function () {
'use strict';
const KEY = Daybook.KEYS.notes;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/* ---------- dates (UTC+5 phone time, 24 h, DD Mon YYYY) ---------- */
const pad = n => String(n).padStart(2, '0');
const MOS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const WDS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const ymOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1);
const ymName = ym => { const p = ym.split('-').map(Number); return MOS[p[1] - 1] + ' ' + p[0]; };
const ymNext = ym => { let p = ym.split('-').map(Number), y = p[0], m = p[1] + 1; if (m > 12) { m = 1; y++; } return y + '-' + pad(m); };
const dmy = d => pad(d.getDate()) + ' ' + MOS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
const hm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
const clock = () => { const d = new Date(); return dmy(d) + ' · ' + hm(d); };
const dayLong = s => { const p = s.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2]); return WDS[d.getDay()].slice(0, 3) + ' · ' + dmy(d); };
const dayShort = s => { const p = s.split('-').map(Number); return pad(p[2]) + ' ' + MOS[p[1] - 1].slice(0, 3); };
function when(ts) {
  if (!ts) return '';
  const d = new Date(ts), t = today(), s = ymd(d);
  if (s === t) return hm(d);
  const n = Math.round((new Date(t) - new Date(s)) / 864e5);
  if (n === 1) return 'Yesterday';
  if (n < 7) return WDS[d.getDay()];
  return dmy(d);
}

/* ---------- icons ---------- */
const I = {
  dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.5l2.7 2.7L16 9.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bul: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="7" r="1.3" fill="currentColor"/><circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="5" cy="17" r="1.3" fill="currentColor"/><path d="M10 7h10M10 12h10M10 17h10"/></svg>',
  text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  sweep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l4 4L19 6"/><path d="M5 20h14"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/></svg>',
  open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9M7.5 13.5L12 9l4.5 4.5M5 5h14"/></svg>',
  bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3M9.5 13.5l2.5-2.5 2.5 2.5"/></svg>'
};
/* note icons (Lucide-style line icons) */
const L = s => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + s + '</svg>';
const NI = {
  users: L('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  todo: L('<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m3 17 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>'),
  checks: L('<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>'),
  layers: L('<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>'),
  cart: L('<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>'),
  file: L('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>'),
  bell: L('<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>'),
  basket: L('<path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/>'),
  listck: L('<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>'),
  brief: L('<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>'),
  user: L('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
  search: L('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
  left: L('<path d="m15 18-6-6 6-6"/>'),
  trash: L('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>'),
  cal: L('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>'
};

/* ---------- data ---------- */
/* note: {id, space:'work'|'personal', title, kind, rule, items[], months[], ord, ts, up, del}
   kind: check · list · free · sites (OXA/OSL headings) · month (Purchasing) · log (Completed works)
   rule: keep5 (Team briefing) · tolog10 (New tasks) */
function seed() {
  const t = Date.now(), d = { notes: {}, tomb: {}, set: { space: 'work', lastBackup: 0, v: 3, coming: 0 } };
  let o = 0;
  const add = (space, title, kind, rule, extra) => { const id = uid() + o; d.notes[id] = Object.assign({ id, space, title, kind, rule: rule || '', items: [], ord: o++, ts: t, up: t }, extra || {}); };
  add('work', 'New tasks', 'check', 'tolog10');
  add('work', 'Team briefing', 'check', 'keep5');
  add('work', 'Completed works', 'log');
  add('work', 'Coming up', 'check');
  add('work', 'Purchasing list', 'month', '', { months: [{ ym: ymOf(new Date()), items: [] }] });
  add('work', 'Meeting note', 'sites');
  add('work', 'My reminder', 'free');
  return d;
}
const secOf = x => /\bosl\b/i.test(x || '') ? 'OSL' : 'OXA';
function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!d || !d.notes) d = seed();
  d.tomb = d.tomb || {};
  d.set = Object.assign({ space: 'work', lastBackup: 0 }, d.set || {});
  const cut = Date.now() - 30 * 864e5;
  Object.values(d.notes).forEach(n => {
    if (n.del && n.del < cut) { d.tomb[n.id] = n.del; delete d.notes[n.id]; return; }
    n.items = n.items || [];
    if (n.kind === 'month' && !(n.months && n.months.length)) n.months = [{ ym: ymOf(new Date()), items: [] }];
  });
  /* v2: New tasks takes Team briefing's place at the top (once) */
  if ((d.set.v || 1) < 2) {
    const all = Object.values(d.notes), tb = all.find(n => n.rule === 'keep5' && !n.del), nt = all.find(n => n.rule === 'tolog10' && !n.del);
    if (tb && nt && tb.space === nt.space && tb.ord < nt.ord) { const o = tb.ord; tb.ord = nt.ord; nt.ord = o; }
    d.set.v = 2;
  }
  /* v3: OXA & OSL folds into Meeting note (OXA / OSL headings); nothing is lost */
  if (d.set.v < 3) {
    const live = Object.values(d.notes).filter(n => !n.del), site = live.find(n => n.kind === 'sites' && !/meeting/i.test(n.title));
    let mt = live.find(n => /meeting/i.test(n.title) && (n.kind === 'list' || n.kind === 'sites'));
    if (!mt && site) { site.title = 'Meeting note'; mt = site; }
    if (mt) {
      if (mt.kind !== 'sites') { mt.kind = 'sites'; mt.items.forEach(i => { i.sec = secOf(i.x); }); }
      if (site && site !== mt) { mt.items = mt.items.concat(site.items.map(i => Object.assign({}, i, { sec: i.sec || 'OXA' }))); site.del = Date.now(); }
      mt.up = Date.now();
    }
    d.set.v = 3;
  }
  return d;
}
/* Work Hub's "Coming up" card comes over as the Coming up note (Work Hub data stays on the device, unused) */
function comingImport(d) {
  const wh = Daybook.get(Daybook.KEYS.wh); if (!wh || !wh.items) return 0;
  const live = Object.values(d.notes).filter(n => !n.del);
  let n = live.find(x => /coming up/i.test(x.title) && x.kind === 'check');
  if (!n) { const t = Date.now(); n = { id: uid(), space: 'work', title: 'Coming up', kind: 'check', rule: '', items: [], ord: 3, ts: t, up: t }; d.notes[n.id] = n; }
  const t = today(), have = new Set(n.items.map(i => (i.x || '').trim().toLowerCase()));
  const all = Object.keys(wh.items).map(k => wh.items[k]).filter(i => i && (i.text || '').trim() && !i.del);
  const rows = [];
  all.forEach(i => {
    const x = i.text.trim().replace(/\s+/g, ' ');
    if (i.t === 'doc' && !i.once) rows.push(['9999', 'Monthly · ' + x]);
    else if (!i.done && (i.t === 'mail' || i.t === 'doc') && !(i.due && i.due > t)) rows.push(['0000', (i.t === 'mail' ? 'Mail · ' : 'Doc · ') + x]);
    else if (!i.done && ['task', 'mail', 'doc', 'mtg'].includes(i.t) && i.due && i.due > t) rows.push([i.due, dayShort(i.due) + ' · ' + x]);
  });
  rows.sort((a, b) => a[0].localeCompare(b[0]));
  let c = 0;
  rows.forEach(r => { if (!have.has(r[1].toLowerCase())) { n.items.push({ id: uid(), x: r[1], done: false }); have.add(r[1].toLowerCase()); c++; } });
  if (c) n.up = Date.now();
  return c;
}
let D = load();
if (!D.set.coming) { D.set.coming = Date.now(); comingImport(D); try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
let saveT = null;
function flush() { clearTimeout(saveT); saveT = null; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { toast('Phone storage is full. Save a backup now.'); } }
function save() { clearTimeout(saveT); saveT = setTimeout(flush, 200); }
window.addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
const touch = n => { n.up = Date.now(); save(); };
const snap = () => JSON.stringify(D);
const restoreSnap = s => { D = JSON.parse(s); flush(); render(); };
const notesIn = sp => Object.values(D.notes).filter(n => n.space === sp && !n.del).sort((a, b) => a.ord - b.ord);
const cur = n => n.kind === 'month' ? n.months[0].items : n.items;
function findItem(n, id) { const a = cur(n); const i = a.findIndex(x => x.id === id); return i < 0 ? null : { arr: a, i, it: a[i] }; }
function logNote(space) {
  let n = notesIn(space).find(x => x.kind === 'log');
  if (!n) { const t = Date.now(); n = { id: uid(), space, title: 'Completed works', kind: 'log', rule: '', items: [], ord: t, ts: t, up: t }; D.notes[n.id] = n; }
  return n;
}
const itemKind = (n, it) => n.kind === 'free' ? (it.k || 'text') : (n.kind === 'check' || n.kind === 'month') ? 'check' : 'bullet';
function noteText(n) {
  const all = n.kind === 'month' ? n.months.flatMap(m => m.items) : n.items;
  return (n.title + '\n' + all.map(i => i.x).join('\n')).toLowerCase();
}
/* how each note looks: icon, colour, size */
function look(n) {
  if (n.rule === 'keep5') return ['users', 'red'];
  if (n.rule === 'tolog10') return ['todo', 'blue'];
  if (n.kind === 'log') return ['checks', ''];
  if (n.kind === 'sites') return /meeting/i.test(n.title) ? ['file', ''] : ['layers', 'gold'];
  if (n.kind === 'month') return ['cart', ''];
  if (n.kind === 'list') return ['file', ''];
  if (n.kind === 'free') return ['bell', 'blue'];
  if (/coming up/i.test(n.title)) return ['cal', 'gold'];
  return /shop/i.test(n.title) ? ['basket', ''] : ['listck', 'blue'];
}
const icon = (n, cls) => { const l = look(n); return '<span class="ic ' + l[1] + (cls ? ' ' + cls : '') + '">' + NI[l[0]] + '</span>'; };
const isWide = n => n.rule === 'tolog10' || n.kind === 'free';
function openCount(n) {
  if (n.kind === 'log') return 0;
  const a = cur(n).filter(i => (i.x || '').trim());
  if (n.kind === 'check' || n.kind === 'month') return a.filter(i => !i.done).length;
  if (n.kind === 'free') return a.filter(i => !(i.k === 'check' && i.done)).length;
  return a.length;
}
const subText = n => n.kind === 'log' ? n.items.length + ' done' : openCount(n) + ' open';

/* New tasks: a line saying "done" or "ongoing" belongs in Meeting note */
const DO_RE = /\b(done|ongoing)\b/i;
let lastSec = '';
const status = x => /\bdone\b/i.test(x || '') ? 'Done' : /\bongoing\b/i.test(x || '') ? 'Ongoing' : '';
const meetingNote = sp => notesIn(sp).find(x => /meeting/i.test(x.title) && (x.kind === 'sites' || x.kind === 'list'));
function routeDone(n, it) {
  if (n.rule !== 'tolog10' || it.done || !DO_RE.test(it.x || '')) return null;
  const m = meetingNote(n.space), i = n.items.indexOf(it); if (!m || i < 0) return null;
  n.items.splice(i, 1);
  for (let k = m.items.length - 1; k >= 0 && !(m.items[k].x || '').trim(); k--) m.items.splice(k, 1);
  const ni = { id: uid(), x: it.x.trim() }; if (m.kind === 'sites') ni.sec = secOf(ni.x);
  m.items.push(ni); touch(m); touch(n); lastSec = ni.sec || '';
  return m;
}
function sendDone(n, id) {
  const f = findItem(n, id); if (!f) return false;
  const before = snap();
  if (!routeDone(n, f.it)) return false;
  toast('Sent to Meeting note' + (lastSec ? ' · ' + lastSec : ''), 'Undo', () => restoreSnap(before));
  return true;
}

/* drop empty lines when leaving a note */
function tidy(n) {
  if (!n) return;
  const before = JSON.stringify(cur(n));
  const keep = cur(n).filter(i => (i.x || '').trim());
  if (n.kind === 'month') n.months[0].items = keep; else n.items = keep;
  if (JSON.stringify(keep) !== before) save();
  if (n.rule === 'tolog10') {
    const b = snap(); let c = 0;
    n.items.filter(i => !i.done && DO_RE.test(i.x || '')).forEach(i => { if (routeDone(n, i)) c++; });
    if (c) toast(c + ' sent to Meeting note', 'Undo', () => restoreSnap(b));
  }
}

/* ---------- rules ---------- */
function tick(n, id) {
  const f = findItem(n, id); if (!f) return;
  const before = snap(), it = f.it;
  it.done = !it.done; it.at = it.done ? Date.now() : 0;
  if (n.rule === 'keep5') {
    const t = n.items.filter(i => i.done).sort((a, b) => b.at - a.at);
    if (t.length > 5) { const drop = new Set(t.slice(5).map(i => i.id)); n.items = n.items.filter(i => !drop.has(i.id)); }
  }
  if (n.rule === 'tolog10' && it.done) {
    const t = n.items.filter(i => i.done && (i.x || '').trim());
    if (t.length >= 10) {
      const log = logNote(n.space);
      t.sort((a, b) => a.at - b.at).forEach(i => log.items.push({ id: uid(), x: i.x, d: ymd(new Date(i.at)) }));
      const ids = new Set(t.map(i => i.id));
      n.items = n.items.filter(i => !ids.has(i.id));
      touch(log);
      toast('10 done tasks moved to Completed works', 'Undo', () => restoreSnap(before));
    }
  }
  touch(n);
  renderBody(n);
}
function closeMonth(n) {
  tidy(n);
  const before = snap(), m = n.months[0];
  const carry = m.items.filter(i => !i.done).map(i => ({ id: uid(), x: i.x, done: false }));
  n.months.unshift({ ym: ymNext(m.ym), items: carry });
  touch(n); closeSheet(); renderBody(n); scrollTo(0, 0);
  toast(ymName(m.ym) + ' closed · ' + carry.length + ' carried over', 'Undo', () => restoreSnap(before));
}

/* ---------- toast + sheet ---------- */
let toastT = null;
function toast(msg, label, fn) {
  const t = $('#toast');
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (label ? '<button type="button">' + esc(label) + '</button>' : '');
  if (label) t.querySelector('button').onclick = () => { t.classList.remove('on'); fn(); };
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), label ? 5000 : 2600);
}
function openSheet(html, focusSel) {
  const s = $('#sheet'); s.innerHTML = '<div class="grab"></div>' + html;
  $('#scrim').classList.add('on'); s.classList.add('on'); s.scrollTop = 0;
  if (focusSel) setTimeout(() => { const f = $(focusSel, s); if (f) f.focus(); }, 80);
}
function closeSheet() { $('#scrim').classList.remove('on'); $('#sheet').classList.remove('on'); }
$('#scrim').addEventListener('click', closeSheet);

/* ---------- routing ---------- */
const route = () => { const p = (location.hash.slice(1) || '/').split('/').filter(Boolean); return { v: p[0] || 'home', id: decodeURIComponent(p[1] || '') }; };
const go = h => { if (location.hash !== h) location.hash = h; else render(); };
let openId = null, Q = '', lastFocus = null, FLT = 'all';
function render() {
  const r = route(), want = r.v === 'n' ? r.id : null;
  if (openId && openId !== want) { tidy(D.notes[openId]); openId = null; }
  const n = want && D.notes[want];
  if (n && !n.del) { if (openId !== n.id) FLT = 'all'; openId = n.id; renderNote(n); renderBar('n', n); }
  else if (r.v === 's') { renderSearch(); renderBar('s'); }
  else { renderHome(); renderBar('home'); }
}
/* bottom: Daybook's app dock (shared/bento.js) + the keyboard bar while typing in a note */
function renderBar(view, n) {
  $('#bar').innerHTML = (view === 'n' ? '<div class="tb">' + (n.kind === 'free' ? '<button data-tb="check" aria-label="Tick item">' + I.check + '</button><button data-tb="bullet" aria-label="Point">' + I.bul + '</button><button data-tb="text" aria-label="Text">' + I.text + '</button>' : '') + '<button class="done" data-tb="done">Done</button></div>' : '');
}
window.addEventListener('hashchange', () => { if (/^#add=/.test(location.hash)) return handleAdd(); closeSheet(); render(); scrollTo(0, 0); });

/* ---------- home ---------- */
function foot(n) {
  if (n.kind === 'check') { const o = n.items.filter(i => !i.done && i.x).length; return o ? o + ' open' : 'All done'; }
  if (n.kind === 'month') { const a = n.months[0].items.filter(i => i.x), d = a.filter(i => i.done).length; return d + ' of ' + a.length + ' bought'; }
  if (n.kind === 'log') { const d = n.items.map(i => i.d).sort().pop(); return d ? 'Last · ' + dayShort(d) : 'Empty'; }
  const c = n.items.filter(i => i.x).length; return c ? c + ' point' + (c === 1 ? '' : 's') + ' · ' + when(n.up) : 'Empty';
}
function prevRows(n) {
  let rows;
  if (n.kind === 'check') rows = n.items.filter(i => !i.done && i.x).concat(n.items.filter(i => i.done && i.x).sort((a, b) => b.at - a.at)).map(i => [i.done ? 'on' : '', i.x]);
  else if (n.kind === 'month') rows = n.months[0].items.filter(i => i.x).map(i => [i.done ? 'on' : '', i.x]);
  else if (n.kind === 'sites') rows = n.items.filter(i => i.x).map(i => ['d', i.sec + ' · ' + i.x]);
  else if (n.kind === 'log') rows = n.items.filter(i => i.x).slice().reverse().map(i => ['on', i.x]);
  else rows = n.items.filter(i => i.x).map(i => { const k = itemKind(n, i); return [k === 'check' ? (i.done ? 'on' : '') : 'd', i.x]; });
  rows = rows.slice(0, 3);
  if (!rows.length) return '<span class="pe">Nothing here yet</span>';
  return rows.map(r => '<span class="pr' + (r[0] === 'on' ? ' dn' : '') + '"><i class="' + r[0] + '"></i><span>' + esc(r[1]) + '</span></span>').join('');
}
function homeHead(title, sub, view) {
  return '<header class="hd"><div><p class="wd" id="wd">' + WDS[new Date().getDay()].toUpperCase() + '</p><h1 class="big">' + esc(title) + '</h1><p class="sub"><span id="clock">' + clock() + '</span>' + (sub ? ' · ' + sub : '') + '</p></div>' +
    '<button class="badge" data-act="homemenu" aria-label="Backup and settings">D</button></header>' +
    '<div class="seg" role="tablist" aria-label="Notes or search">' + [['home', 'Notes'], ['s', 'Search']].map(x => '<button role="tab" aria-selected="' + (view === x[0]) + '" class="' + (view === x[0] ? 'on' : '') + '" data-act="tab" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
}
function renderHome() {
  const all = notesIn('work');
  const fri = new Date().getDay() === 5, since = Daybook.daysSinceBackup();
  const nudge = (fri && (since == null || since >= 5)) || (since == null && Object.values(D.notes).some(n => cur(n).length)) || since >= 10;
  const total = all.reduce((s, n) => s + openCount(n), 0);
  $('#app').innerHTML = homeHead('Notes', total + ' open', 'home') +
    (nudge ? '<div class="hint"><span class="sp"><b>' + (fri ? 'Friday backup' : 'Backup') + '</b> · ' + (since == null ? 'never saved' : 'last ' + since + ' days ago') + '</span><button class="pill" data-act="backup">Save</button></div>' : '') +
    '<div class="gal">' + all.map((n, k) => {
      const c = openCount(n), w = isWide(n);
      return '<div class="cw' + (w ? ' w' : '') + '" data-lp="note" data-id="' + n.id + '" style="animation-delay:' + (k * 40) + 'ms"><button class="card" data-go="#/n/' + n.id + '">' +
        '<span class="ctop">' + icon(n) + (c ? '<span class="cnt">' + c + '</span>' : '') + '</span>' +
        '<span class="ct">' + esc(n.title || 'Untitled') + '</span>' +
        '<span class="pv">' + prevRows(n) + '</span></button></div>';
    }).join('') +
    '<div class="cw nw"><button class="card new" data-act="newnote"><span>' + I.plus + 'New note</span></button></div></div>';
}

/* ---------- search ---------- */
function renderSearch() {
  $('#app').innerHTML = homeHead('Search', '', 's') +
    '<label class="sbox">' + NI.search + '<input id="q" type="search" placeholder="Notes and items" autocomplete="off" enterkeyhint="search" value="' + esc(Q) + '"><button class="x" data-act="clearq" aria-label="Clear"' + (Q ? '' : ' hidden') + '>' + I.x + '</button></label><div id="sres"></div>';
  $('#q').addEventListener('input', e => { Q = e.target.value; $('#app .sbox .x').hidden = !Q; searchRes(); });
  searchRes();
}
function searchRes() {
  const q = Q.trim().toLowerCase(), live = notesIn('work');
  let h;
  if (!q) {
    h = '<div class="lst">' + live.map(n => { const c = openCount(n); return '<button class="lr" data-go="#/n/' + n.id + '">' + icon(n) + '<span class="lt"><b>' + esc(n.title || 'Untitled') + '</b><small>' + esc(foot(n)) + '</small></span>' + (c ? '<span class="lc">' + c + ' open</span>' : '') + '</button>'; }).join('') + '</div>';
  } else {
    const res = [];
    live.forEach(n => {
      const tm = (n.title || '').toLowerCase().includes(q), all = n.kind === 'month' ? n.months.flatMap(m => m.items) : n.items;
      all.forEach(i => { if (i.x && (tm || i.x.toLowerCase().includes(q))) res.push([n, i]); });
    });
    const dn = r => r[0].kind === 'log' || !!r[1].done;
    res.sort((a, b) => dn(a) - dn(b));
    h = res.length ? '<div class="lst">' + res.slice(0, 40).map(r => {
      const n = r[0], i = r[1], k = n.kind === 'log' ? 'check' : itemKind(n, i), d = dn(r);
      return '<button class="lr" data-go="#/n/' + n.id + '"><span class="tk' + (k === 'check' ? (d ? ' on' : '') : ' d') + '"></span><span class="lt"><span class="' + (d && k === 'check' ? 'dn' : '') + '">' + esc(i.x) + '</span><small>' + esc(n.title) + '</small></span></button>';
    }).join('') + '</div>' : '<p class="empty">No matches for “' + esc(Q.trim()) + '”.</p>';
  }
  $('#sres').innerHTML = h;
}

/* ---------- note page ---------- */
function row(n, it, ro) {
  const k = itemKind(n, it), ph = n.kind === 'check' || n.kind === 'month' ? 'Item' : 'Write here';
  const lead = k === 'check' ? '<button class="tick' + (it.done ? ' on' : '') + '" data-act="tick" aria-label="' + (it.done ? 'Untick' : 'Tick') + '"' + (ro ? ' disabled' : '') + '></button>' : k === 'bullet' ? '<span class="dot"></span>' : '';
  const s = !ro && (n.kind === 'list' || n.kind === 'check' || n.kind === 'sites') ? status(it.x) : '';
  return '<div class="it ' + k + (it.done && k === 'check' ? ' done' : '') + '" data-id="' + it.id + '">' + lead + '<textarea rows="1" data-f="x" placeholder="' + ph + '" enterkeyhint="next"' + (ro ? ' readonly' : '') + '>' + esc(it.x) + '</textarea>' +
    (s ? '<span class="st' + (s === 'Done' ? '' : ' o') + '"><i></i>' + s + '</span>' : '') +
    (ro ? '' : '<button class="del" data-act="delitem" aria-label="Delete item">' + NI.trash + '</button>') + '</div>';
}
const addRow = (label, sec) => '<button class="addr" data-act="additem"' + (sec ? ' data-sec="' + sec + '"' : '') + '>' + I.plus + esc(label || 'Add item') + '</button>';
const chips = () => '<div class="chips">' + [['all', 'All'], ['open', 'Open'], ['done', 'Done']].map(c => '<button class="' + (FLT === c[0] ? 'on' : '') + '" data-act="flt" data-v="' + c[0] + '">' + c[1] + '</button>').join('') + '</div>';
function bodyHtml(n) {
  let h = '';
  if (n.kind === 'check') {
    const open = n.items.filter(i => !i.done), done = n.items.filter(i => i.done).sort((a, b) => b.at - a.at);
    h += chips();
    if (FLT !== 'done') h += '<div class="pn">' + open.map(i => row(n, i)).join('') + addRow() + '</div>';
    if (FLT !== 'open' && done.length) {
      h += '<div class="lbl"><span>Ticked</span></div><div class="pn">' + done.map(i => row(n, i)).join('') + '</div>';
    }
    if (FLT === 'done' && !done.length) h += '<p class="empty sm">Nothing ticked yet.</p>';
  } else if (n.kind === 'month') {
    const m = n.months[0], a = m.items.filter(i => i.x), dn = a.filter(i => i.done).length;
    const show = m.items.filter(i => FLT === 'all' || (FLT === 'done' ? i.done : !i.done));
    h += chips();
    h += '<div class="lbl"><b>' + esc(ymName(m.ym)) + '</b><span>' + dn + ' of ' + a.length + ' bought</span></div>';
    h += '<div class="pn">' + show.map(i => row(n, i)).join('') + (FLT === 'done' ? '' : addRow()) + '</div>';
    h += '<button class="wide" data-act="monthdone">' + I.arrow + 'Done · start ' + esc(MOS[+ymNext(m.ym).slice(5) - 1]) + '</button>';
    h += '<p class="note">Not-ticked items move to next month. This month stays below as a record.</p>';
    if (n.months.length > 1) {
      h += '<div class="lbl"><span>Past months</span></div>' + n.months.slice(1).map(p => {
        const pa = p.items.filter(i => i.x), pd = pa.filter(i => i.done).length;
        return '<details class="pm"><summary>' + I.chev + esc(ymName(p.ym)) + '<span>' + pd + ' of ' + pa.length + ' bought</span></summary>' +
          pa.map(i => '<div class="it check' + (i.done ? ' done' : '') + '"><span class="tick' + (i.done ? ' on' : '') + '"></span><span style="flex:1;' + (i.done ? 'color:var(--t3)' : '') + '">' + esc(i.x) + '</span></div>').join('') + '</details>';
      }).join('');
    }
  } else if (n.kind === 'sites') {
    ['OXA', 'OSL'].forEach(s => { h += '<div class="lbl"><b>' + s + '</b></div><div class="pn">' + n.items.filter(i => i.sec === s).map(i => row(n, i)).join('') + addRow('Add point', s) + '</div>'; });
  } else if (n.kind === 'log') {
    const by = {}; n.items.forEach(i => { (by[i.d] = by[i.d] || []).push(i); });
    const days = Object.keys(by).sort().reverse();
    h += days.length ? days.map(d => '<div class="lbl"><b>' + dayLong(d) + '</b><span>' + by[d].length + '</span></div><div class="pn">' + by[d].map(i => row(n, i)).join('') + '</div>').join('')
      : '<p class="empty">Done tasks arrive here from New tasks, 10 at a time, grouped by date.</p>';
  } else {
    h += '<div class="pn">' + n.items.map(i => row(n, i)).join('') + addRow(n.kind === 'list' ? 'Add point' : 'Add line') + '</div>';
    if (n.kind === 'free') h += '<p class="note">Use the bar above the keyboard to switch a line between tick, point and text.</p>';
  }
  return h;
}
function renderNote(n) {
  $('#app').innerHTML =
    '<header class="nhd"><button class="back" data-act="back">' + NI.left + '<span>Notes</span></button><div class="sp"></div><button class="circ" data-act="notemenu" aria-label="More">' + I.dots + '</button></header>' +
    '<div class="ntop">' + icon(n, 'lg') + '<div class="nt"><textarea id="ttl" class="ttl" rows="1" data-f="title" placeholder="Title" enterkeyhint="next">' + esc(n.title) + '</textarea>' +
    '<p class="when" id="nsub">' + esc(subText(n)) + '</p></div></div>' +
    '<div id="body">' + bodyHtml(n) + '</div>';
  fitAll();
}
function renderBody(n) { const b = $('#body'); if (!b) return; b.innerHTML = bodyHtml(n); const s = $('#nsub'); if (s) s.textContent = subText(n); fitAll(); }
function fit(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
function fitAll() { $$('#app textarea').forEach(fit); requestAnimationFrame(() => $$('#app textarea').forEach(fit)); }
function focusItem(id, pos) {
  const t = $('#body [data-id="' + id + '"] textarea'); if (!t) return;
  t.focus(); const p = pos == null ? t.value.length : pos; try { t.setSelectionRange(p, p); } catch (e) {}
  const r = t.getBoundingClientRect(); if (r.bottom > innerHeight - 120 || r.top < 80) t.scrollIntoView({ block: 'center' });
}
function newItem(n, after, sec) {
  const a = cur(n), it = { id: uid(), x: '' };
  if (n.kind === 'sites') it.sec = sec || (after && after.sec) || 'OXA';
  if (n.kind === 'free') it.k = after && after.k ? after.k : 'text';
  if (n.kind === 'log') it.d = after && after.d ? after.d : today();
  if (n.kind === 'check' || n.kind === 'month' || (n.kind === 'free' && it.k === 'check')) it.done = false;
  if (after && !(after.done && n.kind === 'check')) a.splice(a.indexOf(after) + 1, 0, it); else a.push(it);
  return it;
}

/* typing */
document.addEventListener('input', e => {
  const t = e.target; if (t.tagName !== 'TEXTAREA' || !t.closest('#app')) return;
  const n = D.notes[openId]; if (!n) return;
  if (t.id === 'ttl') n.title = t.value.replace(/\n/g, ' ');
  else { const w = t.closest('[data-id]'), f = w && findItem(n, w.dataset.id); if (f) f.it.x = t.value; }
  fit(t); touch(n);
});
document.addEventListener('keydown', e => {
  const t = e.target; if (t.tagName !== 'TEXTAREA' || !t.closest('#app')) return;
  const n = D.notes[openId]; if (!n) return;
  if (t.id === 'ttl') {
    if (e.key === 'Enter') { e.preventDefault(); const first = $('#body textarea:not([readonly])'); if (first) first.focus(); else { const it = newItem(n, null); touch(n); renderBody(n); focusItem(it.id, 0); } }
    return;
  }
  const w = t.closest('[data-id]'), f = w && findItem(n, w.dataset.id); if (!f) return;
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    const s = t.selectionStart, en = t.selectionEnd, v = f.it.x || '';
    f.it.x = v.slice(0, s);
    const it = newItem(n, f.it); it.x = v.slice(en);
    sendDone(n, f.it.id);
    touch(n); renderBody(n); focusItem(it.id, 0);
  } else if (e.key === 'Backspace' && t.selectionStart === 0 && t.selectionEnd === 0 && !(f.it.x || '')) {
    e.preventDefault();
    const all = $$('#body textarea:not([readonly])'), idx = all.indexOf(t), prev = all[idx - 1];
    f.arr.splice(f.i, 1); touch(n);
    const pid = prev && prev.closest('[data-id]') && prev.closest('[data-id]').dataset.id;
    renderBody(n); if (pid) focusItem(pid);
  }
});
/* keyboard bar shows only while typing */
let kbT = null;
document.addEventListener('focusin', e => {
  if (e.target.matches && e.target.matches('#app textarea')) { clearTimeout(kbT); document.body.classList.add('kb'); const w = e.target.closest('[data-id]'); lastFocus = w ? w.dataset.id : null; markTb(); }
});
/* New tasks: leaving a "done / ongoing" line sends it to Meeting note */
document.addEventListener('focusout', e => {
  const t = e.target, n = D.notes[openId];
  if (!n || n.rule !== 'tolog10' || !t.matches || !t.matches('#body textarea')) return;
  const w = t.closest('[data-id]'); if (!w) return;
  const id = w.dataset.id;
  setTimeout(() => {
    if (D.notes[openId] !== n) return;
    const a = document.activeElement, keep = a && a.matches && a.matches('#body textarea') && a.closest('[data-id]') ? a.closest('[data-id]').dataset.id : null;
    if (keep === id) return;
    if (sendDone(n, id)) { renderBody(n); if (keep) focusItem(keep); }
  }, 0);
});
document.addEventListener('focusout', () => { clearTimeout(kbT); kbT = setTimeout(() => { if (!(document.activeElement && document.activeElement.matches('#app textarea'))) document.body.classList.remove('kb'); }, 180); });
function markTb() {
  const n = D.notes[openId]; if (!n || n.kind !== 'free') return;
  const f = lastFocus && findItem(n, lastFocus), k = f ? (f.it.k || 'text') : '';
  $$('#bar [data-tb]').forEach(b => b.classList.toggle('on', b.dataset.tb === k));
}
function vv() { const v = window.visualViewport; if (!v) return; const off = Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)); document.documentElement.style.setProperty('--kb', off + 'px'); }
if (window.visualViewport) { visualViewport.addEventListener('resize', vv); visualViewport.addEventListener('scroll', vv); }
$('#bar').addEventListener('pointerdown', e => { if (e.target.closest('[data-tb]')) e.preventDefault(); });
$('#bar').addEventListener('click', e => {
  const b = e.target.closest('[data-tb]'); if (!b) return;
  const n = D.notes[openId], op = b.dataset.tb;
  if (op === 'done') { if (document.activeElement) document.activeElement.blur(); return; }
  if (!n) return;
  const f = lastFocus && findItem(n, lastFocus); if (!f) return;
  const t = $('#body [data-id="' + f.it.id + '"] textarea'), pos = t ? t.selectionStart : null;
  f.it.k = (f.it.k || 'text') === op ? 'text' : op;
  if (f.it.k !== 'check') { delete f.it.done; delete f.it.at; } else f.it.done = !!f.it.done;
  touch(n); renderBody(n); focusItem(f.it.id, pos); markTb();
});

/* ---------- quick add ---------- */
function quickSheet(text) {
  const list = notesIn('work').filter(n => n.kind !== 'log');
  openSheet('<h3>Where do you want to add?</h3><textarea id="qa" class="field" placeholder="One item per line">' + esc(text || '') + '</textarea>' +
    '<p>Tap a note to add</p><div class="grp">' +
    list.map(n => n.kind === 'sites'
      ? '<div class="act split"><span>' + esc(n.title) + '</span><button data-act="qto" data-id="' + n.id + '" data-sec="OXA">OXA</button><button data-act="qto" data-id="' + n.id + '" data-sec="OSL">OSL</button></div>'
      : '<button class="act" data-act="qto" data-id="' + n.id + '">' + esc(n.title || 'Untitled') + '<small>' + esc(foot(n)) + '</small></button>').join('') + '</div>', '#qa');
}
function addLines(n, lines, sec) {
  const a = cur(n);
  for (let i = a.length - 1; i >= 0 && !(a[i].x || '').trim(); i--) a.splice(i, 1);
  let sent = 0;
  lines.forEach(x => {
    const it = { id: uid(), x }; if (n.kind === 'sites') it.sec = sec || secOf(x); if (n.kind === 'free') it.k = 'text'; if (n.kind === 'check' || n.kind === 'month') it.done = false;
    a.push(it); if (routeDone(n, it)) sent++;
  });
  touch(n);
  return sent;
}
/* toast text after adding lines */
function addedMsg(n, count, sent, sec) {
  if (sent && sent === count) return (sent === 1 ? 'Sent' : 'Sent ' + sent) + ' to Meeting note';
  return 'Added ' + (count - sent) + ' to ' + n.title + (sec ? ' · ' + sec : '') + (sent ? ' · ' + sent + ' to Meeting note' : '');
}
const splitLines = s => String(s || '').split(/\n+/).map(x => x.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
/* iPhone Shortcut: …/#add=Check pool pots&to=team   (to = any word of a note title, or oxa / osl) */
function handleAdd() {
  const p = new URLSearchParams(location.hash.slice(1)), lines = splitLines(p.get('add')), to = (p.get('to') || '').trim().toLowerCase();
  history.replaceState(null, '', location.pathname + location.search + '#/');
  render();
  if (!lines.length) return;
  let n = null, sec = '';
  if (to === 'oxa' || to === 'osl') { n = Object.values(D.notes).find(x => !x.del && x.kind === 'sites'); sec = to.toUpperCase(); }
  else if (to) {
    const live = Object.values(D.notes).filter(x => !x.del && x.kind !== 'log');
    n = live.find(x => x.title.toLowerCase().includes(to));
  }
  if (!n) return quickSheet(lines.join('\n'));
  const sent = addLines(n, lines, sec); render();
  toast(addedMsg(n, lines.length, sent, sec), 'Open', () => go('#/n/' + n.id));
}

/* ---------- backup: one Daybook file holds Notes, Attendance and PR ---------- */
function backupAll() { flush(); closeSheet(); Daybook.backupAll(); toast('Backup saved · all apps'); setTimeout(render, 300); }
function restore() {
  closeSheet(); flush();
  Daybook.restoreFromFile().then(msg => { D = load(); comingImport(D); flush(); render(); toast('Restored · ' + msg); }).catch(err => toast(err.message || 'Could not read that file'));
}

/* ---------- menus ---------- */
function homeMenu() {
  const gone = Object.values(D.notes).filter(n => n.del).length, d = Daybook.daysSinceBackup();
  const since = d == null ? 'never' : d === 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago';
  openSheet('<h3>Backup and settings</h3><p>Everything lives on this device and works offline. One file holds Notes, Attendance and PR. Save it every Friday (Files or iCloud Drive). Last backup: ' + esc(since) + '.</p>' +
    '<div class="grp"><button class="act" data-act="backup">' + I.save + 'Save backup file</button><button class="act" data-act="restore">' + I.open + 'Restore from file</button>' +
    (gone ? '<button class="act" data-act="trash">' + I.bin + 'Recently deleted<small>' + gone + '</small></button>' : '') + '</div>' +
    '<p id="ver">Garden Daybook · works offline</p>');
  Daybook.version().then(v => { const e = $('#ver'); if (e && v) e.textContent = 'Garden Daybook ' + v + ' · works offline'; });
}
function trashMenu() {
  const list = Object.values(D.notes).filter(n => n.del).sort((a, b) => b.del - a.del);
  if (!list.length) return closeSheet();
  openSheet('<h3>Recently deleted</h3><p>Removed for good after 30 days.</p><div class="grp">' +
    list.map(n => '<button class="act" data-act="undel" data-id="' + n.id + '">' + esc(n.title || 'Untitled') + '<small>Restore</small></button>').join('') + '</div>');
}
function cardMenu(n) {
  openSheet('<h3>' + esc(n.title || 'Untitled') + '</h3><div class="grp">' +
    '<button class="act" data-act="rename" data-id="' + n.id + '">' + I.edit + 'Rename</button>' +
    '<button class="act" data-act="mvord" data-id="' + n.id + '" data-v="-1">' + I.up + 'Move earlier</button>' +
    '<button class="act" data-act="mvord" data-id="' + n.id + '" data-v="1">' + I.down + 'Move later</button></div>' +
    '<div class="grp"><button class="act danger" data-act="delnote" data-id="' + n.id + '">' + I.trash + 'Delete note</button></div>');
}
function noteMenu(n) {
  const canClear = (n.kind === 'check' || n.kind === 'free') && n.items.some(i => i.done);
  openSheet('<h3>' + esc(n.title || 'Untitled') + '</h3><div class="grp">' +
    '<button class="act" data-act="sharenote" data-id="' + n.id + '">' + I.share + 'Share as text</button>' +
    (canClear ? '<button class="act" data-act="clearticked" data-id="' + n.id + '">' + I.sweep + 'Clear ticked</button>' : '') + '</div>' +
    '<div class="grp"><button class="act danger" data-act="delnote" data-id="' + n.id + '">' + I.trash + 'Delete note</button></div>');
}
function renameSheet(n) {
  openSheet('<h3>Rename</h3><input id="rn" class="field" value="' + esc(n.title) + '" enterkeyhint="done"><button class="btn" data-act="rnok" data-id="' + n.id + '">Save</button>', '#rn');
  $('#rn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ACT.rnok($('#sheet [data-act=rnok]')); } });
}
function newNoteSheet() {
  openSheet('<h3>New note</h3><input id="nn" class="field" placeholder="Name" enterkeyhint="done"><p>What kind?</p><div class="grp">' +
    '<button class="act" data-act="mknote" data-v="check">' + I.check + 'Checklist</button>' +
    '<button class="act" data-act="mknote" data-v="list">' + I.bul + 'List (points)</button>' +
    '<button class="act" data-act="mknote" data-v="free">' + I.text + 'Free note</button></div>', '#nn');
}
function shareText(n) {
  const L = [n.title, ''], it = (i, k) => (k === 'check' ? (i.done ? '☑ ' : '☐ ') : k === 'bullet' ? '• ' : '') + i.x;
  if (n.kind === 'sites') ['OXA', 'OSL'].forEach(s => { L.push(s); n.items.filter(i => i.sec === s && i.x).forEach(i => L.push('• ' + i.x)); L.push(''); });
  else if (n.kind === 'month') { L.push(ymName(n.months[0].ym)); n.months[0].items.filter(i => i.x).forEach(i => L.push(it(i, 'check'))); }
  else if (n.kind === 'log') { const by = {}; n.items.forEach(i => { (by[i.d] = by[i.d] || []).push(i); }); Object.keys(by).sort().reverse().forEach(d => { L.push(dayLong(d)); by[d].forEach(i => L.push('• ' + i.x)); L.push(''); }); }
  else { const a = n.kind === 'check' ? n.items.filter(i => !i.done).concat(n.items.filter(i => i.done)) : n.items; a.filter(i => i.x).forEach(i => L.push(it(i, itemKind(n, i)))); }
  return L.join('\n').trim();
}

/* ---------- taps ---------- */
const ACT = {
  homemenu: homeMenu,
  backup: backupAll,
  restore,
  trash: trashMenu,
  undel: el => { const n = D.notes[el.dataset.id]; if (n) { delete n.del; touch(n); } trashMenu(); render(); toast('Restored'); },
  quick: () => quickSheet(''),
  clearq: () => { Q = ''; $('#q').value = ''; $('#app .sbox .x').hidden = true; searchRes(); $('#q').focus(); },
  qto: el => {
    const lines = splitLines($('#qa').value), n = D.notes[el.dataset.id];
    if (!lines.length) { toast('Type something first'); $('#qa').focus(); return; }
    const sent = addLines(n, lines, el.dataset.sec); closeSheet(); render();
    toast(addedMsg(n, lines.length, sent, el.dataset.sec), 'Open', () => go('#/n/' + n.id));
  },
  tab: el => { go(el.dataset.v === 's' ? '#/s' : '#/'); scrollTo(0, 0); },
  flt: el => { const n = D.notes[openId]; if (!n) return; FLT = el.dataset.v; renderBody(n); },
  delitem: el => {
    const n = D.notes[openId], w = el.closest('[data-id]'), f = n && w && findItem(n, w.dataset.id); if (!f) return;
    const before = snap(), had = (f.it.x || '').trim();
    f.arr.splice(f.i, 1); touch(n); renderBody(n);
    if (had) toast('Item deleted', 'Undo', () => restoreSnap(before));
  },
  newnote: newNoteSheet,
  mknote: el => {
    const t = Date.now(), title = ($('#nn').value || '').trim() || 'New note', id = uid();
    const ord = Math.max(0, ...notesIn('work').map(n => n.ord)) + 1;
    D.notes[id] = { id, space: 'work', title, kind: el.dataset.v, rule: '', items: [], ord, ts: t, up: t };
    const it = newItem(D.notes[id], null); save(); closeSheet(); go('#/n/' + id); setTimeout(() => focusItem(it.id, 0), 60);
  },
  back: () => go('#/'),
  notemenu: () => { const n = D.notes[openId]; if (n) noteMenu(n); },
  tick: el => { const n = D.notes[openId], w = el.closest('[data-id]'); if (n && w) tick(n, w.dataset.id); },
  additem: el => { const n = D.notes[openId]; if (!n) return; const it = newItem(n, null, el.dataset.sec); touch(n); renderBody(n); focusItem(it.id, 0); },
  monthdone: () => {
    const n = D.notes[openId]; if (!n) return; const m = n.months[0], left = m.items.filter(i => !i.done && (i.x || '').trim()).length, nx = ymName(ymNext(m.ym));
    openSheet('<h3>Close ' + esc(ymName(m.ym)) + '?</h3><p>' + left + ' not-ticked item' + (left === 1 ? '' : 's') + ' move to ' + esc(nx) + '. ' + esc(ymName(m.ym)) + ' stays below as a record.</p><button class="btn" data-act="monthok">Done · start ' + esc(nx) + '</button><button class="btn grey" data-act="cancel">Cancel</button>');
  },
  monthok: () => { const n = D.notes[openId]; if (n) closeMonth(n); },
  cancel: closeSheet,
  sharenote: el => {
    const n = D.notes[el.dataset.id], text = shareText(n); closeSheet();
    if (navigator.share) navigator.share({ title: n.title, text }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Copied'), () => toast('Could not copy'));
  },
  clearticked: el => { const n = D.notes[el.dataset.id], before = snap(); n.items = n.items.filter(i => !i.done); touch(n); closeSheet(); render(); toast('Ticked items cleared', 'Undo', () => restoreSnap(before)); },
  rename: el => renameSheet(D.notes[el.dataset.id]),
  rnok: el => { const n = D.notes[el.dataset.id], v = ($('#rn').value || '').trim(); if (v) { n.title = v; touch(n); } closeSheet(); render(); },
  mvord: el => {
    const n = D.notes[el.dataset.id], list = notesIn(n.space), i = list.indexOf(n), j = i + (+el.dataset.v);
    if (j < 0 || j >= list.length) return closeSheet();
    list.splice(i, 1); list.splice(j, 0, n); list.forEach((x, k) => { if (x.ord !== k) { x.ord = k; x.up = Date.now(); } });
    save(); closeSheet(); renderHome();
  },
  delnote: el => { const n = D.notes[el.dataset.id], before = snap(); n.del = Date.now(); touch(n); closeSheet(); go('#/'); render(); toast('Note deleted', 'Undo', () => restoreSnap(before)); }
};
let lpT = null, lpFired = false, lpX = 0, lpY = 0, lpEl = null;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-lp]'); if (!el) return;
  lpFired = false; lpX = e.clientX; lpY = e.clientY; lpEl = el; el.classList.add('press');
  lpT = setTimeout(() => { lpFired = true; el.classList.remove('press'); const n = D.notes[el.dataset.id]; if (n) cardMenu(n); }, 480);
});
const lpStop = () => { clearTimeout(lpT); if (lpEl) lpEl.classList.remove('press'); lpEl = null; };
document.addEventListener('pointermove', e => { if (lpEl && (Math.abs(e.clientX - lpX) > 10 || Math.abs(e.clientY - lpY) > 10)) lpStop(); });
document.addEventListener('pointerup', lpStop); document.addEventListener('pointercancel', lpStop);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-lp]')) e.preventDefault(); });
document.addEventListener('click', e => {
  if (lpFired) { lpFired = false; e.preventDefault(); e.stopPropagation(); return; }
  const el = e.target.closest('[data-act],[data-go]'); if (!el || el.closest('#bar .tb')) return;
  if (el.dataset.go) { e.preventDefault(); go(el.dataset.go); return; }
  const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el, e); }
}, true);

/* ---------- start ---------- */
Daybook.persist();
Daybook.registerSW('sw.js', () => toast('New version ready', 'Reload', () => location.reload()));
if (/^#add=/.test(location.hash)) handleAdd(); else render();
document.addEventListener('touchstart', () => {}, { passive: true });
/* swipe right in a note = back */
let sw = null;
document.addEventListener('touchstart', e => {
  if (e.touches.length !== 1 || $('#sheet.on') || !e.target.closest || !e.target.closest('#app')) { sw = null; return; }
  sw = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!sw) return; const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y; sw = null;
  if (Math.abs(dx) < 72 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
  const r = route();
  if (r.v === 'n' && dx > 0 && !document.body.classList.contains('kb')) go('#/');
}, { passive: true });
/* live date + time in the header */
function tickClock() { const c = $('#clock'), w = $('#wd'); if (c) c.textContent = clock(); if (w) w.textContent = WDS[new Date().getDay()].toUpperCase(); }
setInterval(tickClock, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tickClock(); });
window.DN = { get data() { return D; } };
})();
