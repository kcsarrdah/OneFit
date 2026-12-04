# OneFit e2e docs

End-to-end tests for the two clients, written with [Playwright](https://playwright.dev).
One Markdown file per file in `e2e/`, mirroring the tree
(`app/water.spec.ts` → `docs/app/water.spec.md`); every doc follows
[`_TEMPLATE.md`](_TEMPLATE.md).

## What runs where

| Suite | Config | Target | Server(s) |
|---|---|---|---|
| `app/` | [playwright.app.config](playwright.app.config.md) | The Expo app (`frontend/`) as a static web export, at phone size (375×812) | `npx expo serve` on `dist/` (port 8099) |
| `web/` | [playwright.web.config](playwright.web.config.md) | The Muscle Explorer (`web/`) at desktop (1440×900) and phone (375×812) | the real Go API (port 3099, built into `.tmp/api/`) + `vite preview` (port 4199) proxying `/api` |

Both run in Chromium only. Nothing needs a secret: the app keeps its data in
the browser (AsyncStorage is `localStorage` on web), the one network call it
makes (saving a fast) is stubbed in the spec, and the anatomy API is public.

## How to run

```bash
cd e2e
npm ci
npx playwright install chromium      # once per Playwright version
npm run test:app                     # builds the Expo web export, then runs app/
npm run test:web                     # builds web/ and the API, then runs web/
npm test                             # both
npm run typecheck
E2E_SKIP_BUILD=1 npm run test:app    # reuse frontend/dist (or web/dist) from a previous build
npx playwright test -c playwright.app.config.ts --ui   # debug interactively
```

`frontend/` and `web/` need their own `npm ci` first; `test:web` needs Go.
Locally, an already running server on the same port is reused. Failures keep a
trace and a screenshot in `test-results/` (`npx playwright show-trace <zip>`).

## Coverage

| Flow | Spec | Covered | Not covered |
|---|---|---|---|
| Log a set with the swipe | [workouts.spec](app/workouts.spec.md) | Drag past the threshold logs and opens the rest screen; a short drag springs back; Set 2 logs again; Undo; Finish saves the workout to History | Flick velocity, the rest countdown running out, routines, exercise search, deleting from History |
| Log water | [water.spec](app/water.spec.md) | +250 ml updates the big number and "to go"; intake survives reopening the app; Reset asks first and Cancel keeps it | Goal reached copy, the water fill animation, day rollover |
| Start and end a fast | [fasting.spec](app/fasting.spec.md) | Start; End early asks first (Cancel keeps it running); the Fast done takeover; Save posts to `/api/fasts` (stubbed) with the note; a fast past 16 h ends without asking as "Goal hit" (fake clock) | Save failure toast, restoring a fast after the app was closed, the real backend |
| Muscle Explorer | [explorer.spec](web/explorer.spec.md) | Muscles load from the real API; roster search and selection; Overview/Strength/Flexibility; units persist; the 3D viewer mounts without page errors; the 2D map fallback without WebGL2 | Clicking muscles on the 3D figure, pose mode, sliders reshaping the body, themes, visual regressions |

Not covered at all: native iOS/Android (gestures, haptics, blur and safe areas
differ from web), and the backend's user-data routes (Go tests cover those).
Native e2e with Maestro is the next step if it is worth macOS CI minutes; see
the root README, "CI and e2e".

## CI

`.github/workflows/ci.yml` runs `e2e-app` when `frontend/` or the app specs
change, `e2e-web` when `web/`, `backend/` or the web specs change, and both on
every push to `main`. On failure the HTML report and traces are uploaded as the
`e2e-app-report` / `e2e-web-report` artifacts.

## Index

| File | Doc |
|---|---|
| `playwright.app.config.ts` | [playwright.app.config.md](playwright.app.config.md) |
| `playwright.web.config.ts` | [playwright.web.config.md](playwright.web.config.md) |
| `tsconfig.json` | [tsconfig.json.md](tsconfig.json.md) |
| `support/app.ts` | [support/app.md](support/app.md) |
| `app/water.spec.ts` | [app/water.spec.md](app/water.spec.md) |
| `app/fasting.spec.ts` | [app/fasting.spec.md](app/fasting.spec.md) |
| `app/workouts.spec.ts` | [app/workouts.spec.md](app/workouts.spec.md) |
| `web/explorer.spec.ts` | [web/explorer.spec.md](web/explorer.spec.md) |
