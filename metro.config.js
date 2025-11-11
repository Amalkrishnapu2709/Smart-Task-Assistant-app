const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// 👇 Explicitly tell Expo Router where your "app" folder is
config.resolver.sourceExts.push("cjs");
process.env.EXPO_ROUTER_APP_ROOT = "./app";

module.exports = config;

