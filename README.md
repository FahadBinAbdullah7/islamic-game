# Dhikr Journey — an Islamic dhikr game

Native Android app (Expo / React Native). Five 3D dhikr journeys unlocked by real prayer times, a story of the day's duas that follows the Hijri calendar, a calendar, a dua journal and a garden. English, বাংলা, العربية. No backend, no database — everything stays on the phone.

## ⬇ Download the APK

### [**Download Dhikr Journey (Android APK)**](https://github.com/FahadBinAbdullah7/islamic-game/releases/latest/download/DhikrJourney.apk)

Always the newest version · [all releases](https://github.com/FahadBinAbdullah7/islamic-game/releases)

- App code: [`app/`](app/) — see [app/README.md](app/README.md)
- Design: [`docs/superpowers/specs/`](docs/superpowers/specs/)

## Publishing an update

Installed apps check for a newer release every time the home screen opens and show **⬇ Update**. **Settings → Check for updates** checks right away. Progress, garden and journal are kept.

1. Push your code changes to `main`.
2. On GitHub, open **Releases → Draft a new release**. Create a tag higher than the last one, like `v1.1.0`. Write what changed, then **Publish release**.
3. GitHub Actions builds the signed APK (about 10 minutes) and attaches `DhikrJourney-v1.1.0.apk` and `version.json` to the release.
4. Phones see the update the next time the app opens.

The version comes from the tag (`v1.2.3` → version 1.2.3, build 10203); every new tag must be higher than the last.

**No update-check limit:** the app reads `releases/latest/download/version.json`, a plain file download from github.com — not the GitHub API (which allows only 60 checks per hour per connection).

**Signing key:** every build must be signed with the same key or Android refuses the update. GitHub keeps it in the repository secrets `DJ_KEYSTORE_BASE64`, `DJ_KEYSTORE_PASSWORD`, `DJ_KEY_ALIAS`, `DJ_KEY_PASSWORD`. Keep a backup of the key file; if it's lost, people must uninstall and reinstall (which deletes their progress).

## First install on a phone

Open the release link above on the phone → download the `.apk` → allow your browser to install unknown apps → install. The first time you tap **Update** inside the app, Android asks to allow installs from Dhikr Journey — switch it on and tap Update again.
