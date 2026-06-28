/** Tout l'audio est synthétisé (WebAudio) : aucun fichier son externe. */
export class AudioSystem {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  muted = false;

  init(): void {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); } catch { /* no audio */ }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  private beep(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.06, slideTo: number | null = null): void {
    if (!this.ctx || this.muted) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + dur);
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(); o.stop(this.ctx.currentTime + dur);
  }

  pet(): void { this.beep(620 + Math.random() * 120, 0.07, 'sine', 0.05); }
  bark(): void { this.beep(380, 0.09, 'square', 0.07, 180); }
  hurt(): void { this.beep(160, 0.18, 'sawtooth', 0.09, 60); }
  over(): void { this.beep(220, 0.5, 'sawtooth', 0.09, 70); }
  up(): void { [520, 660, 820].forEach((f, i) => setTimeout(() => this.beep(f, 0.13, 'sine', 0.07), i * 70)); }
  ulti(): void { [330, 440, 550, 660, 880].forEach((f, i) => setTimeout(() => this.beep(f, 0.18, 'square', 0.07), i * 60)); }
  click(): void { this.beep(440, 0.05, 'triangle', 0.05); }

  /** boucle cosy lo-fi très discrète */
  startMusic(): void {
    if (this.musicTimer !== null) return;
    const notes = [196, 233, 261, 294, 261, 233, 196, 174];
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || this.muted) return;
      const n = notes[this.step % notes.length];
      this.beep(n, 0.42, 'sine', 0.018);
      if (this.step % 4 === 0) this.beep(n / 2, 0.5, 'triangle', 0.015);
      this.step++;
    }, 430);
  }
  stopMusic(): void {
    if (this.musicTimer !== null) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
  toggleMute(): boolean { this.muted = !this.muted; return this.muted; }
}
