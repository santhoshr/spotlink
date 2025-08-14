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
    setInterval(function () {
        browser.storage.sync.get({
            eventShowSearchBar: false
        }).then(settings => {
            if (settings.eventShowSearchBar === true) {
                browser.storage.sync.set({
                    eventShowSearchBar: false
                });
                slInit();
            }
        });
    }, 500);
}

document.onmousedown = function (e) {
    lastKey = null;
    cancelSearchBar();
};

document.onkeydown = function (e) {
    // Load activated key
    browser.storage.sync.get({
        activateKey: '17'
    }).then(function(items) {
        activateKey = items.activateKey;

        // Check if pressed key combination is our activation combo
        if ((e.metaKey || e.ctrlKey) && e.which + '' === activateKey) {
            lastKey = e.which;
            e.preventDefault();
            slInit();
        }

        // If the search bar is visible
        if (document.getElementById('sl_wrapper')) {
            e.preventDefault();

            // Escape pressed
            if (e.which === 27) {
                cancelSearchBar();
            }

            // Enter or down arrow
            if (e.which === 13 || e.which === 40) {
                goToSelected();
            }

            // up arrow
            if (e.which === 38) {
                selectPrevious();
            }

            // down arrow
            if (e.which === 40) {
                selectNext();
            }

            // backspace
            if (e.which === 8) {
                let searchInput = document.getElementById('sl_search_input');
                searchInput.value = searchInput.value.slice(0, -1);
                search();
            }

            // Valid character
            if (e.which >= 48 && e.which <= 90 || e.which === 32) {
                let searchInput = document.getElementById('sl_search_input');
                searchInput.value += String.fromCharCode(e.which);
                search();
            }
        }
    });
};

function slInit() {
    // Cancel previous search bar
    cancelSearchBar();

    // Get shortcut list
    browser.storage.sync.get({
        shortcuts: {}
    }).then(function(items) {
        shortcuts = items.shortcuts;
        showSearchBar();
    });
}

function showSearchBar() {
    let wrapper = document.createElement('div');
    wrapper.id = 'sl_wrapper';
    wrapper.innerHTML = `
        <div id="sl_search">
            <input id="sl_search_input" type="text" placeholder="Search..." autocomplete="off">
        </div>
        <ul id="sl_result"></ul>
    `;

    document.body.appendChild(wrapper);

    // Focus on search input
    let searchInput = document.getElementById('sl_search_input');
    searchInput.focus();

    // Initial search
    search();
}

function cancelSearchBar() {
    let wrapper = document.getElementById('sl_wrapper');
    if (wrapper) {
        wrapper.remove();
    }
}

function search() {
    let searchInput = document.getElementById('sl_search_input');
    let query = searchInput.value.toLowerCase();
    let resultContainer = document.getElementById('sl_result');

    // Clear previous results
    resultContainer.innerHTML = '';
    resultItems = [];

    if (query.length === 0) {
        // Show recent shortcuts
        showRecentShortcuts();
        return;
    }

    // Find matching elements
    let elements = document.querySelectorAll(searchSelector);
    let matches = [];

    elements.forEach((element, index) => {
        if (!isElementVisible(element)) return;

        let text = element.textContent.toLowerCase();
        let href = element.href || '';

        if (text.includes(query) || href.toLowerCase().includes(query)) {
            let score = calculateScore(element, query);
            matches.push({
                element: element,
                text: element.textContent.trim(),
                href: href,
                score: score
            });
        }
    });

    // Sort by score and show top results
    matches.sort((a, b) => b.score - a.score);
    matches.slice(0, maxResult).forEach((match, index) => {
        addResultItem(match, index);
    });

    // Select first item
    if (resultItems.length > 0) {
        selectItem(0);
    }
}

function calculateScore(element, query) {
    let text = element.textContent.toLowerCase();
    let href = (element.href || '').toLowerCase();
    let score = 0;

    // Exact match bonus
    if (text === query) score += 100;

    // Start match bonus
    if (text.startsWith(query)) score += 50;

    // Include match
    if (text.includes(query)) score += 10;

    // URL match
    if (href.includes(query)) score += 5;

    // Shortcut usage bonus
    let shortcutKey = generateShortcutKey(element);
    if (shortcuts[shortcutKey]) {
        score += shortcuts[shortcutKey].usage * 2;
    }

    return score;
}

function addResultItem(match, index) {
    let resultContainer = document.getElementById('sl_result');
    let li = document.createElement('li');
    
    li.innerHTML = `
        <input type="radio" id="sl_choice_${index}" name="sl_choice" value="${index}">
        <label for="sl_choice_${index}">${match.text}</label>
    `;

    resultContainer.appendChild(li);
    resultItems.push(match);
}

function selectItem(index) {
    let radio = document.getElementById(`sl_choice_${index}`);
    if (radio) {
        radio.checked = true;
        
        // Highlight corresponding element
        resultItems.forEach((item, i) => {
            item.element.classList.remove('helper_selected_anchor');
        });
        
        if (resultItems[index]) {
            resultItems[index].element.classList.add('helper_selected_anchor');
        }
    }
}

function selectNext() {
    let currentIndex = getCurrentSelectedIndex();
    let nextIndex = (currentIndex + 1) % resultItems.length;
    selectItem(nextIndex);
}

function selectPrevious() {
    let currentIndex = getCurrentSelectedIndex();
    let prevIndex = currentIndex === 0 ? resultItems.length - 1 : currentIndex - 1;
    selectItem(prevIndex);
}

function getCurrentSelectedIndex() {
    for (let i = 0; i < resultItems.length; i++) {
        let radio = document.getElementById(`sl_choice_${i}`);
        if (radio && radio.checked) {
            return i;
        }
    }
    return 0;
}

function goToSelected() {
    let selectedIndex = getCurrentSelectedIndex();
    let selectedItem = resultItems[selectedIndex];
    
    if (selectedItem) {
        // Save shortcut usage
        saveShortcutUsage(selectedItem.element);
        
        // Click the element
        selectedItem.element.click();
        
        // Cancel search bar
        cancelSearchBar();
    }
}

function saveShortcutUsage(element) {
    let shortcutKey = generateShortcutKey(element);
    
    if (!shortcuts[shortcutKey]) {
        shortcuts[shortcutKey] = {
            text: element.textContent.trim(),
            href: element.href || '',
            usage: 0,
            lastUsed: Date.now()
        };
    }
    
    shortcuts[shortcutKey].usage++;
    shortcuts[shortcutKey].lastUsed = Date.now();
    
    // Clean old shortcuts
    cleanOldShortcuts();
    
    // Save to storage
    browser.storage.sync.set({ shortcuts: shortcuts });
}

function generateShortcutKey(element) {
    let text = element.textContent.trim();
    let href = element.href || '';
    return `${text}_${href}`.substring(0, 100);
}

function cleanOldShortcuts() {
    let keys = Object.keys(shortcuts);
    if (keys.length > maxLatestUsedShortcuts) {
        // Sort by last used date and keep only recent ones
        let sortedKeys = keys.sort((a, b) => shortcuts[b].lastUsed - shortcuts[a].lastUsed);
        let keysToKeep = sortedKeys.slice(0, maxLatestUsedShortcuts);
        
        let newShortcuts = {};
        keysToKeep.forEach(key => {
            newShortcuts[key] = shortcuts[key];
        });
        
        shortcuts = newShortcuts;
    }
}

function showRecentShortcuts() {
    let resultContainer = document.getElementById('sl_result');
    
    // Sort shortcuts by usage and last used
    let sortedShortcuts = Object.entries(shortcuts)
        .sort((a, b) => b[1].usage - a[1].usage)
        .slice(0, maxResult);
    
    sortedShortcuts.forEach((shortcut, index) => {
        let [key, data] = shortcut;
        let li = document.createElement('li');
        
        li.innerHTML = `
            <input type="radio" id="sl_choice_${index}" name="sl_choice" value="${index}">
            <label for="sl_choice_${index}">
                ${data.text}
                <div class="sl_message">Recent shortcut</div>
            </label>
        `;
        
        resultContainer.appendChild(li);
        
        // Find corresponding element
        let elements = document.querySelectorAll(searchSelector);
        let matchingElement = Array.from(elements).find(el => 
            el.textContent.trim() === data.text && (el.href || '') === data.href
        );
        
        if (matchingElement) {
            resultItems.push({
                element: matchingElement,
                text: data.text,
                href: data.href,
                score: data.usage
            });
        }
    });
    
    // Select first item
    if (resultItems.length > 0) {
        selectItem(0);
    }
}

// Load activate key on page load
browser.storage.sync.get({
    activateKey: '17'
}).then(function(items) {
    activateKey = items.activateKey;
});