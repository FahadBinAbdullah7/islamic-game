# How to publish Arafah on Google Play — step by step

Everything you type or upload is already prepared in `store/PLAY_STORE.md`, `store/icon-512.png`,
`store/feature-graphic-1024x500.png`, `store/screenshots/` and the release file `Arafah-vX.Y.Z-play.aab`.

---

## Part 0 — Signing key (one-time)

The Play version uses its own package name, `com.arafah.dhikrdua`, so to Google it is a new app, separate from the GitHub APK (`com.dhikrjourney.app`).
When Play Console asks about **Play App Signing**, choose the default: **let Google generate and manage the app signing key**.
The bundles from GitHub are signed with your key, which becomes the *upload key*. Keep the keystore backup safe: it is needed for every future upload.

---

## Part 1 — Create the developer account (1–3 days)

1. Go to **https://play.google.com/console/signup** and sign in with the Google account that will own the app (use one you'll keep forever).
2. Choose the account type:
   - **Personal**: for an individual. Needs government ID verification and must run a **closed test (12 testers, 14 days)** before production.
   - **Organization**: needs a **D-U-N-S number** (free from Dun & Bradstreet, takes days to weeks), and has no 12-tester rule.
3. Fill in the developer name (shown on Play, e.g. "Arafah Apps" or your name), contact email, phone and website (`https://arafah-dhikr-dua-tasbih.vercel.app/`).
4. Pay the **one-time US$25** fee by card.
5. **Verify your identity**: upload your NID or passport; the name must match the payment card. Verify your phone and email.
6. Answer the short questions about your Android experience and how many apps you plan to publish.
7. Wait for the "account verified" email (usually hours to a few days).

---

## Part 2 — Create the app

1. Play Console → **Home → Create app**.
2. **App name:** `Arafah: Dhikr, Dua & Tasbih`
3. **Default language:** English (United States). You can add Bangla and Arabic listings later.
4. **App or game:** App. **Free or paid:** Free (you can never change a free app to paid).
5. Tick the two declarations (Developer Program Policies, US export laws) → **Create app**.

---

## Part 3 — "Set up your app" tasks on the Dashboard

Open **Dashboard → Set up your app** and do each task:

### 3.1 Privacy policy
`https://arafah-dhikr-dua-tasbih.vercel.app/privacy.html`

### 3.2 App access
"All functionality is available without special access" (no login).

### 3.3 Ads
"No, my app does not contain ads."

### 3.4 Content rating
1. Email for rating: your email. Category: **Reference, News, or Educational** (or "All other app types").
2. Answer **No** to violence, sexuality, language, controlled substances, gambling, user interaction/sharing, location sharing with others, and digital purchases.
3. Submit. Expected result: **Everyone / PEGI 3 / 3+**.

### 3.5 Target audience and content
- Age groups: tick **13–15, 16–17, 18 and over** (do not tick under-13 groups; that would put the app in the Families programme with extra rules).
- "Could the app appeal to children?" → **No** (or answer honestly; if Yes, extra checks apply).

### 3.6 News apps
No.

### 3.7 Data safety
- "Does your app collect or share any of the required user data types?" → **No.**
- Confirm. (Everything stays on the device; location is processed on the device only.)
- Data deletion: not needed, because no data is collected.

### 3.8 Government apps
No. **Financial features:** "My app doesn't provide financial features". **Health apps:** No (not a health app).

### 3.9 Advertising ID
"No, my app does not use the advertising ID."

### 3.10 Main store listing (Grow → Store presence → Main store listing)
- **App name, short description and full description**: copy from `store/PLAY_STORE.md`.
- **App icon**: `store/icon-512.png`
- **Feature graphic**: `store/feature-graphic-1024x500.png`
- **Phone screenshots**: upload the 7 files from `store/screenshots/` in order (01-home first).
- Tablet screenshots: optional; skip.
- Save.

### 3.11 Store settings
- **App category:** Lifestyle (or Books & Reference). **Tags:** Religion, Prayer, Lifestyle.
- **Contact details:** email (required, shown publicly), website (the product page above).

---

## Part 4 — Permission declarations (Policy → App content)

When you upload the first bundle, Play may ask about:

- **Full-screen intent** (the prayer screen over the lock screen): choose **"Alarm"** as the core use and paste:
  > "Arafah's core function is prayer-time alarms. At the times the user chooses (shortly before the usual Azan time and before the prayer time ends) a full-screen prayer alarm opens, including on the lock screen, like an alarm clock. Users can turn it off in Settings."
  If Google refuses, the app still works; reminders arrive as normal notifications.
- **Exact alarms:** nothing to declare (the app uses the user-granted permission).
- **Location:** approximate, foreground only; no background location declaration needed.

---

## Part 5 — Get the bundle

1. Open **https://github.com/FahadBinAbdullah7/islamic-game/releases/latest**.
2. Download **`Arafah-vX.Y.Z-play.aab`** (not the `.apk`).

---

## Part 6 — Testing (required before production for new personal accounts)

### 6.1 Internal testing (optional, minutes)
1. **Test and release → Testing → Internal testing → Create new release.**
2. First time: accept **Play App Signing** (see Part 0 for which key).
3. Upload the `.aab`. Release name fills in automatically (1.0.18). Release notes: short "What's new".
4. **Testers** tab → create an email list with your own Gmail(s) → save → copy the **opt-in link**, open it on your phone and install from Play. Check that everything works.

### 6.2 Closed testing (the 12-testers / 14-days rule)
1. **Testing → Closed testing → Create track** (or use "Alpha").
2. Create a release with the same `.aab`, choose countries (e.g. Bangladesh + others), and roll out.
3. Add **at least 12 testers** (an email list, or a Google Group so they can join themselves). Share the opt-in link.
4. Testers must **opt in, install and keep the app** for **14 consecutive days**. Ask them to open it a few times and leave feedback (Play's tester feedback form).
5. Send them updates during the test if you fix things (new tag → new `.aab` → new closed release); this shows Google active testing.

### 6.3 Apply for production
After 14 days, **Dashboard → Apply for production**. You answer questions such as:
- How you recruited testers and how many.
- What feedback you received and what you changed.
- Who the app is for and why it is valuable ("a private daily dhikr and dua companion for Muslims, with prayer reminders, in English, Bangla and Arabic").
Google replies within about 7 days.

---

## Part 7 — Production release

1. **Test and release → Production → Countries/regions**: add all countries (or the ones you want).
2. **Create new release** → upload the `.aab` (or "Add from library" to promote the tested build) → release notes.
3. **Review release → Start rollout to Production**. A **staged rollout** (e.g. 20%) is safer; raise it to 100% after a few days.
4. Google reviews the first release (usually 1–7 days). You get an email when it is live.
5. Your listing: **https://play.google.com/store/apps/details?id=com.arafah.dhikrdua** (the website's Google Play button already points here).

---

## Part 8 — Every update after that

1. I make the changes and push; you (or I) create a GitHub release with a **higher tag** (v1.0.19, v1.0.20…).
2. GitHub builds `Arafah-vX.Y.Z-play.aab` automatically.
3. Play Console → **Production → Create new release** → upload it → notes → roll out.
4. The version code rises automatically with the tag; Play rejects a bundle whose version code is not higher than the last one.

---

## Common rejections and how to avoid them

- **Metadata:** don't use words like "best", "#1", "free" in the title or icon, or other apps' names.
- **Misleading claims:** the listing must match what the app does (the prepared text does).
- **Broken privacy link:** keep the website online.
- **Full-screen intent:** if refused, answer the email or remove the declaration; the app still works.
- **Religious content:** keep sources visible (they are) and get the scholar review done before launch.

## Checklist

- [ ] Signing key decided (Part 0)
- [ ] Developer account verified
- [ ] App created
- [ ] All "Set up your app" tasks green
- [ ] Store listing and graphics uploaded
- [ ] Internal test installed and checked on your phone
- [ ] Closed test: 12 testers × 14 days
- [ ] Production access approved
- [ ] Production rollout
- [ ] Website's Play button works
