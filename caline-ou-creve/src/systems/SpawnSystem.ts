import { clamp, pick } from '../core/math';
import { ENEMY_DEFS } from '../data/enemies';
import { Enemy } from '../game/Enemy';

export class SpawnSystem {
  private timer = 1.0;

  reset(): void { this.timer = 1.0; }

  /** Avance le timer ; renvoie les nouveaux ennemis à ajouter cette frame. */
  update(dt: number, t: number, W: number, H: number): Enemy[] {
    const out: Enemy[] = [];
    this.timer -= dt;
    if (this.timer <= 0) {
      const burst = 1 + Math.floor(t / 30); // de plus en plus par vague
      for (let i = 0; i < burst; i++) out.push(this.makeOne(t, W, H));
      this.timer = clamp(1.4 - t * 0.012, 0.34, 1.4);
    }
    return out;
  }

  private makeOne(t: number, W: number, H: number): Enemy {
    const pool = ENEMY_DEFS.filter((d) => t >= d.unlock);
    const def = pick(pool);
    const edge = Math.floor(Math.random() * 4);
    let x: number, y: number;
    if (edge === 0) { x = Math.random() * W; y = -30; }
    else if (edge === 1) { x = W + 30; y = Math.random() * H; }
    else if (edge === 2) { x = Math.random() * W; y = H + 30; }
    else { x = -30; y = Math.random() * H; }
    return new Enemy(def, x, y);
  }
}
