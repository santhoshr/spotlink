#!/bin/bash

# Spotlink Extension Build Script
# Generates installable packages for Chrome, Firefox, and Safari

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
EXTENSION_NAME="spotlink"
VERSION=$(grep '"version"' manifest.json | sed 's/.*"version": *"\([^"]*\)".*/\1/')
BUILD_DIR="build"
CHROME_DIR="$BUILD_DIR/chrome"
FIREFOX_DIR="$BUILD_DIR/firefox"
SAFARI_DIR="$BUILD_DIR/safari"
DIST_DIR="dist"

echo -e "${BLUE}🚀 Building Spotlink Extension v$VERSION${NC}"
echo "=================================================="

# Clean previous builds
echo -e "${YELLOW}🧹 Cleaning previous builds...${NC}"
rm -rf "$BUILD_DIR" "$DIST_DIR"
mkdir -p "$BUILD_DIR" "$CHROME_DIR" "$FIREFOX_DIR" "$SAFARI_DIR" "$DIST_DIR"

# Files to include in both builds
FILES_TO_COPY=(
    "browser-polyfill.js"
    "script.js"
    "options.html"
    "options.js"
    "storage.js"
    "style.css"
    "LICENSE"
    "README.md"
    "media/"
)

# Function to copy files
copy_files() {
    local dest_dir=$1
    echo -e "${BLUE}📁 Copying files to $dest_dir...${NC}"
    
    for file in "${FILES_TO_COPY[@]}"; do
        if [ -e "$file" ]; then
            if [ "$file" = "media/" ]; then
                # Copy media directory with proper structure
                cp -r "$file" "$dest_dir/"
                echo "  ✓ Copied $file"
            else
                cp -r "$file" "$dest_dir/"
                echo "  ✓ Copied $file"
            fi
        else
            echo -e "${RED}  ✗ Warning: $file not found${NC}"
        fi
    done
}

# Build Chrome version (Manifest V3)
echo -e "${GREEN}🏗️  Building Chrome version (Manifest V3)...${NC}"
copy_files "$CHROME_DIR"
cp manifest.json "$CHROME_DIR/"
echo "  ✓ Using Manifest V3"

# Build Firefox version (Manifest V2)
echo -e "${GREEN}🏗️  Building Firefox version (Manifest V2)...${NC}"
copy_files "$FIREFOX_DIR"
cp manifest_v2.json "$FIREFOX_DIR/manifest.json"
echo "  ✓ Using Manifest V2"

# Build Safari version (Manifest V2)
echo -e "${GREEN}🏗️  Building Safari version (Manifest V2)...${NC}"
copy_files "$SAFARI_DIR"
cp manifest_safari.json "$SAFARI_DIR/manifest.json"
echo "  ✓ Using Safari-specific Manifest V2"

# Check if zip is available
if ! command -v zip &> /dev/null; then
    echo -e "${RED}❌ Error: zip command not found. Please install zip utility.${NC}"
    exit 1
fi

# Create Chrome package (.zip for Chrome Web Store or local installation)
echo -e "${GREEN}📦 Creating Chrome package...${NC}"
cd "$CHROME_DIR"
zip -r "../../$DIST_DIR/${EXTENSION_NAME}-chrome-v${VERSION}.zip" . -x "*.DS_Store*" "*/.*"
cd - > /dev/null
echo "  ✓ Created ${EXTENSION_NAME}-chrome-v${VERSION}.zip"

# Create Firefox package (.xpi)
echo -e "${GREEN}📦 Creating Firefox package...${NC}"
cd "$FIREFOX_DIR"
zip -r "../../$DIST_DIR/${EXTENSION_NAME}-firefox-v${VERSION}.xpi" . -x "*.DS_Store*" "*/.*"
cd - > /dev/null
echo "  ✓ Created ${EXTENSION_NAME}-firefox-v${VERSION}.xpi"

# Create Safari package (.zip)
echo -e "${GREEN}📦 Creating Safari package...${NC}"
cd "$SAFARI_DIR"
zip -r "../../$DIST_DIR/${EXTENSION_NAME}-safari-v${VERSION}.zip" . -x "*.DS_Store*" "*/.*"
cd - > /dev/null
echo "  ✓ Created ${EXTENSION_NAME}-safari-v${VERSION}.zip"

# Create source code archive
echo -e "${GREEN}📦 Creating source code archive...${NC}"
zip -r "$DIST_DIR/${EXTENSION_NAME}-source-v${VERSION}.zip" . \
    -x "build/*" "dist/*" "*.git*" "*.DS_Store*" "*/.*" "node_modules/*" "*.log"
echo "  ✓ Created ${EXTENSION_NAME}-source-v${VERSION}.zip"

# Generate installation instructions
echo -e "${GREEN}📝 Generating installation instructions...${NC}"
cat > "$DIST_DIR/INSTALLATION.md" << EOF
# Spotlink Extension Installation Guide

## Version: $VERSION

### Chrome Installation (Local)

1. Open Chrome and navigate to \`chrome://extensions/\`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked" and select the \`chrome\` folder from the build directory
   
   **OR**
   
   Drag and drop \`${EXTENSION_NAME}-chrome-v${VERSION}.zip\` onto the extensions page

### Firefox Installation (Local)

#### Method 1: Temporary Installation (Development)
1. Open Firefox and navigate to \`about:debugging\`
2. Click "This Firefox"
3. Click "Load Temporary Add-on"
4. Select the \`manifest.json\` file from the \`firefox\` folder

#### Method 2: Permanent Installation (Signed)
1. Open Firefox and navigate to \`about:addons\`
2. Click the gear icon and select "Install Add-on From File"
3. Select \`${EXTENSION_NAME}-firefox-v${VERSION}.xpi\`

**Note:** For permanent installation in Firefox without developer mode, the .xpi file needs to be signed by Mozilla or you need to set \`xpinstall.signatures.required\` to \`false\` in \`about:config\` (not recommended for security reasons).

### Edge Installation (Chromium-based)

1. Open Edge and navigate to \`edge://extensions/\`
2. Enable "Developer mode"
3. Click "Load unpacked" and select the \`chrome\` folder

### Safari Installation (macOS only)

#### Method 1: Safari Web Extensions Converter
1. Install Xcode from the Mac App Store
2. Run: \`xcrun safari-web-extension-converter build/safari\`
3. Follow the prompts to create an Xcode project
4. Build and run the project in Xcode
5. Enable the extension in Safari Preferences > Extensions

#### Method 2: Developer Certificate (Advanced)
1. Enroll in Apple Developer Program
2. Create and install developer certificate
3. Load the extension folder in Safari Developer menu

**Note:** Safari requires code signing for production use. For development, enable "Allow Unsigned Extensions" in Safari's Develop menu.

### Usage

1. Go to the extension options and set your preferred activation key combination
2. Press your chosen key combination on any webpage to activate Spotlink
3. Type to search for links and press Enter to navigate

### Default Settings

- Default activation: Semicolon key (no modifiers)
- You can set any key with any combination of modifiers (Ctrl, Alt, Shift, Cmd/Meta)

### Support

For issues and support, please visit: https://github.com/your-repo/spotlink
EOF

echo "  ✓ Created INSTALLATION.md"

# Display build summary
echo ""
echo -e "${GREEN}✅ Build completed successfully!${NC}"
echo "=================================================="
echo -e "${BLUE}📊 Build Summary:${NC}"
echo "  Version: $VERSION"
echo "  Chrome package: $DIST_DIR/${EXTENSION_NAME}-chrome-v${VERSION}.zip"
echo "  Firefox package: $DIST_DIR/${EXTENSION_NAME}-firefox-v${VERSION}.xpi"
echo "  Safari package: $DIST_DIR/${EXTENSION_NAME}-safari-v${VERSION}.zip"
echo "  Source archive: $DIST_DIR/${EXTENSION_NAME}-source-v${VERSION}.zip"
echo "  Installation guide: $DIST_DIR/INSTALLATION.md"
echo ""
echo -e "${YELLOW}📁 File sizes:${NC}"
ls -lh "$DIST_DIR"/*.{zip,xpi} 2>/dev/null | awk '{print "  " $9 ": " $5}'
echo ""
echo -e "${GREEN}🎉 Ready for distribution!${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "  • Test the packages on different browsers"
echo "  • For Chrome Web Store: Upload the chrome .zip file"
echo "  • For Firefox Add-ons: Submit the .xpi file (requires signing)"
echo "  • For Safari App Store: Use safari .zip with Xcode (requires Apple Developer account)"
echo "  • For local installation: Follow instructions in INSTALLATION.md"