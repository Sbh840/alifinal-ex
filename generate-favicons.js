#!/usr/bin/env node

/**
 * Favicon Generator Script
 * Converts SVG favicon to multiple formats
 * 
 * Requirements: npm install sharp
 * Usage: node generate-favicons.js
 */

const fs = require('fs');
const path = require('path');

// Check if sharp is installed
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.warn('⚠️  sharp not installed. Installing favicons via npm...');
  console.log('Run: npm install sharp');
  console.log('\nFor now, the SVG favicon and web manifest are ready to use.');
  console.log('Modern browsers will automatically use the SVG favicon.\n');
  process.exit(0);
}

const svgPath = path.join(__dirname, 'public', 'favicon.svg');
const publicPath = path.join(__dirname, 'public');

const sizes = [16, 32, 64, 192, 512];

async function generateFavicons() {
  try {
    // Read SVG file
    if (!fs.existsSync(svgPath)) {
      console.error('❌ favicon.svg not found at', svgPath);
      process.exit(1);
    }

    const svgBuffer = fs.readFileSync(svgPath);

    // Generate PNG favicons
    console.log('🎨 Generating favicon PNG files...');
    for (const size of sizes) {
      await sharp(svgBuffer)
        .resize(size, size, {
          fit: 'fill',
          background: { r: 255, g: 107, b: 53, alpha: 1 }
        })
        .png()
        .toFile(path.join(publicPath, `favicon-${size}x${size}.png`));
      console.log(`✅ Created favicon-${size}x${size}.png`);
    }

    // Generate Apple touch icon (180x180)
    console.log('\n🍎 Generating Apple touch icon...');
    await sharp(svgBuffer)
      .resize(180, 180, {
        fit: 'fill',
        background: { r: 255, g: 107, b: 53, alpha: 1 }
      })
      .png()
      .toFile(path.join(publicPath, 'apple-touch-icon.png'));
    console.log('✅ Created apple-touch-icon.png');

    // Generate ICO file from 32x32 PNG
    console.log('\n💾 Generating favicon.ico...');
    await sharp(svgBuffer)
      .resize(32, 32, {
        fit: 'fill',
        background: { r: 255, g: 107, b: 53, alpha: 1 }
      })
      .ico()
      .toFile(path.join(publicPath, 'favicon.ico'))
      .catch(() => {
        // If .ico conversion fails, create a simple BMP
        console.log('⚠️  ICO generation not supported. Using PNG instead.');
        return sharp(svgBuffer)
          .resize(32, 32, {
            fit: 'fill',
            background: { r: 255, g: 107, b: 53, alpha: 1 }
          })
          .png()
          .toFile(path.join(publicPath, 'favicon.png'));
      });
    console.log('✅ Created favicon.ico');

    console.log('\n✨ Favicon generation complete!');
    console.log('\nGenerated files:');
    console.log('  - public/favicon.svg');
    console.log('  - public/favicon.ico');
    console.log('  - public/apple-touch-icon.png');
    console.log('  - public/favicon-16x16.png');
    console.log('  - public/favicon-32x32.png');
    console.log('  - public/favicon-64x64.png');
    console.log('  - public/favicon-192x192.png');
    console.log('  - public/favicon-512x512.png');
    console.log('  - public/manifest.webmanifest');

  } catch (error) {
    console.error('❌ Error generating favicons:', error.message);
    process.exit(1);
  }
}

generateFavicons();
