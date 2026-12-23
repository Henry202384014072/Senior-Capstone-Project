/*
 * Game entities.
 *
 * A small Entity base avoids duplicated x/y handling. Ball, Paddle, Brick and
 * Particle each keep one responsibility and expose the data the Game needs.
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;

  class Entity {
    constructor(x = 0, y = 0) {
      this.x = x;
      this.y = y;
    }
  }

  class Ball extends Entity {
    constructor(index, color, speed, offset) {
      super();
      this.r = 7;
      this.vx = 0;
      this.vy = 0;
      this.speed = speed;
      this.attached = true;
      this.trail = [];
      this.color = color;
      this.offset = offset;
      this.index = index;
    }

    launch(direction, angle) {
      this.attached = false;
      this.vx = Math.sin(direction * angle) * this.speed;
      this.vy = -Math.cos(direction * angle) * this.speed;
    }

    attach() {
      this.attached = true;
      this.vx = 0;
      this.vy = 0;
      this.trail.length = 0;
    }

    get magnitude() {
      return Math.hypot(this.vx, this.vy);
    }
  }

  class Paddle extends Entity {
    constructor(x, y, w, h, speed) {
      super(x, y);
      this.w = w;
      this.h = h;
      this.speed = speed;
    }

    get centerX() {
      return this.x + this.w / 2;
    }
  }

  class Brick extends Entity {
    constructor(x, y, w, h, row, color) {
      super(x, y);
      this.w = w;
      this.h = h;
      this.row = row;
      this.color = color;
      this.alive = true;
    }
  }

  class Particle extends Entity {
    constructor(x, y, vx, vy, life, size, color) {
      super(x, y);
      this.vx = vx;
      this.vy = vy;
      this.life = life;
      this.size = size;
      this.color = color;
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vy += 0.08 * dt;
      this.life -= 0.025 * dt;
    }
  }

  NB.Entity = Entity;
  NB.Ball = Ball;
  NB.Paddle = Paddle;
  NB.Brick = Brick;
  NB.Particle = Particle;
})(window);
