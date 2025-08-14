# Spotlink Safari Extension Conversion

This document explains how to convert the Spotlink Chrome extension to work with Safari on macOS.

## Changes Made

### 1. Manifest Updates
- **File**: `manifest_safari.json`
- Updated from manifest v2 to v3 (required for Safari Web Extensions)
- Changed `browser_action` to `action`
- Split permissions into `permissions` and `host_permissions`
- Removed `offline_enabled` (not needed in manifest v3)

### 2. API Changes
- **Files**: `script_safari.js`, `options_safari.js`
- Replaced `chrome.*` APIs with `browser.*` APIs (WebExtensions standard)
- Updated storage API calls to use Promises instead of callbacks
- Changed `chrome.storage.sync.get()` to `browser.storage.sync.get().then()`
- Changed `chrome.storage.sync.set()` to `browser.storage.sync.set().then()`

### 3. File Structure
- Created Safari-specific versions of core files
- Maintained all original functionality
- Preserved CSS and icons without changes

## How to Build Safari Extension

### Method 1: Using Xcode (Recommended)

1. **Install Xcode** from the Mac App Store
2. **Create a new Safari Web Extension project**:
   ```bash
   xcrun safari-web-extension-converter /path/to/this/directory
   ```
3. **Follow the prompts** to create the Xcode project
4. **Open the generated Xcode project**
5. **Build and run** the project to install the extension

### Method 2: Manual Safari Web Extension Creation

1. **Create a new Xcode project**:
   - Choose "macOS" → "Safari Extension App"
   - Name it "Spotlink"

2. **Replace the generated extension files** with our Safari-compatible files:
   - Copy `manifest_safari.json` → `manifest.json`
   - Copy `script_safari.js` → `script.js`
   - Copy `options_safari.js` → `options.js`
   - Copy `options_safari.html` → `options.html`
   - Copy `style.css` (unchanged)
   - Copy all `media/` folder contents

3. **Update the Xcode project settings**:
   - Set proper bundle identifier
   - Configure signing certificates
   - Set deployment target to macOS 10.14 or later

4. **Build and run** from Xcode

## Key Differences from Chrome Version

### API Changes
- `chrome.*` → `browser.*`
- Callback-based → Promise-based storage API
- Manifest v2 → v3 structure

### Keyboard Shortcuts
- Uses `metaKey` (Cmd) instead of `ctrlKey` for macOS compatibility
- Maintains backward compatibility with Ctrl key

### Permissions
- More granular permission system in manifest v3
- Host permissions separated from general permissions

## Testing

1. **Enable Safari Developer Features**:
   - Safari → Preferences → Advanced → "Show Develop menu"
   - Develop → Allow Unsigned Extensions

2. **Load the extension**:
   - Build from Xcode, or
   - Enable unsigned extensions and load manually

3. **Test functionality**:
   - Navigate to any webpage
   - Press Cmd + Q (or your configured key) to activate search
   - Type to search for links on the page
   - Use arrow keys to navigate results
   - Press Enter to follow selected link

## File Mapping

| Chrome Version | Safari Version | Notes |
|---------------|----------------|-------|
| `manifest.json` | `manifest_safari.json` | Updated to manifest v3 |
| `script.js` | `script_safari.js` | Chrome APIs → WebExtensions APIs |
| `options.js` | `options_safari.js` | Chrome APIs → WebExtensions APIs |
| `options.html` | `options_safari.html` | Updated script reference |
| `style.css` | `style.css` | No changes needed |
| `media/` | `media/` | No changes needed |

## Troubleshooting

### Extension Not Loading
- Check Safari → Preferences → Extensions
- Ensure "Allow Unsigned Extensions" is enabled (for development)
- Verify all files are properly copied to the extension bundle

### Keyboard Shortcuts Not Working
- Check macOS System Preferences → Keyboard → Shortcuts
- Ensure no conflicts with system shortcuts
- Try different key combinations in extension options

### Storage Issues
- Safari may have stricter storage policies
- Check browser console for error messages
- Verify storage permissions in manifest

## Distribution

To distribute the Safari extension:

1. **Mac App Store**: Wrap in a Mac app and submit to App Store
2. **Direct Distribution**: Notarize the app for distribution outside App Store
3. **Developer Distribution**: Share with Safari Technology Preview users

The extension maintains full compatibility with the original Chrome version's functionality while adapting to Safari's security model and API requirements.