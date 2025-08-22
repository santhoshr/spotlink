const maxResult = 5;
const maxLatestUsedShortcuts = 3000;
const searchSelector = 'a,tr,button,.btn';

let shortcuts = [];
let lastKey;
let activateKey = '';
let resultItems = [];

function isElementVisible(el) {
    var rect     = el.getBoundingClientRect(),
        vWidth   = window.innerWidth || doc.documentElement.clientWidth,
        vHeight  = window.innerHeight || doc.documentElement.clientHeight,
        efp      = function (x, y) { return document.elementFromPoint(x, y) };

    // Return false if it's not in the viewport
    if (rect.right < 0 || rect.bottom < 0
        || rect.left > vWidth || rect.top > vHeight)
        return false;

    // Return true if any of its four corners are visible
    return (
        el.contains(efp(rect.left,  rect.top))
        ||  el.contains(efp(rect.right, rect.top))
        ||  el.contains(efp(rect.right, rect.bottom))
        ||  el.contains(efp(rect.left,  rect.bottom))
    );
}

// If not in iframe
if (window.self === window.top) {
    console.log('[SPOTLINK DEBUG] Setting up storage polling interval (main frame)');
    setInterval(async function () {
        try {
            const settings = await browserAPI.storage.sync.get({
                eventShowSearchBar: false
            });
            if (settings.eventShowSearchBar === true) {
                console.log('[SPOTLINK DEBUG] 🔔 eventShowSearchBar flag detected - triggering slInit()');
                await browserAPI.storage.sync.set({
                    eventShowSearchBar: false
                });
                console.log('[SPOTLINK DEBUG] Cleared eventShowSearchBar flag');
                slInit();
            }
        } catch (error) {
            console.error('[SPOTLINK DEBUG] Storage polling error:', error);
        }
    }, 500);
}

document.onmousedown = function (e) {
    lastKey = null;
    cancelSearchBar();
};

// switch tap
document.addEventListener("visibilitychange", event => {
    lastKey = null;
    cancelSearchBar();
})

document.onkeydown=async function(e){
    console.log('[SPOTLINK DEBUG] Key pressed on page');
    console.log('[SPOTLINK DEBUG] Key event details:', {
        key: e.key,
        keyCode: e.keyCode,
        which: e.which,
        code: e.code,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        shiftKey: e.shiftKey,
        altKey: e.altKey,
        target: e.target.tagName,
        url: window.location.href
    });
    
    try {
        const items = await browserAPI.storage.sync.get({
            activateKeyCombo: 'Semicolon'
        });
        activateKey = items.activateKeyCombo;
        console.log('[SPOTLINK DEBUG] Retrieved activateKeyCombo from storage:', activateKey);
    } catch (error) {
        console.error('[SPOTLINK DEBUG] Storage error:', error);
        activateKey = 'Semicolon'; // Default fallback
        console.log('[SPOTLINK DEBUG] Using default activateKeyCombo:', activateKey);
    }

    let currentKey = e.code;
    console.log('[SPOTLINK DEBUG] Current key:', currentKey, 'Key code:', e.which, 'Last key:', lastKey, 'Activate key:', activateKey);

    /* if event is esc */
    if (e.code === 'Escape' || e.which === 27) {
        console.log('[SPOTLINK DEBUG] ESC key pressed - canceling search bar');
        cancelSearchBar();
        lastKey = currentKey;
        return;
    }

    /* nav results */
    if (typeof document.querySelector('input[name="sl_choice"]:checked') !== 'undefined' &&
        (e.code === 'ArrowDown' || e.code === 'ArrowUp')
    ) {
        console.log('[SPOTLINK DEBUG] Navigation key pressed:', e.code === 'ArrowDown' ? 'DOWN' : 'UP');
        let currentSelectedItem = document.querySelector('input[name="sl_choice"]:checked').parentElement;

        /* down */
        if (e.code === 'ArrowDown' && null !== currentSelectedItem.nextSibling) {
            console.log('[SPOTLINK DEBUG] Moving selection DOWN');
            let radioDown = currentSelectedItem.nextSibling.querySelector('input[name="sl_choice"]');
            radioDown.checked = true;
        }

        /* up */
        if (e.code === 'ArrowUp' && null !== currentSelectedItem.previousSibling) {
            console.log('[SPOTLINK DEBUG] Moving selection UP');
            let radioUp = currentSelectedItem.previousSibling.querySelector('input[name="sl_choice"]');
            radioUp.checked = true;
        }

        lastKey = currentKey;
        return;
    }

    // Parse the stored key combination
    let storedKeyCombo;
    try {
        storedKeyCombo = JSON.parse(activateKey);
    } catch (error) {
        // Fallback for old format or invalid JSON
        storedKeyCombo = {
            key: activateKey,
            ctrlKey: false,
            altKey: false,
            shiftKey: false,
            metaKey: false
        };
    }
    
    console.log('[SPOTLINK DEBUG] Checking activation condition:');
    console.log('[SPOTLINK DEBUG] - currentKey:', currentKey, '(should be', storedKeyCombo.key, ')');
    console.log('[SPOTLINK DEBUG] - Current modifiers: Ctrl:', e.ctrlKey, 'Alt:', e.altKey, 'Shift:', e.shiftKey, 'Meta:', e.metaKey);
    console.log('[SPOTLINK DEBUG] - Required modifiers: Ctrl:', storedKeyCombo.ctrlKey, 'Alt:', storedKeyCombo.altKey, 'Shift:', storedKeyCombo.shiftKey, 'Meta:', storedKeyCombo.metaKey);
    
    // Check if current key combination matches the stored combination
    const keyMatches = currentKey === storedKeyCombo.key;
    const modifiersMatch = e.ctrlKey === storedKeyCombo.ctrlKey && 
                          e.altKey === storedKeyCombo.altKey && 
                          e.shiftKey === storedKeyCombo.shiftKey && 
                          e.metaKey === storedKeyCombo.metaKey;
    
    console.log('[SPOTLINK DEBUG] - keyMatches:', keyMatches);
    console.log('[SPOTLINK DEBUG] - modifiersMatch:', modifiersMatch);
    
    // Trigger if the exact key combination matches
    if (keyMatches && modifiersMatch) {
        console.log('[SPOTLINK DEBUG] 🎯 ACTIVATION TRIGGERED! Calling slInit()');
        slInit();
        lastKey = currentKey;
        return;
    }

    console.log('[SPOTLINK DEBUG] Activation condition NOT met - updating lastKey and returning');
    lastKey = currentKey;
};

async function slInit() {
    console.log('[SPOTLINK DEBUG] 🚀 slInit() called');
    console.log('[SPOTLINK DEBUG] - window.self === window.top:', window.self === window.top);
    console.log('[SPOTLINK DEBUG] - document.hidden:', document.hidden);
    
    /**
     * If in iframe
     */
    if (window.self !== window.top) {
        console.log('[SPOTLINK DEBUG] Running in iframe - setting eventShowSearchBar flag');
        try {
            await browserAPI.storage.sync.set({
                eventShowSearchBar: true
            });
            console.log('[SPOTLINK DEBUG] Successfully set eventShowSearchBar flag');
        } catch (error) {
            console.error('[SPOTLINK DEBUG] Storage error in iframe:', error);
        }
    }
    /**
     * If outside iframe and tab is active
     */
    else if (!document.hidden) {
        console.log('[SPOTLINK DEBUG] Running in main frame and tab is active');
        try {
            console.log('[SPOTLINK DEBUG] Loading settings from storage...');
            const settings = await browserAPI.storage.sync.get({});
            console.log('[SPOTLINK DEBUG] Retrieved settings:', settings);
            let latestUsedShortcuts = settings["latestUsedShortcuts"] ? settings["latestUsedShortcuts"] : [];
            console.log('[SPOTLINK DEBUG] Latest used shortcuts:', latestUsedShortcuts);
            
            console.log('[SPOTLINK DEBUG] Calling showSearchBar()...');
            showSearchBar();
            console.log('[SPOTLINK DEBUG] Calling setShortcuts()...');
            setShortcuts(latestUsedShortcuts);
            console.log('[SPOTLINK DEBUG] Calling fillResultBar()...');
            fillResultBar();
            console.log('[SPOTLINK DEBUG] ✅ slInit() completed successfully');
        } catch (error) {
            console.error('[SPOTLINK DEBUG] Storage error in main frame:', error);
            console.log('[SPOTLINK DEBUG] Falling back to default behavior');
            showSearchBar();
            setShortcuts([]);
            fillResultBar();
        }
    } else {
        console.log('[SPOTLINK DEBUG] Tab is hidden - not initializing');
    }
}

function showSearchBar() {
    console.log('[SPOTLINK DEBUG] 📋 showSearchBar() called');
    cancelSearchBar();
    let e = document.createElement('form');
    e.id = 'sl_wrapper';
    e.style.cssText = 'position: fixed !important; z-index: 99999999999999 !important; width: 300px !important; background-color: rgba(236, 236, 236, 0.9) !important; box-shadow: 0px 35px 50px -15px #000000a3 !important; top: auto !important; bottom: 30px !important; right: 30px !important; border: 1px solid #e1e0e0 !important; border-radius: 10px !important; margin: 0 !important; padding: 0 !important; box-sizing: border-box !important;';
    e.innerHTML =
        '<div id="sl_search" style="margin: 0 !important; padding: 10px !important; box-sizing: border-box !important; width: 100% !important; overflow: hidden !important;"><input id="sl_search_input" placeholder="Spotlink Search" autocomplete="off" style="width: 278px !important; margin: 0 !important; padding: 5px !important; font-size: 13px !important; background-color: transparent !important; border: none !important; font-weight: 700 !important; box-sizing: border-box !important; color: rgb(51, 51, 51) !important; cursor: text !important; display: block !important; font-family: Roboto Condensed, sans-serif !important; height: 28px !important; line-height: 18.5714px !important; text-align: left !important; -webkit-appearance: none !important; -moz-appearance: none !important; appearance: none !important; outline: none !important;" /></div>' +
        '<ul class="sl_grid" id="sl_result" style="list-style-type: none !important; padding: 10px !important; margin: 0 !important; border-top: 1px gray solid !important; box-sizing: border-box !important;"></ul>';

    console.log('[SPOTLINK DEBUG] Created search bar element');
    document.getElementsByTagName('body')[0].appendChild(e);
    console.log('[SPOTLINK DEBUG] Appended search bar to body');
    
    e.addEventListener('submit', function(event){
        console.log('[SPOTLINK DEBUG] Search form submitted');
        event.preventDefault();
        doSearch();
    });

    let input = document.getElementById("sl_search_input");
    input.oninput = fillResultBar;
    
    // Add Enter key handler for Chrome compatibility
    input.addEventListener('keydown', function(event) {
        if (event.key === 'Enter' || event.keyCode === 13) {
            console.log('[SPOTLINK DEBUG] Enter key pressed in input - triggering doSearch()');
            event.preventDefault();
            doSearch();
        }
    });
    
    console.log('[SPOTLINK DEBUG] Set up input event listeners');
    
    setTimeout(function(){
        input.focus();
        console.log('[SPOTLINK DEBUG] Search input focused');
    }, 300);
}

function uniq(a) {
    return Array.from(new Set(a));
}

function setShortcuts(latestUsed) {
    shortcuts = [];

    let anchorElements;
    anchorElements = document.querySelectorAll(searchSelector);
    anchorElements = getElementsFromFrame(anchorElements);

    anchorElements = uniq(anchorElements);

    // remove if title is an integer
    for(let i = anchorElements.length - 1; i >= 0; i--) {
        let title = getTitleFromElement(anchorElements[i]);
        if(isInteger(title)) {
            anchorElements.splice(i, 1);
        }
    }

    let currentPageLatestUsed = getCurrentPageLatestUsed(anchorElements, latestUsed);

    setShortcutsFromElements(currentPageLatestUsed);
    shortcuts['home'] = {'alias': 'home', 'title': 'Home', 'custom_function': () => { window.location = '/'; }};
    setShortcutsFromElements(anchorElements);
}

function setShortcutsFromElements(anchorElements) {
    for (let i = 0; i < anchorElements.length; i++) {
        let anchorElement = anchorElements[i];
        let title = getTitleFromElement(anchorElement);
        let alias = title.toLowerCase();

        if (title.length > 1 &&
            !(title in shortcuts)
        ) {
            // if icon
            if (anchorElement.offsetWidth < 1 && anchorElement.innerHTML.indexOf('svg') !== -1) {
                title = (title + " <img src=\"https://image.flaticon.com/icons/png/512/3342/3342137.png\" style='max-width:10px;margin-top:-3px;'>");
            }

            /* set mapping to call this element later */
            shortcuts[alias] = {
                'alias': alias,
                'title': title,
                'element': anchorElement
            };
        }
    }
}

function getCurrentPageLatestUsed(anchorElements, latestUsed) {

    let filteredElements = [];
    let currentPageLatestUsed = [];

    for (let i = 0; i < anchorElements.length; i++) {
        let element = anchorElements[i];
        let alias = getTitleFromElement(element).toLowerCase();

        if (latestUsed.indexOf(alias) !== -1 && typeof filteredElements[alias] === 'undefined') {
            filteredElements[alias] = element;
        }
    }

    for (let i = 0; i < latestUsed.length; i++) {
        let alias = latestUsed[i];
        if (typeof filteredElements[alias] !== 'undefined') {
            currentPageLatestUsed.unshift(filteredElements[alias]);
        }
    }

    return currentPageLatestUsed;
}

async function setLatestUsedShortcuts(element) {
    console.log('[SPOTLINK DEBUG] 💾 setLatestUsedShortcuts() called with element:', element);
    
    if (typeof element === 'undefined' || element.innerText.length < 1) {
        console.log('[SPOTLINK DEBUG] ❌ Element invalid - not adding to shortcuts');
        console.info('element niet toegevoegd:', element);
        return;
    }

    const elementTitle = getTitleFromElement(element).toLowerCase();
    console.log('[SPOTLINK DEBUG] Element title:', elementTitle);

    try {
        console.log('[SPOTLINK DEBUG] Loading current shortcuts from storage...');
        const settings = await browserAPI.storage.sync.get({});
        let latestUsedShortcuts = settings["latestUsedShortcuts"] ? settings["latestUsedShortcuts"] : [];
        console.log('[SPOTLINK DEBUG] Current shortcuts:', latestUsedShortcuts);
        
        let newLatestUsedShortcuts = [];

        for (let i = 0; i < latestUsedShortcuts.length; i++) {
            let alias = latestUsedShortcuts[i];
            if (alias !== elementTitle && mustKeepLatestUsedShortcut(latestUsedShortcuts, i)) {
                newLatestUsedShortcuts.push(alias);
            }
        }
        newLatestUsedShortcuts.push(elementTitle);

        console.log('[SPOTLINK DEBUG] New shortcuts array:', newLatestUsedShortcuts);
        latestUsedShortcuts = newLatestUsedShortcuts;
        await browserAPI.storage.sync.set({latestUsedShortcuts});
        console.log('[SPOTLINK DEBUG] ✅ Successfully saved shortcuts to storage');
    } catch (error) {
        console.error('[SPOTLINK DEBUG] Storage error in setLatestUsedShortcuts:', error);
    }
}

/**
 *  Remove old records
 **/
function mustKeepLatestUsedShortcut(latestUsedShortcuts, index) {
    return latestUsedShortcuts.length < maxLatestUsedShortcuts || index > 4;
}

function getTitleFromElement(element) {
    if (typeof element.innerText !== 'undefined') {
        return element.innerText.replace(/\n|\r|\'|\"/g, "").trim();
    }
    console.info('undefined:');
    console.info(element);
}

function getElementsFromFrame(anchorElements) {
    let i, frames;
    frames = document.getElementsByTagName("iframe");
    for (i = 0; i < frames.length; ++i)
    {
        try {
            let frameElements = frames[i].contentDocument.querySelectorAll(searchSelector);
            anchorElements = [...anchorElements, ...frameElements];
        } catch (exception){
            console.info('Blocked a frame with origin');
        }
    }

    return anchorElements;
}

function fillResultBar() {
    resultItems = [];
    let i = 0;
    let searchBar = document.getElementById('sl_result');
    let searchVal = document.getElementById('sl_search_input').value;

    searchBar.innerText = '';

    resultItems = getResultItemsFromRegex(resultItems, '^' + searchVal);
    resultItems = getResultItemsFromRegex(resultItems, searchVal.replace(" ", ".*"));
    resultItems = getResultItemsFromRegex(resultItems, searchVal.split('').join('[^\\s]*\\W*'));

    for (let key in resultItems){
        i++;
        if (i > maxResult) {
            break;
        }

        let option = document.createElement("li");

        let checked;
        if (i === 1) {
            checked = 'checked';
        } else {
            checked = '';
        }

        option.innerHTML =
            "<input type='radio' id='sl_choice_" + i + "' name='sl_choice' " + checked + " value='" + resultItems[key].alias + "'>" +
            "<label for='sl_choice_" + i + "'>" + resultItems[key].title + "</label>";
        searchBar.appendChild(option);
    }

    showHelperSelectedAnchor();
}

function showHelperSelectedAnchor() {
    hideHelperSelectedAnchor();

    if (typeof resultItems[0] === 'undefined') {
      return;
    }
    let element = resultItems[0].element;
    if (typeof element !== 'undefined') {
      element.classList.add('helper_selected_anchor');
    }
}

function hideHelperSelectedAnchor() {
    let elementsWithClass = document.getElementsByClassName('helper_selected_anchor');
    for(let i = 0; i < elementsWithClass.length; i++) {
        let element = elementsWithClass[i];
        element.classList.remove('helper_selected_anchor');
    }
}

function getResultItemsFromRegex(resultItems, searchValReg) {
    if (resultItems.length >= maxResult) {
        return resultItems;
    }

    for (let alias in shortcuts){
        if (containsObject(alias, resultItems, 'alias') === false && alias.match(new RegExp(searchValReg, "gi"))) {
            resultItems.push(shortcuts[alias]);
        }
    }

    return resultItems;
}

function cancelSearchBar() {
    let e = document.getElementById('sl_wrapper');
    if (null !== e) {
        e.remove();
    }

    hideHelperSelectedAnchor();
}

function doSearch() {
    console.log('[SPOTLINK DEBUG] 🔍 doSearch() called');
    let selected = document.querySelector('input[name="sl_choice"]:checked');
    console.log('[SPOTLINK DEBUG] Selected element:', selected);
    console.log('[SPOTLINK DEBUG] Selected value:', selected ? selected.value : 'none');

    let key;
    for (let item in shortcuts) {
        if (item === selected.value) {
            key = item;
        }
    }
    console.log('[SPOTLINK DEBUG] Found key:', key);

    let targetItem = shortcuts[key];
    console.log('[SPOTLINK DEBUG] Target item:', targetItem);

    setLatestUsedShortcuts(targetItem.element);

    if (typeof targetItem.element !== 'undefined') {
        console.log('[SPOTLINK DEBUG] Clicking element:', targetItem.element);
        console.log('[SPOTLINK DEBUG] Element details:', {
            tagName: targetItem.element.tagName,
            href: targetItem.element.href,
            innerText: targetItem.element.innerText,
            className: targetItem.element.className
        });
        targetItem.element.click();
        console.log('[SPOTLINK DEBUG] ✅ Element clicked');
    } else {
        console.log('[SPOTLINK DEBUG] ❌ Element undefined - cannot click');
    }

    if (typeof targetItem.custom_function !== 'undefined') {
        console.log('[SPOTLINK DEBUG] Executing custom function');
        targetItem.custom_function();
    }

    console.log('[SPOTLINK DEBUG] Canceling search bar');
    cancelSearchBar();
}

function containsObject(obj, list, suffix = '') {
    let i;
    for (i in list) {
        if (list.hasOwnProperty(i) && list[i][suffix] === obj) {
            return true;
        }
    }

    return false;
}

function isInteger(n) {
    return n == +n && n == (n|0);
}
