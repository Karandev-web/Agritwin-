// AgriPortal Vision - Persistent Local Storage Manager

const STORAGE_PREFIX = 'agriportal_v2_';

const Storage = {
  get: function(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(STORAGE_PREFIX + key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.warn(`[Storage] Failed to read key "${key}":`, e);
      return defaultValue;
    }
  },

  set: function(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`[Storage] Failed to save key "${key}":`, e);
      return false;
    }
  },

  remove: function(key) {
    try {
      localStorage.removeItem(STORAGE_PREFIX + key);
      return true;
    } catch (e) {
      console.error(`[Storage] Failed to remove key "${key}":`, e);
      return false;
    }
  },

  clearAll: function() {
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(STORAGE_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
      return true;
    } catch (e) {
      console.error('[Storage] Failed to clear app storage:', e);
      return false;
    }
  }
};

window.StorageManager = Storage;
