# 🐕 CÂLINE OU CRÈVE

> Survival-arcade roguelite où **caresser ton chien est la seule façon de survivre**.

Le stress te traque, ta jauge de **zénitude** s'évapore en continu. Ton seul refuge :
**BISCUIT**, ton chien. Le câliner soigne ta zénitude et charge ton ultime **BON CHIEN**…
mais câliner t'immobilise au milieu de la horde. Risque ⇄ récompense.

Chaque mort rapporte des **🦴 croquettes** que tu dépenses dans l'**Arbre de BISCUIT**
pour revenir plus fort. *Je joue → je gagne → j'améliore → je rejoue plus fort.*

---

## 🚀 Lancer le projet

```bash
npm install      # installe les dépendances (Vite + TypeScript)
npm run dev      # serveur de dev avec hot-reload  → http://localhost:5173
npm run build    # build de production typé        → dossier dist/
npm run preview  # prévisualise le build de prod
```

Déploiement : `npm run build` génère un `dist/` 100 % statique
(glisse-le sur Netlify / Vercel / GitHub Pages, ou ouvre `dist/index.html`).

---

## 🎮 Contrôles

| Action | Touche |
|---|---|
| Se déplacer | `ZQSD` ou flèches |
| Caresser BISCUIT | s'approcher puis **maintenir `E`** ou **clic + frotter** la souris |
| Ultime BON CHIEN | `F` (quand la jauge est pleine) |

> Astuce : **frotter** horizontalement la souris/le doigt pendant la caresse
> accélère le câlin et la charge de l'ulti.

---

## 🧱 Architecture

Moteur **Canvas 2D maison + TypeScript + Vite**. Pas de Phaser : la boucle de jeu
validée est conservée à l'identique, on a juste structuré le code et ajouté la
couche présentation. Sprites **100 % procéduraux** (dessinés au code) → zéro asset
binaire, versionnable, extensible.

```
src/
├── main.ts                 # bootstrap : canvas, DPR, resize, game loop
├── style.css               # identité visuelle, écrans, transitions
├── core/
│   ├── types.ts            # types partagés (GameState, Upgrades, SaveData…)
│   ├── math.ts             # rand / clamp / dist / lerp / pick
│   └── input.ts            # clavier + souris + tactile + "wiggle"
├── game/
│   ├── Game.ts             # orchestrateur : machine à états + boucle + rendu
│   ├── Player.ts           # entité joueur (états idle/walk/pet/ulti)
│   ├── Dog.ts              # BISCUIT : IA de vagabondage + réactions
│   ├── Enemy.ts            # ennemis + comportements (chase/zigzag/rush/flank)
│   └── Particle.ts         # cœurs, étincelles, ondes de choc, textes flottants
├── systems/
│   ├── SaveSystem.ts       # localStorage + fallback mémoire
│   ├── SkillSystem.ts      # achat / niveaux / calcul des bonus
│   ├── AudioSystem.ts      # SFX synthétisés + musique lo-fi (WebAudio)
│   └── SpawnSystem.ts      # apparition des vagues selon la difficulté
├── render/
│   └── sprites.ts          # sprites procéduraux animés (joueur/chien/ennemis)
├── ui/
│   ├── Menu.ts             # écran titre animé
│   ├── SkinSelect.ts       # sélection perso/chien (previews animés)
│   ├── SkillTree.ts        # arbre de compétences
│   ├── GameOver.ts         # écran de fin + stats + progression
│   ├── HUD.ts              # jauges / score / loadout (dessiné sur canvas)
│   └── dom.ts              # helper de création d'éléments
└── data/
    ├── skills.ts           # définition de l'arbre (7 skills, 4 branches)
    ├── enemies.ts          # définition des ennemis
    └── skins.ts            # catalogue des skins joueur & chien
```

---

## 🐾 Contenu

**Personnages (4 skins)** : Le Stressé · La Dresseuse · Chevalier du Câlin · Le Mascotte
— chacun animé en idle / marche / câlin / ulti.

**BISCUIT (5 skins)** : classique · corgi · loup · fluffy · robot
— queue qui remue, langue qui sort pendant les câlins, aura en mode BON CHIEN.

**Ennemis (4 types)** : Boule de Stress (poursuite), Aspirobot (zigzag),
Facteur Furax (charge), Chat Jaloux (contournement, rare).

**Arbre de compétences (7 skills × 3 niveaux)** réparti sur 4 branches :
🐶 CÂLIN · 🛡️ SURVIE · ⚡ BON CHIEN · 😂 CHAOS.

---

## ➕ Étendre le jeu

- **Nouveau skin** : ajoute une entrée dans `data/skins.ts` + une fonction de dessin
  dans `render/sprites.ts`. Rien d'autre à toucher.
- **Nouvel ennemi** : ajoute un `EnemyDef` dans `data/enemies.ts` (+ un cas de dessin),
  et éventuellement un `Behavior` dans `game/Enemy.ts`.
- **Nouvelle compétence** : ajoute un `SkillDef` dans `data/skills.ts` et branche son
  effet dans `computeUpgrades()` + `Game.update()`.

---

*Thème hackathon : jeux vidéo · malus imposé : caresser un chien. On en a fait la seule chose qui peut te sauver la vie.* ❤️

---

## 🏆 Version finale — ce qui rend le run mémorable

- **Game feel** : *hitstop* (micro-freeze à l'impact), screen-shake et flash renforcés —
  chaque coup, morsure et ulti a du poids.
- **Combo & multiplicateur** : enchaîne câlins et kills pour faire grimper le combo et le
  multiplicateur de score, avec des paliers absurdes (*SUPER CÂLIN*, *BON CHIEN LÉGENDAIRE*).
- **Cartes d'amélioration in-run** : le temps se fige toutes les ~25 s, choisis 1 boon parmi
  3 (Patte magique, Câlin critique, BISCUIT agressif, Grand cœur…). Le hook roguelite.
- **Boss ASPIRATEUR GÉANT** : toutes les 60 s, un boss à barre de vie qui **t'aspire** vers lui
  et envoie des aspirateurs bébés. Tu ne peux le blesser qu'avec BISCUIT (ulti, morsures,
  ondes) → la scène-clé de la démo. Le vaincre lâche des croquettes bonus.
- **BISCUIT vivant** : jauge d'**affection** (Normal → Heureux → Légendaire) avec aura et
  bonus, plus des répliques émotionnelles ("BISCUIT te regarde…", "BISCUIT EST FIER ❤️").

