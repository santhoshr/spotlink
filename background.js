// Safari extension background script
let activateKey = '17'; // Default to Ctrl key

// Load settings on startup
browser.storage.sync.get({
    activateKey: '17'
}).then((items) => {
    activateKey = items.activateKey;
});

// Listen for storage changes
browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.activateKey) {
        activateKey = changes.activateKey.newValue;
    }
});

// Handle messages from content script
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'getActivateKey') {
        sendResponse({ activateKey: activateKey });
    }
    return true;
});

// Handle action button click
browser.action.onClicked.addListener((tab) => {
    // Send message to content script to show search bar
    browser.tabs.sendMessage(tab.id, { action: 'showSearchBar' });
});