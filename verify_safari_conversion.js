// Safari Extension Verification Script
// Run this in the browser console to verify the extension works

console.log("🔍 Verifying Safari Extension Compatibility...");

// Check if browser API is available
if (typeof browser !== 'undefined') {
    console.log("✅ Browser API available");
    
    // Test storage API
    browser.storage.sync.get({ activateKey: '17' })
        .then(function(items) {
            console.log("✅ Storage API working, activate key:", items.activateKey);
        })
        .catch(function(error) {
            console.error("❌ Storage API error:", error);
        });
} else if (typeof chrome !== 'undefined') {
    console.log("⚠️  Chrome API detected - this may work in Safari with polyfill");
} else {
    console.error("❌ No browser extension API detected");
}

// Test DOM manipulation capabilities
try {
    const testElement = document.createElement('div');
    testElement.id = 'safari_test_element';
    testElement.style.display = 'none';
    document.body.appendChild(testElement);
    
    if (document.getElementById('safari_test_element')) {
        console.log("✅ DOM manipulation working");
        document.body.removeChild(testElement);
    }
} catch (error) {
    console.error("❌ DOM manipulation error:", error);
}

// Test event listeners
try {
    const testHandler = function(e) {
        console.log("✅ Event listeners working");
        document.removeEventListener('keydown', testHandler);
    };
    
    document.addEventListener('keydown', testHandler);
    
    // Simulate a keydown event
    const event = new KeyboardEvent('keydown', { key: 'a', keyCode: 65 });
    document.dispatchEvent(event);
} catch (error) {
    console.error("❌ Event listener error:", error);
}

// Test CSS injection capabilities
try {
    const testStyle = document.createElement('style');
    testStyle.textContent = '.safari-test { color: red; }';
    document.head.appendChild(testStyle);
    console.log("✅ CSS injection working");
    document.head.removeChild(testStyle);
} catch (error) {
    console.error("❌ CSS injection error:", error);
}

console.log("🏁 Safari Extension verification complete!");
console.log("📋 Summary:");
console.log("   - Run this script in the Safari console after installing the extension");
console.log("   - All ✅ checks should pass for full compatibility");
console.log("   - Any ❌ errors need to be addressed");