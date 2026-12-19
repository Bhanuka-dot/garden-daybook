# Hand-off: how Garden Daybook is built (reuse for new apps)

Use this to start a new offline app (e.g. a personal all-in-one app) with the same look and the same way of working. Everything here is reusable code and rules. No personal or work data.

## 1. Files to copy
| From this repo | What it is |
|---|---|
| `theme/matte.css` | **Atmosphere Core · Premium Matte Dark**. Every colour, shadow, radius and the font in `--m-*` tokens. Change the look here only. |
| `vendor/fonts/` | Poppins (400/500/600/700) + `OFL-Poppins.txt` licence. Works offline. |
| `sw.js` | Offline cache. Cache-first, versioned. **Bump `VERSION` on every release** and list every file in `FILES`. |
| `manifest.webmanifest`, `icons/` | Home Screen name and icon (180, 192, 512 px). |
| `index.html` + `notes/` | Home page = Notes (v64). It loads `notes/notes.css` (not `theme/bento.css`) plus `shared/bento.js` for the bottom dock. |
| `tools/cm_fallback.py` | Adds `rgba()` fallbacks in front of every `color-mix()` so colours work on iPhone 7. |

## 2. Theme rules (v62: iOS dark + Liquid Glass)
- `theme/bento.css` is loaded last and decides the look. Change colours in its token block only.
- Apple dark-mode system colours: page `#000`, grouped blocks `#1C1C1E`, raised `#2C2C2E`, fills `rgba(118,118,128,.24)`, separators `rgba(84,84,88,.6)`, text `#FFF` / secondary `#98989F`.
- One accent: systemGreen `#30D158` (selected tab, main buttons, ticks). systemRed `#FF453A` only for overdue / important.
- SF system font. Large titles 34 px bold, body 17 px, labels 13 px.
- Menus are frosted glass (`--bar`, `--glass-blur`, `--glass-edge`): the tab bar at the bottom (apps, icon + label) and the section control at the top of Attendance.
- Main buttons: green capsule, black text. Other buttons: grey fill, no border. No coloured shadows on content.
- Every tap target at least 44 px.

## 3. Offline app shell (every app page)
- `<link rel="manifest" href="../manifest.webmanifest">`, `<link rel="apple-touch-icon" href="../icons/icon-180.png">`
- `<meta name="apple-mobile-web-app-capable" content="yes">`, `apple-mobile-web-app-status-bar-style` = `black-translucent`, `theme-color` `#000000`
- Register the service worker: `navigator.serviceWorker.register('../sw.js')`
- **No CDN at runtime.** Put any library in `vendor/`.

## 4. Devices
- Built for current iPhones (iOS 18 and later). iPhone 7 / iOS 15 is no longer supported, so `backdrop-filter`, `:has()` and `color-mix()` are used freely. `tools/cm_fallback.py` is kept only for old pages.

## 5. Data pattern
- Data lives in `localStorage` on each device, one **unique key prefix per app** (e.g. `wh.`, `gl-att/`, `pr.`). Nothing on a server.
- **Never put real data in the code** (the repo can be public). Seed real data with a backup file sent outside git, then Restore it in the app.
- Every app has **Save backup file** (iPhone: share sheet → Save to Files) and **Restore from file** (merge by id, newer `up`/`ts` wins).
- Storage limit is about 5 MB per site; text data is tiny (about 100 KB for a busy year).

## 6. Install and use
1. GitHub → repo → Settings → Pages → branch, `/ (root)` → Save.
2. On each device, open the link in **Safari** → Share → **Add to Home Screen**. Mac: Safari → File → Add to Dock.
3. Add **one** icon only (the launcher). On iPhone each Home Screen icon has its own separate storage.
4. Back up every Friday. Deleting the icon or clearing Safari website data deletes the data.

## 7. Testing
- Playwright (Chromium): load the launcher, wait for the service worker, `context.setOffline(true)`, reload, open each app, restore a real backup, check numbers, screenshot each tab.
- Check: no page errors, fonts load offline, no element has `backdrop-filter`.
- Grep the repo before every push for names, prices or other private text.

## 8. Starter prompt for a new session
> Build a new offline web app in this repo using the approach in `docs/HANDOFF.md` from `Bhanuka-dot/garden-daybook`: copy `theme/matte.css`, `vendor/fonts/`, `sw.js`, `manifest.webmanifest`, `icons/` and `tools/cm_fallback.py`, follow the theme, iPhone 7, data and backup rules, keep all real data out of the code, and test offline with Playwright. Here is my draft: …
