/*
 * Game - application/use-case orchestrator.
 *
 * It depends on abstractions injected by main.js:
 *   - AbstractStorage       (persistence)
 *   - AbstractAudioService  (sound)
 *   - ThemeRegistry         (theme configuration)
 *   - DifficultyRegistry    (difficulty configuration)
 *   - LayoutRegistry        (block layout strategies)
 *   - CanvasRenderer / Hud  (views)
 *
 * Game owns rules and state transitions; it does not query DOM selectors,
 * create audio nodes, or draw pixels itself.
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;
  const { clamp, rand } = NB.Utils;

  class Game {
    constructor(dependencies) {
      this.canvas = dependencies.canvas;
      this.hud = dependencies.hud;
      this.renderer = dependencies.renderer;
      this.storage = dependencies.storage;
      this.audio = dependencies.audio;
      this.themes = dependencies.themes;
      this.difficulties = dependencies.difficulties;
      this.layouts = dependencies.layouts;
      this.reduceMotion = dependencies.reduceMotion;

      this.W = this.canvas.width;
      this.H = this.canvas.height;
      this.els = this.hud.els;
      this.coverNames = { 1: 'Classic', 2: 'Poster', 3: 'Arcade' };

      this.state = {
        mode: 'menu',
        ballMode: 2,
        difficulty: 'normal',
        cover: 1,
        shape: 'wall',
        score: 0,
        best: 0,
        level: 1,
        shake: 0
      };

      this.paddle = new NB.Paddle(0, this.H - 52, 132, 14, 10);
      this.balls = [];
      this.bricks = [];
      this.particles = [];
      this.keys = { left: false, right: false };
      this.themeIndex = 0;
      this.pointer = null;
      this.serveTimer = 0;
      this.lastTime = performance.now();

      this.loadPersistedState();

      this.paddle.w = this.difficulties.get(this.state.difficulty).paddleW;
      this.paddle.x = (this.W - this.paddle.w) / 2;
      this.makeBalls();
      this.bricks = this.brickLayout();

      this.applyTheme(this.themeIndex);
      this.applyCover(this.state.cover);
      this.attachBalls(0);
      this.updateModeButtons();
      this.updateDifficultyButtons();
      this.updateShapeButtons();
      this.hud.refreshCoverCopy(this.state.mode, this.state.ballMode);
      this.hud.setSfxLabel(this.audio.isMuted());
      this.setHud();

      this.frame = this.frame.bind(this);
      this.bindEvents();
    }

    get theme() {
      return this.themes.get(this.themeIndex);
    }

    /* ---------- persistence ---------- */
    loadPersistedState() {
      const best = Number(this.storage.get(NB.StorageKeys.BEST, '0'));
      this.state.best = Number.isFinite(best) ? best : 0;

      const savedTheme = Number(this.storage.get(NB.StorageKeys.THEME, '0'));
      if (this.themes.has(savedTheme)) this.themeIndex = savedTheme;

      const savedMode = Number(this.storage.get(NB.StorageKeys.MODE, '2'));
      if (savedMode === 1 || savedMode === 2) this.state.ballMode = savedMode;

      const savedDifficulty = this.storage.get(NB.StorageKeys.DIFFICULTY, 'normal');
      if (this.difficulties.has(savedDifficulty)) {
        this.state.difficulty = savedDifficulty;
      }

      const savedCover = Number(this.storage.get(NB.StorageKeys.COVER, '1'));
      if (savedCover >= 1 && savedCover <= 3) this.state.cover = savedCover;

      const savedShape = this.storage.get(NB.StorageKeys.SHAPE, 'wall');
      if (this.layouts.has(savedShape)) this.state.shape = savedShape;
    }

    /* ---------- helpers ---------- */
    setHud() {
      this.hud.setHud(this.state.score, this.state.best, this.state.level);
    }

    rememberBest() {
      if (this.state.score <= this.state.best) return;
      this.state.best = this.state.score;
      this.storage.set(NB.StorageKeys.BEST, this.state.best);
      this.hud.setBest(this.state.best);
    }

    beep(freq, duration, type, volume) {
      this.audio.beep(freq, duration, type, volume);
    }

    showToast(text, ms) {
      this.hud.showToast(text, ms);
    }

    burst(x, y, count, color) {
      if (this.reduceMotion) return;
      for (let i = 0; i < count; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(1.2, 4.2);
        this.particles.push(new NB.Particle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          rand(0.6, 1),
          rand(2, 4),
          color
        ));
      }
    }

    /* ---------- theme ---------- */
    applyTheme(index) {
      if (!this.themes.has(index)) return;
      this.themeIndex = index;
      const theme = this.themes.get(index);
      const root = document.documentElement.style;

      root.setProperty('--a', theme.a);
      root.setProperty('--a-rgb', theme.aRgb);
      root.setProperty('--b', theme.b);
      root.setProperty('--b-rgb', theme.bRgb);
      root.setProperty('--c', theme.c);
      root.setProperty('--c-rgb', theme.cRgb);

      this.balls.forEach((ball, i) => {
        ball.color = theme.balls[i % theme.balls.length];
      });
      this.bricks.forEach((brick) => {
        brick.color = theme.bricks[brick.row % theme.bricks.length];
      });
      this.hud.setThemeSwatches(index);
      this.storage.set(NB.StorageKeys.THEME, index);
    }

    /* ---------- blocks ---------- */
    brickLayout() {
      const theme = this.theme;
      const pattern = this.layouts.get(this.state.shape).getPattern();
      const cols = 10;
      const rows = 5;
      const gap = 8;
      const side = 45;
      const top = 84;
      const brickH = 26;
      const brickW = (this.W - side * 2 - gap * (cols - 1)) / cols;
      const items = [];

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          if (pattern[row][col] !== '#') continue;
          items.push(new NB.Brick(
            side + col * (brickW + gap),
            top + row * (brickH + 10),
            brickW,
            brickH,
            row,
            theme.bricks[row % theme.bricks.length]
          ));
        }
      }
      return items;
    }

    createBall(index, speed) {
      const theme = this.theme;
      const ballSpeed = speed || this.difficulties.get(this.state.difficulty).speed;
      const offset = this.state.ballMode === 2 ? (index === 0 ? -28 : 28) : 0;
      return new NB.Ball(
        index,
        theme.balls[index % theme.balls.length],
        ballSpeed,
        offset
      );
    }

    makeBalls() {
      this.balls.length = 0;
      for (let i = 0; i < this.state.ballMode; i++) {
        this.balls.push(this.createBall(i));
      }
    }

    updateModeButtons() {
      this.hud.setModeButtons(this.state.ballMode);
    }

    refreshCoverCopy() {
      this.hud.refreshCoverCopy(this.state.mode, this.state.ballMode);
    }

    /* ---------- toolbar actions ---------- */
    setMode(next) {
      const value = next === 1 ? 1 : 2;
      if (value === this.state.ballMode) return;

      const inRun = this.state.mode === 'playing' || this.state.mode === 'paused';
      this.state.ballMode = value;
      this.storage.set(NB.StorageKeys.MODE, value);
      this.updateModeButtons();

      if (inRun) {
        if (value === 2) {
          if (this.balls.every((ball) => ball.attached)) {
            this.balls[0].offset = -28;
            this.balls.push(this.createBall(1));
            this.placeAttachedBalls();
            this.serveTimer = Math.max(this.serveTimer, 0.8);
            this.showToast('TWO BALLS READY');
          } else {
            const speed = this.balls[0]
              ? this.balls[0].speed
              : this.difficulties.get(this.state.difficulty).speed;
            const extra = this.createBall(1, speed);
            extra.attached = false;
            extra.x = this.paddle.centerX;
            extra.y = this.paddle.y - extra.r - 2;
            const angle = rand(0.12, 0.3);
            extra.vx = Math.sin(angle) * extra.speed;
            extra.vy = -Math.cos(angle) * extra.speed;
            this.balls.push(extra);
            this.showToast('SECOND BALL ADDED');
          }
        } else {
          this.balls.splice(1);
          this.balls[0].offset = 0;
          this.showToast('ONE BALL');
        }

        if (this.state.mode === 'paused') {
          this.els.overlayText.textContent = value === 1
            ? 'One ball is waiting.'
            : 'Two balls are waiting.';
        }
      } else {
        this.makeBalls();
        this.attachBalls(0);
        if (this.state.mode === 'menu') this.refreshCoverCopy();
        this.showToast(value === 1 ? 'ONE BALL MODE' : 'TWO BALLS MODE');
      }

      this.beep(value === 1 ? 640 : 760, 0.05, 'triangle', 0.03);
    }

    updateDifficultyButtons() {
      this.hud.setDifficultyButtons(this.state.difficulty);
    }

    updateCoverButtons() {
      this.hud.setCoverButtons(this.state.cover);
    }

    updateShapeButtons() {
      this.hud.setShapeButtons(this.state.shape);
    }

    applyCover(index) {
      this.state.cover = index;
      document.body.dataset.cover = String(index);
      this.updateCoverButtons();
      this.storage.set(NB.StorageKeys.COVER, index);
    }

    setCover(index) {
      if (!this.coverNames[index] || index === this.state.cover) return;
      this.applyCover(index);
      this.showToast('COVER: ' + this.coverNames[index].toUpperCase());
      this.beep(700, 0.05, 'triangle', 0.03);
    }

    setDifficulty(key) {
      const nextDifficulty = this.difficulties.get(key);
      if (!this.difficulties.has(key) || key === this.state.difficulty) return;

      const previous = this.difficulties.get(this.state.difficulty);
      const center = this.paddle.centerX;
      const inRun = this.state.mode === 'playing' || this.state.mode === 'paused';

      this.state.difficulty = key;
      this.storage.set(NB.StorageKeys.DIFFICULTY, key);
      this.updateDifficultyButtons();

      this.paddle.w = nextDifficulty.paddleW;
      this.paddle.x = clamp(center - this.paddle.w / 2, 0, this.W - this.paddle.w);

      if (inRun) {
        const ratio = nextDifficulty.speed / previous.speed;
        for (const ball of this.balls) {
          ball.speed = clamp(ball.speed * ratio, nextDifficulty.speed * 0.8, nextDifficulty.max);
          ball.vx *= ratio;
          ball.vy *= ratio;
        }
        this.placeAttachedBalls();
      } else {
        this.makeBalls();
        this.attachBalls(0);
      }

      this.showToast('DIFFICULTY: ' + nextDifficulty.label.toUpperCase());
      this.beep(key === 'hard' ? 520 : key === 'easy' ? 760 : 640, 0.05, 'triangle', 0.03);
    }

    setShape(key) {
      if (!this.layouts.has(key) || key === this.state.shape) return;

      const inRun = this.state.mode === 'playing' || this.state.mode === 'paused';
      this.state.shape = key;
      this.storage.set(NB.StorageKeys.SHAPE, key);
      this.updateShapeButtons();

      if (!inRun) {
        this.bricks = this.brickLayout();
        this.showToast('BLOCKS: ' + key.toUpperCase());
      } else {
        this.showToast(key.toUpperCase() + ' BLOCKS NEXT LEVEL');
      }

      this.beep(600, 0.05, 'triangle', 0.03);
    }

    placeAttachedBalls() {
      for (const ball of this.balls) {
        if (!ball.attached) continue;
        ball.x = clamp(this.paddle.centerX + ball.offset, ball.r, this.W - ball.r);
        ball.y = this.paddle.y - ball.r - 2;
      }
    }

    attachBalls(delay) {
      for (const ball of this.balls) {
        ball.attach();
      }
      this.placeAttachedBalls();
      this.serveTimer = delay;
    }

    launch() {
      if (this.state.mode !== 'playing') return;
      let launched = false;

      this.balls.forEach((ball, index) => {
        if (!ball.attached) return;
        const direction = this.balls.length === 2
          ? (index % 2 === 0 ? -1 : 1)
          : (Math.random() < 0.5 ? -1 : 1);
        const angle = rand(0.16, 0.34);
        ball.launch(direction, angle);
        launched = true;
      });

      if (launched) this.beep(330, 0.06, 'triangle', 0.04);
    }

    /* ---------- game state transitions ---------- */
    begin() {
      this.state.mode = 'playing';
      this.state.score = 0;
      this.state.level = 1;
      this.state.shake = 0;
      this.bricks = this.brickLayout();
      this.particles = [];
      this.pointer = null;
      this.paddle.w = this.difficulties.get(this.state.difficulty).paddleW;
      this.paddle.x = (this.W - this.paddle.w) / 2;
      this.makeBalls();
      this.attachBalls(1.1);
      this.hud.hideOverlay();
      this.setHud();
      this.showToast('LEVEL 1 \u00b7 ' + (this.state.ballMode === 2 ? 'TWO BALLS' : 'ONE BALL'));
      this.beep(440, 0.08, 'triangle', 0.04);
    }

    gameOver(reason) {
      if (this.state.mode === 'over') return;
      this.state.mode = 'over';
      this.state.shake = 0;
      this.rememberBest();
      this.hud.showOverlay(
        'GAME<br>OVER',
        reason + ' Score ' + this.state.score.toLocaleString('en-US') +
          ' \u00b7 Best ' + this.state.best.toLocaleString('en-US') +
          ' \u00b7 Level ' + this.state.level,
        'PLAY AGAIN'
      );
      this.beep(98, 0.35, 'sawtooth', 0.05);
    }

    nextLevel() {
      this.state.level += 1;
      this.state.score += 250;
      this.rememberBest();
      this.bricks = this.brickLayout();
      const difficulty = this.difficulties.get(this.state.difficulty);
      for (const ball of this.balls) {
        ball.speed = Math.min(ball.speed + difficulty.growth, difficulty.max);
      }
      this.attachBalls(1.6);
      this.setHud();
      this.showToast('LEVEL ' + this.state.level + ' \u00b7 +250');
      this.beep(660, 0.08, 'triangle', 0.05);
      global.setTimeout(() => this.beep(990, 0.1, 'triangle', 0.05), 90);
    }

    pause() {
      if (this.state.mode !== 'playing') return;
      this.state.mode = 'paused';
      this.hud.showOverlay(
        'PAUSED',
        this.state.ballMode === 2 ? 'Two balls are waiting.' : 'One ball is waiting.',
        'RESUME'
      );
    }

    resume() {
      if (this.state.mode !== 'paused') return;
      this.state.mode = 'playing';
      this.hud.hideOverlay();
      this.lastTime = performance.now();
    }

    togglePause() {
      if (this.state.mode === 'playing') this.pause();
      else if (this.state.mode === 'paused') this.resume();
    }

    /* ---------- physics ---------- */
    hitBrick(ball, brick) {
      const closestX = clamp(ball.x, brick.x, brick.x + brick.w);
      const closestY = clamp(ball.y, brick.y, brick.y + brick.h);
      let nx = ball.x - closestX;
      let ny = ball.y - closestY;
      const distance2 = nx * nx + ny * ny;

      if (distance2 > ball.r * ball.r) return false;

      let distance = Math.sqrt(distance2);
      if (distance === 0) {
        nx = 0;
        ny = -1;
        distance = 1;
      } else {
        nx /= distance;
        ny /= distance;
      }

      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx -= 2 * dot * nx;
        ball.vy -= 2 * dot * ny;
      }

      ball.x = closestX + nx * (ball.r + 0.5);
      ball.y = closestY + ny * (ball.r + 0.5);

      brick.alive = false;
      this.state.score += 10;
      this.rememberBest();
      this.setHud();
      this.burst(closestX, closestY, 9, brick.color);
      this.beep(520 + Math.random() * 140, 0.05, 'square', 0.028);
      if (this.state.shake < 3) this.state.shake = 3;
      return true;
    }

    moveBall(ball, step) {
      ball.x += ball.vx * step;
      ball.y += ball.vy * step;

      if (ball.x - ball.r < 0) {
        ball.x = ball.r;
        ball.vx = Math.abs(ball.vx);
        this.beep(170, 0.03, 'sine', 0.02);
      } else if (ball.x + ball.r > this.W) {
        ball.x = this.W - ball.r;
        ball.vx = -Math.abs(ball.vx);
        this.beep(170, 0.03, 'sine', 0.02);
      }

      if (ball.y - ball.r < 0) {
        ball.y = ball.r;
        ball.vy = Math.abs(ball.vy);
        this.beep(170, 0.03, 'sine', 0.02);
      }

      if (
        ball.vy > 0 &&
        ball.y + ball.r >= this.paddle.y &&
        ball.y - ball.r < this.paddle.y + this.paddle.h &&
        ball.x > this.paddle.x - ball.r &&
        ball.x < this.paddle.x + this.paddle.w + ball.r
      ) {
        ball.y = this.paddle.y - ball.r;
        const relative = clamp(
          (ball.x - this.paddle.centerX) / (this.paddle.w / 2),
          -1,
          1
        );
        const angle = relative * Math.PI / 3;
        const difficulty = this.difficulties.get(this.state.difficulty);
        const speed = Math.min(ball.magnitude * difficulty.boost, difficulty.max);
        ball.vx = Math.sin(angle) * speed;
        ball.vy = -Math.abs(Math.cos(angle) * speed);
        ball.speed = speed;
        this.burst(ball.x, this.paddle.y, 5, ball.color);
        this.beep(240, 0.05, 'triangle', 0.035);
      }

      for (const brick of this.bricks) {
        if (brick.alive && this.hitBrick(ball, brick)) {
          break;
        }
      }

      if (!this.bricks.some((brick) => brick.alive)) {
        this.nextLevel();
        return;
      }

      if (ball.y - ball.r > this.H) {
        this.gameOver('A ball fell below the paddle.');
      }
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const particle = this.particles[i];
        particle.update(dt);
        if (particle.life <= 0) this.particles.splice(i, 1);
      }
    }

    update(dt) {
      if (this.state.mode !== 'playing') return;

      this.state.shake = Math.max(0, this.state.shake - dt * 1.6);
      this.updateParticles(dt);

      if (this.pointer !== null) {
        this.paddle.x = this.pointer - this.paddle.w / 2;
      } else {
        if (this.keys.left) this.paddle.x -= this.paddle.speed * dt;
        if (this.keys.right) this.paddle.x += this.paddle.speed * dt;
      }
      this.paddle.x = clamp(this.paddle.x, 0, this.W - this.paddle.w);

      let attachedCount = 0;
      for (const ball of this.balls) {
        if (ball.attached) {
          ball.x = clamp(this.paddle.centerX + ball.offset, ball.r, this.W - ball.r);
          ball.y = this.paddle.y - ball.r - 2;
          attachedCount += 1;
        }
      }

      if (attachedCount === this.balls.length) {
        this.serveTimer -= dt / 60;
        if (this.serveTimer <= 0) this.launch();
        return;
      }

      for (const ball of this.balls) {
        if (ball.attached) continue;

        ball.trail.unshift({ x: ball.x, y: ball.y });
        if (ball.trail.length > 14) ball.trail.pop();

        const speed = ball.magnitude;
        const steps = clamp(Math.ceil((speed * dt) / 6), 1, 8);

        for (let i = 0; i < steps; i++) {
          if (this.state.mode !== 'playing' || ball.attached) break;
          this.moveBall(ball, dt / steps);
        }

        if (this.state.mode !== 'playing') break;
      }
    }

    /* ---------- main loop ---------- */
    frame(now) {
      const dt = Math.min((now - this.lastTime) / (1000 / 60), 3);
      this.lastTime = now;
      this.update(dt);
      this.renderer.draw(this);
      global.requestAnimationFrame(this.frame);
    }

    start() {
      this.lastTime = performance.now();
      global.requestAnimationFrame(this.frame);
    }

    /* ---------- input ---------- */
    bindEvents() {
      this.canvas.addEventListener('pointermove', (event) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer = (event.clientX - rect.left) * (this.W / rect.width);
      });

      this.canvas.addEventListener('pointerleave', () => {
        this.pointer = null;
      });

      this.canvas.addEventListener('pointerdown', () => {
        if (this.state.mode === 'playing' && this.balls.some((ball) => ball.attached)) {
          this.launch();
        }
      });

      global.addEventListener('keydown', (event) => {
        const target = event.target;
        if (target && target.tagName === 'BUTTON' &&
            (event.code === 'Space' || event.code === 'Enter')) {
          return;
        }

        if (['Space', 'ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD',
             'KeyP', 'Escape', 'KeyR', 'KeyM'].includes(event.code)) {
          event.preventDefault();
        }
        if (event.repeat) return;

        if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.keys.left = true;
        if (event.code === 'ArrowRight' || event.code === 'KeyD') this.keys.right = true;

        if (event.code === 'Space') {
          if (this.state.mode === 'menu' || this.state.mode === 'over') this.begin();
          else if (this.state.mode === 'paused') this.resume();
          else if (this.balls.some((ball) => ball.attached)) this.launch();
        } else if (event.code === 'KeyP' || event.code === 'Escape') {
          this.togglePause();
        } else if (event.code === 'KeyR') {
          if (this.state.mode !== 'menu') this.begin();
        } else if (event.code === 'KeyM') {
          this.els.sfxBtn.click();
        }
      });

      global.addEventListener('keyup', (event) => {
        if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.keys.left = false;
        if (event.code === 'ArrowRight' || event.code === 'KeyD') this.keys.right = false;
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.state.mode === 'playing') this.pause();
      });

      this.els.actionBtn.addEventListener('click', () => {
        if (this.state.mode === 'paused') this.resume();
        else this.begin();
      });

      this.els.sfxBtn.addEventListener('click', () => {
        this.audio.setMuted(!this.audio.isMuted());
        this.hud.setSfxLabel(this.audio.isMuted());
        this.els.sfxBtn.blur();
        if (!this.audio.isMuted()) this.beep(660, 0.06, 'triangle', 0.04);
      });

      for (const swatch of this.els.swatches) {
        swatch.addEventListener('click', () => {
          const index = Number(swatch.dataset.theme);
          if (index === this.themeIndex) return;
          this.applyTheme(index);
          this.showToast(this.themes.get(index).name.toUpperCase() + ' THEME');
          swatch.blur();
          this.beep(720, 0.05, 'triangle', 0.03);
        });
      }

      for (const button of this.els.modeButtons) {
        button.addEventListener('click', () => {
          this.setMode(Number(button.dataset.balls));
          button.blur();
        });
      }

      for (const button of this.els.difficultyButtons) {
        button.addEventListener('click', () => {
          this.setDifficulty(button.dataset.difficulty);
          button.blur();
        });
      }

      for (const button of this.els.coverButtons) {
        button.addEventListener('click', () => {
          this.setCover(Number(button.dataset.cover));
          button.blur();
        });
      }

      for (const button of this.els.shapeButtons) {
        button.addEventListener('click', () => {
          this.setShape(button.dataset.shape);
          button.blur();
        });
      }
    }
  }

  NB.Game = Game;
})(window);
