export type GameState = 'menu' | 'charSelect' | 'dogSelect' | 'tree' | 'play' | 'over';

export type AnimState = 'idle' | 'walk' | 'pet' | 'ulti';

export interface Upgrades {
  petMult: number;
  sparkle: boolean;
  repulse: number;
  calmMax: number;
  drainMult: number;
  gbMult: number;
  ultiBonus: number;
  bite: number;
}

export interface SaveData {
  croquettes: number;
  skills: Record<string, number>;
  playerSkin: string;
  dogSkin: string;
}

/** Bonus temporaires choisis PENDANT une partie (cartes roguelite). Réinitialisés à chaque run. */
export interface RunMods {
  speed: number;      // bonus additif de vitesse (0 = neutre)
  petMult: number;    // multiplicatif (1 = neutre)
  drainMult: number;  // multiplicatif
  gbMult: number;     // multiplicatif
  calmMax: number;    // additif
  scoreMult: number;  // multiplicatif
  repulse: number;    // additif
  bite: number;       // additif
  healCrit: number;   // probabilité de câlin critique
  magnet: number;     // bonus additif de croquettes à la mort
}
