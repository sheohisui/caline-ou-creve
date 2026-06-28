import type { SaveData, Upgrades } from '../core/types';
import { SKILLS, computeUpgrades } from '../data/skills';

export class SkillSystem {
  constructor(private save: SaveData) {}

  setSave(save: SaveData): void { this.save = save; }

  lvl(id: string): number { return this.save.skills[id] ?? 0; }

  cost(id: string): number | null {
    const def = SKILLS.find((s) => s.id === id);
    if (!def) return null;
    const cur = this.lvl(id);
    return cur >= 3 ? null : def.costs[cur];
  }

  canBuy(id: string): boolean {
    const c = this.cost(id);
    return c !== null && this.save.croquettes >= c;
  }

  /** Achète un niveau. Retourne true si l'achat a réussi. */
  buy(id: string): boolean {
    const c = this.cost(id);
    if (c === null || this.save.croquettes < c) return false;
    this.save.croquettes -= c;
    this.save.skills[id] = this.lvl(id) + 1;
    return true;
  }

  upgrades(): Upgrades {
    return computeUpgrades((id) => this.lvl(id));
  }
}
