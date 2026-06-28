import { el } from './dom';

export interface SkinOption {
  id: string;
  name: string;
  desc: string;
  /** dessine le sprite centré en (60,66) du canvas de preview */
  draw: (ctx: CanvasRenderingContext2D, t: number, selected: boolean) => void;
}

export interface SkinSelectConfig {
  title: string;
  confirmLabel: string;
  backLabel: string;
  onConfirm: (id: string) => void;
  onBack: () => void;
}

export class SkinSelect {
  readonly root: HTMLElement;
  private grid: HTMLElement;
  private options: SkinOption[] = [];
  private current = '';
  private canvases: { opt: SkinOption; ctx: CanvasRenderingContext2D }[] = [];
  private raf = 0;
  private start = performance.now();
  private confirmBtn: HTMLButtonElement;

  constructor(parent: HTMLElement, cfg: SkinSelectConfig) {
    this.root = el('div', 'screen select hidden');
    this.root.appendChild(el('div', 'title2', cfg.title));
    this.grid = el('div', 'skin-grid');
    this.root.appendChild(this.grid);

    const row = el('div', 'orow');
    this.confirmBtn = el('button', 'btn', cfg.confirmLabel);
    const back = el('button', 'btn alt', cfg.backLabel);
    this.confirmBtn.onclick = () => cfg.onConfirm(this.current);
    back.onclick = cfg.onBack;
    row.append(this.confirmBtn, back);
    this.root.appendChild(row);

    parent.appendChild(this.root);
  }

  setOptions(options: SkinOption[], selected: string): void {
    this.options = options;
    this.current = selected;
    this.grid.innerHTML = '';
    this.canvases = [];
    for (const opt of options) {
      const card = el('div', 'skin-card');
      card.dataset.id = opt.id;
      const cv = el('canvas', 'skin-canvas');
      cv.width = 120 * 2; cv.height = 132 * 2; cv.style.width = '120px'; cv.style.height = '132px';
      const ctx = cv.getContext('2d')!;
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      card.appendChild(cv);
      card.appendChild(el('div', 'skin-name', opt.name));
      card.appendChild(el('div', 'skin-desc', opt.desc));
      card.onclick = () => this.select(opt.id);
      this.grid.appendChild(card);
      this.canvases.push({ opt, ctx });
    }
    this.refreshSelection();
  }

  private select(id: string): void { this.current = id; this.refreshSelection(); }

  private refreshSelection(): void {
    this.grid.querySelectorAll('.skin-card').forEach((c) => {
      c.classList.toggle('on', (c as HTMLElement).dataset.id === this.current);
    });
  }

  private tick = (): void => {
    const t = (performance.now() - this.start) / 1000;
    for (const { opt, ctx } of this.canvases) {
      ctx.clearRect(0, 0, 120, 132);
      ctx.save(); ctx.translate(60, 66);
      opt.draw(ctx, t, opt.id === this.current);
      ctx.restore();
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  show(): void { this.root.classList.remove('hidden'); this.start = performance.now(); cancelAnimationFrame(this.raf); this.tick(); }
  hide(): void { this.root.classList.add('hidden'); cancelAnimationFrame(this.raf); }
}
