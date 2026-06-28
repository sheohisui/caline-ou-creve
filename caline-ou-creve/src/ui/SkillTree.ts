import { el } from './dom';
import { SKILLS, BRANCHES, type Branch } from '../data/skills';
import type { SkillSystem } from '../systems/SkillSystem';

export interface SkillTreeConfig {
  skills: SkillSystem;
  getCroquettes: () => number;
  onBuy: (id: string) => boolean; // renvoie true si achat réussi
  onPlay: () => void;
  onBack: () => void;
}

export class SkillTree {
  readonly root: HTMLElement;
  private balanceEl: HTMLElement;
  private branchesEl: HTMLElement;

  constructor(parent: HTMLElement, private cfg: SkillTreeConfig) {
    this.root = el('div', 'screen tree hidden');

    const head = el('div', 'tree-head');
    head.appendChild(el('div', 'title2', '🌳 ARBRE DE BISCUIT'));
    this.balanceEl = el('div', 'balance', '0 🦴');
    head.appendChild(this.balanceEl);
    this.root.appendChild(head);

    this.root.appendChild(el('p', 'tag', "Dépense tes croquettes pour rendre BISCUIT plus fort. Tout est sauvegardé pour la prochaine partie."));

    this.branchesEl = el('div', 'branches');
    this.root.appendChild(this.branchesEl);

    const row = el('div', 'orow');
    const play = el('button', 'btn', 'JOUER ▸');
    const back = el('button', 'btn alt', '◂ RETOUR');
    play.onclick = cfg.onPlay; back.onclick = cfg.onBack;
    row.append(play, back);
    this.root.appendChild(row);

    parent.appendChild(this.root);
  }

  render(): void {
    this.balanceEl.textContent = this.cfg.getCroquettes() + ' 🦴';
    this.branchesEl.innerHTML = '';
    (Object.keys(BRANCHES) as Branch[]).forEach((bname) => {
      const b = BRANCHES[bname];
      const col = el('div', 'branch');
      col.innerHTML = `<h3 style="color:${b.color}">${b.icon} ${bname}</h3>`;
      SKILLS.filter((s) => s.branch === bname).forEach((s) => {
        const cur = this.cfg.skills.lvl(s.id);
        const maxed = cur >= 3;
        const cost = this.cfg.skills.cost(s.id);
        const afford = this.cfg.skills.canBuy(s.id);
        const pips = [0, 1, 2].map((i) => `<span class="pip ${i < cur ? 'on' : ''}"></span>`).join('');
        const nextDesc = maxed ? 'Compétence maxée 🌟' : s.desc(cur + 1);
        const card = el('div', 'card');
        card.id = 'card-' + s.id;
        card.innerHTML = `
          <div class="cname">${s.icon} ${s.name}</div>
          <div class="pips">${pips}</div>
          <div class="cdesc">${nextDesc}</div>
          <button class="cbuy ${maxed ? 'max' : ''}" ${(maxed || !afford) ? 'disabled' : ''}>
            ${maxed ? 'MAXÉ ✓' : 'AMÉLIORER · ' + cost + ' 🦴'}
          </button>`;
        if (!maxed && afford) {
          const btn = card.querySelector('.cbuy') as HTMLButtonElement;
          btn.onclick = () => {
            const ok = this.cfg.onBuy(s.id);
            this.render();
            this.flash(s.id, ok);
          };
        }
        col.appendChild(card);
      });
      this.branchesEl.appendChild(col);
    });
  }

  private flash(id: string, ok: boolean): void {
    const c = document.getElementById('card-' + id);
    if (!c) return;
    c.classList.remove('flash', 'flashno');
    void c.offsetWidth; // reflow pour relancer l'anim
    c.classList.add(ok ? 'flash' : 'flashno');
    setTimeout(() => c.classList.remove('flash', 'flashno'), 600);
  }

  show(): void { this.render(); this.root.classList.remove('hidden'); }
  hide(): void { this.root.classList.add('hidden'); }
}
