// Version comes from the release tag in CI (APP_VERSION=1.2.3 → version 1.2.3, versionCode 10203).
// STORE=play makes the Google Play build: no self-updater and no install-packages permission
// (Play allows updates only through Play). Without it, the GitHub APK keeps its in-app updater.
// WEB_BASE=/path sets where the web version is served from (GitHub Pages sub-folder).
const pkg = require('./package.json');
const play = process.env.STORE === 'play';
// permissions the app never needs, removed from every build
const BLOCKED = [
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
  'android.permission.ACCESS_FINE_LOCATION',
  'android.permission.RECORD_AUDIO',
];

module.exports = ({ config }) => {
  const version = process.env.APP_VERSION || pkg.version;
  const [a, b, c] = version.split('.').map((x) => parseInt(x, 10) || 0);
  return {
    ...config,
    version,
    android: {
      ...config.android,
      versionCode: a * 10000 + b * 100 + c,
      // Google Play: its own package name (com.dhikrjourney.app was already taken on Play).
      // The GitHub APK keeps com.dhikrjourney.app so its users go on getting updates.
      ...(play ? { package: 'com.arafah.dhikrdua' } : {}),
      permissions: [...(config.android?.permissions ?? []), ...(play ? [] : ['REQUEST_INSTALL_PACKAGES'])],
      blockedPermissions: [...BLOCKED, ...(play ? ['android.permission.REQUEST_INSTALL_PACKAGES'] : [])],
    },
    extra: { ...config.extra, store: play ? 'play' : 'github' },
    ...(process.env.WEB_BASE ? { experiments: { ...config.experiments, baseUrl: process.env.WEB_BASE } } : {}),
    plugins: [
      ...(config.plugins ?? []).filter((p) => p !== 'expo-build-properties'),
      [
        'expo-build-properties',
        {
          android: {
            // R8 shrinks release builds; Expo creates native views (GLView for the 3D games)
            // by reflection, so their constructors must survive shrinking.
            extraProguardRules: ['-keep class expo.modules.gl.** { *; }', '-keepclassmembers class * extends expo.modules.kotlin.views.ExpoView { <init>(...); }'].join('\n'),
          },
        },
      ],
      './plugins/withReleaseSigning',
    ],
  };
};
