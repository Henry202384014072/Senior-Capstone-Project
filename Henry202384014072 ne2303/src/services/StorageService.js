/*
 * Persistence abstraction.
 *
 * Game depends on AbstractStorage. LocalStorageAdapter is the production
 * implementation; MemoryStorage is a deterministic fallback for browsers or
 * environments where localStorage is unavailable.
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;

  class AbstractStorage {
    get(key, fallback) {
      throw new Error('AbstractStorage.get() must be implemented');
    }

    set(key, value) {
      throw new Error('AbstractStorage.set() must be implemented');
    }
  }

  class LocalStorageAdapter extends AbstractStorage {
    get(key, fallback) {
      try {
        const value = global.localStorage.getItem(key);
        return value === null ? fallback : value;
      } catch (error) {
        return fallback;
      }
    }

    set(key, value) {
      try {
        global.localStorage.setItem(key, String(value));
      } catch (error) {
        // Storage can be blocked by privacy settings; the game still works.
      }
    }
  }

  class MemoryStorage extends AbstractStorage {
    constructor() {
      super();
      this.values = Object.create(null);
    }

    get(key, fallback) {
      return Object.prototype.hasOwnProperty.call(this.values, key)
        ? this.values[key]
        : fallback;
    }

    set(key, value) {
      this.values[key] = String(value);
    }
  }

  NB.AbstractStorage = AbstractStorage;
  NB.LocalStorageAdapter = LocalStorageAdapter;
  NB.MemoryStorage = MemoryStorage;
})(window);
