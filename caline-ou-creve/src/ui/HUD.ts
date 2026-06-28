import { clamp } from '../core/math';

export interface HUDData {
  calm: number; calmMax: number; goodboy: number;
  t: number; pets: number; kills: number; score: number;
  owned: { icon: string; lvl: number }[];
  nearDog: boolean; petting: boolean;
  combo: number; mult: number;
  affection: number; affTier: number;
  boss: { name: string; hp: number; hpMax: number } | null;
  W: number; H: number;
}

const AFF_LABEL = ['BISCUIT', 'BISCUIT heureux', 'BISCUIT LÉGENDAIRE'];
const AFF_COL = ['#7a6a86', '#ff8db0', '#ffd166'];

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, val: number, max: number, col: string, label: string, labelCol: string): void {
  const r = h / 2;
  ctx.fillStyle = 'rgba(0,0,0,.5)'; roundRect(ctx, x, y, w, h, r); ctx.fill();
  const fw = clamp(val / max, 0, 1) * (w - 4);
  ctx.fillStyle = col; roundRect(ctx, x + 2, y + 2, Math.max(fw, 0.001), h - 4, Math.max(r - 2, 0)); ctx.fill();
  ctx.fillStyle = labelCol; ctx.font = '900 13px Trebuchet MS, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 10, y + h / 2);
}

export function drawHUD(ctx: CanvasRenderingContext2D, d: HUDData): void {
  const bw = Math.min(360, d.W * 0.42);

  const calmCol = d.calm < d.calmMax * 0.35 ? '#ff4d6d' : (d.calm < d.calmMax * 0.6 ? '#ffb454' : '#ffce6b');
  bar(ctx, 20, 20, bw, 26, d.calm, d.calmMax, calmCol, '🧘 ZÉNITUDE ' + Math.ceil(d.calm) + '/' + d.calmMax, '#241224');

  const ready = d.goodboy >= 100;
  bar(ctx, 20, 54, bw, 22, d.goodboy, 100, ready ? '#3dd7d0' : '#8e7bff', ready ? '🐾 BON CHIEN — appuie [F] !' : '🐾 BON CHIEN', '#1a1024');
  if (ready) {
    ctx.save(); ctx.globalAlpha = 0.4 + 0.4 * Math.sin(performance.now() / 120);
    ctx.strokeStyle = '#3dd7d0'; ctx.lineWidth = 3; roundRect(ctx, 20, 54, bw, 22, 11); ctx.stroke(); ctx.restore();
  }

  // affection de BISCUIT
  const aCol = AFF_COL[d.affTier];
  bar(ctx, 20, 84, bw * 0.72, 16, d.affection, 100, aCol, '❤️ ' + AFF_LABEL[d.affTier], '#1a1024');
  if (d.affTier === 2) {
    ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(performance.now() / 100);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; roundRect(ctx, 20, 84, bw * 0.72, 16, 8); ctx.stroke(); ctx.restore();
  }

  // loadout : compétences possédées
  let lx = 24; const ly = 116;
  if (d.owned.length) {
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (const s of d.owned) {
      ctx.font = '18px serif'; ctx.fillText(s.icon, lx, ly);
      ctx.font = '900 11px Trebuchet MS, sans-serif'; ctx.fillStyle = '#ffb454'; ctx.fillText('·' + s.lvl, lx + 18, ly);
      lx += 44;
    }
  }

  // score + temps
  ctx.textAlign = 'right'; ctx.textBaseline = 'top';
  ctx.fillStyle = '#fff'; ctx.font = '900 30px Trebuchet MS, sans-serif';
  ctx.fillText(d.score.toLocaleString('fr'), d.W - 20, 18);
  ctx.fillStyle = '#b9a999'; ctx.font = '900 14px Trebuchet MS, sans-serif';
  ctx.fillText(Math.floor(d.t) + 's · ' + Math.floor(d.pets) + ' câlins · ' + d.kills + ' 💥', d.W - 20, 52);

  // combo
  if (d.combo > 1) {
    const pulse = 1 + Math.sin(performance.now() / 90) * 0.06;
    ctx.save(); ctx.translate(d.W - 20, 84); ctx.scale(pulse, pulse); ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillStyle = '#ff5d8f'; ctx.font = '900 22px Trebuchet MS, sans-serif';
    ctx.fillText('COMBO ×' + d.combo, 0, 0);
    ctx.fillStyle = '#ffd166'; ctx.font = '900 15px Trebuchet MS, sans-serif';
    ctx.fillText('score ×' + d.mult.toFixed(1), 0, 26);
    ctx.restore();
  }

  // barre de boss (centrée en haut)
  if (d.boss) {
    const bwb = Math.min(440, d.W * 0.6), bx = (d.W - bwb) / 2, by = 18;
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#ff6b6b'; ctx.font = '900 16px Trebuchet MS, sans-serif';
    ctx.fillText('🤖 ' + d.boss.name, d.W / 2, by - 2);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; roundRect(ctx, bx, by, bwb, 16, 8); ctx.fill();
    const f = clamp(d.boss.hp / d.boss.hpMax, 0, 1) * (bwb - 4);
    const g = ctx.createLinearGradient(bx, 0, bx + bwb, 0); g.addColorStop(0, '#ff4d4d'); g.addColorStop(1, '#ff8c2b');
    ctx.fillStyle = g; roundRect(ctx, bx + 2, by + 2, Math.max(f, 0.001), 12, 6); ctx.fill();
  }

  if (d.nearDog && !d.petting) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = '#ffb454'; ctx.font = '900 18px Trebuchet MS, sans-serif';
    ctx.fillText('▸ maintiens [E] ou clic + frotte pour câliner BISCUIT', d.W / 2, d.H - 44);
  }
}
