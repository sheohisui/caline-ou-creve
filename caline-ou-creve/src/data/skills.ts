import type { Upgrades } from '../core/types';

export type Branch = 'CÂLIN' | 'SURVIE' | 'BON CHIEN' | 'CHAOS';

export interface SkillDef {
  id: string;
  branch: Branch;
  icon: string;
  name: string;
  costs: [number, number, number];
  desc: (lvl: number) => string;
}

export const BRANCHES: Record<Branch, { icon: string; color: string }> = {
  'CÂLIN':     { icon: '🐶', color: '#ff5d8f' },
  'SURVIE':    { icon: '🛡️', color: '#ffb454' },
  'BON CHIEN': { icon: '⚡', color: '#3dd7d0' },
  'CHAOS':     { icon: '😂', color: '#8e7bff' },
};

export const SKILLS: SkillDef[] = [
  {
    id: 'caresse', branch: 'CÂLIN', icon: '🐾', name: 'Caresse éclair', costs: [10, 30, 75],
    desc: (l) => ['Câlin +30% plus rapide', 'Câlin +60% plus rapide', "Câlin ×2 + étincelles d'amour"][l - 1],
  },
  {
    id: 'amour', branch: 'CÂLIN', icon: '💞', name: 'Amour contagieux', costs: [15, 40, 90],
    desc: (l) => ['Câliner émet des cœurs qui repoussent', 'Repulsion plus large', 'Repulsion énorme + plus forte'][l - 1],
  },
  {
    id: 'zen', branch: 'SURVIE', icon: '🧘', name: 'Zénitude maximale', costs: [10, 30, 75],
    desc: (l) => ['Jauge max 100 → 120', 'Jauge max → 140', 'Jauge max → 160'][l - 1],
  },
  {
    id: 'respi', branch: 'SURVIE', icon: '🌬️', name: 'Respiration', costs: [15, 40, 90],
    desc: (l) => ['La zénitude fuit -15%', 'La zénitude fuit -30%', 'La zénitude fuit -45%'][l - 1],
  },
  {
    id: 'recharge', branch: 'BON CHIEN', icon: '⚡', name: 'Recharge affective', costs: [15, 40, 90],
    desc: (l) => ['BON CHIEN charge +30%', 'BON CHIEN charge +60%', 'BON CHIEN charge ×2'][l - 1],
  },
  {
    id: 'double', branch: 'BON CHIEN', icon: '💰', name: 'Double récompense', costs: [10, 30, 75],
    desc: (l) => ["L'ulti rapporte +50% score & croquettes", '+100%', '+150%'][l - 1],
  },
  {
    id: 'enerve', branch: 'CHAOS', icon: '😤', name: 'Toutou énervé', costs: [20, 50, 110],
    desc: (l) => ['BISCUIT mord un ennemi proche', 'Mord plus vite & plus loin', 'BISCUIT enragé : mord en continu'][l - 1],
  },
];

/** Calcule les effets actifs à partir des niveaux sauvegardés. */
export function computeUpgrades(lvl: (id: string) => number): Upgrades {
  return {
    petMult: [1, 1.3, 1.6, 2.0][lvl('caresse')],
    sparkle: lvl('caresse') >= 3,
    repulse: lvl('amour'),
    calmMax: 100 + 20 * lvl('zen'),
    drainMult: 1 - 0.15 * lvl('respi'),
    gbMult: [1, 1.3, 1.6, 2.0][lvl('recharge')],
    ultiBonus: lvl('double'),
    bite: lvl('enerve'),
  };
}
