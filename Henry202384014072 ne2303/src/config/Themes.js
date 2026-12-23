/*
 * Theme configuration.
 *
 * Theme is immutable data. ThemeRegistry is the only object the Game needs:
 * it hides the concrete lookup and makes adding a new palette an additive
 * change (Open/Closed Principle).
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;

  class Theme {
    constructor(config) {
      Object.assign(this, config);
      Object.freeze(this);
    }
  }

  class ThemeRegistry {
    constructor(themes) {
      this.themes = themes.map((config) => new Theme(config));
    }

    get(index) {
      return this.themes[index] || this.themes[0];
    }

    has(index) {
      return Number.isInteger(index) && index >= 0 && index < this.themes.length;
    }

    get count() {
      return this.themes.length;
    }
  }

  NB.Theme = Theme;
  NB.ThemeRegistry = ThemeRegistry;
  NB.THEME_REGISTRY = new ThemeRegistry([
    {
      name: 'Neon',
      a: '#22d3ee', aRgb: '34, 211, 238',
      b: '#a78bfa', bRgb: '167, 139, 250',
      c: '#f472b6', cRgb: '244, 114, 182',
      bricks: ['#f472b6', '#a78bfa', '#22d3ee', '#34d399', '#fbbf24'],
      balls: ['#22d3ee', '#f472b6']
    },
    {
      name: 'Sunset',
      a: '#fb923c', aRgb: '251, 146, 60',
      b: '#f43f5e', bRgb: '244, 63, 94',
      c: '#fbbf24', cRgb: '251, 191, 36',
      bricks: ['#f43f5e', '#fb7185', '#fb923c', '#fbbf24', '#facc15'],
      balls: ['#fbbf24', '#fb7185']
    },
    {
      name: 'Aurora',
      a: '#34d399', aRgb: '52, 211, 153',
      b: '#22d3ee', bRgb: '34, 211, 238',
      c: '#a3e635', cRgb: '163, 230, 53',
      bricks: ['#a3e635', '#34d399', '#2dd4bf', '#22d3ee', '#818cf8'],
      balls: ['#a3e635', '#2dd4bf']
    },
    {
      name: 'Candy',
      a: '#f472b6', aRgb: '244, 114, 182',
      b: '#c084fc', bRgb: '192, 132, 252',
      c: '#fb7185', cRgb: '251, 113, 133',
      bricks: ['#f9a8d4', '#f472b6', '#e879f9', '#c084fc', '#a78bfa'],
      balls: ['#f9a8d4', '#c084fc']
    }
  ]);
})(window);
