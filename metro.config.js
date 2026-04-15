const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Support PDF files
config.resolver.assetExts.push('pdf', 'epub');

module.exports = config;
