import { drawBoss } from '../render/sprites';

export class Boss {
  x: number; y: number;
  r = 58;
  hp: number; hpMax: number;
  t = 0;
  face = 1;
  dead = false;
  pullR: number;       // rayon d'aspiration
  pullForce: number;   // force d'aspiration
  hitFlash = 0;        // clignote quand touché
  tier: number;

  constructor(x: number, y: number, tier: number) {
    this.x = x; this.y = y; this.tier = tier;
    this.hpMax = this.hp = 150 + tier * 90;
    this.pullR = 300 + tier * 40;
    this.pullForce = 66 + tier * 16;
  }

  update(dt: number, px: number, py: number): void {
    this.t += dt;
    this.hitFlash = Math.max(0, this.hitFlash - dt * 4);
    const dx = px - this.x, dy = py - this.y, d = Math.hypot(dx, dy) || 1;
    if (dx !== 0) this.face = dx > 0 ? 1 : -1;
    const sp = 44; // poursuite lente et menaçante
    this.x += (dx / d) * sp * dt; this.y += (dy / d) * sp * dt;
  }

  /** Vecteur d'aspiration appliqué au joueur s'il est dans le rayon. */
  pullVec(px: number, py: number): { x: number; y: number; d: number } {
    const dx = this.x - px, dy = this.y - py, d = Math.hypot(dx, dy) || 1;
    if (d > this.pullR) return { x: 0, y: 0, d };
    const s = this.pullForce * (1 - d / this.pullR);
    return { x: (dx / d) * s, y: (dy / d) * s, d };
  }

  hurt(dmg: number): boolean {
    this.hp -= dmg; this.hitFlash = 1;
    if (this.hp <= 0) { this.dead = true; return true; }
    return false;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawBoss(ctx, this.x, this.y, this.t, Math.max(0, this.hp / this.hpMax), this.face, this.hitFlash);
  }
}
