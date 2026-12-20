// Date Card: a black card with the weekday in red, a huge day number and the month. Three tabs switch the big number between date, clock and Male's weather.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === "A" && i > 2 ? +v : v / 20))]);
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, font, cloud, sun, wet = cloud, night = false) => { const s = font * 1.2, fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }), rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));
  return kind === "clear" ? Icon(night ? "moon" : "sun", { style: "fill", font, color: sun, label: kind }) : ZStack({ width: s, height: s, label: kind }, kind === "partly" ? [fill("low", cloud), fill(night ? "moon" : "sun", sun), night ? null : rule("rays", sun, 16)] : kind === "cloud" ? fill("mid", cloud) : [fill("high", cloud), kind === "storm" ? fill(kind, sun) : rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13)]); };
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
const INK = "#FFFFFF", GRAY = "#FFFFFFB3", MUTED = "#FFFFFF8C", HAIR = "#FFFFFF26", RED = "#FF453A", SUN = "#FFD15C", CLOUD = "#E6E8EE", RAIN = "#9AD8FF";
const skyKind = c => (c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "snow" : c >= 95 ? "storm" : "rain");
const skyWord = c => (c === 0 ? "Clear" : c === 1 ? "Mostly clear" : c === 2 ? "Partly cloudy" : c === 3 ? "Overcast" : c <= 48 ? "Fog" : c <= 57 ? "Drizzle" : c <= 67 ? "Rain" : c <= 77 ? "Snow" : c <= 82 ? "Showers" : c <= 86 ? "Snow showers" : "Thunderstorm");
const skyIcon = c => ({ clear: "sun", partly: "cloud-sun", cloud: "cloud", fog: "cloud-fog", drizzle: "cloud-rain", rain: "cloud-rain", snow: "cloud-snow", storm: "cloud-lightning" })[skyKind(c)];
const deg = (v, w) => Math.round(v) + "°" + (w.f ? "F" : "C");
const TABS = [["date", "calendar", "Date"], ["clock", "clock", "Clock"], ["weather", "sun", "Weather"]];

widget = {
  layout: 2,
  initialState: { w: null, mode: "date" },
  refreshMinutes: 30,
  async load(ctx) {
    const unit = ctx.units.temperature === "fahrenheit" ? "fahrenheit" : "celsius";
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=4.18&longitude=73.51&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=Indian%2FMaldives&temperature_unit=" + unit);
    if (!r.ok) throw new Error("HTTP " + r.status + " for Male forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json();
    ctx.state.w = { temp: d.current.temperature_2m, code: d.current.weather_code, day: d.current.is_day === 1, f: unit === "fahrenheit",
      days: d.daily.time.map((t, i) => ({ t, hi: d.daily.temperature_2m_max[i], lo: d.daily.temperature_2m_min[i], code: d.daily.weather_code[i] })) };
  },
  actions: {
    async show(ctx, args) { ctx.state.mode = args?.mode ?? "date"; if (ctx.state.mode === "weather") await widget.load(ctx); },
  },
  leftOut: { small: ["show"] },
  timeline(ctx) { return clockMarks(ctx.now); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, w = ctx.state.w, today = dayOf(ctx.now, ctx.timeZone), p = partsOf(today);
    const mode = f === "small" ? "date" : ctx.state.mode, big = f === "large" || f === "extraLarge" || f === "extraWide";
    const c12 = clock12(ctx.now);
    const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
    const clock = (font, weight = "medium", o = {}) => HStack({ spacing: 4, align: "baseline" }, Text({ date: c12.base, style: "timer" }, { font, weight, color: INK, monospacedDigit: true, fixedSize: true, lineLimit: 1, ...o }),
      Text(c12.pm ? "PM" : "AM", { font: font > 20 ? Math.round(font / 2) : font, weight, color: INK, lineLimit: 1, fixedSize: true }));
    const weekday = sayDay(today, ctx.locale, { weekday: "long" }).toUpperCase();
    const monthYear = sayDay(today, ctx.locale, f === "small" ? { month: "short", year: "numeric" } : { month: "long", year: "numeric" }).toUpperCase();
    const temp = w ? deg(w.temp, w) : "--°";
    const label = (s, font, track) => t(s, font, "semibold", { color: RED, tracking: track, minScale: 0.8 });
    const sub = (s, font, track) => t(s, font, "medium", { color: INK, tracking: track, minScale: 0.8 });
    // The hero of each tab: the day number, the live clock or the temperature, with the red label over it and a spaced line under it.
    const face = (sizes, track) => {
      if (mode === "clock") return [label(weekday, sizes[0], track), clock(sizes[2], "bold", { accentable: true }), sub(sayDay(today, ctx.locale, { day: "numeric", month: "long" }).toUpperCase(), sizes[3], track)];
      if (mode === "weather") return [label(CITY.toUpperCase(), sizes[0], track), t(temp, 48, "bold", { accentable: true, contentTransition: "numericText", minScale: 0.6 }), sub(w ? skyWord(w.code).toUpperCase() : "LOADING", sizes[3], track)];
      const n = t(p.n, 48, "bold", { accentable: true, contentTransition: "numericText" });   // in large the 48 pt number is drawn twice as big, in a box of that height
      return [label(weekday, sizes[0], track), sizes[1] > 48 ? ZStack({ height: sizes[1], maxWidth: "infinity" }, Text(String(p.n), { font: 48, weight: "bold", color: INK, lineLimit: 1, accentable: true, scale: sizes[1] / 52 })) : n, sub(monthYear, sizes[3], track)];
    };
    const info = mode === "clock" ? CITY + ", " + temp : mode === "weather" && w ? "H " + Math.round(w.days[0].hi) + "°  L " + Math.round(w.days[0].lo) + "°" : CITY + ", " + temp;
    const infoLine = (font, center) => HStack({ spacing: 8 }, mode === "clock" ? null : clock(font), t(info, font, "regular", { color: mode === "clock" ? INK : GRAY }));
    const tabs = (s, gap) => HStack({ spacing: gap }, TABS.map(([m, icon, name]) => Button({ action: "show", args: { mode: m } },
      Icon(icon, { font: 17, weight: "semibold", style: mode === m ? "fill" : undefined, color: mode === m ? RED : INK, label: name + (mode === m ? ", shown" : ""), width: s, height: s }))));
    const root = { containerBackground: { linear: ["#000000", "#000000"] }, tint: RED, color: INK, lineGap: 3, padding: 4, ...FULL };

    // small: the temperature joins the month line, so the 12-hour clock has its own line
    if (f === "small") return VStack({ ...root, spacing: 2 }, Spacer({ minLength: 0 }), label(weekday, 13, 2), t(p.n, 48, "bold", { accentable: true, contentTransition: "numericText" }),
      sub(monthYear + (w ? " · " + temp : ""), 13, 0), Spacer({ minLength: 0 }), clock(13), Spacer({ minLength: 0 }));
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "center" },
      VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, face([15, 48, 34, 15], 3), Spacer({ height: 4 }), infoLine(13)),
      VStack({ spacing: 8, margin: { trailing: -4 } }, TABS.map(([m, icon, name]) => Button({ action: "show", args: { mode: m } },
        Icon(icon, { font: 17, weight: "semibold", style: mode === m ? "fill" : undefined, color: mode === m ? RED : INK, label: name + (mode === m ? ", shown" : ""), width: 32, height: 32 })))));

    // The week strip: this week's 7 days, today on a red disc. In the weather tab, the next 7 days of Male instead.
    const week = weekOf(today, 0), labels = weekdayLabels(ctx.locale, 0);
    const strip = mode === "weather" && w ? HStack({ spacing: 0, maxWidth: "infinity" }, w.days.slice(0, 7).map((d, i) => VStack({ spacing: 4, maxWidth: "infinity" },
        t(i === 0 ? "Now" : sayDay(dayOf(d.t), ctx.locale, { weekday: "narrow" }), 13, "semibold", { color: i === 0 ? RED : MUTED }), ZStack({ height: 22 }, skyGlyph(skyKind(d.code), 17, CLOUD, SUN, RAIN)), t(Math.round(d.hi) + "°", 13, "semibold", { monospacedDigit: true }))))
      : HStack({ spacing: 0, maxWidth: "infinity" }, week.map((d, i) => VStack({ spacing: 4, maxWidth: "infinity" },
        t(labels[i], 13, "semibold", { color: d === today ? RED : MUTED }),
        ZStack({ width: 28, height: 28 }, d === today ? Circle({ fill: RED, width: 28, height: 28 }) : null, t(partsOf(d).n, 13, d === today ? "bold" : "regular", { color: d === today ? "#000000" : d < today ? MUTED : INK, monospacedDigit: true })))));
    const grid = monthGrid(p.year, p.month, 0), cell = 26;
    const month = VStack({ spacing: 2, maxWidth: "infinity" },
      HStack({ spacing: 0, maxWidth: "infinity" }, labels.map(l => t(l, 13, "semibold", { color: MUTED, maxWidth: "infinity", height: 20 }))),
      grid.map(row => HStack({ spacing: 0, maxWidth: "infinity" }, row.map(c => ZStack({ maxWidth: "infinity", height: cell },
        c.day === today ? Circle({ fill: RED, width: cell, height: cell }) : null,
        t(c.n, 13, c.day === today ? "bold" : "regular", { color: c.day === today ? "#000000" : c.day < today ? MUTED : INK, monospacedDigit: true, hidden: !c.inMonth }))))));
    const rule = wd => Rectangle({ fill: HAIR, width: wd, height: 1 });
    const hero = f === "extraLarge" ? [20, 120, 48, 17] : [17, 104, 48, 15];
    const column = (wd, extra) => VStack({ spacing: 0, width: wd, maxHeight: "infinity" },
      VStack({ spacing: 0 }, face(hero, 6)), Spacer({ minLength: 0 }), extra, Spacer({ minLength: 0 }), rule(wd * 0.7), Spacer({ height: 12 }), infoLine(f === "extraLarge" ? 20 : 17), Spacer({ height: 14 }), tabs(36, 40));
    if (f === "large") return VStack({ ...root, spacing: 0 }, column(W - 40, strip));
    if (f === "extraLarge") return VStack({ ...root, spacing: 0 }, column(W - 40, mode === "weather" && w ? VStack({ spacing: 16 }, month, strip) : month));   // the week strip would repeat the month's row
    const half = (W - 40 - 32) / 2;   // extraWide (iPad): the card at the left, this month at the right
    return HStack({ ...root, spacing: 32, align: "center" }, column(half, strip), VStack({ spacing: 8, width: half }, t(sayDay(today, ctx.locale, { month: "long", year: "numeric" }), 15, "semibold"), month));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Text(sayDay(dayOf(ctx.now, ctx.timeZone), ctx.locale, { weekday: "short" }).toUpperCase(), { font: 13, weight: "semibold", color: "secondary", lineLimit: 1 }),
      Text(String(partsOf(dayOf(ctx.now, ctx.timeZone)).n), { font: 28, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const w = ctx.state.w, day = dayOf(ctx.now, ctx.timeZone);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(sayDay(day, ctx.locale, { weekday: "long" }), { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(sayDay(day, ctx.locale, { day: "numeric", month: "long", year: "numeric" }), { font: 15, lineLimit: 1 }), Text(w ? CITY + ", " + deg(w.temp, w) : CITY, { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => Text(sayDay(dayOf(ctx.now, ctx.timeZone), ctx.locale, { weekday: "short", day: "numeric", month: "short" })),
  },
};
