import { rand, clamp, dist, pick } from '../core/math';
import { Input } from '../core/input';
import type { GameState, SaveData, Upgrades, AnimState, RunMods } from '../core/types';

import { Player } from './Player';
import { Dog } from './Dog';
import { Enemy } from './Enemy';
import { Boss } from './Boss';
import { ParticleSystem } from './Particle';

import { SaveSystem } from '../systems/SaveSystem';
import { SkillSystem } from '../systems/SkillSystem';
import { AudioSystem } from '../systems/AudioSystem';
import { SpawnSystem } from '../systems/SpawnSystem';

import { SKILLS } from '../data/skills';
import { PLAYER_SKINS, DOG_SKINS } from '../data/skins';
import { defById } from '../data/enemies';
import { pick3, freshRunMods, type BoonDef } from '../data/boons';
import { drawPlayer, drawDog } from '../render/sprites';

import { Menu } from '../ui/Menu';
import { SkinSelect, type SkinOption } from '../ui/SkinSelect';
import { SkillTree } from '../ui/SkillTree';
import { GameOver } from '../ui/GameOver';
import { BoonChoice } from '../ui/BoonChoice';
import { drawHUD } from '../ui/HUD';

const PREVIEW_STATES: AnimState[] = ['idle', 'walk', 'pet', 'ulti'];
const COMBO_MILESTONES: [number, string][] = [
  [8, 'SUPER CÂLIN ❤️'], [16, 'CÂLIN COMBO !'], [28, 'AMOUR MAXIMUM 🐶'], [45, 'BON CHIEN LÉGENDAIRE 🌟'],
];

export class Game {
  private W = 0; private H = 0;
  private state: GameState = 'menu';
  private paused = false;

  private input = new Input();
  private particles = new ParticleSystem();
  private saveSys = new SaveSystem();
  private audio = new AudioSystem();
  private spawn = new SpawnSystem();
  private save: SaveData;
  private skills: SkillSystem;

  private player = new Player('stresse');
  private dog = new Dog('classic');
  private enemies: Enemy[] = [];
  private boss: Boss | null = null;

  // --- état de run ---
  private t = 0; private calm = 100; private calmMax = 100;
  private goodboy = 0; private pets = 0; private petScore = 0;
  private ultis = 0; private kills = 0;
  private shake = 0; private flash = 0; private hitstop = 0;
  private repulseT = 0; private biteT = 0;
  private up: Upgrades;

  // --- feature: combo ---
  private combo = 0; private comboT = 0; private comboMsg = 0; private petTickT = 0;
  // --- feature: boons in-run ---
  private runMods: RunMods = freshRunMods();
  private boonTimer = 22;
  // --- feature: boss ---
  private bossTimer = 60; private bossCount = 0; private minionT = 0; private bonusCroq = 0;
  // --- feature: affection / personnalité ---
  private affection = 0; private neglectT = 0; private barkT = 8; private idleSayT = 0;

  // --- écrans ---
  private ui: HTMLElement;
  private menu: Menu;
  private charSelect: SkinSelect;
  private dogSelect: SkinSelect;
  private tree: SkillTree;
  private gameover: GameOver;
  private boonChoice: BoonChoice;

  constructor(private canvas: HTMLCanvasElement, private ctx: CanvasRenderingContext2D) {
    this.save = this.saveSys.load();
    this.skills = new SkillSystem(this.save);
    this.up = this.skills.upgrades();

    this.input.attach(canvas);
    this.input.onUlti = () => this.tryUlti();
    this.input.onPointer = () => this.audio.init();

    this.ui = document.getElementById('ui')!;

    this.menu = new Menu(this.ui, {
      onPlay: () => this.goto('charSelect'),
      onTree: () => this.goto('tree'),
      onMute: () => this.audio.toggleMute(),
    });
    this.charSelect = new SkinSelect(this.ui, {
      title: '🧑 CHOISIS TON PERSONNAGE', confirmLabel: 'SUIVANT ▸', backLabel: '◂ RETOUR',
      onConfirm: (id) => { this.save.playerSkin = id; this.persist(); this.goto('dogSelect'); },
      onBack: () => this.goto('menu'),
    });
    this.dogSelect = new SkinSelect(this.ui, {
      title: '🐕 CHOISIS TON BISCUIT', confirmLabel: 'JOUER ▸', backLabel: '◂ RETOUR',
      onConfirm: (id) => { this.save.dogSkin = id; this.persist(); this.startRun(); },
      onBack: () => this.goto('charSelect'),
    });
    this.tree = new SkillTree(this.ui, {
      skills: this.skills,
      getCroquettes: () => this.save.croquettes,
      onBuy: (id) => {
        this.audio.init();
        const ok = this.skills.buy(id);
        if (ok) { this.persist(); this.audio.up(); } else { this.audio.hurt(); }
        return ok;
      },
      onPlay: () => this.startRun(),
      onBack: () => this.goto('menu'),
    });
    this.gameover = new GameOver(this.ui, {
      onImprove: () => this.goto('tree'),
      onRetry: () => this.startRun(),
    });
    this.boonChoice = new BoonChoice(this.ui);

    this.buildSelectOptions();
    this.goto('menu');
  }

  resize(W: number, H: number): void { this.W = W; this.H = H; }
  private persist(): void { this.saveSys.save(this.save); }

  /* ----------------------- valeurs effectives ----------------------- */
  private get affTier(): number { return this.affection >= 100 ? 2 : this.affection >= 50 ? 1 : 0; }
  private get comboMult(): number { return 1 + Math.min(this.combo, 50) * 0.04; }
  private get scoreMult(): number { return this.runMods.scoreMult * this.comboMult; }
  private get effPetMult(): number { return this.up.petMult * this.runMods.petMult * (1 + [0, 0.15, 0.3][this.affTier]); }
  private get effDrain(): number { return this.up.drainMult * this.runMods.drainMult; }
  private get effGb(): number { return this.up.gbMult * this.runMods.gbMult; }
  private get effRepulse(): number { return this.up.repulse + this.runMods.repulse; }
  private get effBite(): number { return this.up.bite + this.runMods.bite; }
  private get effSpeed(): number { return 230 * (1 + this.runMods.speed); }

  private hit(dur: number): void { this.hitstop = Math.max(this.hitstop, dur); }
  private toast(msg: string, color = '#ffd166'): void { this.particles.text(this.W / 2, 130, msg, color); }

  /* ----------------------------- previews ----------------------------- */
  private buildSelectOptions(): void {
    const pOpts: SkinOption[] = PLAYER_SKINS.map((s) => ({
      id: s.id, name: s.name, desc: s.desc,
      draw: (c, t) => { const st = PREVIEW_STATES[Math.floor(t / 1.3) % 4]; c.save(); c.scale(1.7, 1.7); drawPlayer(c, s.id, 0, -2, t, 1, st); c.restore(); },
    }));
    const dOpts: SkinOption[] = DOG_SKINS.map((s) => ({
      id: s.id, name: s.name, desc: s.desc,
      draw: (c, t) => { const st = PREVIEW_STATES[Math.floor(t / 1.3) % 4]; c.save(); c.scale(1.7, 1.7); drawDog(c, s.id, 0, -2, t, 1, st, st === 'pet' || st === 'ulti' ? 1.4 : 0); c.restore(); },
    }));
    this.charSelect.setOptions(pOpts, this.save.playerSkin);
    this.dogSelect.setOptions(dOpts, this.save.dogSkin);
  }

  /* ------------------------- machine à états ------------------------- */
  private goto(s: GameState): void {
    this.state = s; this.paused = false; this.boonChoice.close();
    this.menu.hide(); this.charSelect.hide(); this.dogSelect.hide(); this.tree.hide(); this.gameover.hide();
    if (s === 'menu') this.menu.show();
    else if (s === 'charSelect') { this.buildSelectOptions(); this.charSelect.show(); }
    else if (s === 'dogSelect') { this.buildSelectOptions(); this.dogSelect.show(); }
    else if (s === 'tree') this.tree.show();
    else if (s === 'over') this.gameover.show();
  }

  private startRun(): void {
    this.audio.init(); this.audio.startMusic();
    this.up = this.skills.upgrades();
    this.runMods = freshRunMods();
    this.player.skin = this.save.playerSkin;
    this.dog.skin = this.save.dogSkin;

    this.t = 0; this.calmMax = this.up.calmMax; this.calm = this.calmMax;
    this.goodboy = 0; this.pets = 0; this.petScore = 0; this.ultis = 0; this.kills = 0;
    this.shake = 0; this.flash = 0; this.hitstop = 0; this.repulseT = 0; this.biteT = Math.max(0.5, 1.5 - 0.3 * this.effBite);
    this.combo = 0; this.comboT = 0; this.comboMsg = 0; this.petTickT = 0;
    this.boonTimer = 22; this.bossTimer = 60; this.bossCount = 0; this.minionT = 0; this.bonusCroq = 0;
    this.affection = 0; this.neglectT = 0; this.barkT = 8; this.idleSayT = 0;
    this.boss = null;

    this.player.reset(this.W / 2, this.H / 2);
    this.dog.reset(this.W / 2 + 120, this.H / 2);
    this.enemies = []; this.particles.clear(); this.spawn.reset();

    this.menu.hide(); this.charSelect.hide(); this.dogSelect.hide(); this.tree.hide(); this.gameover.hide(); this.boonChoice.close();
    this.paused = false; this.state = 'play';
  }

  private get totalScore(): number { return Math.floor(this.t * 10) + Math.floor(this.petScore); }

  private gameOver(): void {
    this.state = 'over'; this.audio.over(); this.audio.stopMusic();
    const base = Math.floor(this.t) + Math.floor(this.pets) * 2 + this.kills + this.ultis * 5 + this.bonusCroq;
    const earned = Math.round(base * (1 + this.runMods.magnet));
    this.save.croquettes += earned; this.persist();
    this.gameover.setStats({ score: this.totalScore, time: this.t, kills: this.kills, pets: this.pets, earned, total: this.save.croquettes });
    this.goto('over');
  }

  /* ----------------------------- combo ----------------------------- */
  private addCombo(n: number): void {
    this.combo += n; this.comboT = 4;
    for (const [thr, msg] of COMBO_MILESTONES) {
      if (this.combo >= thr && this.comboMsg < thr) {
        this.comboMsg = thr; this.toast(msg, '#ffd166'); this.audio.up(); this.hit(0.05);
      }
    }
  }

  /* ----------------------------- ulti ----------------------------- */
  private tryUlti(): void {
    if (this.state !== 'play' || this.paused || this.goodboy < 100) return;
    this.goodboy = 0; this.ultis++; this.flash = 1; this.shake = 24; this.hit(0.13);
    this.audio.ulti();
    const killed = this.enemies.length; this.kills += killed;
    for (const e of this.enemies) this.particles.sparks(e.x, e.y, 12, e.color);
    this.enemies = [];
    this.particles.shock(this.dog.x, this.dog.y, Math.hypot(this.W, this.H), 'rgba(255,180,84,0.85)');
    this.particles.hearts(this.dog.x, this.dog.y, 40);
    for (let i = 0; i < 24; i++) this.particles.hearts(rand(0, this.W), rand(0, this.H), 3);
    const mult = 1 + 0.5 * this.up.ultiBonus;
    this.petScore += (50 + killed * 10) * mult * this.scoreMult;
    this.calm = clamp(this.calm + 25, 0, this.calmMax);
    this.addCombo(Math.max(1, Math.min(killed, 8)));
    this.particles.text(this.W / 2, this.H / 2 - 40, 'BON CHIEN !', '#ffb454');
    this.particles.text(this.W / 2, this.H / 2 + 10, killed + ' stress pulvérisés 🐾', '#ff5d8f');
    this.dog.ultiT = 1.0; this.dog.say('WAF WAF!', 1.2); this.player.ultiT = 0.6;
    this.affection = clamp(this.affection + 8, 0, 100);
    this.toast('BISCUIT EST FIER ❤️', '#ff5d8f');
    if (this.boss && this.boss.hurt(70 * mult)) this.bossDefeated();
  }

  private emitRepulse(): void {
    const R = 95 + 45 * this.effRepulse;
    this.particles.shock(this.dog.x, this.dog.y, R, 'rgba(255,93,143,0.85)');
    this.particles.hearts(this.dog.x, this.dog.y, 4 + this.effRepulse * 2);
    for (const e of this.enemies) {
      const d = dist(e.x, e.y, this.dog.x, this.dog.y);
      if (d < R && d > 0.1) { const f = (1 - d / R) * (26 + 14 * this.effRepulse); e.x += ((e.x - this.dog.x) / d) * f; e.y += ((e.y - this.dog.y) / d) * f; }
    }
    if (this.boss && dist(this.boss.x, this.boss.y, this.dog.x, this.dog.y) < R + this.boss.r && this.boss.hurt(6)) this.bossDefeated();
  }

  private dogBite(): void {
    let best: Enemy | null = null; let bd = 1e9;
    const R = 130 + 30 * this.effBite;
    for (const e of this.enemies) { const d = dist(e.x, e.y, this.dog.x, this.dog.y); if (d < R && d < bd) { bd = d; best = e; } }
    if (best) {
      best.dead = true;
      this.particles.sparks(best.x, best.y, 10, best.color);
      this.particles.text(best.x, best.y - 20, 'GRR! 💥', '#ffd166');
      this.kills++; this.petScore += 5 * this.scoreMult; this.addCombo(1); this.hit(0.03);
      this.dog.say('GRR!', 0.5); this.audio.bark();
      this.enemies = this.enemies.filter((e) => !e.dead);
    } else if (this.boss && dist(this.boss.x, this.boss.y, this.dog.x, this.dog.y) < R + this.boss.r) {
      if (this.boss.hurt(9)) this.bossDefeated();
      this.particles.sparks(this.dog.x, this.dog.y, 6, '#3dd7d0'); this.dog.say('GRR!', 0.5); this.audio.bark(); this.hit(0.03);
    }
  }

  /* ----------------------------- boss ----------------------------- */
  private spawnBoss(): void {
    const edge = Math.floor(Math.random() * 4);
    let x = this.W / 2, y = -80;
    if (edge === 1) { x = this.W + 80; y = this.H / 2; }
    else if (edge === 2) { x = this.W / 2; y = this.H + 80; }
    else if (edge === 3) { x = -80; y = this.H / 2; }
    this.boss = new Boss(x, y, this.bossCount); this.bossCount++;
    this.minionT = 3; this.shake = 18; this.flash = 0.6;
    this.toast("L'ASPIRATEUR GÉANT ARRIVE 🤖", '#ff6b6b');
    this.dog.say('GRR!', 1.2); this.audio.hurt();
  }

  private bossDefeated(): void {
    if (!this.boss) return;
    const tier = this.boss.tier;
    this.boss = null;
    this.bossTimer = 60;
    this.hit(0.16); this.shake = 28; this.flash = 1;
    this.particles.shock(this.player.x, this.player.y, Math.hypot(this.W, this.H), 'rgba(255,180,84,0.9)');
    for (const e of this.enemies) this.particles.sparks(e.x, e.y, 8, e.color);
    this.enemies = [];
    for (let i = 0; i < 30; i++) this.particles.hearts(rand(0, this.W), rand(0, this.H), 3);
    this.calm = this.calmMax;
    const croq = 25 + tier * 15; this.bonusCroq += croq;
    this.petScore += (120 + tier * 60) * this.scoreMult;
    this.affection = clamp(this.affection + 30, 0, 100); this.addCombo(10);
    this.audio.ulti();
    this.toast("BISCUIT A VAINCU L'ASPIRATEUR ❤️", '#ffd166');
    this.particles.text(this.W / 2, 168, '+' + croq + ' 🦴 croquettes', '#ffb454');
    this.dog.say('WAF WAF!', 1.5); this.dog.ultiT = 1.2;
  }

  /* ----------------------------- boons ----------------------------- */
  private openBoonChoice(): void {
    this.paused = true; this.audio.click();
    this.boonChoice.open(pick3(), (b) => this.applyBoon(b));
  }
  private applyBoon(b: BoonDef): void {
    b.apply(this.runMods);
    const target = this.up.calmMax + this.runMods.calmMax;
    if (target > this.calmMax) { const dl = target - this.calmMax; this.calmMax = target; this.calm = clamp(this.calm + dl, 0, this.calmMax); }
    this.boonChoice.close(); this.paused = false; this.boonTimer = 25;
    this.audio.up(); this.toast(b.icon + ' ' + b.name + ' !', '#3dd7d0');
  }

  /* ----------------------------- update ----------------------------- */
  update(dt: number): void {
    this.input.decay();
    if (this.state !== 'play' || this.paused) return;
    if (this.hitstop > 0) { this.hitstop = Math.max(0, this.hitstop - dt); return; }

    this.t += dt;
    this.shake = Math.max(0, this.shake - dt * 40);
    this.flash = Math.max(0, this.flash - dt * 2.4);

    // combo decay
    if (this.combo > 0) { this.comboT -= dt; if (this.comboT <= 0) { this.combo = 0; this.comboMsg = 0; } }

    // déclenchement carte d'amélioration
    this.boonTimer -= dt;
    if (this.boonTimer <= 0) { this.openBoonChoice(); return; }

    // déclenchement boss
    if (!this.boss) { this.bossTimer -= dt; if (this.bossTimer <= 0) this.spawnBoss(); }

    const diff = 1 + this.t / 45;
    const drain = (2.2 + this.t * 0.05) * this.effDrain;

    // déplacement
    let ax = 0, ay = 0;
    if (this.input.left) ax -= 1; if (this.input.right) ax += 1;
    if (this.input.up) ay -= 1; if (this.input.down) ay += 1;
    const len = Math.hypot(ax, ay) || 1; ax /= len; ay /= len;

    const nearDog = dist(this.player.x, this.player.y, this.dog.x, this.dog.y) < this.player.r + this.dog.r + 34;
    const petting = nearDog && (this.input.pet || this.input.mouseDown);
    this.player.petting = petting;

    if (petting) {
      this.player.vx = 0; this.player.vy = 0;
      const rubBonus = clamp(this.input.wiggle * 0.018, 0, 2.2);
      const rate = (1 + rubBonus) * this.effPetMult;
      this.calm = clamp(this.calm + 30 * rate * dt, 0, this.calmMax);
      this.goodboy = clamp(this.goodboy + 26 * this.effGb * dt * (1 + rubBonus * 0.5), 0, 100);
      this.pets += dt * rate; this.petScore += dt * rate * 6 * this.scoreMult;
      this.affection = clamp(this.affection + 8 * dt, 0, 100); this.neglectT = 0;
      if (Math.random() < dt * 14 * rate) { this.particles.hearts(this.dog.x, this.dog.y - 10, 1); this.audio.pet(); }
      if (this.up.sparkle && Math.random() < dt * 6) { this.particles.sparks(this.dog.x, this.dog.y - 10, 4, '#ffd166'); this.calm = clamp(this.calm + 3, 0, this.calmMax); }
      if (this.effRepulse > 0) { this.repulseT -= dt; if (this.repulseT <= 0) { this.emitRepulse(); this.repulseT = 0.5; } }
      // tick de combo + câlin critique
      this.petTickT += dt;
      if (this.petTickT >= 0.6) {
        this.petTickT = 0; this.addCombo(1);
        if (Math.random() < this.runMods.healCrit) {
          this.calm = clamp(this.calm + 28, 0, this.calmMax);
          this.particles.text(this.dog.x, this.dog.y - 30, 'CÂLIN CRITIQUE !', '#3dd7d0');
          this.particles.sparks(this.dog.x, this.dog.y, 10, '#3dd7d0'); this.audio.up();
        }
      }
    } else {
      this.player.vx = ax * this.effSpeed; this.player.vy = ay * this.effSpeed;
    }
    if (ax !== 0) this.player.face = ax > 0 ? 1 : -1;
    this.player.integrate(dt, this.W, this.H);

    if (!petting) this.calm -= drain * dt;
    if (this.calm <= 0) { this.calm = 0; this.gameOver(); return; }

    // morsures auto
    if (this.effBite > 0) { this.biteT -= dt; if (this.biteT <= 0) { this.dogBite(); this.biteT = Math.max(0.45, 1.5 - 0.3 * this.effBite); } }

    // chien + personnalité
    this.dog.update(dt, this.player.x, this.player.y, petting, this.W, this.H);
    if (this.affTier === 2 && Math.random() < dt * 5) this.particles.sparks(this.dog.x + rand(-20, 20), this.dog.y + rand(-22, 8), 1, '#ffd166');
    this.barkT -= dt;
    if (this.barkT <= 0) { this.barkT = rand(9, 15); if (!petting) this.dog.say(pick(['waf?', '🐾', '♥', 'grr?']), 0.7); }
    if (!petting) {
      this.neglectT += dt; this.idleSayT -= dt;
      if (this.affection > 0 && this.neglectT > 7 && this.idleSayT <= 0) { this.idleSayT = 5; this.dog.say('🥺', 1); this.toast('BISCUIT te regarde…', '#b9a999'); }
    }

    // boss
    if (this.boss) {
      this.boss.update(dt, this.player.x, this.player.y);
      const pl = this.boss.pullVec(this.player.x, this.player.y);
      this.player.x = clamp(this.player.x + pl.x * dt, this.player.r, this.W - this.player.r);
      this.player.y = clamp(this.player.y + pl.y * dt, this.player.r, this.H - this.player.r);
      if (this.player.inv <= 0 && dist(this.boss.x, this.boss.y, this.player.x, this.player.y) < this.boss.r + this.player.r) {
        this.calm = clamp(this.calm - 24, 0, this.calmMax); this.player.inv = 0.9; this.shake = 20; this.hit(0.05); this.audio.hurt();
        this.combo = Math.floor(this.combo * 0.5); this.comboMsg = this.combo;
        const d = dist(this.boss.x, this.boss.y, this.player.x, this.player.y) || 1;
        this.player.x = clamp(this.player.x + (this.player.x - this.boss.x) / d * 60, this.player.r, this.W - this.player.r);
        this.player.y = clamp(this.player.y + (this.player.y - this.boss.y) / d * 60, this.player.r, this.H - this.player.r);
        if (this.calm <= 0) { this.gameOver(); return; }
      }
      // renforts (aspirateurs bébés)
      this.minionT -= dt;
      if (this.minionT <= 0) { this.minionT = 3.4; for (let i = 0; i < 2; i++) this.enemies.push(new Enemy(defById('minibot'), rand(0, this.W), -20)); }
    } else {
      // spawn normal seulement hors-boss
      for (const e of this.spawn.update(dt, this.t, this.W, this.H)) this.enemies.push(e);
    }

    // ennemis + collisions
    const slowAura = this.affTier === 2;
    for (const e of this.enemies) {
      const sdt = (slowAura && dist(e.x, e.y, this.dog.x, this.dog.y) < 150) ? dt * 0.78 : dt;
      e.update(sdt, this.player.x, this.player.y, diff);
      if (this.player.inv <= 0 && dist(e.x, e.y, this.player.x, this.player.y) < e.r + this.player.r) {
        this.calm = clamp(this.calm - 16, 0, this.calmMax);
        this.player.inv = 0.7; this.shake = 14; this.hit(0.04); this.audio.hurt();
        this.combo = Math.floor(this.combo * 0.5); this.comboMsg = this.combo;
        this.particles.sparks(this.player.x, this.player.y, 8, e.color);
        this.particles.text(this.player.x, this.player.y - 30, '-16 ZEN', '#3dd7d0');
        if (e.id === 'cat') { this.calm = clamp(this.calm - 8, 0, this.calmMax); this.goodboy = clamp(this.goodboy - 10, 0, 100); e.flee = 1.4; this.toast('😼 vole ton câlin !', '#ffd166'); }
        const d = dist(e.x, e.y, this.player.x, this.player.y) || 1;
        this.player.x = clamp(this.player.x + (this.player.x - e.x) / d * 36, this.player.r, this.W - this.player.r);
        this.player.y = clamp(this.player.y + (this.player.y - e.y) / d * 36, this.player.r, this.H - this.player.r);
        if (this.calm <= 0) { this.gameOver(); return; }
      }
    }

    this.particles.update(dt);
  }

  /* ----------------------------- render ----------------------------- */
  private drawArena(): void {
    const ctx = this.ctx, W = this.W, H = this.H;
    ctx.fillStyle = '#1a1320'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, 'rgba(58,38,64,.55)'); g.addColorStop(1, 'rgba(20,14,24,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,180,84,0.05)'; ctx.lineWidth = 1;
    const step = 64;
    for (let x = 0; x < W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }

  render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    if (this.state !== 'play') { this.drawArena(); return; }

    const sx = (Math.random() - 0.5) * this.shake, sy = (Math.random() - 0.5) * this.shake;
    ctx.save(); ctx.translate(sx, sy);
    this.drawArena();

    if (this.calm < this.calmMax * 0.35) {
      const a = (1 - this.calm / (this.calmMax * 0.35)) * 0.5 * (0.6 + 0.4 * Math.sin(performance.now() / 120));
      const v = ctx.createRadialGradient(this.W / 2, this.H / 2, Math.min(this.W, this.H) * 0.25, this.W / 2, this.H / 2, Math.max(this.W, this.H) * 0.75);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(255,40,90,${a})`);
      ctx.fillStyle = v; ctx.fillRect(0, 0, this.W, this.H);
    }

    // aspiration du boss
    if (this.boss) {
      ctx.save(); ctx.globalAlpha = 0.1; ctx.strokeStyle = '#3dd7d0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(this.boss.x, this.boss.y, this.boss.pullR, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      const pl = this.boss.pullVec(this.player.x, this.player.y);
      if (pl.d < this.boss.pullR) {
        ctx.save(); ctx.strokeStyle = 'rgba(61,215,208,.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 10]); ctx.lineDashOffset = performance.now() / 30;
        ctx.beginPath(); ctx.moveTo(this.player.x, this.player.y); ctx.lineTo(this.boss.x, this.boss.y); ctx.stroke(); ctx.restore();
      }
    }

    this.particles.drawShocks(ctx);

    const petR = this.player.r + this.dog.r + 34;
    ctx.save();
    ctx.strokeStyle = this.player.petting ? 'rgba(255,180,84,.9)' : 'rgba(255,180,84,.22)';
    ctx.lineWidth = this.player.petting ? 4 : 2; ctx.setLineDash([8, 8]); ctx.lineDashOffset = -performance.now() / 40;
    ctx.beginPath(); ctx.arc(this.dog.x, this.dog.y, petR, 0, Math.PI * 2); ctx.stroke(); ctx.restore();

    this.particles.drawParticles(ctx);
    if (this.boss) this.boss.draw(ctx);
    for (const e of this.enemies) e.draw(ctx);

    // aura d'affection autour de BISCUIT
    if (this.affTier > 0) {
      const tier2 = this.affTier === 2;
      const pulse = 0.6 + 0.4 * Math.sin(performance.now() / (tier2 ? 100 : 220));
      ctx.save(); ctx.globalAlpha = (tier2 ? 0.45 : 0.28) * pulse;
      ctx.fillStyle = tier2 ? '#ffd166' : '#ff8db0';
      ctx.beginPath(); ctx.arc(this.dog.x, this.dog.y, this.dog.r + (tier2 ? 24 : 14), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    this.dog.draw(ctx);
    this.player.draw(ctx);
    this.particles.drawTexts(ctx);

    ctx.restore();
    if (this.flash > 0) { ctx.fillStyle = `rgba(255,180,84,${this.flash * 0.5})`; ctx.fillRect(0, 0, this.W, this.H); }

    const owned = SKILLS.filter((s) => this.skills.lvl(s.id) > 0).map((s) => ({ icon: s.icon, lvl: this.skills.lvl(s.id) }));
    const nearDog = dist(this.player.x, this.player.y, this.dog.x, this.dog.y) < this.player.r + this.dog.r + 34;
    drawHUD(ctx, {
      calm: this.calm, calmMax: this.calmMax, goodboy: this.goodboy,
      t: this.t, pets: this.pets, kills: this.kills, score: this.totalScore,
      owned, nearDog, petting: this.player.petting,
      combo: this.combo, mult: this.scoreMult, affection: this.affection, affTier: this.affTier,
      boss: this.boss ? { name: 'ASPIRATEUR GÉANT', hp: this.boss.hp, hpMax: this.boss.hpMax } : null,
      W: this.W, H: this.H,
    });
  }
}
