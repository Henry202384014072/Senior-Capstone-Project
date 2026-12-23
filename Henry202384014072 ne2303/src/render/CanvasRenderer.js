/*
 * Canvas view.
 *
 * CanvasRenderer is the only class that touches the 2D context. Game provides
 * a read-only view of its state; the renderer never mutates game logic.
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;
  const { rand, hexA, roundRect } = NB.Utils;

  class CanvasRenderer {
    constructor(canvas, reduceMotion) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.W = canvas.width;
      this.H = canvas.height;
      this.reduceMotion = reduceMotion;
    }

    draw(game) {
      const ctx = this.ctx;
      const theme = game.theme;

      ctx.save();
      if (game.state.shake > 0.5 && !this.reduceMotion) {
        ctx.translate(
          rand(-game.state.shake, game.state.shake) * 0.45,
          rand(-game.state.shake, game.state.shake) * 0.45
        );
      }

      const background = ctx.createLinearGradient(0, 0, 0, this.H);
      background.addColorStop(0, '#070b1a');
      background.addColorStop(0.6, '#05060f');
      background.addColorStop(1, '#04050c');
      ctx.fillStyle = background;
      ctx.fillRect(-30, -30, this.W + 60, this.H + 60);

      const glow = ctx.createRadialGradient(
        this.W / 2, 30, 0, this.W / 2, 30, 540
      );
      glow.addColorStop(0, 'rgba(' + theme.aRgb + ', 0.10)');
      glow.addColorStop(1, 'rgba(' + theme.aRgb + ', 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, this.W, 420);

      ctx.strokeStyle = 'rgba(120, 170, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= this.W; x += 60) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, this.H);
      }
      for (let y = 0; y <= this.H; y += 60) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(this.W, y + 0.5);
      }
      ctx.stroke();

      for (const brick of game.bricks) {
        if (brick.alive) this.drawBrick(brick);
      }

      this.drawPaddle(game.paddle, theme);
      for (const ball of game.balls) this.drawBall(ball);
      this.drawParticles(game.particles);

      ctx.restore();
    }

    drawBrick(brick) {
      const ctx = this.ctx;
      ctx.fillStyle = hexA(brick.color, 0.16);
      ctx.strokeStyle = brick.color;
      ctx.lineWidth = 1.4;
      roundRect(ctx, brick.x, brick.y, brick.w, brick.h, 5);
      ctx.fill();
      ctx.stroke();

      ctx.globalAlpha = 0.5;
      ctx.fillStyle = brick.color;
      roundRect(ctx, brick.x + 4, brick.y + 4, brick.w - 8, 2, 1);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    drawPaddle(paddle, theme) {
      const ctx = this.ctx;
      const gradient = ctx.createLinearGradient(
        paddle.x, 0, paddle.x + paddle.w, 0
      );
      gradient.addColorStop(0, theme.a);
      gradient.addColorStop(0.55, '#ffffff');
      gradient.addColorStop(1, theme.b);

      ctx.save();
      ctx.shadowColor = 'rgba(' + theme.aRgb + ', 0.8)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = gradient;
      roundRect(ctx, paddle.x, paddle.y, paddle.w, paddle.h, 7);
      ctx.fill();
      ctx.restore();

      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, paddle.x + 8, paddle.y + 3, paddle.w - 16, 2, 1);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    drawBall(ball) {
      const ctx = this.ctx;
      for (let i = ball.trail.length - 1; i >= 0; i--) {
        const point = ball.trail[i];
        const fade = 1 - i / ball.trail.length;
        ctx.globalAlpha = fade * 0.16;
        ctx.fillStyle = ball.color;
        ctx.beginPath();
        ctx.arc(point.x, point.y, ball.r * fade, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.shadowColor = ball.color;
      ctx.shadowBlur = 22;
      ctx.fillStyle = ball.color;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.globalAlpha = 0.8;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ball.x - 2, ball.y - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    drawParticles(particles) {
      const ctx = this.ctx;
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }
  }

  NB.CanvasRenderer = CanvasRenderer;
})(window);
