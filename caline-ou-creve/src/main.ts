import './style.css';
import { Game } from './game/Game';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

const game = new Game(canvas, ctx);

function resize(): void {
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth, H = window.innerHeight;
  canvas.width = W * DPR; canvas.height = H * DPR;
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  game.resize(W, H);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function loop(now: number): void {
  let dt = (now - last) / 1000; last = now;
  dt = Math.min(dt, 0.05); // évite les sauts si l'onglet a perdu le focus
  game.update(dt);
  game.render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
