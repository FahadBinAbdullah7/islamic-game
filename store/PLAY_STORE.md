# Google Play listing — Arafah: Dhikr, Dua & Tasbih

Everything needed to fill in Google Play Console. Files are in this folder.

## Upload

- **App bundle:** every GitHub release now has `Arafah-vX.Y.Z-play.aab`. Upload that file (not the APK).
  It is signed with the same key as the APK. In Play Console choose **Play App Signing** and use this key as the *upload key*.
- **Package name (Google Play):** `com.arafah.dhikrdua` (permanent once published). The GitHub APK keeps `com.dhikrjourney.app`; to Play they are separate apps.
- **Version:** from the release tag (v1.0.18 → versionName 1.0.18, versionCode 10018). Every upload needs a higher tag.
- **Target SDK:** 36 (meets Play's current requirement)

## Store listing

**App name (30 max):** `Arafah: Dhikr, Dua & Tasbih`

**Short description (80 max):**
`Dhikr after every prayer, authentic duas, tasbih counter and Azan reminders.`

**Full description (4000 max):**

```
Arafah is a calm daily companion for every prayer. Remember Allah after each salah, live your day with authentic duas, and get a gentle reminder before the Azan — in English, Bangla (বাংলা) and Arabic (العربية).

🕌 DHIKR AFTER EVERY PRAYER
After each salah, open its dhikr. Tap once for each SubhanAllah, Alhamdulillah or Allahu Akbar and watch a beautiful scene come alive — a river flowing from the snow, lanterns lighting up at night, a garden in bloom.

⏰ GENTLE PRAYER REMINDERS
• 10 minutes before the Azan — time to make wudu
• 10 minutes before the prayer time ends — so no prayer slips away
Each reminder shows one short verse or hadith, with its source.

📖 STORY OF THE DAY
Walk through your day with the Sunnah: waking up, wudu, getting dressed, leaving home, work or school, meals, travel and sleep — each moment with its authentic dua.

🕗 YOUR OWN ROUTINE
Plan each day of the week — office, school or home — with your own times. The story follows your hours and asks about each prayer at its real time: at the office, on the way, or at home. Jumuʿah on Fridays, suhoor and iftar in Ramadan.

🤲 DUAS FOR EVERY FEELING
Sad, anxious, grateful, sick, travelling, looking for a job? 50 feelings and situations, each with duas from the Quran and authentic hadith. Tap the reference to read the source.

📿 DHIKR COUNT & DAILY STREAK
See every dhikr you said today, keep your streak going, and grow a garden of good deeds.

🫙 PRIVATE DUA JAR
Seal your personal duas. Arafah reminds you to keep asking — and never shows what you wrote.

🌙 MOON & HIJRI CALENDAR
Tonight's moon from your city, the Hijri date, and the special days ahead — Ramadan, Eid, Arafah, Ashura — with what to do and which duas to read.

✅ AUTHENTIC SOURCES
Every dua, verse and hadith shows its source (Quran, Sahih al-Bukhari, Sahih Muslim, Jami at-Tirmidhi and more) and was checked against the original Arabic text.

🔒 PRIVATE BY DESIGN
No account. No ads. No tracking. Your data stays on your phone. Location is used only on your device to calculate prayer times.

Download Arafah and make every prayer a moment of remembrance.
```

**Category:** Lifestyle (or Books & Reference) · **Tags:** Religion, Prayer
**Contact email:** your developer email (required by Play; not shown in the app)
**Website:** https://arafah-dhikr-dua-tasbih.vercel.app/
**Privacy policy:** https://arafah-dhikr-dua-tasbih.vercel.app/privacy.html

## Graphics (in this folder)

- `icon-512.png` — app icon 512×512
- `feature-graphic-1024x500.png` — feature graphic
- `screenshots/` — 7 phone screenshots, 1080×2160 (Play needs 2–8)

## Data safety form

- **Does your app collect or share any of the required user data types?** → **No**
  (Everything — name, settings, progress, Dua Jar, location — is stored and processed only on the device. Location is turned into a city name on the device from a built-in list; nothing is sent to any server.)
- **Is all user data encrypted in transit?** → not applicable (no data is transmitted)
- **Do you provide a way for users to request that their data be deleted?** → Data is only on the device; uninstalling deletes it.

## App content

- **Ads:** No ads
- **Target audience:** 13+ (general audience). The app is suitable for all ages but is not designed primarily for children; choosing 13+ avoids the Families programme requirements.
- **Content rating questionnaire:** Reference / education. No violence, no user-generated content shared with others, no gambling, no ads. Expected rating: Everyone / PEGI 3.
- **News app:** No · **Government app:** No · **Financial features:** None · **Health:** No

## Sensitive permission declarations

- **Full-screen intent (USE_FULL_SCREEN_INTENT):** declare the core use as **Alarm**: "The app's core function is prayer-time alarms. At the time the user chose (10 minutes before the Azan and before the prayer time ends), a full-screen prayer alarm opens, including on the lock screen, like an alarm clock. Users can turn this off in Settings."
  If Google rejects it, the app still works: reminders arrive as normal notifications.
- **Exact alarms (SCHEDULE_EXACT_ALARM):** user-granted permission; no declaration needed. The app asks the user in Settings ("Reminders on time").
- **Location:** approximate (coarse) only, while the app is in use. No background location.
- **Install packages:** not in the Play build (only in the GitHub APK).

## Before you publish

1. Run an internal or closed test first. New personal developer accounts must run a closed test with at least 12 testers for 14 days before production.
2. Have a qualified scholar review the religious content (duas, hadith, Bangla translations).
3. Add your developer email in Play Console. Add it to the privacy policy too if you want (currently it links to GitHub Issues).
