# `app/fasting.spec.ts`

## Purpose

E2E for starting and ending a fast in the Expo app.

## Public API

`describe('Fasting')`:

- **start, end early after confirming, and save the fast**: Start fast; End
  fast opens "End your fast?"; Cancel keeps it running; confirming shows the
  Fast done takeover ("Ended … early"); a note is typed and Save fast posts once
  to `/api/fasts` with `goalDurationSeconds: 57600` and the note, on the app's
  own origin and no other server; the screen returns to Start fast.
- **a fast past its goal ends without asking and counts as a hit**: with
  Playwright's fake clock, 16 h pass; the ring reads "0:00 left · 100%"; End
  fast skips the dialog; Fast done shows "Goal hit · 16h"; Discard.

Not covered: the save-failure toast, restoring a fast after the app was
closed, other schedules (the screen is fixed to 16:8), the real backend.

## How it works

`page.route('**/api/fasts')` answers 201 and records the request body. The
export is a production build with no `EXPO_PUBLIC_API_URL`, so the app posts to
its own origin; the route matches any host, and the test checks the origin. `page.clock.install()` before load fakes
`Date` and timers; `fastForward` fires the 1 s interval once with the new time.

## Depends on

[support/app](../support/app.md); `features/fasting` in the app.

## Used by

`npm run test:app`, CI `e2e-app`.

## Tests

It is the test.

## Gotchas / TODO

If the e2e build ever sets `EXPO_PUBLIC_API_URL`, update the expected origin.
Keep the route glob host-agnostic.

Tabs stay in the page on web, so text from other tabs is in the DOM too:
match exactly (`getByText('Started', { exact: true })`), since Home shows
"Not started".
