/** Centralise toutes les entrées : clavier (ZQSD/flèches), souris (clic + frottement
 *  pour la caresse), tactile. Le "wiggle" mesure l'agitation horizontale du pointeur. */
export class Input {
  keys: Record<string, boolean> = {};
  mouseDown = false;
  mouseX = 0;
  mouseY = 0;
  wiggle = 0;
  private prevX = 0;

  /** appelé quand on appuie sur F (déclenche l'ulti) */
  onUlti: (() => void) | null = null;
  /** premier geste utilisateur -> initialise l'audio (politique navigateur) */
  onPointer: (() => void) | null = null;

  attach(canvas: HTMLCanvasElement): void {
    addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this.keys[k] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (k === 'f') this.onUlti?.();
    });
    addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });

    canvas.addEventListener('mousedown', (e) => {
      this.mouseDown = true; this.mouseX = e.clientX; this.mouseY = e.clientY; this.prevX = e.clientX;
      this.onPointer?.();
    });
    addEventListener('mouseup', () => { this.mouseDown = false; });
    addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX; this.mouseY = e.clientY;
      if (this.mouseDown) { this.wiggle += Math.abs(this.mouseX - this.prevX); this.prevX = this.mouseX; }
    });

    canvas.addEventListener('touchstart', (e) => {
      this.mouseDown = true;
      const t = e.touches[0]; this.mouseX = t.clientX; this.mouseY = t.clientY; this.prevX = t.clientX;
      this.onPointer?.(); e.preventDefault();
    }, { passive: false });
    addEventListener('touchend', () => { this.mouseDown = false; });
    addEventListener('touchmove', (e) => {
      const t = e.touches[0]; this.mouseX = t.clientX; this.mouseY = t.clientY;
      this.wiggle += Math.abs(this.mouseX - this.prevX); this.prevX = this.mouseX; e.preventDefault();
    }, { passive: false });
  }

  private held(...names: string[]): boolean { return names.some((n) => this.keys[n]); }
  get up(): boolean { return this.held('z', 'arrowup'); }
  get down(): boolean { return this.held('s', 'arrowdown'); }
  get left(): boolean { return this.held('q', 'arrowleft'); }
  get right(): boolean { return this.held('d', 'arrowright'); }
  get pet(): boolean { return !!this.keys['e']; }

  /** la frénésie de frottement retombe à chaque frame */
  decay(): void { this.wiggle *= 0.86; }
}
