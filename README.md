# Spotlink: Mouseless browsing without shortcuts

Navigate the internet without using your mouse. Type to search on the page and to open the link. Spotlink remembers your choice and the next time it will be suggested earlier.

## Cross-Browser Support

This extension now works with **Chrome**, **Firefox**, and **Safari**!

## Installation

### Chrome (Manifest V3)
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked" and select this extension folder
4. The extension will use the default `manifest.json` (Manifest V3)

### Firefox (Manifest V2)
1. Rename `manifest.json` to `manifest_v3.json`
2. Rename `manifest_v2.json` to `manifest.json`
3. Open Firefox and go to `about:debugging`
4. Click "This Firefox"
5. Click "Load Temporary Add-on" and select the `manifest.json` file

### Safari (macOS only)

**Using Build Script (Recommended):**
1. Run `npm run build` to generate Safari-ready package
2. Use Safari Web Extensions Converter: `xcrun safari-web-extension-converter build/safari`
3. Follow Xcode prompts to create and build the extension project
4. Enable the extension in Safari Preferences > Extensions

**Manual Setup:**
1. Rename `manifest.json` to `manifest_v3.json`
2. Rename `manifest_safari.json` to `manifest.json`
3. Use Safari Web Extensions Converter: `xcrun safari-web-extension-converter .`
4. Build the generated Xcode project

**Note:** Safari requires Xcode and may need an Apple Developer account for distribution.

## How to Use

1. **Set your hotkey**: Go to the extension options and set your preferred activation key
2. **Activate**: Press `Cmd` (or `Ctrl`) + your chosen key to show the search interface
3. **Search**: Type to filter links on the current page
4. **Navigate**: Use arrow keys to select different results
5. **Open**: Press `Enter` to open the selected link

## Features

- **Hotkey activation**: Customizable keyboard shortcut
- **Smart search**: Fuzzy matching for link text
- **Memory**: Remembers your frequently used links
- **Visual feedback**: Highlights the currently selected link
- **Cross-frame support**: Works with iframes
- **No mouse required**: Complete keyboard navigation

## Default Settings

- Default activation key: `Cmd/Ctrl + [` (key code 91)
- Maximum results shown: 5
- Searches for: links (`<a>`), table rows (`<tr>`), buttons, and elements with `.btn` class

## Browser Compatibility

- **Chrome**: Version 88+ (Manifest V3)
- **Firefox**: Version 109+ (Manifest V2)
- **Safari**: Version 14+ (Manifest V2, requires macOS 11+)
- **Edge**: Version 88+ (Chromium-based, uses Manifest V3)

## Original Chrome Web Store

Original Chrome extension: https://chrome.google.com/webstore/detail/spotlink/ccpeekpolhnigecalfncaglcennmfcfjg?hl=nl