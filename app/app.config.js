// Version comes from the release tag in CI (APP_VERSION=1.2.3 → version 1.2.3, versionCode 10203).
const pkg = require('./package.json');

module.exports = ({ config }) => {
  const version = process.env.APP_VERSION || pkg.version;
  const [a, b, c] = version.split('.').map((x) => parseInt(x, 10) || 0);
  return {
    ...config,
    version,
    android: {
      ...config.android,
      versionCode: a * 10000 + b * 100 + c,
      permissions: [...(config.android?.permissions ?? []), 'REQUEST_INSTALL_PACKAGES'],
    },
    plugins: [...(config.plugins ?? []), './plugins/withReleaseSigning'],
  };
};
