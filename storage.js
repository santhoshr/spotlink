// Storage helper with cross-browser support
const Storage = {
  set: async function(key, value) {
    try {
      await browserAPI.storage.local.set({[key]: value});
      console.log('Storage: Saved', key, value);
      return true;
    } catch (err) {
      console.error('Storage: Save failed', err);
      return false;
    }
  },

  get: async function(key) {
    try {
      const result = await browserAPI.storage.local.get(key);
      return result[key];
    } catch (err) {
      console.error('Storage: Load failed', err);
      return null;
    }
  }
};