# Garden Daybook v64 (offline)

One install with three parts, all on a dark iPhone look, and no internet needed after the first open. Data stays on each device.

| Part | Path | What it's for |
|---|---|---|
| Notes (home) | `/` | Work notes: **New tasks** (10 ticked → Completed works; a line with *done* or *ongoing* → Meeting note), **Team briefing** (keeps last 5 ticked), **Completed works**, **Coming up**, **Purchasing list** (month by month), **Meeting note** (OXA / OSL; a line with *osl* goes to OSL, else OXA), **My reminder**. Notes / Search switch at the top. |
| Attendance | `attendance/` | Daily marks, month grid, people, leave, Friday rota, vacation plan, Excel export. |
| PR | `pr/` | OXA / OSL tabs. Budget OXA US$1,760, OSL US$800 (tap to change). Type an item: saved names show with their last price, the price fills in (editable), type the count. Line totals, list total, and **Left** or **Over budget**. A separate **PR numbers** table (PR number, total). |

Bottom bar: **Notes · Attendance · PR**.

## Where it runs
GitHub Pages from this repo (`main`, folder `/ (root)`): `https://bhanuka-dot.github.io/garden-daybook/`.
A push to `main` updates every installed device the next time it opens online. Data on the phone stays.
(The `_headers` file is only used if the same folder is ever put on Netlify.)

## Install (online once per device)
- **iPhone:** open the link in **Safari** → Share → **Add to Home Screen**. Add only the Daybook icon.
- **Mac:** Safari → File → **Add to Dock**.
- Open **Notes**, **Attendance** and **PR** once while online, so they're saved for offline use.
- New device only: Notes → **D** → **Restore from file** → pick your latest backup file.

## Adding fast
iPhone Shortcut link: `…/garden-daybook/#add=Your text&to=tasks`
- `to` = any word of a note's name (`tasks`, `team`, `coming`, `purchasing`, `meeting`, `reminder`), or `oxa` / `osl` for Meeting note.
- Leave `to` out to pick the note on screen. One item per line.

## Backup
One file holds Notes, Attendance and PR: Notes → **D** → **Save backup file**. Save it every Friday to Files or iCloud Drive.

To move to another device, AirDrop the file and **Restore** there. Restore merges: the newest edit of each note wins, and deleted notes stay deleted. Older backup files still restore (their Work Hub part only adds to Coming up).

## Releasing a change
Edit the files, change `VERSION` in `sw.js` (for example `daybook-v65`), push to `main`. Each device updates the next time it opens online.

## Notes
- No staff names or data are in the code (this repo is public). Data lives on each device and moves by backup file only.
- `vendor/exceljs.min.js` is ExcelJS 4.4.0 (MIT), bundled so Excel export works offline. Poppins font: OFL.
- v64 removed Work Hub, the old Home page and `general/`. On first open, Work Hub's Coming up items are copied into the Coming up note; the old Work Hub data stays on the device, unused.
- The PR budgets (1,760 / 800) are in `pr/index.html`, so they are visible in this public repo.
