#!/bin/bash

# Spotlink Safari Extension Build Script
set -e

echo "🔨 Building Spotlink Safari Extension..."

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf build/
xcodebuild clean -project spotlink.xcodeproj -scheme spotlink > /dev/null 2>&1 || true

# Generate Xcode project
echo "⚙️  Generating Xcode project..."
xcodegen generate

# Build the extension
echo "🏗️  Building Safari extension..."
xcodebuild -project spotlink.xcodeproj -scheme spotlink -configuration Release build

# Create build directory and copy artifacts
echo "📦 Packaging build artifacts..."
mkdir -p build
BUILD_DIR=$(xcodebuild -project spotlink.xcodeproj -scheme spotlink -configuration Release -showBuildSettings | grep "BUILT_PRODUCTS_DIR" | head -1 | cut -d= -f2 | xargs)

cp -R "$BUILD_DIR/spotlink.app" build/
cp -R "$BUILD_DIR/spotlink-extension.appex" build/

# Copy extension resources to the proper location
echo "📋 Copying extension resources..."
EXTENSION_RESOURCES="build/spotlink.app/Contents/PlugIns/spotlink-extension.appex/Contents/Resources"
mkdir -p "$EXTENSION_RESOURCES"

# Copy Safari-specific files
cp manifest_safari.json "$EXTENSION_RESOURCES/manifest.json"
cp script_safari.js "$EXTENSION_RESOURCES/script_safari.js"
cp style.css "$EXTENSION_RESOURCES/style.css"
cp options_safari.html "$EXTENSION_RESOURCES/options.html"
cp options_safari.js "$EXTENSION_RESOURCES/options.js"
cp -r media "$EXTENSION_RESOURCES/"

# Sign the app with valid certificate
echo "🔐 Signing the application..."
CERT_ID=$(security find-identity -p codesigning -v | grep "Apple Development" | head -1 | cut -d'"' -f2 | cut -d'(' -f1 | xargs)
if [ -n "$CERT_ID" ]; then
    codesign --force --sign "$CERT_ID" --deep build/spotlink.app
    echo "✅ App signed with: $CERT_ID"
else
    echo "⚠️  No valid signing certificate found. Extension may not load in Safari."
fi

echo "✅ Build completed successfully!"
echo "📍 Build artifacts available in: ./build/"
echo ""
echo "🚀 To install:"
echo "   1. Open build/spotlink.app"
echo "   2. Enable the extension in Safari preferences"
echo "   3. Configure hotkey in extension options"