import type { EnemyDef } from '../data/enemies';
import { drawEnemy } from '../render/sprites';

export class Enemy {
  x: number; y: number;
  r: number;
  speed: number;
  color: string;
  id: string;
  behavior: string;
  wob: number;
  t = 0;
  face = 1;
  dead = false;
  flee = 0; // le chat jaloux fuit après avoir volé de la jauge

  constructor(def: EnemyDef, x: number, y: number) {
    this.x = x; this.y = y; this.r = def.r; this.speed = def.speed;
    this.color = def.color; this.id = def.id; this.behavior = def.behavior;
    this.wob = Math.random() * Math.PI * 2;
  }

  update(dt: number, px: number, py: number, diff: number): void {
    this.t += dt; this.wob += dt * 4;
    this.flee = Math.max(0, this.flee - dt);
    const dx = px - this.x, dy = py - this.y, d = Math.hypot(dx, dy) || 1;
    const nx = dx / d, ny = dy / d;
    const sp = this.speed * diff;
    if (dx !== 0) this.face = dx > 0 ? 1 : -1;

    if (this.flee > 0) { // s'éloigne à toute vitesse
      this.x -= nx * sp * 1.3 * dt; this.y -= ny * sp * 1.3 * dt;
      return;
    }

    switch (this.behavior) {
      case 'zigzag': {
        // perpendiculaire oscillante -> trajectoire en S
        const ox = -ny, oy = nx, z = Math.sin(this.wob * 1.5) * 0.7;
        this.x += (nx + ox * z) * sp * dt; this.y += (ny + oy * z) * sp * dt;
        break;
      }
      case 'rush': {
        // accélère par à-coups
        const burst = 1 + Math.max(0, Math.sin(this.t * 3)) * 0.8;
        this.x += nx * sp * burst * dt; this.y += ny * sp * burst * dt;
        break;
      }
      case 'flank': {
        // tente de contourner le joueur
        const ox = -ny, oy = nx, side = Math.sin(this.wob * 0.4);
        this.x += (nx * 0.7 + ox * side) * sp * dt; this.y += (ny * 0.7 + oy * side) * sp * dt;
        break;
      }
      default: { // chase
        this.x += nx * sp * dt + Math.cos(this.wob) * 8 * dt;
        this.y += ny * sp * dt + Math.sin(this.wob) * 8 * dt;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawEnemy(ctx, this.id, this.x, this.y, this.t, this.face);
  }
}
