export type Behavior = 'chase' | 'zigzag' | 'rush' | 'flank';

export interface EnemyDef {
  id: string;
  name: string;
  r: number;
  speed: number;
  unlock: number; // secondes avant apparition
  color: string;
  behavior: Behavior;
}

export const ENEMY_DEFS: EnemyDef[] = [
  { id: 'stress', name: 'Boule de Stress', r: 18, speed: 78,  unlock: 0,  color: '#8e7bff', behavior: 'chase' },
  { id: 'vacuum', name: 'Aspirobot',       r: 21, speed: 105, unlock: 18, color: '#3dd7d0', behavior: 'zigzag' },
  { id: 'mail',   name: 'Facteur Furax',   r: 19, speed: 138, unlock: 38, color: '#ff6b6b', behavior: 'rush' },
  { id: 'cat',    name: 'Chat Jaloux',     r: 17, speed: 170, unlock: 62, color: '#ffd166', behavior: 'flank' },
  // renfort du boss uniquement (unlock très élevé -> jamais dans le pool normal)
  { id: 'minibot', name: 'Aspirateur bébé', r: 12, speed: 122, unlock: 99999, color: '#3dd7d0', behavior: 'chase' },
];

export function defById(id: string): EnemyDef {
  return ENEMY_DEFS.find((d) => d.id === id) ?? ENEMY_DEFS[0];
}
