# Hand-off: how Garden Daybook is built (reuse for new apps)

Use this to start a new offline app (e.g. a personal all-in-one app) with the same look and the same way of working. Everything here is reusable code and rules. No personal or work data.

## 1. Files to copy
| From this repo | What it is |
|---|---|
| `theme/matte.css` | **Atmosphere Core · Premium Matte Dark**. Every colour, shadow, radius and the font in `--m-*` tokens. Change the look here only. |
| `vendor/fonts/` | Poppins (400/500/600/700) + `OFL-Poppins.txt` licence. Works offline. |
| `sw.js` | Offline cache. Cache-first, versioned. **Bump `VERSION` on every release** and list every file in `FILES`. |
| `manifest.webmanifest`, `icons/` | Home Screen name and icon (180, 192, 512 px). |
| `index.html` | Launcher pattern: flowing background shapes, app tiles (icon, name, one line, arrow), footer credit. |
| `tools/cm_fallback.py` | Adds `rgba()` fallbacks in front of every `color-mix()` so colours work on iPhone 7. |

## 2. Theme rules
- Background: `var(--m-bg)` on a fixed full-screen layer (`body::before`).
- Tiles and cards: `var(--m-tile)` + `var(--m-border)` + `var(--m-shadow)`. Radius: tiles `var(--m-r-tile)` 20px, cards `var(--m-r-card)` 24px.
- Accent lime `--m-lime`, text on lime `--m-on-lime`. Stat colours: amber, violet, orange, blue.
- Text: `--m-text`, secondary `--m-text-2`, labels `--m-eyebrow` (uppercase, letter-spacing 1.5–2px). These greys are lifted to pass WCAG AA on tiles; don't darken them.
- **No glass, no blur, no glow, no coloured shadows.** Depth comes from dark shadows and the 1px top highlight only.
- Each page: `<link rel="stylesheet" href="../theme/matte.css">` and set `data-theme="matte"` on `<html>` before first paint. App-specific CSS maps the `--m-*` tokens onto its own parts under `[data-theme="matte"]`.
- Floating glass-free tab bar `--m-nav`, active item `--m-nav-on`, round lime main button with `--m-fab-shadow`.

## 3. Offline app shell (every app page)
- `<link rel="manifest" href="../manifest.webmanifest">`, `<link rel="apple-touch-icon" href="../icons/icon-180.png">`
- `<meta name="apple-mobile-web-app-capable" content="yes">`, `apple-mobile-web-app-title`, `apple-mobile-web-app-status-bar-style` = `black`, `theme-color` `#000000`
- Register the service worker: `navigator.serviceWorker.register('../sw.js')`
- A **‹ All apps** link back to the launcher (on iPhone Home Screen apps there is no back button).
- **No CDN at runtime.** Put any library in `vendor/` (get it with `npm pack <name>@<version>`).

## 4. iPhone 7 (iOS 15.8 / Safari 15.6) rules
- `color-mix()` is not supported: run `python3 tools/cm_fallback.py <file.html>` after editing CSS. It needs `-rgb` twin tokens (e.g. `--accent-rgb:164,232,112`).
- No regex lookbehind `(?<=`, no `Array.prototype.toSorted`, no `structuredClone`-only code paths.
- `backdrop-filter` is slow on iPhone 7: the matte theme doesn't use it.
- Test: strip all `color-mix` declarations and screenshot the page. It must still look right.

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
