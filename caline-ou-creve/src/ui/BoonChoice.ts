import { el } from './dom';
import type { BoonDef } from '../data/boons';

export class BoonChoice {
  readonly root: HTMLElement;
  private cards: HTMLElement;
  private onPick: ((b: BoonDef) => void) | null = null;

  constructor(parent: HTMLElement) {
    this.root = el('div', 'screen boon hidden');
    this.root.appendChild(el('div', 'title2', '✨ CHOISIS TON AMÉLIORATION'));
    this.root.appendChild(el('p', 'tag', 'Le temps se fige. BISCUIT attend ta décision.'));
    this.cards = el('div', 'boon-cards');
    this.root.appendChild(this.cards);
    parent.appendChild(this.root);
  }

  open(options: BoonDef[], onPick: (b: BoonDef) => void): void {
    this.onPick = onPick;
    this.cards.innerHTML = '';
    options.forEach((b, i) => {
      const c = el('div', 'boon-card');
      c.style.animationDelay = (i * 0.08) + 's';
      c.innerHTML = `<div class="bicon">${b.icon}</div><div class="bname">${b.name}</div><div class="bdesc">${b.desc}</div>`;
      c.onclick = () => { this.onPick?.(b); };
      this.cards.appendChild(c);
    });
    this.root.classList.remove('hidden');
  }

  close(): void { this.root.classList.add('hidden'); }
}
