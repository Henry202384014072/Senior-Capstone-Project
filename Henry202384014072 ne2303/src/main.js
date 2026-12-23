/*
 * Composition root.
 *
 * This is the only place where concrete implementations are chosen. Game
 * receives abstractions, which makes the dependency direction point inward
 * and keeps the game rules independent of browser APIs.
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;
  const canvas = document.getElementById('game');
  const reduceMotion = global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hud = new NB.Hud();
  const storage = new NB.LocalStorageAdapter();
  const AudioCtor = global.AudioContext || global.webkitAudioContext;
  const audio = AudioCtor
    ? new NB.WebAudioService(AudioCtor)
    : new NB.SilentAudioService();
  const renderer = new NB.CanvasRenderer(canvas, reduceMotion);

  const game = new NB.Game({
    canvas,
    hud,
    renderer,
    storage,
    audio,
    themes: NB.THEME_REGISTRY,
    difficulties: NB.DIFFICULTY_REGISTRY,
    layouts: NB.LAYOUT_REGISTRY,
    reduceMotion
  });

  NB.game = game;
  document.body.dataset.booted = 'true';
  game.start();
})(window);
