// This script generates placeholder PNG assets for the app.
// Run: node assets/generate-assets.js
// In production, replace with actual app artwork.

const fs = require('fs');
const path = require('path');

// Minimal 1x1 PNG in base64 (dark blue pixel)
const PLACEHOLDER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

const files = ['icon.png', 'splash.png', 'adaptive-icon.png', 'favicon.png'];

files.forEach((file) => {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, PLACEHOLDER_PNG);
    console.log(`Created ${file}`);
  }
});
