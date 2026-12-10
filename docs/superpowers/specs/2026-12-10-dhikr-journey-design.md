# Dhikr Journey — Design

*Working title. Date: 2026-12-10.*

## 1. Intent

A native mobile app (iOS + Android) that turns daily Islamic remembrance into a gentle game, tied to the player's real day:

- **Waqt Games** — five short 3D tap-to-step dhikr games, one per prayer time, unlocked by the *real* prayer times at the player's location. Each tap = one dhikr; the world transforms from hardship to peace as the count completes. (Inspired by the "lava → paradise" stepping-stone video, `~/Downloads/1909.mp4`.)
- **Story Mode** — a read-and-tap illustrated walk through one day of life (waking, wudu, leaving home, travelling, work, eating, sleeping), each scene teaching the Sunnah dua for that moment. The day's story adapts to the Hijri calendar: on special occasions (Jumu'ah, Ramadan, Arafah, Eid…) occasion scenes are woven in, with narration explaining the day and suggesting its specific duas. (Inspired by the Ayahly app.)

Why: to build a daily habit of dhikr and practical duas that lines up with the player's actual salah and the Islamic year, without turning worship into competition.

**Audience (builder's assumption, not confirmed by owner):** teens and adults; tone calm and warm, not childish.

## 2. Goals

- Real prayer-time-locked daily loop with a streak.
- Accurate Arabic (with harakat), transliteration, and translation for every dhikr/dua, with a cited source.
- Full UI and content in **English, Bangla, Arabic** (Arabic UI is RTL).
- Works fully offline after first launch. **No database, no backend, no accounts.** All state stored on device.
- Original art and world design.

## 3. Non-goals (v1)

- Speech recognition / checking recitation.
- Cloud sync, login, multiplayer, social sharing, leaderboards.
- In-app purchases / ads.
- Quran reading/recitation features.

## 4. Anti-goals (would be a failure even if it works)

- Points, coins, or rankings that make dhikr competitive or transactional.
- Guilt-heavy mechanics (harsh punishment for missed waqts).
- Any incorrect Arabic text, wrong harakat, or unsourced/fabricated dua.
- Copying the reference video's or Ayahly's assets, characters, or exact look.
- Bangla or Arabic text that renders broken (wrong conjuncts, disconnected letters, missing harakat).

## 5. Constraints

- Native app via **React Native (Expo)**, TypeScript; 3D via **three.js / react-three-fiber** (`expo-gl`).
- No server. Location used only on device to compute prayer times.
- Must run acceptably on mid-range Android phones (target 30+ fps in waqt games).
- Recitation audio, if included, must be licensed or recorded for the project.

## 6. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **A. React Native (Expo) + three.js** | Native text shaping handles Bangla conjuncts and Arabic RTL/harakat perfectly; mature libs for prayer times, Hijri, notifications, storage; owner already knows React/TS. Lower 3D ceiling — fine for stylised low-poly. | **Chosen by owner.** |
| B. Unity | Best 3D/VFX, but TextMeshPro does not shape Bangla; Arabic needs plugins; C# learning curve; calendar/prayer logic from scratch. | Rejected — text in 3 scripts is the core of the app. |
| C. Godot 4 | Good 3D and HarfBuzz text shaping, but weak native integration (notifications, location need custom plugins). | Rejected. |

## 7. Decided by the owner

### 7.1 Waqt Games (time-locked)
- One distinct game per waqt. Core mechanic shared: **tap = one dhikr = one step forward**; counter + progress bar; Arabic, transliteration, translation always on screen; environment transforms from hardship to peace as the count nears its target, with a final reveal at completion.
- **Locked to real prayer times** computed on device from location.
- A waqt opens at its prayer time. **If missed, it stays playable but is marked "late"**: it counts as completed (and adds to the garden) but **does not keep the streak**. Only on-time completions extend the streak. "On time" = completed before that waqt's time ends: Fajr at sunrise, Dhuhr at Asr, Asr at Maghrib, Maghrib at Isha, Isha at the next Fajr. A missed waqt stays playable (late) until the prayer-day ends at the next Fajr. *(Builder's call: Fajr ends at sunrise rather than at Dhuhr, per fiqh.)*

Proposed set (builder's proposal, owner has not objected; dhikr assignments must be validated):

| Waqt | Dhikr | World (hardship → peace) |
|---|---|---|
| Fajr | Astaghfirullah ×100 | Stone path over darkness/lava → dawn garden |
| Dhuhr | SubhanAllah 33 / Alhamdulillah 33 / Allahu Akbar 34 | Mountain climb; each set reaches a ledge → summit view |
| Asr | La ilaha illallah ×100 | Rowing a stormy sea → still water, island |
| Maghrib | Evening adhkar (count TBD) | Lighting lanterns along a darkening road |
| Isha | Salawat on the Prophet ﷺ ×100 | Night walk; each count lights a star → full sky |

### 7.2 Story Mode
- **Interaction: read and tap.** Each scene: illustration, short narration, the dua (Arabic + transliteration + translation in user's language), optional 🔊 Listen, then "I've read it" to continue. No microphone.
- **Not time-locked**; playable any time.
- Base day (builder's proposal): waking up, entering bathroom, after wudu, getting dressed, leaving home, boarding a vehicle, entering market/workplace, before eating, after eating, entering home, looking in the mirror, before sleeping.
- **Calendar-driven:** the day's story is assembled from the base scenes plus scenes for any occasion falling on today's date. Occasion scenes include narration explaining the occasion and the specific duas for it. Some occasions **replace** base scenes (e.g., Ramadan: suhoor scene added, "before eating" lunch scene replaced by iftar at Maghrib).

### 7.3 Calendar
- Hijri + Gregorian, computed on device (Umm al-Qura), with a user **±1 day adjustment** for local moon sighting.
- Shows upcoming occasions with countdowns; tapping a day previews that day's story.
- Occasions (initial list): Jumu'ah (weekly), Ayyam al-Bid (13–15 each month), Ramadan, last 10 nights / odd nights, Laylat al-Qadr, first 10 days of Dhul Hijjah, Day of Arafah, Eid al-Fitr, Eid al-Adha, Islamic New Year, Ashura (9–10 Muharram), new Hijri month (crescent dua).
- During Ramadan, waqt games may get light seasonal theming (e.g., Maghrib ends at iftar).

### 7.4 Languages
- English, Bangla, Arabic — UI, narration, translations, occasion explanations. Arabic UI is RTL. Dua Arabic text is always shown in Arabic regardless of language.

### 7.5 Rewards (builder's proposal, owner has not objected)
- **Garden:** a personal garden shared by both modes. On-time waqt → tree; late waqt → flower; story duas → details (lantern, bench, stream); occasion completions → special items (e.g., Ramadan crescent lantern). Grows from bare land to paradise garden over weeks.
- **Dua Journal:** every dua read is collected with its source reference and "when to say it".
- No coins, points, or leaderboards.

## 8. Technical design (builder's calls)

- **Stack:** Expo (managed, dev builds), TypeScript, expo-router, react-three-fiber + drei on expo-gl, Zustand for state.
- **Prayer times:** `adhan` (JS). Settings: calculation method (default by country, e.g. Karachi for BD), Asr madhab (Hanafi/Shafi'i), manual location fallback if permission denied.
- **Hijri:** Umm al-Qura conversion via `Intl` with `islamic-umalqura` calendar or a bundled table; plus user offset.
- **Notifications:** `expo-notifications`, scheduled locally for the next N days, rescheduled on app open and on location/method change.
- **Storage:** AsyncStorage (or MMKV) — settings, per-day waqt completion status (`on_time`/`late`), streak, garden items, journal entries. No database.
- **Content:** bundled JSON — `duas.json` (id, arabic, transliteration, translations{en,bn,ar}, source, audio?), `scenes.json` (base + occasion scenes with narration in 3 languages, dua ids, image), `occasions.json` (Hijri rule → scene ids, replacements), `waqtGames.json`.
- **i18n:** i18next; `I18nManager` RTL for Arabic (requires app reload on switch).
- **Fonts:** an Arabic font with full harakat (e.g. Amiri or Noto Naskh Arabic), Noto Sans Bengali, a Latin font. Verify rendering on both platforms.
- **3D:** low-poly glTF assets, baked lighting, environment transition via a blended progress uniform (sky colour, fog, terrain material lerp, instanced props appearing); haptic on each tap (`expo-haptics`).

## 9. Content & correctness

- Every dua sourced (Hisn al-Muslim reference / hadith), harakat checked by a qualified reviewer before release.
- Bangla and Arabic translations reviewed by native speakers.
- Audio: optional for v1; if included, licensed or recorded.

## 10. Suggested phasing (builder may adjust)

1. Foundation: app shell, i18n (3 langs + RTL), prayer times, Hijri, storage, home "day path".
2. One waqt game end-to-end (Fajr) incl. lock / late / streak.
3. Story mode base day + journal.
4. Calendar + occasions + occasion scenes.
5. Remaining four waqt games.
6. Garden, notifications, polish, store builds.

## 11. Left to the builder

- Exact visual style, art assets, and 3D scene composition (must be original).
- Final app name.
- Exact scene/narration writing (subject to content review).
- Performance tuning, asset formats, and testing strategy.
- Default calculation method per country.
