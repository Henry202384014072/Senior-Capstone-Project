/*
 * Block layout strategies.
 *
 * AbstractLayoutStrategy is the Strategy abstraction. Game only knows this
 * interface, so adding a new block layout means adding a new strategy class
 * and registering it; no Game code needs to change (Open/Closed Principle).
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;

  class AbstractLayoutStrategy {
    getPattern() {
      throw new Error('AbstractLayoutStrategy.getPattern() must be implemented');
    }
  }

  class WallLayout extends AbstractLayoutStrategy {
    getPattern() {
      return [
        '##########',
        '##########',
        '##########',
        '##########',
        '##########'
      ];
    }
  }

  class PyramidLayout extends AbstractLayoutStrategy {
    getPattern() {
      return [
        '....##....',
        '...####...',
        '..######..',
        '.########.',
        '##########'
      ];
    }
  }

  class DiamondLayout extends AbstractLayoutStrategy {
    getPattern() {
      return [
        '...####...',
        '.########.',
        '##########',
        '.########.',
        '...####...'
      ];
    }
  }

  class HeartLayout extends AbstractLayoutStrategy {
    getPattern() {
      return [
        '.###..###.',
        '##########',
        '##########',
        '.########.',
        '...####...'
      ];
    }
  }

  class LayoutRegistry {
    constructor(strategies) {
      this.strategies = strategies;
    }

    get(key) {
      return this.strategies[key] || this.strategies.wall;
    }

    has(key) {
      return Object.prototype.hasOwnProperty.call(this.strategies, key);
    }
  }

  NB.AbstractLayoutStrategy = AbstractLayoutStrategy;
  NB.WallLayout = WallLayout;
  NB.PyramidLayout = PyramidLayout;
  NB.DiamondLayout = DiamondLayout;
  NB.HeartLayout = HeartLayout;
  NB.LayoutRegistry = LayoutRegistry;
  NB.LAYOUT_REGISTRY = new LayoutRegistry({
    wall: new WallLayout(),
    pyramid: new PyramidLayout(),
    diamond: new DiamondLayout(),
    heart: new HeartLayout()
  });
})(window);
