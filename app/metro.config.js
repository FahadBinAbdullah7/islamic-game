// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// 3D models ship as assets
if (!config.resolver.assetExts.includes('glb')) config.resolver.assetExts.push('glb');

// three's CommonJS build calls Node's process.emitWarning, which React Native lacks.
// Always resolve `three` to its ES module build.
const threeModule = path.resolve(__dirname, 'node_modules/three/build/three.module.js');
const upstream = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'three') return { type: 'sourceFile', filePath: threeModule };
  return (upstream ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
