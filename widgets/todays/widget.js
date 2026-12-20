// Today's — charcoal date card with a hiker at sunset, a black foot and round app buttons.
// The weekday is drawn as shapes from UnifrakturCook (SIL Open Font License), a bold gothic face.

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const pin = (...kids) => ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading" }, kids);
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });

// DATES (from start.js, as they are)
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
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// COLORS: the same in light and dark mode
const INK = "#0B0B0C", GHOST = "#8E8E93", TOP = "#5A5A5E", LOW = "#46464A", FAR = "#4E4E52", MID = "#2C2C2F", TREE = "#19191B", CLIFF = "#111112", FOOT = "#0A0A0B", SUN = "#EDA932", DOT = "#1F1F22", DOT_INK = "#A1A1A6", DIM = "#8E8E93";

// LINKS
const L = {
  gmail: ["https://mail.google.com/", "envelope", "Gmail"],
  claude: ["https://claude.ai/", "sparkle", "Claude"],
  music: ["https://music.apple.com/", "music-notes", "Apple Music"],
  drive: ["https://drive.google.com/", "folder-simple", "Google Drive"],
  code: ["https://claude.ai/code", "terminal-window", "Claude Code"],
  projects: ["https://claude.ai/projects", "squares-four", "Claude projects"],
  chat: ["https://claude.ai/new", "chat-circle", "New chat"],
};
const RECENT = "https://music.apple.com/";
const DOCK = ["drive", "music", "code", "projects", "chat"];

// GOTHIC LETTERS: [advance, outline] in font units; drawn in a frame from y 500 to 2520
const G_TOP = 500, G_H = 2020;
const GLYPHS = {"S":[1475,"M994 635Q1087 681 1184 681Q1280 681 1416 608L1455 655Q1307 976 1095 976Q1036 976 939 942Q670 849 549 849Q492 849 435 860Q279 893 279 1044Q279 1098 307 1145Q357 1231 465 1231Q573 1231 659 1039Q752 1024 835 1024Q999 1024 1123 1082Q1310 1169 1370 1326Q1395 1391 1395 1478Q1395 1564 1345 1678Q1260 1874 996 2048Q947 2080 885 2080Q821 2080 746 2063Q546 2021 376 1910Q206 1799 94 1604Q41 1515 41 1407Q41 1394 42 1381Q77 895 426 601Q492 545 608 546Q802 549 994 635M322 1341Q360 1516 610 1653Q799 1756 962 1756Q1016 1756 1067 1745Q1169 1724 1222 1665Q1280 1601 1280 1531Q1280 1460 1223 1393Q1165 1326 1041 1305Q1029 1303 996 1303Q963 1303 887 1332Q792 1368 736 1490Q727 1490 718 1490Q539 1490 322 1341"],"u":[979,"M520 1220L671 1030L895 1135Q884 1176 870 1215Q855 1254 855 1295L841 1701Q841 1704 841 1707Q841 1756 871 1788Q901 1819 940 1835L740 2079L522 1889L262 2079L51 1908Q109 1839 109 1770L116 1316Q116 1268 42 1220L194 1030L417 1135Q406 1176 392 1215Q377 1254 377 1295L364 1701Q362 1749 400 1802Q412 1817 432 1817Q482 1817 587 1726L594 1316Q594 1268 520 1220"],"n":[929,"M192 1030L404 1176L521 1030L840 1261L810 1379L797 1701Q797 1704 797 1707Q797 1756 827 1788Q857 1819 895 1835L695 2079Q621 2021 582 1976Q542 1931 542 1791Q542 1781 542 1770L549 1400Q549 1358 421 1260L381 1323L362 1701Q362 1704 362 1707Q362 1756 392 1788Q422 1819 461 1835L261 2079L50 1908Q107 1839 107 1770L115 1316Q115 1268 41 1220L192 1030"],"d":[842,"M357 1085Q280 954 154 809L419 670Q779 1109 819 1706Q694 1800 608 1880Q521 1960 465 2079Q355 2030 246 1980Q136 1929 44 1845Q40 1694 38 1542Q36 1390 34 1238Q274 1128 357 1085M562 1824Q562 1814 562 1803Q562 1467 404 1164Q295 1216 274 1352Q267 1405 267 1487Q267 1569 287 1699Q427 1810 562 1824"],"a":[922,"M37 1351L427 1034L869 1241Q791 1309 790 1394L786 1725Q786 1759 822 1802Q857 1845 889 1871L687 2079L532 1920Q476 1965 419 2003Q362 2040 317 2081Q167 2025 37 1908Q74 1861 80 1771L77 1469Q77 1465 77 1461Q77 1402 37 1351M536 1359L380 1274Q322 1361 322 1429L322 1674Q322 1749 349 1781Q372 1814 392 1840Q411 1866 454 1878L536 1819L536 1359"],"y":[976,"M464 2076L352 2025L111 1951Q171 1876 171 1770L179 1316Q179 1266 105 1220L256 1030L496 1189Q485 1230 466 1248Q446 1265 442 1306L397 1775Q394 1806 438 1871Q481 1936 547 1939Q651 1700 657 1316Q659 1269 585 1220L736 1030L962 1189Q951 1230 939 1243Q927 1255 902 1367Q877 1478 795 1674Q712 1870 614 2041Q515 2211 413 2338Q310 2464 229 2506L35 2348Q327 2241 464 2076"],"M":[1886,"M671 1779L504 2079Q215 1933 42 1843Q264 1636 289 1552Q293 1537 293 1517Q293 1422 210 1239Q127 1056 100 988Q72 919 72 882Q72 845 84 818Q112 756 216 705Q320 653 532 575Q562 645 576 680Q442 724 429 790Q426 804 426 820Q426 877 464 955Q817 609 850 575Q939 634 1002 688Q1064 741 1152 785L1352 575Q1472 640 1593 705Q1714 769 1845 815Q1684 925 1675 1188L1664 1560Q1664 1571 1664 1582Q1664 1744 1779 1779L1620 2079Q1475 2026 1420 1915Q1364 1803 1364 1606Q1364 1592 1364 1578L1366 1326Q1366 1235 1399 1167Q1432 1099 1485 1030Q1284 883 1184 871Q1146 928 1146 1006Q1145 1084 1141 1188L1130 1560Q1130 1571 1130 1582Q1130 1763 1225 1794L991 2079Q937 2011 869 1950Q801 1889 741 1838Q771 1803 800 1728Q829 1653 830 1578L865 959Q778 894 730 894Q718 894 708 898Q661 919 517 1058L530 1081Q605 1221 605 1313Q605 1338 599 1360Q572 1461 409 1673Q503 1741 671 1779"],"o":[864,"M80 1309Q313 1153 467 1026Q544 1059 622 1144Q791 1325 822 1522Q826 1545 826 1566Q826 1632 789 1673L457 2096L29 1885Q97 1744 97 1641L95 1408Q92 1336 80 1309M349 1274L346 1699Q355 1748 415 1776Q475 1803 495 1803Q514 1803 521 1801Q609 1781 609 1690Q609 1669 604 1643Q570 1478 506 1394Q441 1309 349 1274"],"T":[1261,"M26 1378Q211 1124 509 851Q460 811 405 811Q327 811 75 915L316 548Q607 578 858 578Q1108 578 1336 548Q1225 804 1182 906Q1071 860 951 834L959 1655Q782 1675 624 1784Q752 1889 931 1889Q1110 1889 1321 1779Q1317 1847 1315 1915Q765 2168 465 1996Q165 1824 26 1378M611 955Q456 1101 428 1257Q418 1310 418 1384Q418 1458 456 1552Q494 1645 554 1715Q626 1644 630 1496Q637 1220 637 1122Q637 1024 611 955"],"e":[794,"M520 2079L41 1888Q68 1738 68 1576Q68 1413 37 1236L382 1033L382 1030L384 1031L385 1031L774 1310L369 1736Q410 1785 460 1790Q510 1795 543 1795Q575 1795 620 1792Q664 1788 729 1786Q676 1860 624 1933Q572 2006 520 2079M354 1300Q296 1300 296 1458Q296 1548 326 1638Q326 1647 329 1653L490 1483Q507 1465 507 1447Q507 1429 490 1401Q472 1373 454 1355Q391 1300 354 1300"],"s":[897,"M26 1893L200 1711Q106 1585 67 1426Q187 1228 422 1030Q607 1081 846 1126L870 1120L682 1313L846 1724Q660 1863 504 2079Q309 1964 26 1893M555 1824Q656 1824 656 1752Q656 1689 512 1488L272 1735Q427 1824 555 1824M397 1506L591 1306Q417 1259 358 1259Q299 1259 293 1271Q286 1282 286 1292Q286 1349 397 1506"],"W":[1797,"M1222 2079Q1031 1992 766 1893L622 2079Q257 1988 64 1936Q206 1791 261 1719Q315 1646 315 1594Q315 1542 292 1493L76 970Q46 897 46 875Q46 852 48 846Q54 808 111 753L377 505Q415 516 454 526Q492 536 531 548Q397 701 397 785Q397 848 439 933Q606 803 797 548L1081 836Q1211 761 1431 548Q1615 860 1688 1123Q1716 1221 1716 1307Q1716 1449 1629 1570Q1541 1691 1434 1820Q1326 1949 1222 2079M1214 915L1114 989L1090 1698Q1172 1736 1307 1788Q1430 1668 1430 1505Q1430 1459 1420 1409Q1375 1184 1214 915M511 1070L514 1075Q615 1266 615 1358Q615 1449 414 1715Q574 1789 652 1789Q732 1789 785 1716Q810 1454 810 1301Q810 1148 800 1030Q719 935 670 873L511 1070"],"h":[892,"M537 1851Q365 2041 315 2095Q241 2039 168 1983Q94 1926 21 1870Q89 1811 110 1761Q131 1711 132 1666L137 1061Q137 996 132 906Q126 816 87 754L417 575Q390 695 386 824Q381 953 381 1086L381 1179L576 1030Q855 1295 855 1632Q855 2006 564 2453L415 2406Q640 2159 640 1841Q640 1505 380 1279L377 1673Q377 1748 391 1758Q405 1768 537 1851"],"r":[811,"M187 1030L395 1176L525 1044Q726 1183 797 1326L637 1540Q610 1461 564 1401Q517 1341 409 1278L376 1323L357 1664Q354 1716 423 1772Q492 1828 530 1844L364 2079L54 1838Q110 1771 112 1700L110 1316Q107 1268 36 1220L187 1030"],"F":[1022,"M568 2200Q598 2200 598 2149Q598 2098 555 1987Q512 1875 423 1702Q334 1529 228 1341Q121 1153 37 999Q340 808 509 575Q734 656 1002 738Q898 872 792 1004Q760 955 634 903Q507 851 461 851Q415 851 403 865Q391 879 391 901Q391 969 472 1164Q523 1167 636 1167Q749 1167 961 1141Q939 1261 921 1379L560 1360Q706 1670 871 1908Q700 2143 459 2481Q215 2361 26 2079Q72 1964 147 1774Q249 1930 386 2065Q523 2200 568 2200"],"i":[470,"M29 1220L180 1030L404 1135Q392 1176 378 1215Q364 1254 364 1295L350 1701Q350 1706 350 1710Q350 1757 380 1788Q410 1819 449 1835L249 2079L37 1908Q95 1839 95 1770L102 1316Q102 1268 29 1220M436 745L59 1021L139 626L436 745"],"t":[580,"M535 1835L312 2079Q239 2023 165 1967Q91 1910 19 1854Q128 1758 130 1650L134 1235L47 1235L47 1156Q183 961 391 651L442 659Q419 768 402 839Q384 909 380 1014L556 1014L556 1230L377 1230L375 1656Q375 1731 389 1741Q402 1751 535 1835"]};
const GLYPH_PATHS = {};
const glyphPath = c => GLYPH_PATHS[c] ?? (GLYPH_PATHS[c] = (() => {
  const [adv, s] = GLYPHS[c], out = [];
  for (const [, op, args] of s.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const n = args.trim() ? args.trim().split(/\s+/).map(Number) : [];
    const pts = []; for (let i = 0; i < n.length; i += 2) pts.push(n[i] / adv, (n[i + 1] - G_TOP) / G_H);
    out.push([op, ...pts]);
  }
  return out;
})());
const gothicWidth = (word, h) => [...word].reduce((w, c) => w + GLYPHS[c][0] / G_H * h, 0);
const gothic = (word, h) => HStack({ spacing: 0, label: word, accentable: true }, [...word].map(c => draw(glyphPath(c), GLYPHS[c][0] / G_H * h, h, { fill: INK })));

// SCENE: a hiker on a cliff, the sun behind misty peaks and pines. x, y, w, h in points.
const TREE_D = (() => { const d = [["M", 0.239, 1], ["L", 0.239, 0.49]]; for (let i = 0, x = 0.239; x < 0.995; i++, x += 0.0153) { const tip = 0.40 - (Math.sin(i * 1.9) * 0.017 + Math.cos(i * 0.7) * 0.015 + (i % 5 === 0 ? 0.017 : 0)); d.push(["L", x + 0.0076, tip], ["L", Math.min(x + 0.0153, 1), 0.49]); } d.push(["L", 1, 1], ["Z"]); return d; })();
const scene = (x, y, w, h) => {
  const r = Math.round(Math.min(w * 0.069, h * 0.15)), hw = Math.max(6, Math.round(h * 0.04)), hh = Math.round(hw * 2.4), g = r * 2.6;
  return [
    box(x, y, w, h, draw([["M", 0, 0.237], ["L", 0.194, 0.203], ["L", 0.389, 0.254], ["L", 0.597, 0.119], ["L", 0.806, 0.06], ["L", 1, 0.085], ["L", 1, 1], ["L", 0, 1], ["Z"]], w, h, { fill: FAR })),
    box(x + w * 0.544 - g, y + h * 0.36 - g, 2 * g, 2 * g, Circle({ fill: { radial: [SUN + "55", SUN + "00"], radius: g }, width: 2 * g, height: 2 * g })),
    box(x + w * 0.544 - r, y + h * 0.36 - r, 2 * r, 2 * r, Circle({ fill: SUN, width: 2 * r, height: 2 * r, label: "Sun over the hills" })),
    box(x, y, w, h, draw([["M", 0, 0.381], ["L", 0.306, 0.364], ["L", 0.472, 0.407], ["L", 0.728, 0.347], ["L", 1, 0.373], ["L", 1, 1], ["L", 0, 1], ["Z"]], w, h, { fill: MID })),
    box(x, y, w, h, draw(TREE_D, w, h, { fill: TREE })),
    box(x, y, w, h, draw([["M", 0, 0.314], ["L", 0.072, 0.284], ["L", 0.133, 0.301], ["L", 0.178, 0.373], ["L", 0.289, 0.542], ["L", 0.289, 1], ["L", 0, 1], ["Z"]], w, h, { fill: CLIFF })),
    box(x + w * 0.094 - hw / 2, y + h * 0.29 - hh, hw, hh, draw([["M", 0.5, 0], ["A", 0.5, 0.11, 0.17, -90, 270], ["M", 0.22, 0.25], ["L", 0.78, 0.25], ["L", 0.86, 0.62], ["L", 0.7, 0.62], ["L", 0.66, 1], ["L", 0.54, 1], ["L", 0.5, 0.7], ["L", 0.46, 1], ["L", 0.34, 1], ["L", 0.3, 0.62], ["L", 0.14, 0.62], ["Z"], ["M", 0, 0.27], ["L", 0.24, 0.27], ["L", 0.24, 0.58], ["L", 0, 0.58], ["Z"]], hw, hh, { fill: CLIFF })),
    box(x, y, w, h, draw([["M", 0.633, 0.195], ["L", 0.644, 0.208], ["L", 0.655, 0.195], ["M", 0.678, 0.153], ["L", 0.686, 0.161], ["L", 0.694, 0.153], ["M", 0.589, 0.237], ["L", 0.597, 0.245], ["L", 0.605, 0.237]], w, h, { stroke: CLIFF, lineWidth: 1.3, lineCap: "round" })),
    box(x, y + h * 0.36, w, h * 0.22, Rectangle({ fill: { linear: [FOOT + "00", FOOT], from: "top", to: "bottom" }, width: w, height: h * 0.22 })),
    box(x, y + h * 0.58, w, h * 0.42 + 1, Rectangle({ fill: FOOT, width: w, height: h * 0.42 + 1 })),
  ];
};

// PARTS
const label = (o = {}) => Text("TODAY'S", { font: 15, weight: "heavy", tracking: 4, color: INK, lineLimit: 1, ...o });
const month = (name, font, o = {}) => ZStack({ align: "topLeading" },
  Text(name, { font, weight: "black", color: GHOST, opacity: 0.5, offset: { x: 2, y: 2 }, lineLimit: 1, minScale: 0.7 }),
  Text(name, { font, weight: "black", color: INK, lineLimit: 1, minScale: 0.7, accentable: true, ...o }));
const dayNum = (n, font) => Text(String(n).padStart(2, "0"), { font, weight: "black", color: INK, lineLimit: 1, accentable: true });
const icon = (key, color) => Link(L[key][0], Icon(L[key][1], { font: 17, color, width: 32, height: 32, frameAlign: "leading", label: L[key][2] }));
const icons = (keys, color = INK) => HStack({ spacing: 8 }, keys.map(k => icon(k, color)));
const PILL_W = 188;
const pill = (c = INK) => Link(RECENT, HStack({ spacing: 6, height: 32, padding: { horizontal: 12 }, border: { color: c, width: 1.5 }, clip: "capsule" },
  Icon("play", { font: 17, style: "fill", color: c }), Text("Recently played", { font: 15, weight: "bold", color: c, lineLimit: 1 })));
const NAMES = { drive: "Drive", music: "Music", code: "Code", projects: "Projects", chat: "Chat" };
const dock = (size, gap, named = false, keys = DOCK) => HStack({ spacing: gap, align: "top" }, keys.map(k => Link(L[k][0], VStack({ spacing: 4, width: named ? 60 : size },
  ZStack({ width: size, height: size }, Circle({ fill: DOT, width: size, height: size }), Icon(L[k][1], { font: 17, color: DOT_INK, label: L[k][2] })),
  named ? Text(NAMES[k], { font: 13, color: DIM, lineLimit: 1 }) : null))));
const ground = () => Rectangle({ fill: { linear: [TOP, LOW], from: "top", to: "bottom" }, ...FULL });
const foot = (W, y, H) => box(0, y, W, H - y, Rectangle({ fill: FOOT, width: W, height: H - y }));
const week = (today, w, dark) => HStack({ spacing: 0, width: w }, weekOf(today, 1).map(d => {
  const p = partsOf(d), now = d === today, c = dark ? (now ? "#F2F2F7" : DIM) : INK;
  return VStack({ spacing: 4, maxWidth: "infinity" },
    Text(WEEKDAYS[p.weekday].slice(0, 3), { font: 13, weight: now ? "bold" : "regular", color: dark && now ? SUN : c, lineLimit: 1 }),
    Text(String(p.n), { font: 15, weight: now ? "heavy" : "regular", color: c, lineLimit: 1, monospacedDigit: true, opacity: 1 }));
}));

const info = ctx => { const day = dayOf(ctx.now, ctx.timeZone), p = partsOf(day); return { day, p, wd: WEEKDAYS[p.weekday], mon: MONTHS[p.month - 1] }; };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, { day, p, wd, mon } = info(ctx);
    const root = { fullBleed: true, padding: 0, containerBackground: { linear: [LOW, LOW] }, tint: SUN, color: INK, ...FULL };
    if (f === "small") {
      const room = W - 20 - 66, gh = Math.min(26, 26 * room / gothicWidth(wd, 26)), gw = gothicWidth(wd, gh);
      return ZStack({ ...root, align: "topLeading" }, ground(), pin(...scene(0, 100, W, H - 100)),
        pin(box(20, 18, W - 40, 18, label({ tracking: 3 })), box(20, 36, W - 40, 28, month(mon, 20)),
          box(66, 66 + (26 - gh) / 2, gw, gh, gothic(wd, gh)), box(20, 60, 44, 36, dayNum(p.n, 28))));
    }
    if (f === "medium") {
      const gh = 30, gw = gothicWidth(wd, gh), sx = W * 0.61, fy = 112;
      return ZStack({ ...root, align: "topLeading" }, ground(), pin(...scene(sx, 40, W - sx, 147)), foot(W, fy, H),
        pin(box(20, 16, 180, 18, label()), box(20, 30, 200, 42, month(mon, 34)),
          box(20 + Math.min(96, 186 - gw), 64, gw, gh, gothic(wd, gh)), box(44, 62, 80, 42, dayNum(p.n, 34)),
          box(W - 16 - 112, 16, 112, 32, HStack({ spacing: 8 }, ["gmail", "claude", "code"].map((k, i) => Link(L[k][0], Icon(L[k][1], { font: 17, color: INK, width: 32, height: 32, frameAlign: i === 2 ? "trailing" : "center", label: L[k][2] }))))),
          box(16, H - 16 - 32, PILL_W, 32, pill(DOT_INK)),
          box(W - 16 - 112, H - 16 - 32, 112, 32, dock(32, 8, false, ["drive", "projects", "chat"]))));
    }
    const wide = f === "extraWide", xl = f === "extraLarge", cw = wide ? (W - 72) / 2 : W - 40;
    const gh = 44, gw = gothicWidth(wd, gh), dw = 5 * 60 + 4 * 2, dy = H - 20 - 56;
    const top = [box(20, 20, cw, 18, label()), box(20, 36, cw, 58, month(mon, 48)),
      box(20 + Math.min(142, cw - gw), 84, gw, gh, gothic(wd, gh)), box(54, 90, 90, 58, dayNum(p.n, 48)),
      box(20, 148, 30, 2, Rectangle({ fill: INK, width: 30, height: 2 }))];
    if (wide) {
      const rx = 20 + cw + 32;
      return ZStack({ ...root, align: "topLeading" }, ground(), pin(...scene(0, 160, W, H - 160)),
        pin(...top, box(rx, 20, PILL_W, 32, pill()), box(rx, 64, 160, 32, icons(["gmail", "claude", "music", "drive"])),
          box(rx, 108, cw, 44, week(day, cw, false)),
          box(W - 16 - dw, dy, dw, 56, dock(36, 2, true))));
    }
    return ZStack({ ...root, align: "topLeading" }, ground(), pin(...scene(0, 160, W, H - 160)),
      pin(...top, box(W - 16 - PILL_W, 136, PILL_W, 32, pill()), box(20, 156, 112, 32, icons(["gmail", "claude", "music"])),
        xl ? box(20, dy - 16 - 44, W - 40, 44, week(day, W - 40, true)) : null,
        box((W - dw) / 2, dy, dw, 56, dock(36, 2, true))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const { p, wd } = info(ctx); return VStack({ spacing: 0 }, Text(wd.slice(0, 3), { font: 13, weight: "semibold", lineLimit: 1 }), Text(String(p.n), { font: 28, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const { p, wd } = info(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Today's", { font: 15, weight: "semibold", lineLimit: 1 }), Text(wd, { font: 15, lineLimit: 1, minScale: 0.6 }), Text(p.n + " " + MONTH_NAMES[p.month - 1], { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => { const { p, wd } = info(ctx); return Text(wd + ", " + p.n + " " + MONTH_NAMES[p.month - 1]); },
  },
};
