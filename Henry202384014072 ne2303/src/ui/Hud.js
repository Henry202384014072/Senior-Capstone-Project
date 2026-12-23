/*
 * DOM view.
 *
 * Hud owns every direct interaction with the page chrome (score, overlay,
 * toast and toolbar buttons). Game talks to this class instead of querying
 * document selectors itself.
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;
  const { format } = NB.Utils;

  class Hud {
    constructor() {
      this.els = {
        score: document.getElementById('score'),
        best: document.getElementById('best'),
        level: document.getElementById('level'),
        eyebrow: document.getElementById('eyebrow'),
        overlay: document.getElementById('overlay'),
        overlayTitle: document.getElementById('overlayTitle'),
        overlayText: document.getElementById('overlayText'),
        actionBtn: document.getElementById('actionBtn'),
        toast: document.getElementById('toast'),
        sfxBtn: document.getElementById('sfxBtn'),
        swatches: Array.from(document.querySelectorAll('.swatch')),
        modeButtons: Array.from(document.querySelectorAll('.toolbar [data-balls]')),
        difficultyButtons: Array.from(document.querySelectorAll('.toolbar [data-difficulty]')),
        coverButtons: Array.from(document.querySelectorAll('.toolbar [data-cover]')),
        shapeButtons: Array.from(document.querySelectorAll('.toolbar [data-shape]'))
      };
      this.toastTimer = 0;
    }

    setHud(score, best, level) {
      this.els.score.textContent = format(score);
      this.els.best.textContent = format(best);
      this.els.level.textContent = String(level);
    }

    setBest(best) {
      this.els.best.textContent = format(best);
    }

    showToast(text, ms = 1400) {
      this.els.toast.textContent = text;
      this.els.toast.classList.add('show');
      global.clearTimeout(this.toastTimer);
      this.toastTimer = global.setTimeout(() => {
        this.els.toast.classList.remove('show');
      }, ms);
    }

    showOverlay(titleHtml, text, buttonText) {
      this.els.overlayTitle.innerHTML = titleHtml;
      this.els.overlayText.textContent = text;
      this.els.actionBtn.textContent = buttonText;
      this.els.overlay.classList.remove('hidden');
    }

    hideOverlay() {
      this.els.overlay.classList.add('hidden');
      this.els.actionBtn.blur();
    }

    setSfxLabel(muted) {
      this.els.sfxBtn.textContent = muted ? 'SFX OFF' : 'SFX ON';
      this.els.sfxBtn.setAttribute('aria-pressed', String(!muted));
    }

    refreshCoverCopy(mode, ballMode) {
      if (mode !== 'menu') return;
      const two = ballMode === 2;
      this.els.eyebrow.textContent = 'Arcade \u00b7 ' + (two ? 'Two Balls' : 'One Ball');
      this.els.overlayText.textContent = two
        ? 'Two balls, one paddle, four color themes. Lose either ball and the run is over.'
        : 'One ball, one paddle, four color themes. Lose it and the run is over.';
    }

    setModeButtons(ballMode) {
      this.setPressed(this.els.modeButtons, (button) => Number(button.dataset.balls) === ballMode);
    }

    setDifficultyButtons(difficulty) {
      this.setPressed(this.els.difficultyButtons, (button) => button.dataset.difficulty === difficulty);
    }

    setCoverButtons(cover) {
      this.setPressed(this.els.coverButtons, (button) => Number(button.dataset.cover) === cover);
    }

    setShapeButtons(shape) {
      this.setPressed(this.els.shapeButtons, (button) => button.dataset.shape === shape);
    }

    setThemeSwatches(index) {
      this.setPressed(this.els.swatches, (swatch, i) => i === index);
    }

    setPressed(buttons, predicate) {
      buttons.forEach((button, index) => {
        button.setAttribute('aria-pressed', String(Boolean(predicate(button, index))));
      });
    }
  }

  NB.Hud = Hud;
})(window);
