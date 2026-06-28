import type { RunMods } from '../core/types';

export interface BoonDef {
  id: string;
  icon: string;
  name: string;
  desc: string;
  apply: (m: RunMods) => void;
}

/** Pool des améliorations proposées pendant la partie. Toutes empilables. */
export const BOONS: BoonDef[] = [
  { id: 'patte',     icon: '🐾', name: 'Patte magique',      desc: '+18% vitesse de déplacement',          apply: (m) => { m.speed += 0.18; } },
  { id: 'velours',   icon: '✋', name: 'Mains de velours',    desc: '+25% vitesse de câlin',                apply: (m) => { m.petMult *= 1.25; } },
  { id: 'crit',      icon: '❤️', name: 'Câlin critique',      desc: '20% des câlins soignent énormément',   apply: (m) => { m.healCrit += 0.2; } },
  { id: 'agressif',  icon: '🐶', name: 'BISCUIT agressif',    desc: 'BISCUIT mord plus souvent & plus loin', apply: (m) => { m.bite += 1; } },
  { id: 'coeur',     icon: '💗', name: 'Grand cœur',          desc: 'Zénitude maximale +25',                apply: (m) => { m.calmMax += 25; } },
  { id: 'zen',       icon: '🧘', name: 'Métabolisme zen',     desc: 'La zénitude fuit 18% moins vite',      apply: (m) => { m.drainMult *= 0.82; } },
  { id: 'vorace',    icon: '⚡', name: 'Ulti vorace',         desc: 'BON CHIEN charge +35%',                apply: (m) => { m.gbMult *= 1.35; } },
  { id: 'contagion', icon: '💞', name: "Contagion d'amour",   desc: 'Ondes de repulsion plus larges',       apply: (m) => { m.repulse += 1; } },
  { id: 'magnet',    icon: '🦴', name: 'Aimant à croquettes', desc: '+25% score & croquettes',              apply: (m) => { m.scoreMult *= 1.25; m.magnet += 0.25; } },
];

export function freshRunMods(): RunMods {
  return { speed: 0, petMult: 1, drainMult: 1, gbMult: 1, calmMax: 0, scoreMult: 1, repulse: 0, bite: 0, healCrit: 0, magnet: 0 };
}

/** Tire 3 améliorations distinctes au hasard. */
export function pick3(): BoonDef[] {
  const pool = [...BOONS];
  const out: BoonDef[] = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return out;
}
