import { el } from './dom';

export interface GameOverStats {
  score: number; time: number; kills: number; pets: number; earned: number; total: number;
}

export interface GameOverConfig {
  onImprove: () => void;
  onRetry: () => void;
}

export class GameOver {
  readonly root: HTMLElement;
  private fScore: HTMLElement; private fTime: HTMLElement; private fKills: HTMLElement;
  private fPets: HTMLElement; private fEarned: HTMLElement; private fTotal: HTMLElement;

  constructor(parent: HTMLElement, cfg: GameOverConfig) {
    this.root = el('div', 'screen gameover hidden');
    this.root.innerHTML = `
      <div class="gameover-title">CRÈVE 💀</div>
      <p class="tag">Ton lien avec <b>BISCUIT</b> progresse ❤️</p>
      <div class="ostats">
        <div><span class="g-score">0</span><small>score</small></div>
        <div><span class="g-time">0s</span><small>survie</small></div>
        <div><span class="g-kills">0</span><small>ennemis</small></div>
        <div><span class="g-pets">0</span><small>câlins</small></div>
      </div>
      <div class="earned">+<span class="g-earned">0</span> 🦴 croquettes &nbsp;·&nbsp; total <span class="g-total">0</span> 🦴</div>
    `;
    const row = el('div', 'orow');
    const improve = el('button', 'btn alt', 'AMÉLIORER BISCUIT 🦴');
    const retry = el('button', 'btn', 'REVANCHE ↺');
    improve.onclick = cfg.onImprove; retry.onclick = cfg.onRetry;
    row.append(improve, retry);
    this.root.appendChild(row);
    parent.appendChild(this.root);

    this.fScore = this.root.querySelector('.g-score')!;
    this.fTime = this.root.querySelector('.g-time')!;
    this.fKills = this.root.querySelector('.g-kills')!;
    this.fPets = this.root.querySelector('.g-pets')!;
    this.fEarned = this.root.querySelector('.g-earned')!;
    this.fTotal = this.root.querySelector('.g-total')!;
  }

  setStats(s: GameOverStats): void {
    this.fScore.textContent = String(s.score);
    this.fTime.textContent = Math.floor(s.time) + 's';
    this.fKills.textContent = String(s.kills);
    this.fPets.textContent = String(Math.floor(s.pets));
    this.fEarned.textContent = String(s.earned);
    this.fTotal.textContent = String(s.total);
  }

  show(): void { this.root.classList.remove('hidden'); }
  hide(): void { this.root.classList.add('hidden'); }
}
