// Saves options to browser storage
async function save_options() {
    const keyCombo = document.getElementById('activate_key').value;
    console.log('[SPOTLINK DEBUG] save_options() called');
    console.log('[SPOTLINK DEBUG] Attempting to save key combination:', keyCombo);
    
    try {
        await browserAPI.storage.sync.set({
            activateKeyCombo: keyCombo
        });
        
        console.log('[SPOTLINK DEBUG] Successfully saved key combination to storage:', keyCombo);
        
        // Verify the save by reading it back
        const verification = await browserAPI.storage.sync.get({ activateKeyCombo: 'not_found' });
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
        document.getElementById('status').textContent = 'Now press a key combination';
    });

    try {
        console.log('[SPOTLINK DEBUG] Attempting to read activateKeyCombo from storage');
        const items = await browserAPI.storage.sync.get({
            activateKeyCombo: 'Semicolon'
        });
        console.log('[SPOTLINK DEBUG] Retrieved from storage:', items);
        console.log('[SPOTLINK DEBUG] Setting activate_key input to:', items.activateKeyCombo);
        document.getElementById('activate_key').value = items.activateKeyCombo;
    } catch (error) {
        console.error('[SPOTLINK DEBUG] Storage restore error:', error);
        console.log('[SPOTLINK DEBUG] Using default fallback key combination');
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
    
    // Build key combination string including modifiers
    let modifiers = [];
    if (e.ctrlKey) modifiers.push('Ctrl');
    if (e.altKey) modifiers.push('Alt');
    if (e.shiftKey) modifiers.push('Shift');
    if (e.metaKey) modifiers.push('Meta');
    
    // Use the standardized code property for the main key
    const mainKey = e.code || `Key${e.key.toUpperCase()}` || `Digit${e.key}` || e.which.toString();
    
    // Create the full key combination
    const keyCombo = JSON.stringify({
        key: mainKey,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
        shiftKey: e.shiftKey,
        metaKey: e.metaKey
    });
    
    // Create human-readable description
    let description = modifiers.length > 0 ? modifiers.join(' + ') + ' + ' + e.key : e.key;
    
    document.getElementById('activate_key').value = keyCombo;
    document.getElementById('status').textContent = 'Selected combination: ' + description;
    document.getElementById('save').style.display = 'block';
    
    console.log('[SPOTLINK DEBUG] Updated activate_key input to:', keyCombo);
    console.log('[SPOTLINK DEBUG] Human readable:', description);
    console.log('[SPOTLINK DEBUG] Save button now visible');
};