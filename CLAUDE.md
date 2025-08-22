# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Spotlink is a cross-browser extension that enables mouseless web navigation. Users can activate it with a customizable hotkey, type to search for links on the page, and navigate using keyboard shortcuts. The extension uses fuzzy matching and remembers frequently used links.

## Development Commands

- **Build**: `npm run build` or `./build.sh` (creates packages for Chrome, Firefox, and Safari)
- **Build (Windows)**: `npm run build:win` or `build.bat`
- **Clean builds**: `npm run clean`
- **Version bump and build**: `npm run version`

The build script creates:
- `build/chrome/` - Chrome-ready extension (Manifest V3)
- `build/firefox/` - Firefox-ready extension (Manifest V2)
- `build/safari/` - Safari-ready extension (Manifest V2)
- `dist/` - Installable packages (.zip for Chrome/Safari, .xpi for Firefox)

## Architecture

### Multi-Browser Manifest Support
The extension supports multiple browsers through separate manifest files:
- `manifest.json` - Chrome/Edge (Manifest V3) with `action` and `host_permissions`
- `manifest_v2.json` - Firefox (Manifest V2) with `browser_action` and permissions array
- `manifest_safari.json` - Safari (Manifest V2) with Safari-specific `browser_specific_settings`

### Core Components

- **script.js** - Main content script injected into all pages
  - Handles keyboard activation (polling storage for cross-frame support)
  - Implements fuzzy search across links, buttons, and table rows
  - Uses `searchSelector = 'a,tr,button,.btn'` for element discovery
  - Manages visual highlighting and navigation state

- **options.js/options.html** - Extension configuration interface
  - Stores user's preferred activation key combination
  - Uses `browserAPI.storage.sync` for cross-device synchronization

- **storage.js** - Cross-browser storage abstraction
  - Provides unified `Storage.set()` and `Storage.get()` methods
  - Uses `browserAPI.storage.local` for data persistence

- **browser-polyfill.js** - Cross-browser compatibility layer
  - Normalizes Chrome/Firefox API differences via `browserAPI` global

### Key Features Implementation

- **Cross-frame support**: Main frame polls storage every 500ms for activation events
- **Element visibility**: `isElementVisible()` checks viewport bounds and occlusion
- **Memory system**: Tracks user selections up to `maxLatestUsedShortcuts = 3000`
- **Result limiting**: Shows maximum `maxResult = 5` search results
- **Visual feedback**: CSS-based highlighting for selected elements

## Browser-Specific Notes

### Chrome/Edge (Manifest V3)
- Uses `host_permissions` for site access
- Employs `action` instead of `browser_action`
- Requires separate permission declarations

### Firefox (Manifest V2)
- Permissions declared directly in permissions array
- Uses `browser_action` for toolbar icon
- Requires `gecko.id` for Firefox-specific features

### Safari (Manifest V2)
- Uses Manifest V2 like Firefox but with Safari-specific settings
- Requires `safari.id` in `browser_specific_settings`
- Needs Safari Web Extensions Converter (`xcrun safari-web-extension-converter`)
- Requires Xcode for building and code signing
- May need Apple Developer account for distribution

## File Structure

```
├── manifest.json              # Chrome/Edge manifest (V3)
├── manifest_v2.json          # Firefox manifest (V2)
├── manifest_safari.json      # Safari manifest (V2)
├── script.js                 # Main content script
├── options.html/options.js   # Settings interface
├── storage.js               # Storage abstraction
├── style.css               # Extension UI styles
├── browser-polyfill.js     # Cross-browser compatibility
├── build.sh/.bat          # Build scripts
└── media/sl_icon/         # Extension icons
```

## Extension Installation Workflow

1. **Chrome**: Load unpacked from `build/chrome/` or install `.zip` from `dist/`
2. **Firefox**: 
   - Development: Load temporary addon from `build/firefox/manifest.json`
   - Production: Install signed `.xpi` from `dist/`
3. **Safari**:
   - Development: Use `xcrun safari-web-extension-converter build/safari` to create Xcode project
   - Production: Build and sign through Xcode, distribute via App Store or with Developer ID

## Storage Schema

- `activateKeyCombo`: User's chosen activation key combination
- `eventShowSearchBar`: Cross-frame activation trigger flag
- Link usage data stored for intelligent suggestion ranking