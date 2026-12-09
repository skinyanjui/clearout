# Clearout

Hyperlocal marketplace for garage junk in the Evansville tristate. Snap a photo, get a price, book a pickup.

## Layout

- `src/` — app code, split into `1-core.js` (state, rules, data helpers), `2-views.js` (screens), `3-flow.js` (posting, booking, sheets), `4-app.js` (data sync, routing).
- `index.html` — page shell and styles.
- `build.sh` — joins `src/` into `index.html` and writes `dist/index.html`, the single file that ships.
- `test/` — Playwright suites (`python3 test/run.py`), run against a mock of the artifact database in `test/mock.js`.

## Build

```sh
./build.sh
```

## Test

```sh
pip install playwright && playwright install chromium
python3 test/run.py
```

The app currently runs as a Claude artifact and stores data in the artifact database. A production database is not connected yet.
