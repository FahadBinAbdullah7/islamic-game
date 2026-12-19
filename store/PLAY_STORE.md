# Google Play listing — Arafah Path: Dhikr & Dua

Everything needed to fill in Google Play Console. Files are in this folder.

## Upload

- **App bundle:** every GitHub release now has `Arafah-vX.Y.Z-play.aab`. Upload that file (not the APK).
  It is signed with the same key as the APK. In Play Console choose **Play App Signing** and use this key as the *upload key*.
- **Package name (Google Play):** `com.arafah.dhikrdua` (permanent once published). The GitHub APK keeps `com.dhikrjourney.app`; to Play they are separate apps.
- **Version:** from the release tag (v1.0.18 → versionName 1.0.18, versionCode 10018). Every upload needs a higher tag.
- **Target SDK:** 36 (meets Play's current requirement)

## Store listing

**App name (30 max):** `Arafah Path: Dhikr & Dua`  ·  under the app icon: `Arafah Path`

**Short description (80 max):**
`Dhikr & zikr counter, daily duas, tasbih and Azan reminders for every namaz`

**Full description (4000 max):** (covers dhikr/zikr/zikir, dua/doa, tasbih/tasbeeh, salah/salat/namaz, Azan/Adhan and Bangla keywords, in natural sentences)

```
Arafah Path is a calm Islamic companion for every prayer. Remember Allah with dhikr (zikr / zikir / dzikir) after each salah, read authentic duas for your whole day, count your tasbih, and get a gentle Azan reminder before every namaz — in English, Bangla (বাংলা) and Arabic (العربية). Free, private and without ads.

🕌 DHIKR & ZIKR AFTER EVERY PRAYER
After Fajr, Dhuhr, Asr, Maghrib and Isha, open the dhikr for that prayer. Tap once for each SubhanAllah, Alhamdulillah, Allahu Akbar, La ilaha illallah, Astaghfirullah or salawat, and watch a beautiful scene come alive — a river flowing from the melting snow, lanterns lighting up over the masjid at night, a garden in bloom, stars filling the sky. A digital tasbih (tasbeeh counter) that turns daily zikr into a peaceful habit, with dozens of scenes that change through the month.

⏰ AZAN & PRAYER TIME REMINDERS
• Shortly before the usual Azan (Adhan) time in your area — time to make wudu
• 10 minutes before the prayer time ends — so no salat slips away (not sent if you have already prayed)
• Optional Tahajjud reminder in the last third of the night
Accurate prayer times (waqt) for your city with all major calculation methods and Hanafi or Shafi Asr. Each reminder shows one short Quran verse or hadith, and the prayer screen can open over the lock screen like an alarm.

📿 DHIKR COUNT & DAILY STREAK
See every dhikr you said today, one by one, and how many times. Keep your daily streak going and grow a garden of good deeds — a tree for every prayer on time.

📖 STORY OF THE DAY — DUAS FOR EVERY MOMENT
Live your day with the Sunnah. A short story walks through your day with the dua for each moment: waking up, the washroom, wudu, getting dressed, leaving home, travelling, work or school, eating, entering and leaving the masjid, visiting the sick, rain and storms, and going to sleep. Morning and evening adhkar, each with Arabic text, easy pronunciation and meaning.

🕗 YOUR OWN DAILY ROUTINE
Office, school or home — plan each day of the week with your own wake-up, work and sleep times. The story follows your hours and asks about each prayer where you are: at the office, on the way, or at home. Jumuʿah prayer on Fridays, suhoor before Fajr and iftar at Maghrib in Ramadan.

🤲 DUAS FOR EVERY FEELING
Sad, anxious, worried, angry, grateful, sick, in debt, travelling, looking for a job or rizq, getting married, hoping for children? 50 feelings and situations, each with duas (doa) from the Quran and authentic hadith — including the dua of Yunus, Quranic duas like Rabbana atina, and the master of forgiveness (Sayyidul Istighfar). Search in English, Bangla or Arabic and share any dua.

🫙 PRIVATE DUA JAR
Seal your personal duas. Arafah Path reminds you to keep asking, shows a fitting dua from the Sunnah — and never shows what you wrote. At each new Hijri month, mark which duas Allah has answered.

🌙 HIJRI CALENDAR & MOON PHASE
Tonight's moon from your city, today's Hijri date beside the English date, and the special days ahead — Ramadan, Laylatul Qadr, Eid ul-Fitr, the Day of Arafah, Eid ul-Adha, Ashura, Shaʿban and the White Days — with what to do and which duas to read, and a reminder before each.

✅ AUTHENTIC SOURCES
Every dua, Quran verse and hadith shows its source (Sahih al-Bukhari, Sahih Muslim, Jami at-Tirmidhi, Sunan Abi Dawud, Sunan Ibn Majah and more), checked word by word against the original Arabic text. Tap a reference to read it at the source.

🌐 FOR MUSLIMS EVERYWHERE
English, বাংলা (দোয়া, যিকির, নামাজ, তাসবিহ, আজান) and العربية. Made for Muslims in Bangladesh, India, Pakistan, Indonesia, Malaysia, the Middle East, Europe, America and around the world. Works offline once set up.

🔒 PRIVATE BY DESIGN
No account. No ads. No tracking. Your name, prayers and duas stay on your phone. Location is used only on your device to calculate prayer times.

Download Arafah Path and make every prayer a moment of remembrance. May Allah accept it from you.
```

**Category:** Lifestyle (or Books & Reference) · **Tags:** Religion, Prayer
**Contact email:** your developer email (required by Play; not shown in the app)
**Website:** https://arafah-dhikr-dua-tasbih.vercel.app/
**Privacy policy:** https://arafah-dhikr-dua-tasbih.vercel.app/privacy.html

## Graphics (in this folder)

- `icon-512.png` — app icon 512×512
- `feature-graphic-1024x500.png` — feature graphic
- `phone-9x16/` — 7 phone screenshots, 1080×1920 (9:16, with headlines) — upload these to **Phone screenshots**
- `tablet-16x9/` — 4 tablet screenshots, 1920×1080 (16:9) — upload to **7-inch** and **10-inch tablet screenshots**
- `screenshots/` — the raw app screens (1080×2160), not for upload (Play needs exactly 16:9 or 9:16)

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

- **Full-screen intent (USE_FULL_SCREEN_INTENT):** declare the core use as **Alarm**: "The app's core function is prayer-time alarms. At the time the user chose (shortly before the usual Azan time and before the prayer time ends), a full-screen prayer alarm opens, including on the lock screen, like an alarm clock. Users can turn this off in Settings."
  If Google rejects it, the app still works: reminders arrive as normal notifications.
- **Exact alarms (SCHEDULE_EXACT_ALARM):** user-granted permission; no declaration needed. The app asks the user in Settings ("Reminders on time").
- **Location:** approximate (coarse) only, while the app is in use. No background location.
- **Install packages:** not in the Play build (only in the GitHub APK).

## Before you publish

1. Run an internal or closed test first. New personal developer accounts must run a closed test with at least 12 testers for 14 days before production.
2. Have a qualified scholar review the religious content (duas, hadith, Bangla translations).
3. Add your developer email in Play Console. Add it to the privacy policy too if you want (currently it links to GitHub Issues).
