export interface SkinDef {
  id: string;
  name: string;
  desc: string;
}

export const PLAYER_SKINS: SkinDef[] = [
  { id: 'stresse',   name: 'Le Stressé',         desc: 'Cheveux en bataille, goutte de sueur. Notre héros par défaut.' },
  { id: 'dresseuse', name: 'La Dresseuse',       desc: 'Casquette + sifflet. Sait parler aux chiens.' },
  { id: 'chevalier', name: 'Chevalier du Câlin', desc: 'Armure et bouclier en forme de cœur. Pour la gloire de BISCUIT.' },
  { id: 'cartoon',   name: 'Le Mascotte',        desc: 'Petit blob rond tout mignon. Pur capital sympathie.' },
];

export const DOG_SKINS: SkinDef[] = [
  { id: 'classic', name: 'BISCUIT',        desc: 'Le bon gros toutou marron classique. Une valeur sûre.' },
  { id: 'corgi',   name: 'BISCUIT Corgi',  desc: 'Tout en longueur, pattes courtes. Niveau de mignonnerie : illégal.' },
  { id: 'wolf',    name: 'BISCUIT Loup',   desc: 'Gris, oreilles pointues. A un côté sauvage… mais adore les câlins.' },
  { id: 'fluffy',  name: 'BISCUIT Fluffy', desc: 'Caniche tout en pompons. Câlin = explosion de douceur.' },
  { id: 'robot',   name: 'BISCUIT-3000',   desc: 'Chien robotique. Mode BON CHIEN = surchauffe affective.' },
];
