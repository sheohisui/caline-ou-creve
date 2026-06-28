import { el } from './dom';

export interface MenuCallbacks {
  onPlay: () => void;
  onTree: () => void;
  onMute: () => boolean;
}

export class Menu {
  readonly root: HTMLElement;

  constructor(parent: HTMLElement, cb: MenuCallbacks) {
    this.root = el('div', 'screen menu');
    this.root.innerHTML = `
      <button class="mute" type="button" title="Couper le son">🔊</button>
      <div class="title">CÂLINE<small>OU CRÈVE</small></div>
      <p class="tag">Le stress te traque. Ta <b>zénitude</b> s'évapore. Ton seul refuge :
      <b>BISCUIT</b>, ton chien. Caresse-le pour survivre… mais câliner t'immobilise.<br>
      Chaque partie rapporte des <b>🦴 croquettes</b> pour rendre BISCUIT plus fort.</p>
      <div class="keys">
        <div class="key"><b>ZQSD</b>/flèches — bouger</div>
        <div class="key">près de BISCUIT : <b>maintiens E</b> ou <b>clic + frotte</b></div>
        <div class="key"><b>F</b> — BON CHIEN</div>
      </div>
    `;
    const row = el('div', 'orow');
    const play = el('button', 'btn', 'JOUER ▸');
    const tree = el('button', 'btn alt', '🌳 ARBRE DE BISCUIT');
    play.onclick = cb.onPlay; tree.onclick = cb.onTree;
    row.append(play, tree);
    this.root.appendChild(row);

    const mute = this.root.querySelector('.mute') as HTMLButtonElement;
    mute.onclick = () => { mute.textContent = cb.onMute() ? '🔇' : '🔊'; };

    parent.appendChild(this.root);
  }

  show(): void { this.root.classList.remove('hidden'); }
  hide(): void { this.root.classList.add('hidden'); }
}
