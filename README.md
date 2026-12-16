# Tournament Studio v2.0 — Complete Department Edition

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

The stress checks cover odd and even class sizes, round-robin pair coverage, knockout completion and byes, repeated Swiss and king-of-the-court rounds, ladder eligibility, and league scoring.
