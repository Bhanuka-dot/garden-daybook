# Garden Daybook v43 (offline)

Four apps in one install, one matte dark look, and no internet needed after the first open. Data stays on each device.

| App | Path | What it's for |
|---|---|---|
| Arthur | `arthur/` | One screen over every app. **Today**: overdue (red), management & important, due today, at risk (next 48 h), open meeting points, deadlines in 7 days, purchasing waiting over 3 days, who is off, leave this week, PR budget used. **Week**: done, slipped, stuck, next 7 days. **Lists**: purchasing (needed → requested → ordered → received) and documents required, Excel per list. **Deadlines**: one-off or weekly / monthly / quarterly / yearly. Search box covers every app. Reads Work Hub, Attendance and PR Check but never changes them: tap an item to edit it in its own app. |
| Work Hub | `workhub/` | **Today**: who is off (from Attendance), To do / Done / Ask management tiles, today's tasks by priority, team briefing, morning brief (only what you typed). **Upcoming**: mails, documents, monthly deadlines and everything dated after today. **Meeting**: done today, ongoing, starting tomorrow, ask management, one Copy. |
| G&L Attendance | `attendance/` | Daily marks, month grid, people, leave, Friday rota, Excel export. It decides who is off. **Plan** tab: yearly vacation plan with clash checks (pairs who can't be off together, max per island, gap between vacations), Approve turns a request into AL, Excel export. |
| PR Check | `pr/` | One screen: this month's budget (OXA 1,760 · OSL 800) vs PRs raised and the PR being planned (under / over), item picker from saved items with last price, "PR raised in system" saves it, Jan–Dec year view. |

## Where it runs
GitHub Pages from this repo (`main`, folder `/ (root)`): `https://bhanuka-dot.github.io/garden-daybook/`.
A push to `main` updates every installed device the next time it opens online. Data on the phone stays.
(The `_headers` file is only used if the same folder is ever put on Netlify.)

## Install (online once per device)
- **iPhone:** open the link in **Safari** → Share → **Add to Home Screen**. Add only the Daybook icon.
- **Mac:** Safari → File → **Add to Dock**.
- Open **Arthur**, **Work Hub**, **Attendance** and **PR Planner** once while online, so they're saved for offline use.
- New device only: front page → **Restore from file** → pick your latest backup file.

## Adding tasks fast
Tap **+**. Type one item per line. In the text you can use:
- `OXA` or `OSL` to set the island
- a day such as `tomorrow`, `fri` or `12 dec`
- `!` for Important, `!!` for Management

Tap ☆ on any task to change its priority: Normal → ★ Important → Management.

Swipe a task right to mark it done. Swipe left for Tomorrow or Delete.

iPhone Shortcut link: `…/workhub/#add=Your task text` adds a task straight away.

## Backup
One file holds all apps (Arthur's lists included): front page → **Save backup** (also under ⚙ in Work Hub). Save it weekly to Files or iCloud Drive.

To move to another device, AirDrop the file and **Restore** there. Restore merges: the newest edit of each item wins, and deleted items stay deleted.

Restore also accepts the old single-app backup files.

## Releasing a change
Edit the files, change `VERSION` in `sw.js` (for example `daybook-v37`), push to `main`. Each device updates the next time it opens online.

## Notes
- No staff names or data are in the code (this repo is public). Data lives on each device and moves by backup file only.
- `vendor/exceljs.min.js` is ExcelJS 4.4.0 (MIT), bundled so Excel export works offline. Poppins font: OFL.
- On first open, v36 removes the old walk-through, follow-ups, purchasing, notes and daily logs from Work Hub. It keeps one copy, which you can save under ⚙ → **Save old v35 data**.

## Tests
`node tests/arthur.test.js` checks Arthur's briefing, overdue / at-risk rules, deadline repeats, search and backup merge. No packages needed.
