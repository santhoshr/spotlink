// Cross-browser compatibility layer
(function() {
  'use strict';

  // Check if we're in Firefox or Chrome
  const isFirefox = typeof browser !== 'undefined';
  const isChrome = typeof chrome !== 'undefined';

  // Create a unified browser API
  if (isFirefox) {
    // Firefox uses the 'browser' namespace with promises
    window.browserAPI = browser;
  } else if (isChrome) {
    // Chrome uses the 'chrome' namespace, we'll promisify it
    window.browserAPI = {
      storage: {
        sync: {
          get: function(keys) {
            return new Promise((resolve, reject) => {
              chrome.storage.sync.get(keys, (result) => {
                if (chrome.runtime.lastError) {
                  reject(chrome.runtime.lastError);
                } else {
                  resolve(result);
                }
              });
            });
          },
          set: function(items) {
            return new Promise((resolve, reject) => {
              chrome.storage.sync.set(items, () => {
                if (chrome.runtime.lastError) {
                  reject(chrome.runtime.lastError);
                } else {
                  resolve();
                }
              });
            });
          }
        },
        local: {
          get: function(keys) {
            return new Promise((resolve, reject) => {
              chrome.storage.local.get(keys, (result) => {
                if (chrome.runtime.lastError) {
                  reject(chrome.runtime.lastError);
                } else {
                  resolve(result);
                }
              });
            });
          },
          set: function(items) {
            return new Promise((resolve, reject) => {
              chrome.storage.local.set(items, () => {
                if (chrome.runtime.lastError) {
                  reject(chrome.runtime.lastError);
                } else {
                  resolve();
                }
              });
            });
          }
        }
      }
    };
  }
})();