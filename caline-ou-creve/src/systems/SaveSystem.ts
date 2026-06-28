import type { SaveData } from '../core/types';

const KEY = 'caline_ou_creve_save_v2';

export class SaveSystem {
  private mem: SaveData | null = null;

  private def(): SaveData {
    return { croquettes: 0, skills: {}, playerSkin: 'stresse', dogSkin: 'classic' };
  }

  load(): SaveData {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...this.def(), ...JSON.parse(raw) } : this.def();
    } catch {
      return this.mem ?? this.def();
    }
  }

  save(data: SaveData): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // stockage bloqué (ex: aperçu sandbox) -> on garde en mémoire pour la session
      this.mem = JSON.parse(JSON.stringify(data));
    }
  }

  reset(): SaveData {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    this.mem = null;
    return this.def();
  }
}
