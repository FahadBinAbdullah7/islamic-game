# Dhikr Journey

A native (Expo / React Native) Islamic dhikr game. No backend, no database — everything is on the phone.

- **Waqt games** — five 3D tap-to-step dhikr journeys, unlocked by real prayer times (computed on-device with `adhan`).
  On time → a tree in your garden and the streak continues; late → a flower, streak resets.
- **Story of the day** — read-and-tap duas through a day; the day's scenes change with the Hijri calendar
  (Jumuʿah, Ramadan, odd nights, Arafah, Eid, Ashura, white days, new month).
- **Calendar**, **Dua Journal**, **Garden**. English / বাংলা / العربية (RTL).

## Run

```bash
npm install
npx expo start          # scan the QR code with Expo Go (Android / iOS)
```

Expo Go is enough for development (the update button only appears in the installed APK). Releases are built by GitHub Actions — see the root README.

## Layout

| Path | What |
|---|---|
| `src/app/` | screens (Expo Router): home, `waqt/[id]` game, story, calendar, journal, garden, settings |
| `src/game/RunnerScene.tsx` | the 3D runner (react-three-fiber): one engine, five themes |
| `src/content/` | duas (with sources), story scenes, occasion rules, waqt game definitions |
| `src/lib/` | prayer times, Hijri, i18n, on-device store (zustand + AsyncStorage), local notifications |
| `src/lib/updater.ts` | in-app update check + install from GitHub Releases |
| `app.config.js`, `plugins/withReleaseSigning.js` | version from the release tag; release signing from env vars |
| `metro.config.js` | forces `three` to its ES-module build (the CJS build crashes on React Native) |

## Before release — content review (required)

Every entry in `src/content/duas.ts` and every narration in `src/content/scenes.ts` must be checked by a
qualified reviewer: Arabic harakat, transliteration, Bangla & Arabic translations, and source references.
