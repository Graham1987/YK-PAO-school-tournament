# Tournament Studio 2.1 · Teacher workspaces

## Start here

The [public studio](https://graham1987.github.io/YK-PAO-school-tournament/) still supports local use, printing and manual OneDrive saves. Its Teacher Workspace button explains department setup. GitHub Pages cannot run the account server.

1. On **one host computer**, install [Node.js 24 LTS](https://nodejs.org/en/download) and extract the [department download](https://github.com/Graham1987/YK-PAO-school-tournament/archive/refs/heads/main.zip) outside any public folder.
2. Open **Start Tournament Studio.cmd** on Windows or **Start Tournament Studio.command** on Mac. Alternatively run `node launch.mjs` from the extracted directory. Keep the terminal open.
3. On first launch the Head of PE chooses an admin name and password. Select a private school OneDrive folder synced on this computer or paste its local directory path. Keep the folder available offline. Leaving the field blank stores the files on this host. A browser sharing link cannot be used as a filesystem path.
4. Open **Teacher workspace**, sign in and select your name → **Department**. Confirm your password, expand **Accounts & activity** and invite a teacher. Send the single-use invitation privately. Teachers choose their own names and passwords via **Create workspace**. Invitations expire after 24 hours. Reset codes last 15 minutes and issuing one immediately invalidates previous sessions and passwords.
5. Use the name menu to share a roster with an existing teacher. The recipient copies it into a new class. Removing access prevents new copies. Existing copies and results remain independent. Changes to a roster apply to future tournaments. Use **Print / Save PDF** for the current view or **Tournament report** for all rounds and standings. Department results include completed matches in active and saved events, excluding duplicate saved versions of active sessions.

## Department access and storage

The launcher listens on the host computer only at `http://127.0.0.1:8787`. To serve multiple devices, run one instance behind a school-managed HTTPS reverse proxy on the same host. Set `ORIGIN` to its exact HTTPS origin without a trailing slash, forward the root path and Authorization header to the loopback port, and give teachers the HTTPS address. Restrict access to staff and rate-limit authentication at the proxy. Do not launch separate servers on each teacher's computer or expose the HTTP port directly. Sessions are in memory and end after eight hours, on reload in the browser, or after a server restart. Sign out before leaving a shared computer. Local mode is separate, accessible to anyone using that browser profile.

The selected parent contains `Tournament Studio/<teacher name> - <short ID>/workspace.json` for each registered teacher. The host's OneDrive client handles synchronization. Anyone with direct folder access can read the files. Keep the folder private to the service operator. The account database, password hashes and storage path stay in `~/.studio-private` on the host. Back up both locations securely with the server stopped. To migrate, stop the server, copy the whole Tournament Studio directory, update the absolute directory in `storage.json` in the private directory and restart. Keep the account database. Never edit, merge or rename workspace files in OneDrive while running.

Use school-approved storage and hosting before entering student records. This pilot has no automatic merge of concurrent edits. Reload after a stale-save warning and reconcile unsaved changes. The server checks one revision per workspace. PDF files are created only through the print dialog.

## Tests

Run `python tests/setup.py`, `python tests/teachers.py` and `python tests/browser.py` with Node 24, Python Playwright, Chromium and pdftotext available. These use disposable local folders and browser contexts. They do not test actual Microsoft sync or a school network.


A browser based PE tournament desk, built from the v1.11 local project. It keeps the original sport artwork and supports English, English plus Mandarin, and Mandarin only. English is the default.

## Sports and formats

Choose badminton, table tennis, tennis, pickleball, squash, basketball, football, handball, volleyball, athletics, or a custom sport. These match the v1.11 sport list. The original artwork files remain in `assets/`; the app preloads lightweight JPEG copies from `assets/web/` so the chosen sport image appears without waiting on large PNG downloads.

Available formats are round robin, knockout, Dynamic Challenge Ladder, king of the court, Swiss, skills circuit, and team tournament.

Rules follow the selected event:

- Racket sports start with singles and point scoring. Doubles and team modes are available.
- Basketball, football, handball, and volleyball start in team mode with a 2–5 minute timer. Round robin and Swiss use adjustable win, draw, and loss table points (defaults: 3/1/0), so a football draw is valid. Knockout matches require a winner.
- Athletics starts as a timed skills challenge.
- The Dynamic Challenge Ladder lets a lower ranked player challenge anyone above them. A higher ranked player may challenge someone at the same rank or above. A pair cannot meet twice in the same round. Rank gap point swings are adjustable, and standings update after each result.
- The teacher can join as a player and run a themed learning challenge worth one point to each side as a win/loss exchange. Match targets can be set from 3–15 points or timed from 2–5 minutes. Refereeing can optionally earn points.

## Classes, sessions, and shared saving

Create classes, import a student roster from CSV, arrange teams, track matches and standings, and save a named session to resume later. Data is saved in this browser on this device. Backup and restore use JSON files.

For a shared department file, use **Shared OneDrive** and choose a JSON file in a OneDrive folder synced to this device. On supported browsers, later changes are written to the selected file. Each colleague must connect the same shared file. This is file based saving through OneDrive sync, not live multi-user editing; simultaneous edits can overwrite each other. The JSON open/download controls provide a manual fallback when browser file access is unavailable.

## Run locally

Keep `index.html`, `app.js`, `core.js`, and the `assets` folder together. Open `index.html` in a current browser, or serve this folder from a local web server. GitHub Pages serves the same static app over HTTPS.

Run the core format checks with:

```sh
node tests/core.test.js
node tests/stress.test.js
```

The stress checks cover odd and even class sizes, round-robin pair coverage, knockout completion and byes, repeated Swiss and king-of-the-court rounds, ladder eligibility, league scoring, and referee conflicts during staggered live matches across 1, 2, 4, and 8 courts.

### Ladder and shared-file updates

The Challenges page previews each player's potential gain and lists current-round matches directly below the controls. Record results there and check the updated standings before starting another round. The scoring panel now keeps names in fixture order. Check earlier results if you suspect a score was recorded against the wrong player.

Shared OneDrive uses a synced folder. Reopen your existing file once after upgrading. The browser stores a local copy for comparison before each write. If the content changed elsewhere, the app disconnects. Download your local backup before opening the updated shared file and reconciling any differences. Use Disconnect to stop automatic writes. Restoring a separate backup also disconnects the previous file. Keep one editor at a time because sync delays and simultaneous writes can still cause conflicts.

With Python Playwright and Chromium installed, run `python tests/browser.py` for navigation, ladder scoring, court assignment and shared-file checks. The test substitutes browser storage for the system file pickers and does not contact OneDrive.
