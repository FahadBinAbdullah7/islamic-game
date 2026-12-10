// Signs release builds with the key given in env vars (set from GitHub secrets in CI).
// Every release MUST use the same key, otherwise Android refuses to install the update.
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_SIGNING = `
        release {
            if (System.getenv("DJ_KEYSTORE")) {
                storeFile file(System.getenv("DJ_KEYSTORE"))
                storePassword System.getenv("DJ_KEYSTORE_PASSWORD")
                keyAlias System.getenv("DJ_KEY_ALIAS")
                keyPassword System.getenv("DJ_KEY_PASSWORD")
            }
        }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let g = cfg.modResults.contents;
    if (!g.includes('DJ_KEYSTORE')) {
      g = g.replace(/signingConfigs\s*\{/, (m) => m + RELEASE_SIGNING);
      // in buildTypes.release, use the release key when it is provided
      g = g.replace(
        /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/,
        '$1signingConfig System.getenv("DJ_KEYSTORE") ? signingConfigs.release : signingConfigs.debug',
      );
    }
    cfg.modResults.contents = g;
    return cfg;
  });
};
