import { clamp } from '../core/math';
import type { AnimState } from '../core/types';
import { drawPlayer } from '../render/sprites';

export class Player {
  x = 0; y = 0;
  r = 18;
  speed = 230;
  vx = 0; vy = 0;
  face = 1;
  inv = 0;        // invulnérabilité après un coup
  petting = false;
  ultiT = 0;      // pose d'ulti (visuel)
  animT = 0;

  constructor(public skin: string) {}

  reset(x: number, y: number): void {
    this.x = x; this.y = y; this.vx = 0; this.vy = 0; this.inv = 0; this.face = 1; this.ultiT = 0; this.petting = false;
  }

  get state(): AnimState {
    if (this.ultiT > 0) return 'ulti';
    if (this.petting) return 'pet';
    if (this.vx !== 0 || this.vy !== 0) return 'walk';
    return 'idle';
  }

  integrate(dt: number, W: number, H: number): void {
    this.animT += dt;
    this.inv = Math.max(0, this.inv - dt);
    this.ultiT = Math.max(0, this.ultiT - dt);
    this.x = clamp(this.x + this.vx * dt, this.r, W - this.r);
    this.y = clamp(this.y + this.vy * dt, this.r, H - this.r);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.inv > 0 && Math.floor(this.inv * 16) % 2 === 0) return; // clignote
    drawPlayer(ctx, this.skin, this.x, this.y, this.animT, this.face, this.state);
  }
}
