# Deploying OneFit

How to get OneFit onto your iPhone without paying Apple, and where to host the
backend once accounts and sync arrive. Research as of 4 December 2026; prices
change, so check the linked pages before you pay for anything.

**Short version**

| When | What | Cost |
|---|---|---|
| **Tonight** | The app as an installable web app (PWA) on **Vercel Hobby**, added to the Home Screen from Safari. Data stays on the phone. Every push to `main` (or `npx vercel --prod`) reaches the phone on the next open. | **$0** |
| **Accounts + sync** | Go API on **Railway Hobby** with SQLite on a Railway volume, **Firebase Auth** (Google sign-in; the backend already verifies Firebase ID tokens). | **$5/month** (Railway; Firebase Auth is free at this size) |
| **Native app, later** | Apple Developer Program, EAS Build + TestFlight, EAS Update for over-the-air fixes. Add Sign in with Apple next to Google. | $99/year (Apple); EAS free tier |

---

## 1. Tonight: install the PWA

The `frontend/` Expo app already builds for the web (`expo-router`, static
output). This repo adds what iOS needs to install it like an app:

- `frontend/app/+html.tsx`: Home Screen meta tags, safe-area viewport, dark
  background, links to the manifest and icon.
- `frontend/public/manifest.json` and icons (`apple-touch-icon.png`,
  `icon-192.png`, `icon-512.png`).
- `frontend/vercel.json`: build with `npm run export:web`, serve `dist/`,
  clean URLs, and cache headers so a new deploy shows up on the next open.
- `frontend/package.json` scripts: `export:web` and `serve:web`.

### Steps (about 10 minutes)

You do the sign-up and log-in; nothing here needs a credit card.

1. Create a free Vercel account at <https://vercel.com/signup> (sign in with
   GitHub is easiest).
2. In a terminal:

   ```bash
   cd frontend
   npx vercel login
   npx vercel --prod
   ```

   Answer the prompts: set up and deploy → yes; link to existing project → no;
   project name `onefit`; directory `./`. Vercel reads `vercel.json`, so accept
   the detected settings. It prints a URL like `https://onefit-xxxx.vercel.app`.
3. **Optional, recommended:** in the Vercel dashboard, open the project →
   Settings → Git → connect the GitHub repo, and set **Root Directory** to
   `frontend`. Then every merge to `main` deploys by itself and every PR gets
   a preview URL. This is how Claude's fixes reach your phone without you
   running anything.
4. On the iPhone, open the URL in **Safari** (not Chrome), tap **Share** →
   **Add to Home Screen** → **Add**. (On iOS 26 it may be under "⋯" → Share.)
5. Open OneFit from the Home Screen icon. It runs full screen, without
   Safari's bars.

After the first deploy, check that the Oswald numbers and the tab icons load
(they are served from `/assets/node_modules/...` paths).

**Updating:** each deploy is live straight away. The HTML is never cached
(`max-age=0`), so closing and reopening the app picks up the new version; the
hashed JS bundles are cached forever.

### Your data on the PWA

- Everything is stored on the phone, as on native: AsyncStorage becomes
  `localStorage` on the web.
- The Home Screen app has **its own storage**, separate from Safari. Data you
  log in Safari does not appear in the installed app, and the reverse.
- Removing the Home Screen icon deletes its data.
- Safari's 7-day "clear storage of unused sites" rule is reported not to
  apply to Home Screen web apps, but Apple does not document this clearly
  ([Apple forums](https://developer.apple.com/forums/thread/710157),
  [WebKit bug 232302](https://bugs.webkit.org/show_bug.cgi?id=232302)). Until
  sync exists, treat the month as a trial and don't rely on it for data you
  can't lose.

### What works and what doesn't on the web

Checked on the export at 375×812 (Chromium): all tabs, the swipe-to-log flow
(log, spring back, undo, finish into History), water logging and reset, data
surviving a reload. The app e2e suite (8 tests) passes against it.

| Works | Doesn't, or differs |
|---|---|
| All tabs, swipe to log, steppers, water, fasting timer, history | **Haptics**: no vibration API in iOS Safari; the app skips haptics on web |
| Liquid glass panels (CSS `backdrop-filter`) | **Notifications** from `expo-notifications` (fasting reminders) do not fire on web |
| Oswald display type, dark theme, safe areas (`viewport-fit=cover`) | **SF Symbols**: web uses the Material icon fallbacks (`IconSymbol`) |
| Logged data is kept on the phone, so it needs no server | **No offline start**: there is no service worker, so opening the app needs a connection |
| | No widgets, Live Activities, HealthKit, or background tasks |
| | **Saving a finished fast fails**: no API is deployed, and no error message shows. Use Discard to close the screen. The fast is not kept |

The production build logs React error #419 (a Suspense boundary falls back to
client rendering) once on load. It was there before these changes and the app
works.

---

## 2. Research: iPhone install without a paid Apple account

### PWA from Safari: **recommended for now**

No Apple account, no expiry, no app limit, updates on every deploy. Limits are
in the table above. iOS 26 moved "Add to Home Screen" a few taps deeper and
some users report the sheet failing intermittently
([Apple forums](https://developer.apple.com/forums/thread/801602),
[thread 794662](https://developer.apple.com/forums/thread/794662)). Web push
works for Home Screen web apps since iOS 16.4, but OneFit's reminders use
`expo-notifications`, which would need a web-push rewrite and a server.

### Free Apple ID "Personal Team" build from Xcode

- **Expires after 7 days.** Free provisioning profiles last about a week; you
  rebuild and reinstall from the Mac each week
  ([Microsoft free provisioning docs](https://learn.microsoft.com/th-th/previous-versions/xamarin/ios/get-started/installation/device-provisioning/free-provisioning),
  [Apple forums](https://developer.apple.com/forums/thread/81424)).
- **App and device limits.** Widely reported: 3 free-signed apps active per
  device, plus caps on new App IDs per week and on registered devices. Apple
  says it has no formal documentation of the Personal Team limits
  ([Apple DTS](https://developer.apple.com/forums/thread/843534),
  [membership comparison](https://developer.apple.com/support/compare-memberships/)).
- **Capabilities.** Free teams cannot sign capabilities like In-App Purchase
  or push notifications ([Apple forums](https://developer.apple.com/forums/thread/69950)).
  Widgets and Live Activities are app extensions; local ones can install, but
  a widget that reads the app's data needs an App Group, and remote Live
  Activity updates need push. Neither is reliably available on a free team.
  We could not confirm either from Apple; test before planning on them.
- **For OneFit:** this gives the real native app (haptics, SF Symbols,
  blur, local notifications), but means plugging into the Mac weekly and
  generating the iOS project (`npx expo prebuild` / `npx expo run:ios
  --device`). Good as a weekend experiment, not for daily use.

### Sideloading (AltStore, SideStore, Sideloadly)

Outside the EU these tools sign apps with **the same free Apple ID
certificate**, so the same rules apply: 7-day refresh and 3 apps, and the
store app itself takes one slot. SideStore can refresh on the phone over
Wi-Fi without the Mac; AltStore needs AltServer on the same network. You still
need an `.ipa`, which means an Xcode build. AltStore PAL (a real alternative
marketplace) is **EU only**
([Engadget](https://engadget.com/2315074/how-to-sideload-apps-ios-even-in-united-states/),
[AltStore FAQ](https://faq.altstore.io/altstore-world/your-altstore),
[Notebookcheck](https://www.notebookcheck.net/AltStore-could-finally-give-iPhone-users-the-freedom-to-install-what-they-like-but-only-if-you-live-in-the-EU.813841.0.html)).
Not worth it for OneFit: it is the Personal Team build with extra steps.

### Expo Go

**Not an option for SDK 53 on a real iPhone.** The App Store Expo Go supports
one SDK at a time. Expo's troubleshooting page (September 2026) says the App
Store build stops at SDK 54; the SDK 55 build waited months for App Store
approval, and Expo says the next store build will support only SDK 58
([Expo, May 2026](https://expo.dev/changelog/expo-go-and-app-store-may-2026),
[SDK 58](https://expo.dev/changelog/sdk-58),
[SDK 55](https://expo.dev/changelog/sdk-55)). Expo points SDK 55+ projects to
development builds, or to installing a matching Expo Go from
[expo.dev/go](https://expo.dev/go) (simulators, Android). Expo Go also loads
from your Mac's dev server, so it is a development tool, not a way to use the
app day to day. The repo's iOS **simulator** check uses a hand-installed
SDK 53 Expo Go; that is unaffected.

### EAS Update (over-the-air)

Free plan: 1,000 monthly active users; no overage charges on the free plan
([Expo pricing](https://expo.dev/pricing),
[billing FAQ](https://docs.expo.dev/billing/faq/)). It updates JavaScript in
an installed native build, so it needs a native build on the phone first:
useless with Expo Go-less SDK 53 and a 7-day free-signed build, ideal once
there is a TestFlight build.

### APK

`.apk` files are **Android only**. iOS cannot install them.

---

## 3. Research: hosting the Go + Gin API and a database

What the backend needs today: one Go binary, `PORT` from the environment
(already read in `main.go`), `CORS_ORIGINS`, `GIN_MODE=release`, the Firebase
service account (`FIREBASE_CREDENTIALS_PATH`), and a **persistent disk** for
SQLite (`onefit.db`, opened relative to the working directory).

| Option | Price | Sleep / cold start | Disk for SQLite | Notes |
|---|---|---|---|---|
| **Railway Hobby** | $5/month, includes $5 usage; extra billed | No sleep | Volumes, up to 5 GB on Hobby | Usage limit can be set. Simplest for a Go service with a volume ([pricing](https://railway.com/pricing), [plans](https://docs.railway.com/pricing/plans)) |
| Fly.io | Free plan: $5 usage/month, up to 3 Machines; card required (pages disagree; check) | Machines can auto-stop; wake in ~1 s | Volumes | Pay as you go otherwise ([pricing](https://fly.io/pricing)) |
| Render free | $0 | Sleeps after 15 min idle; ~1 min to wake | **Ephemeral**: SQLite lost on restart/sleep | Free Postgres deleted 30 days + 14-day grace after creation ([Render free](https://render.com/docs/free)) |
| Koyeb free | $0, one instance (512 MB, 0.1 vCPU) | Scales to zero after 1 h idle; 1–5 s wake | No persistent volume on free | Being acquired by Mistral; card policy unclear ([scale to zero](https://www.koyeb.com/docs/run-and-scale/scale-to-zero), [instances](https://www.koyeb.com/docs/reference/instances)) |
| Google Cloud Run | Free tier: 2M requests, ~180–240k vCPU-s, 360–450k GiB-s per month | Scales to zero; cold start | No local disk; needs an external DB | Billing account required ([pricing](https://cloud.google.com/run/pricing)) |
| Supabase free | $0: 500 MB Postgres, 50k auth MAU, 5 GB egress | **Paused after 1 week of low activity** | Postgres (not a Go host) | Auth includes Google ([pricing](https://supabase.com/pricing), [pausing](https://supabase.com/docs/guides/platform/free-project-pausing)) |
| Neon free | $0: 100 CU-hours/project/month, 1 GB storage/project | Compute sleeps after 5 min; fast resume | Postgres (not a Go host) | ([plans](https://neon.com/docs/introduction/plans)) |
| Turso free | $0: 100 DBs, 5 GB (third-party figures) | No server to sleep | libSQL (SQLite-compatible), remote | Joining Supabase, so plans may change ([pricing](https://turso.tech/pricing)) |
| **Vercel Hobby** (for the PWA) | $0, non-commercial only; ~100 GB bandwidth/month | Static CDN, no cold start | n/a | Go API is better elsewhere ([Hobby](https://vercel.com/docs/plans/hobby), [fair use](https://vercel.com/docs/limits/fair-use-guidelines)) |

**Why Railway:** the backend is already SQLite via glebarez, and Railway is the
cheapest place that runs a Go server with no sleep **and** a persistent
volume, so no database migration is needed. One user's traffic fits inside
the included $5. Fly.io's free plan is the runner-up (also has volumes;
needs a card). Postgres (Neon or Supabase) only becomes worth it with many
users or if you outgrow one instance.

---

## 4. Research: auth for an Expo app

| | Firebase Auth | Supabase Auth | Clerk |
|---|---|---|---|
| Price at our size | Free; Google/email sign-in free up to 50k MAU with Identity Platform, unlimited on legacy Spark ([limits](https://firebase.google.com/docs/auth/limits), [pricing](https://firebase.google.com/pricing)) | Free: 50k MAU, but the project pauses after a week idle | Free: 50,000 monthly retained users since Feb 2026 ([Clerk pricing](https://clerk.com/articles/clerk-pricing-explained)) |
| Backend fit | **Already wired**: `middleware` verifies Firebase ID tokens | New JWT verification in Go | New JWT verification in Go |
| Expo | `@react-native-firebase/auth` (needs a dev build) or the Firebase JS SDK + `expo-auth-session` for Google (works in the PWA) | `@supabase/supabase-js` + `expo-auth-session` | `@clerk/clerk-expo` |

**Recommendation: Firebase Auth.** The backend already trusts it, it is free,
and the JS SDK's Google sign-in works on the web (the PWA) and in a native
build later.

**Sign in with Apple:** App Store guideline 4.8 says an app that uses a
third-party login (such as Google) must also offer an equivalent login that
limits data to name and email, lets users hide their email, and doesn't track
them. Reviewers in practice ask for Sign in with Apple
([guidelines](https://developer.apple.com/app-store/review/guidelines/),
[Apple forums](https://developer.apple.com/forums/thread/765145)).
Firebase Auth supports Apple as a provider. This only matters for the App
Store; the PWA and free-signed builds are not reviewed. (Sign in with Apple
itself requires the paid developer account.)

---

## 5. The plan, with costs

**Today (one user, your phone): $0/month.**
PWA on Vercel Hobby, data in the phone's localStorage, deploys from `main`.

**Accounts + sync: about $5/month.**

1. Firebase project (free) with Google sign-in; Firebase JS SDK in the app.
2. Backend on Railway Hobby ($5, includes $5 usage): deploy `backend/`, add a
   volume, set `GIN_MODE=release`, `CORS_ORIGINS=https://<your-app>.vercel.app`,
   and the Firebase service account as a secret variable (never commit it).
3. App calls the API with the Firebase ID token; the backend creates the user
   row on first sign-in. Users get UUIDs; a demo account is seeded with dummy
   data.

Backend changes this needs (not in this PR): read the SQLite path from an env
var (so it lives on the Railway volume) and load the Firebase credentials from
an env var rather than only a file path.

**Native app, when you're ready to pay: $99/year + $5/month.**
Apple Developer Program → EAS Build → TestFlight on your phone, EAS Update
(free up to 1,000 MAU) for fixes over the air, Sign in with Apple alongside
Google. This unlocks haptics, widgets, Live Activities and real notifications.

---

## Running the web build locally

```bash
cd frontend
npm run export:web
npm run serve:web
```

Then open <http://localhost:8099>. Or use the launch config `app-export`.
`expo serve` only serves `/` (deep links 404 locally; Vercel serves them via
`cleanUrls`), so start from the root.
