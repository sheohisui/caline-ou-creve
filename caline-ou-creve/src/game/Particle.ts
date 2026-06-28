import { rand, clamp } from '../core/math';
import { drawHeart } from '../render/sprites';

interface P { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; color: string; kind: 'heart' | 'spark'; g: number; }
interface FloatText { x: number; y: number; text: string; color: string; life: number; vy: number; }
interface Shock { x: number; y: number; r: number; maxR: number; life: number; color: string; }

export class ParticleSystem {
  private parts: P[] = [];
  private texts: FloatText[] = [];
  private shocks: Shock[] = [];

  clear(): void { this.parts = []; this.texts = []; this.shocks = []; }

  hearts(x: number, y: number, n = 8): void {
    for (let i = 0; i < n; i++) {
      this.parts.push({
        x, y, vx: rand(-90, 90), vy: rand(-160, -30), life: rand(0.7, 1.2), maxLife: 1.2,
        size: rand(10, 20), kind: 'heart', color: `hsl(${rand(330, 350)},90%,${rand(60, 72)}%)`, g: 120,
      });
    }
  }
  sparks(x: number, y: number, n: number, color: string): void {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), s = rand(60, 260);
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.7), maxLife: 0.7, size: rand(3, 7), kind: 'spark', color, g: 0 });
    }
  }
  text(x: number, y: number, text: string, color: string): void { this.texts.push({ x, y, text, color, life: 1, vy: -50 }); }
  shock(x: number, y: number, maxR: number, color: string): void { this.shocks.push({ x, y, r: 12, maxR, life: 1, color }); }

  update(dt: number): void {
    for (const p of this.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= 0.99; }
    this.parts = this.parts.filter((p) => p.life > 0);
    for (const b of this.texts) { b.life -= dt * 1.1; b.y += b.vy * dt; b.vy *= 0.96; }
    this.texts = this.texts.filter((b) => b.life > 0);
    for (const s of this.shocks) { s.r += (s.maxR - s.r) * dt * 7; s.life -= dt * 1.7; }
    this.shocks = this.shocks.filter((s) => s.life > 0);
  }

  drawShocks(ctx: CanvasRenderingContext2D): void {
    for (const s of this.shocks) {
      ctx.save(); ctx.globalAlpha = clamp(s.life, 0, 1) * 0.8; ctx.strokeStyle = s.color; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
  drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.parts) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      if (p.kind === 'heart') drawHeart(ctx, p.x, p.y, p.size, p.color);
      else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  drawTexts(ctx: CanvasRenderingContext2D): void {
    for (const b of this.texts) {
      ctx.save(); ctx.globalAlpha = clamp(b.life, 0, 1);
      ctx.font = '900 26px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = b.color; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 4;
      ctx.strokeText(b.text, b.x, b.y); ctx.fillText(b.text, b.x, b.y); ctx.restore();
    }
  }
}
