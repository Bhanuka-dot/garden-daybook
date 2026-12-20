// Night Day: the weekday in big white capitals over misty night mountains, a crescent moon, the date, a live clock and Male's weather.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === "A" && i > 2 ? +v : v / 20))]);
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, font, cloud, sun, wet = cloud, night = false) => { const s = font * 1.2, fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }), rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));
  return kind === "clear" ? Icon(night ? "moon" : "sun", { style: "fill", font, color: sun, label: kind }) : ZStack({ width: s, height: s, label: kind, offset: kind === "partly" ? { x: -s * 0.05, y: s * 0.04 } : { x: 0, y: 0 } }, kind === "partly" ? [fill("low", cloud), fill(night ? "moon" : "sun", sun), night ? null : rule("rays", sun, 16)] : kind === "cloud" ? fill("mid", cloud) : [fill("high", cloud), kind === "storm" ? fill(kind, sun) : rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13)]); };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));
// A 12-hour live clock: a timer counted from a base, so it reads 12:00 to 12:59, then 1:00 to 11:59. The base moves at 1:00 and 13:00, AM/PM at 0:00 and 12:00.
const clock12 = now => { const d = new Date(now), y = d.getFullYear(), mo = d.getMonth(), day = d.getDate(), h = d.getHours();
  return { base: h < 1 ? new Date(y, mo, day - 1, 12).getTime() : h < 13 ? new Date(y, mo, day).getTime() : new Date(y, mo, day, 12).getTime(), pm: h >= 12 }; };
const clockMarks = (now, n = 3) => { const d = new Date(now), out = []; for (let i = 0; i <= n; i++) for (const h of [0, 1, 12, 13]) { const at = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, h).getTime() + 1000; if (at > now) out.push({ at, state: {} }); } return out.slice(0, 12); };

const CITY = "Male";
const INK = "#FFFFFF", GRAY = "#FFFFFFD1", MUTED = "#FFFFFFB0", HAIR = "#FFFFFF2E", MOON = "#E9EAF0", SUN = "#FFD15C", CLOUD = "#E6E8EE", RAIN = "#9AD8FF";
const FAR = "#12151B", MID = "#0B0D11", LAKE = "#13161D", NEAR = "#030304";
const FAR_D = [["M", 0, 0.42], ["L", 0.07, 0.33], ["L", 0.13, 0.38], ["L", 0.24, 0.2], ["L", 0.31, 0.3], ["L", 0.4, 0.26], ["L", 0.5, 0.38], ["L", 0.6, 0.24], ["L", 0.7, 0.12], ["L", 0.79, 0.06], ["L", 0.88, 0.16], ["L", 0.95, 0.1], ["L", 1, 0.14], ["L", 1, 1], ["L", 0, 1], ["Z"]];
const MID_D = [["M", 0, 0.5], ["L", 0.09, 0.44], ["L", 0.19, 0.56], ["L", 0.29, 0.48], ["L", 0.4, 0.62], ["L", 0.5, 0.68], ["L", 0.58, 0.6], ["L", 0.7, 0.4], ["L", 0.8, 0.46], ["L", 0.9, 0.36], ["L", 1, 0.42], ["L", 1, 1], ["L", 0, 1], ["Z"]];
const LAKE_D = [["M", 0.28, 0.77], ["Q", 0.46, 0.69, 0.66, 0.75], ["Q", 0.48, 0.85, 0.28, 0.77], ["Z"]];
const NEAR_D = (() => { const r = dice(7), d = [["M", 0, 1]], N = 44;   // a ridge of pine tips, low in the middle where the lake shows
  for (let i = 0; i <= N; i++) { const x = i / N, g = 0.62 + 0.3 * Math.max(0, 1 - Math.abs(x - 0.47) / 0.2), h = 0.07 + r() * 0.12;
    d.push(["L", Math.max(0, x - 0.011), Math.min(1, g)], ["L", x, g - h], ["L", Math.min(1, x + 0.011), Math.min(1, g)]); }
  d.push(["L", 1, 1], ["Z"]); return d; })();
const MOON_D = [["M", 0.4, 0], ["C", 0.15, 0.08, 0, 0.3, 0, 0.52], ["C", 0, 0.8, 0.22, 1, 0.5, 1], ["C", 0.72, 1, 0.92, 0.86, 1, 0.62], ["C", 0.6, 0.76, 0.26, 0.42, 0.4, 0], ["Z"]];

const skyKind = c => (c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "snow" : c >= 95 ? "storm" : "rain");
const skyIcon = c => ({ clear: "sun", partly: "cloud-sun", cloud: "cloud", fog: "cloud-fog", drizzle: "cloud-rain", rain: "cloud-rain", snow: "cloud-snow", storm: "cloud-lightning" })[skyKind(c)];
const deg = (v, w) => Math.round(v) + "°" + (w.f ? "F" : "C");

widget = {
  layout: 2,
  initialState: { w: null },
  refreshMinutes: 30,
  async load(ctx) {
    const unit = ctx.units.temperature === "fahrenheit" ? "fahrenheit" : "celsius";
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=4.18&longitude=73.51&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=Indian%2FMaldives&temperature_unit=" + unit);
    if (!r.ok) throw new Error("HTTP " + r.status + " for Male forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json();
    ctx.state.w = { temp: d.current.temperature_2m, code: d.current.weather_code, day: d.current.is_day === 1, f: unit === "fahrenheit",
      days: d.daily.time.map((t, i) => ({ t, hi: d.daily.temperature_2m_max[i], lo: d.daily.temperature_2m_min[i], code: d.daily.weather_code[i] })) };
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  timeline(ctx) { return clockMarks(ctx.now); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, w = ctx.state.w, today = dayOf(ctx.now, ctx.timeZone);
    const weekday = sayDay(today, ctx.locale, { weekday: "long" }).toUpperCase();
    const date = sayDay(today, ctx.locale, f === "small" ? { month: "short", day: "numeric" } : { month: "long", day: "numeric", year: "numeric" }).toUpperCase();
    const c12 = clock12(ctx.now);
    const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
    const clock = (font, o = {}) => HStack({ spacing: 4, align: "baseline" }, Text({ date: c12.base, style: "timer" }, { font, weight: "bold", color: INK, monospacedDigit: true, fixedSize: true, lineLimit: 1, ...o }),
      Text(c12.pm ? "PM" : "AM", { font, weight: "bold", color: INK, lineLimit: 1, fixedSize: true }));
    const place = w ? CITY + " · " + deg(w.temp, w) : CITY;
    const hero = (font, o = {}) => t(weekday, font, "black", { minScale: 0.6, accentable: true, tracking: font > 40 ? -1.5 : -0.5, margin: { bottom: -font * 0.16 }, ...o });
    const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
    // The scene: black ground, 3 ridges and a lake from `top` down, the crescent moon at (mx, my).
    const scene = (top, mx, my, ms, ...kids) => ZStack({ align: "topLeading", containerBackground: { linear: ["#000000", "#000000"] }, tint: INK, color: INK, lineGap: 3, fullBleed: true, padding: 0, ...FULL },
      Rectangle({ fill: "#000000", ...FULL }),
      box(mx, my, ms, ms, draw(MOON_D, ms, ms, { fill: MOON, label: "Moon" })),
      box(0, top, W, H - top, draw(FAR_D, W, H - top, { fill: FAR }), draw(MID_D, W, H - top, { fill: MID }), draw(LAKE_D, W, H - top, { fill: LAKE }), draw(NEAR_D, W, H - top, { fill: NEAR, label: "Night mountains" })),
      VStack({ align: "leading", spacing: 0, padding: { horizontal: 20, top: 14, bottom: 16 }, ...FULL }, kids));
    const glass = (inner, label, s) => ZStack({ width: s, height: s, label }, Circle({ fill: { linear: ["#FFFFFF1F", "#FFFFFF0A"], from: "top", to: "bottom" }, width: s, height: s }), Circle({ stroke: "#FFFFFF59", lineWidth: 0.75, width: s - 0.75, height: s - 0.75 }), inner);
    const buttons = s => { const fz = 16;
      return HStack({ spacing: s >= 44 ? 12 : 8, margin: { trailing: -4, bottom: -4 } },
        Button({ action: "refresh" }, glass(w ? skyGlyph(skyKind(w.code), fz, CLOUD, SUN, RAIN, !w.day) : Icon("cloud-sun", { font: fz, color: INK }), "Refresh weather", s)),
        Link("https://music.apple.com/", glass(Icon("music-note", { font: fz, color: INK }), "Music", s)),
        Link("https://claude.ai/new", glass(Icon("chat", { font: fz, color: INK }), "Chat", s))); };
    const next = w ? w.days.filter(d => dayOf(d.t) > today).slice(0, 5) : [];
    const dayName = d => sayDay(dayOf(d.t), ctx.locale, { weekday: "short" });
    const PANEL = { background: "#FFFFFF0F", cornerRadius: 16, border: { color: HAIR, width: 0.5 } };
    const forecast = h => ZStack({ height: h, maxWidth: "infinity", ...PANEL, margin: { horizontal: -4 } },
      next.length ? HStack({ spacing: 0, padding: { horizontal: 8 }, maxWidth: "infinity" }, next.map(d => VStack({ spacing: 7, maxWidth: "infinity" },
        t(dayName(d), 13, "medium", { color: GRAY, maxWidth: "infinity", textAlign: "center" }), ZStack({ height: 20, maxWidth: "infinity" }, skyGlyph(skyKind(d.code), 15, CLOUD, SUN, RAIN)),
        t(Math.round(d.hi) + "°", 15, "semibold", { monospacedDigit: true, maxWidth: "infinity", textAlign: "center" }), t(Math.round(d.lo) + "°", 13, "regular", { color: MUTED, monospacedDigit: true, maxWidth: "infinity", textAlign: "center" }))))
        : t("Forecast for " + CITY + " soon", 15, "regular", { color: GRAY }));
    const info = (s1, s2) => VStack({ align: "leading", spacing: 4 }, clock(s1), t(place, s2, "regular", { color: GRAY }));
    const rule = (wd, color = HAIR) => Rectangle({ fill: color, width: wd, height: 1 });

    const gap = () => Spacer({ minLength: 8 });   // equal flexible gaps between hero, date, divider, forecast and bottom row
    if (f === "small") return scene(H * 0.56, W - 44, 56, 14, hero(30), gap(), t(date, 13, "medium", { color: GRAY, tracking: 2 }), gap(),
      VStack({ align: "leading", spacing: 4 }, t(place, 13, "regular", { color: GRAY }), clock(17)));
    if (f === "medium") return scene(H * 0.42, W - 66, 24, 16, hero(52, { maxWidth: W - 120, frameAlign: "leading" }), gap(), t(date, 15, "medium", { color: GRAY, tracking: 3 }), gap(),
      HStack({ spacing: 8, ...LEFT }, clock(13), t(place, 13, "regular", { color: GRAY }), Spacer({ minLength: 0 }), buttons(32)));
    const top = [hero(52), gap(), t(date, 15, "medium", { color: GRAY, tracking: 4 }), gap(), rule(40, "#FFFFFF66")];
    const bottom = [rule(W * 0.42), Spacer({ height: 12 }), HStack({ align: "center", ...LEFT }, info(20, 15), Spacer({ minLength: 0 }), buttons(44))];
    if (f === "large") return scene(H * 0.38, W * 0.72, H * 0.27, 18, top, gap(), forecast(104), gap(), bottom);
    // extraLarge adds this month as a grid, today ringed in white
    const p = partsOf(today), grid = monthGrid(p.year, p.month, 0), cell = 24;
    const month = VStack({ spacing: 2, padding: { horizontal: 12, vertical: 10 }, maxWidth: "infinity", ...PANEL, margin: { horizontal: -4 } },
      HStack({ spacing: 0, maxWidth: "infinity" }, weekdayLabels(ctx.locale).map(l => t(l, 13, "semibold", { color: MUTED, maxWidth: "infinity", height: 20 }))),
      grid.map(row => HStack({ spacing: 0, maxWidth: "infinity" }, row.map(c => ZStack({ maxWidth: "infinity", height: cell },
        c.day === today ? Circle({ fill: INK, width: cell, height: cell }) : null,
        t(c.n, 13, c.day === today ? "bold" : "regular", { color: c.day === today ? "#000000" : c.day < today ? MUTED : INK, monospacedDigit: true, hidden: !c.inMonth }))))));
    if (f === "extraLarge") return scene(H * 0.38, W * 0.74, H * 0.2, 18, top, gap(), month, gap(), forecast(104), gap(), bottom);
    // extraWide (iPad): the card at the left, the next days as rows at the right
    const rowH = 44, half = (W - 40 - 32) / 2;
    const rows = next.length ? next.map(d => HStack({ spacing: 12, height: rowH, maxWidth: "infinity" }, t(dayName(d), 15, "semibold", { width: 52, frameAlign: "leading" }),
      ZStack({ width: 26 }, skyGlyph(skyKind(d.code), 17, CLOUD, SUN, RAIN)), Spacer({ minLength: 0 }),
      t(Math.round(d.lo) + "°", 15, "regular", { color: MUTED, monospacedDigit: true, width: 40, frameAlign: "trailing" }), t(Math.round(d.hi) + "°", 15, "semibold", { monospacedDigit: true, width: 40, frameAlign: "trailing" })))
      : [t("Forecast for " + CITY + " soon", 15, "regular", { color: GRAY, height: rowH })];
    return scene(H * 0.46, W * 0.4, H * 0.3, 18, HStack({ align: "top", spacing: 32, ...FULL },
      VStack({ align: "leading", spacing: 0, width: half, maxHeight: "infinity" }, top, gap(), rule(half * 0.6), Spacer({ height: 12 }), HStack({ align: "center", maxWidth: "infinity" }, info(20, 15), Spacer({ minLength: 0 }), buttons(44))),
      VStack({ align: "leading", spacing: 0, width: half, maxHeight: "infinity", padding: { horizontal: 16, vertical: 12 }, ...PANEL, margin: { trailing: -4, top: -4, bottom: -4 } },
        t("Next days in " + CITY, 17, "semibold"), Spacer({ height: 8 }), rows, Spacer({ minLength: 0 }))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const w = ctx.state.w; return VStack({ spacing: 0 }, Icon(w ? skyIcon(w.code) : "cloud-sun", { font: 17, label: "Weather" }), Text(w ? Math.round(w.temp) + "°" : "--", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const w = ctx.state.w, day = dayOf(ctx.now, ctx.timeZone);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(sayDay(day, ctx.locale, { weekday: "long" }), { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(sayDay(day, ctx.locale, { month: "long", day: "numeric", year: "numeric" }), { font: 15, lineLimit: 1 }), Text(w ? CITY + " · " + deg(w.temp, w) : CITY, { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => { const w = ctx.state.w; return Text(w ? CITY + " " + deg(w.temp, w) : CITY + " weather"); },
  },
};
