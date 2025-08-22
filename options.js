// Saves options to browser storage
async function save_options() {
    const keyValue = document.getElementById('activate_key').value;
    console.log('[SPOTLINK DEBUG] save_options() called');
    console.log('[SPOTLINK DEBUG] Attempting to save activateKey:', keyValue);
    
    try {
        await browserAPI.storage.sync.set({
            activateKey: keyValue
        });
        
        console.log('[SPOTLINK DEBUG] Successfully saved activateKey to storage:', keyValue);
        
        // Verify the save by reading it back
        const verification = await browserAPI.storage.sync.get({ activateKey: 'not_found' });
        console.log('[SPOTLINK DEBUG] Verification read from storage:', verification);
        
        // Update status to let user know options were saved.
        let status = document.getElementById('status');
        status.textContent = 'Options saved';
        document.getElementById('save').style.display = 'none';
        setTimeout(function() {
            status.textContent = '';
        }, 2000);
    } catch (error) {
        console.error('[SPOTLINK DEBUG] Storage save error:', error);
        let status = document.getElementById('status');
        status.textContent = 'Error saving options';
    }
}

// Restores select box and checkbox state using the preferences
// stored in browser storage.
async function restore_options() {
    console.log('[SPOTLINK DEBUG] restore_options() called');

    document.getElementById('key_press').addEventListener('click', function () {
        console.log('[SPOTLINK DEBUG] Key press button clicked - waiting for key input');
        document.getElementById('status').textContent = 'Now press a key';
    });

    try {
        console.log('[SPOTLINK DEBUG] Attempting to read activateKey from storage');
        const items = await browserAPI.storage.sync.get({
            activateKey: 'Semicolon'
        });
        console.log('[SPOTLINK DEBUG] Retrieved from storage:', items);
        console.log('[SPOTLINK DEBUG] Setting activate_key input to:', items.activateKey);
        document.getElementById('activate_key').value = items.activateKey;
    } catch (error) {
        console.error('[SPOTLINK DEBUG] Storage restore error:', error);
        console.log('[SPOTLINK DEBUG] Using default fallback key: 17');
        document.getElementById('activate_key').value = 'Semicolon'; // Default fallback
    }
}
document.addEventListener('DOMContentLoaded', restore_options);
document.getElementById('save').addEventListener('click', save_options);

document.onkeydown=function(e) {
    console.log('[SPOTLINK DEBUG] Key pressed in options page');
    console.log('[SPOTLINK DEBUG] Key event details:', {
        key: e.key,
        keyCode: e.keyCode,
        which: e.which,
        code: e.code,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        shiftKey: e.shiftKey,
        altKey: e.altKey
    });
    
    // Use the standardized code property for cross-browser compatibility
    const keyCode = e.code || `Key${e.key.toUpperCase()}` || `Digit${e.key}` || e.which.toString();
    
    document.getElementById('activate_key').value = keyCode;
    document.getElementById('status').textContent = 'Selected key: ' + e.key + ' (Code: ' + keyCode + ')';
    document.getElementById('save').style.display = 'block';
    
    console.log('[SPOTLINK DEBUG] Updated activate_key input to:', keyCode);
    console.log('[SPOTLINK DEBUG] Save button now visible');
};