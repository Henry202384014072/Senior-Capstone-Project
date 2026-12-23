/*
 * Neon Breakout - shared namespace and small utilities.
 *
 * The project deliberately uses classic scripts (not ES modules) so that
 * opening index.html directly from disk still works. Every file attaches its
 * classes to window.NeonBreakout; main.js is the composition root.
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout = global.NeonBreakout || {};

  NB.Utils = {
    clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    },

    rand(min, max) {
      return min + Math.random() * (max - min);
    },

    format(value) {
      return value.toLocaleString('en-US');
    },

    hexA(hex, alpha) {
      const n = parseInt(hex.slice(1), 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' +
        (n & 255) + ',' + alpha + ')';
    },

    roundRect(context, x, y, w, h, r) {
      const radius = Math.min(r, w / 2, h / 2);
      context.beginPath();
      context.moveTo(x + radius, y);
      context.arcTo(x + w, y, x + w, y + h, radius);
      context.arcTo(x + w, y + h, x, y + h, radius);
      context.arcTo(x, y + h, x, y, radius);
      context.arcTo(x, y, x + w, y, radius);
      context.closePath();
    }
  };

  NB.StorageKeys = Object.freeze({
    BEST: 'neon-breakout-best',
    THEME: 'neon-breakout-theme',
    MODE: 'neon-breakout-mode',
    DIFFICULTY: 'neon-breakout-difficulty',
    COVER: 'neon-breakout-cover',
    SHAPE: 'neon-breakout-shape'
  });
})(window);
