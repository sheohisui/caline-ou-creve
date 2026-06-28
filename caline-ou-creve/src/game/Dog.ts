import { rand, clamp } from '../core/math';
import type { AnimState } from '../core/types';
import { drawDog } from '../render/sprites';

export class Dog {
  x = 0; y = 0;
  r = 22;
  tx = 0; ty = 0;   // cible de vagabondage
  wait = 0;
  animT = 0;
  happy = 0;
  bubble = '';
  bubbleT = 0;
  face = 1;
  petting = false;
  ultiT = 0;
  private moving = false;

  constructor(public skin: string) {}

  reset(x: number, y: number): void {
    this.x = x; this.y = y; this.tx = x; this.ty = y; this.wait = 1;
    this.happy = 0; this.bubble = ''; this.bubbleT = 0; this.ultiT = 0; this.petting = false;
  }

  state(): AnimState {
    if (this.ultiT > 0) return 'ulti';
    if (this.petting) return 'pet';
    if (this.moving) return 'walk';
    return 'idle';
  }

  update(dt: number, px: number, py: number, isPetted: boolean, W: number, H: number): void {
    this.animT += dt;
    this.bubbleT = Math.max(0, this.bubbleT - dt);
    this.ultiT = Math.max(0, this.ultiT - dt);
    this.petting = isPetted;
    this.moving = false;

    if (isPetted) {
      this.wait = 0.4;
      this.happy = Math.min(1.5, this.happy + dt * 2);
    } else {
      this.happy = Math.max(0, this.happy - dt * 1.5);
      this.wait -= dt;
      if (this.wait <= 0) {
        this.tx = clamp(px + rand(-180, 180), 60, W - 60);
        this.ty = clamp(py + rand(-180, 180), 60, H - 60);
        this.wait = rand(2.2, 4.5);
      }
      const dx = this.tx - this.x, dy = this.ty - this.y, d = Math.hypot(dx, dy);
      if (d > 4) {
        const sp = 60;
        this.x += (dx / d) * sp * dt; this.y += (dy / d) * sp * dt;
        if (dx !== 0) this.face = dx > 0 ? 1 : -1;
        this.moving = true;
      }
    }
  }

  say(text: string, dur = 0.6): void { this.bubble = text; this.bubbleT = dur; }

  draw(ctx: CanvasRenderingContext2D): void {
    drawDog(ctx, this.skin, this.x, this.y, this.animT, this.face, this.state(), this.happy);
    if (this.bubbleT > 0 && this.bubble) {
      ctx.save(); ctx.globalAlpha = clamp(this.bubbleT / 0.6, 0, 1);
      ctx.font = 'bold 22px Trebuchet MS, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
      ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 3;
      const ty = this.y - this.r * 1.7;
      ctx.strokeText(this.bubble, this.x, ty); ctx.fillText(this.bubble, this.x, ty);
      ctx.restore();
    }
  }
}
