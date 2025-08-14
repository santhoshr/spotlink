#!/bin/bash

# Spotlink Chrome to Safari Extension Converter
# This script converts the Chrome extension to Safari-compatible format

echo "🔄 Converting Spotlink Chrome Extension to Safari..."

# Create Safari extension directory
SAFARI_DIR="spotlink_safari"
mkdir -p "$SAFARI_DIR"

echo "📁 Creating Safari extension directory: $SAFARI_DIR"

# Copy and rename Safari-specific files
echo "📋 Copying manifest file..."
cp manifest_safari.json "$SAFARI_DIR/manifest.json"

echo "📋 Copying JavaScript files..."
cp script_safari.js "$SAFARI_DIR/script.js"
cp options_safari.js "$SAFARI_DIR/options.js"

echo "📋 Copying HTML files..."
cp options_safari.html "$SAFARI_DIR/options.html"

echo "📋 Copying unchanged files..."
cp style.css "$SAFARI_DIR/"
cp README_Safari_Conversion.md "$SAFARI_DIR/"

# Copy media directory
echo "📋 Copying media assets..."
cp -r media "$SAFARI_DIR/"

# Check if safari-web-extension-converter is available
if command -v xcrun safari-web-extension-converter &> /dev/null; then
    echo ""
    echo "🚀 Safari Web Extension Converter found!"
    echo "To convert to a full Safari extension project, run:"
    echo "   xcrun safari-web-extension-converter $SAFARI_DIR"
    echo ""
    echo "This will create an Xcode project that you can build and install."
else
    echo ""
    echo "⚠️  Safari Web Extension Converter not found."
    echo "To install it, you need Xcode installed from the Mac App Store."
    echo ""
    echo "Once Xcode is installed, run:"
    echo "   xcrun safari-web-extension-converter $SAFARI_DIR"
fi

echo ""
echo "✅ Safari extension files created in: $SAFARI_DIR"
echo ""
echo "📖 Next steps:"
echo "1. Install Xcode from the Mac App Store (if not already installed)"
echo "2. Run: xcrun safari-web-extension-converter $SAFARI_DIR"
echo "3. Follow the prompts to create the Xcode project"
echo "4. Open the generated .xcodeproj file in Xcode"
echo "5. Build and run the project to install the Safari extension"
echo ""
echo "📚 For detailed instructions, see README_Safari_Conversion.md"

# Verify files were created
echo ""
echo "📝 Created files:"
ls -la "$SAFARI_DIR"