# Garden Daybook: offline edition

Three apps, one Atmosphere Core look (theme/matte.css), that work with no internet on Mac, iPhone and iPhone 7 (iOS 15). Data stays on each device.

| App | Path | What it does |
|---|---|---|
| Work Hub | `workhub/` | Smart capture (D R T W M B E C N P codes), Today work plan, follow-ups by person, Ongoing, Log, Hub |
| G&L Attendance | `attendance/` | Daily marks, month grid, people / leave / Friday rota, Excel export |
| PR Planner | `pr/` | Purchase requests per resort, budget left, price history, PR text and sheet lines |
| Signature Pad | `signpad/signpad.html` | Standalone single file. Casual staff write their name and sign; exports signature sheet PDF/PNG, PNG zip, attendance Excel with signatures, monthly sign-in sheet. Rebuild with `python3 tools/build_signpad.py` |

## Publish (one time)
GitHub repo → **Settings → Pages** → Source: *Deploy from a branch* → pick the branch with these files, folder `/ (root)` → Save.
Link: `https://<user>.github.io/garden-daybook/`

## Install on each device (online once)
- **iPhone / iPhone 7:** open the link in **Safari** → Share → **Add to Home Screen**.
- **Mac:** Safari → File → **Add to Dock** (or Chrome → Install).
- Add **only the Daybook icon**. On iPhone each Home Screen icon has its own separate storage.

## Backup and moving data
- Work Hub: Hub → Sync and backup → **Save backup file** / **Restore from file**.
- Attendance: Export → **Save backup file** / **Restore from backup file**.
- Move data between devices: save the file → AirDrop → Restore there. Restore merges records.

## Updating
Edit files, then bump `VERSION` in `sw.js` (e.g. `daybook-v2`). Devices fetch the new version the next time they open the app online.

## Notes
- `vendor/exceljs.min.js` is ExcelJS 4.4.0 (MIT), bundled so Excel export works offline.
- Every `color-mix()` has a plain `rgba()` fallback in front of it, so colours still show on Safari 15.
- No names or staff data in the code. All records live in each device's local storage.
