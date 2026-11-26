// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);
const defaultResolveRequest = config.resolver?.resolveRequest;
const nativewindConfig = withNativewind(config);
const nativewindResolveRequest = nativewindConfig.resolver?.resolveRequest;

// Workaround: react-native-css@3.1.0-rc.1 (RN 0.86) omits AssetRegistry from its
// react-native wrapper, which breaks expo-asset on RN 0.88 (Expo SDK 58).
nativewindConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    moduleName === "react-native" &&
    /node_modules[/\\]expo-asset[/\\]/.test(context.originModulePath)
  ) {
    const parentResolver = defaultResolveRequest ?? context.resolveRequest;
    return parentResolver(context, moduleName, platform);
  }
  return nativewindResolveRequest(context, moduleName, platform);
};

module.exports = nativewindConfig;
