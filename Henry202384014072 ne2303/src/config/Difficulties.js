/*
 * Difficulty configuration and lookup.
 *
 * The Game depends on the DifficultyRegistry abstraction rather than on a
 * hard-coded if/else chain, so a new difficulty is another registry entry.
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;

  class Difficulty {
    constructor(key, config) {
      this.key = key;
      Object.assign(this, config);
      Object.freeze(this);
    }
  }

  class DifficultyRegistry {
    constructor(entries) {
      this.items = {};
      Object.keys(entries).forEach((key) => {
        this.items[key] = new Difficulty(key, entries[key]);
      });
    }

    get(key) {
      return this.items[key] || this.items.normal;
    }

    has(key) {
      return Object.prototype.hasOwnProperty.call(this.items, key);
    }
  }

  NB.Difficulty = Difficulty;
  NB.DifficultyRegistry = DifficultyRegistry;
  NB.DIFFICULTY_REGISTRY = new DifficultyRegistry({
    easy: { label: 'Easy', paddleW: 170, speed: 5.6, growth: 0.4, boost: 1.01, max: 11.5 },
    normal: { label: 'Normal', paddleW: 132, speed: 6.3, growth: 0.55, boost: 1.015, max: 12.8 },
    hard: { label: 'Hard', paddleW: 104, speed: 7.2, growth: 0.7, boost: 1.02, max: 14 }
  });
})(window);
