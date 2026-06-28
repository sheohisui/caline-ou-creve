import type { AnimState } from '../core/types';

type Ctx = CanvasRenderingContext2D;

/* ----------------------------- primitives ----------------------------- */
function circle(ctx: Ctx, x: number, y: number, r: number, fill: string): void {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0): void {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}
function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function shadow(ctx: Ctx, x: number, y: number, rx: number): void {
  ctx.save(); ctx.globalAlpha = 0.28; ellipse(ctx, x, y, rx, rx * 0.34, '#000'); ctx.restore();
}
export function drawHeart(ctx: Ctx, x: number, y: number, s: number, color: string): void {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 16, s / 16); ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(0, -2, -8, -2, -8, 3);
  ctx.bezierCurveTo(-8, 8, 0, 12, 0, 14);
  ctx.bezierCurveTo(0, 12, 8, 8, 8, 3);
  ctx.bezierCurveTo(8, -2, 0, -2, 0, 4);
  ctx.fill(); ctx.restore();
}

/* ============================== JOUEUR ============================== */
interface PStyle {
  body: string; bodyDark: string; skin: string; accent: string;
  head: (ctx: Ctx, hx: number, hy: number, hr: number, face: number, t: number, state: AnimState) => void;
}

const PLAYER_STYLES: Record<string, PStyle> = {
  stresse: {
    body: '#5b8def', bodyDark: '#3f6cc4', skin: '#ffd3a8', accent: '#ffffff',
    head: (ctx, hx, hy, hr, face, t) => {
      circle(ctx, hx, hy, hr, '#ffd3a8');
      // cheveux en bataille
      ctx.fillStyle = '#3a2b22';
      for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(hx + i * 4, hy - hr + 2); ctx.rotate(i * 0.3); rr(ctx, -2, -7, 4, 9, 2); ctx.fill(); ctx.restore(); }
      // yeux stressés
      circle(ctx, hx - 4 * face, hy - 1, 2.3, '#222'); circle(ctx, hx + 4 * face, hy - 1, 2.3, '#222');
      // goutte de sueur
      ctx.fillStyle = '#7fd4ff'; ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 6);
      ctx.beginPath(); ctx.arc(hx + hr - 1, hy - 2, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    },
  },
  dresseuse: {
    body: '#34c08a', bodyDark: '#22936a', skin: '#ffd3a8', accent: '#ffe27a',
    head: (ctx, hx, hy, hr, face) => {
      circle(ctx, hx, hy, hr, '#ffd3a8');
      // queue de cheval
      ellipse(ctx, hx - 9 * face, hy + 2, 4, 8, '#5a3a26');
      // casquette
      ctx.fillStyle = '#e8534e'; rr(ctx, hx - hr, hy - hr - 1, hr * 2, hr * 0.8, 4); ctx.fill();
      ctx.fillStyle = '#c33'; rr(ctx, hx + (face > 0 ? 2 : -hr * 1.6), hy - hr + 2, hr * 1.4, 3.5, 2); ctx.fill();
      circle(ctx, hx - 4 * face, hy + 1, 2.2, '#222'); circle(ctx, hx + 4 * face, hy + 1, 2.2, '#222');
      // sifflet
      circle(ctx, hx + 5 * face, hy + hr - 1, 2, '#ffe27a');
    },
  },
  chevalier: {
    body: '#9aa6b2', bodyDark: '#6f7b88', skin: '#ffd3a8', accent: '#ff5d8f',
    head: (ctx, hx, hy, hr, face) => {
      // casque
      circle(ctx, hx, hy, hr, '#c2cdd8');
      ctx.fillStyle = '#9aa6b2'; rr(ctx, hx - hr, hy - 2, hr * 2, 5, 2); ctx.fill();
      ctx.fillStyle = '#222'; rr(ctx, hx - hr + 2, hy - 1, hr * 2 - 4, 3, 1); ctx.fill(); // visière
      // plume / crête cœur
      drawHeart(ctx, hx, hy - hr - 4, 9, '#ff5d8f');
      circle(ctx, hx - 4 * face, hy, 1.8, '#7fd4ff'); circle(ctx, hx + 4 * face, hy, 1.8, '#7fd4ff');
    },
  },
  cartoon: {
    body: '#ffb454', bodyDark: '#e8902f', skin: '#ffb454', accent: '#fff',
    head: (ctx, hx, hy, hr, face, t) => {
      circle(ctx, hx, hy, hr * 1.1, '#ffb454');
      // grands yeux mignons
      circle(ctx, hx - 4 * face, hy - 1, 3.4, '#fff'); circle(ctx, hx + 4 * face, hy - 1, 3.4, '#fff');
      circle(ctx, hx - 4 * face + face, hy - 1, 1.8, '#222'); circle(ctx, hx + 4 * face + face, hy - 1, 1.8, '#222');
      // sourire
      ctx.strokeStyle = '#a85a1a'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.arc(hx, hy + 3, 4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      // petite antenne mascotte
      ctx.strokeStyle = '#e8902f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, hy - hr); ctx.lineTo(hx + Math.sin(t * 4) * 3, hy - hr - 6); ctx.stroke();
      circle(ctx, hx + Math.sin(t * 4) * 3, hy - hr - 7, 2.5, '#ff5d8f');
    },
  },
};

export function drawPlayer(ctx: Ctx, skin: string, x: number, y: number, t: number, face: number, state: AnimState): void {
  const st = PLAYER_STYLES[skin] ?? PLAYER_STYLES.stresse;
  const cartoon = skin === 'cartoon';
  const r = 20;
  shadow(ctx, x, y + r * 0.95, r * 0.85);

  const walk = state === 'walk';
  const swing = walk ? Math.sin(t * 12) : 0;
  const bob = state === 'idle' ? Math.sin(t * 3) * 1.4 : (walk ? Math.abs(Math.sin(t * 12)) * 2 : 0);
  const cy = y - bob;

  ctx.save();
  if (state === 'ulti') {
    ctx.globalAlpha = 0.9; circle(ctx, x, cy, r * 1.7, 'rgba(255,180,84,0.18)'); ctx.globalAlpha = 1;
  }

  if (cartoon) {
    // mascotte = un seul corps rond, pas de membres
    ellipse(ctx, x, cy, r * 0.9, r * 1.05, '#ffb454');
    // petits pieds
    ellipse(ctx, x - 6, cy + r * 0.9, 4, 3, '#e8902f');
    ellipse(ctx, x + 6, cy + r * 0.9, 4, 3, '#e8902f');
    st.head(ctx, x, cy - 2, 12, face, t, state);
  } else {
    // jambes
    ellipse(ctx, x - 5, cy + r * 0.78 + swing * 2, 4, 6, st.bodyDark);
    ellipse(ctx, x + 5, cy + r * 0.78 - swing * 2, 4, 6, st.bodyDark);
    // torse
    ctx.fillStyle = st.body; rr(ctx, x - 9, cy - 2, 18, 18, 7); ctx.fill();
    ctx.fillStyle = st.bodyDark; rr(ctx, x - 9, cy + 9, 18, 7, 5); ctx.fill();
    // bras
    const armR = state === 'pet'
      ? { ox: 11 * face, oy: 4 + Math.sin(t * 18) * 3, len: 9 }   // tendu vers BISCUIT, oscille
      : { ox: 7 * face, oy: 6 + swing * 3, len: 7 };
    ctx.strokeStyle = st.body; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 6 * face, cy + 2); ctx.lineTo(x + armR.ox + armR.len * face, cy + armR.oy); ctx.stroke();
    if (state === 'pet') circle(ctx, x + armR.ox + armR.len * face, cy + armR.oy, 3.2, st.skin); // main
    // bras arrière
    ctx.beginPath(); ctx.moveTo(x - 6 * face, cy + 2); ctx.lineTo(x - 9 * face, cy + 8 - swing * 2); ctx.stroke();
    // tête
    st.head(ctx, x, cy - 9, 10, face, t, state);

    if (skin === 'chevalier' && state !== 'pet') {
      // bouclier cœur
      drawHeart(ctx, x - 11 * face, cy + 6, 16, '#ff5d8f');
    }
  }
  ctx.restore();
}

/* =============================== CHIEN =============================== */
interface DStyle { body: string; dark: string; ear: string; belly: string; }
const DOG_STYLES: Record<string, DStyle> = {
  classic: { body: '#c98a4b', dark: '#a96d33', ear: '#8a5526', belly: '#e7c79a' },
  corgi:   { body: '#e09a52', dark: '#c47b34', ear: '#fff4e6', belly: '#fff4e6' },
  wolf:    { body: '#8a93a3', dark: '#646d7d', ear: '#4f5663', belly: '#d4dae3' },
  fluffy:  { body: '#f4e9d6', dark: '#dbcab0', ear: '#e9d8bd', belly: '#fffaf2' },
  robot:   { body: '#9fb6c4', dark: '#6f8593', ear: '#52606b', belly: '#cfe0ea' },
};

export function drawDog(
  ctx: Ctx, skin: string, x: number, y: number, t: number, face: number,
  state: AnimState, happy: number,
): void {
  const s = DOG_STYLES[skin] ?? DOG_STYLES.classic;
  const corgi = skin === 'corgi';
  const fluffy = skin === 'fluffy';
  const robot = skin === 'robot';
  const ulti = state === 'ulti';
  const petted = state === 'pet';

  const bob = petted ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 3) * 1.2;
  const cy = y - bob;
  const bw = corgi ? 26 : 20;        // largeur corps
  const bh = corgi ? 13 : 16;        // hauteur corps
  const legY = cy + bh * 0.7;

  shadow(ctx, x, y + 13, bw * 0.9);

  ctx.save();
  ctx.scale(face, 1); const fx = x * face; // dessine dans repère orienté
  // (on annule le scale pour x via fx ; plus simple : travailler en local)
  ctx.restore();

  ctx.save();
  ctx.translate(x, cy);
  ctx.scale(face, 1);

  if (ulti) { ctx.globalAlpha = 0.9; circle(ctx, 0, 0, bw * 1.6, 'rgba(255,180,84,0.22)'); ctx.globalAlpha = 1; }

  // queue qui remue (plus vite si content / câliné)
  const wag = Math.sin(t * (petted ? 22 : ulti ? 26 : 7)) * (petted || ulti ? 0.9 : 0.4);
  ctx.save(); ctx.translate(-bw * 0.7, -2); ctx.rotate(wag);
  if (fluffy) circle(ctx, -6, 0, 7, s.body);
  else { ctx.strokeStyle = s.dark; ctx.lineWidth = robot ? 4 : 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, robot ? 0 : -4); ctx.stroke(); }
  ctx.restore();

  // pattes
  const step = state === 'walk' ? Math.sin(t * 12) * 2 : 0;
  for (const dx of [-bw * 0.45, bw * 0.4]) {
    ellipse(ctx, dx, legY + (dx < 0 ? step : -step), 3.5, corgi ? 4 : 6, s.dark);
  }

  // corps
  if (fluffy) {
    for (const o of [[-bw * 0.5, 0], [0, -2], [bw * 0.4, 0], [-bw * 0.2, 4], [bw * 0.15, 4]]) circle(ctx, o[0], o[1], 9, s.body);
  } else {
    ellipse(ctx, 0, 0, bw * 0.7, bh * 0.6, s.body);
    ellipse(ctx, 0, bh * 0.25, bw * 0.55, bh * 0.35, s.belly);
    if (robot) { ctx.strokeStyle = s.dark; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-bw * 0.4, 0); ctx.lineTo(bw * 0.4, 0); ctx.stroke(); }
  }

  // tête (vers l'avant)
  const headX = bw * 0.6, headY = -bh * 0.4;
  if (fluffy) { circle(ctx, headX, headY, 11, s.body); circle(ctx, headX + 6, headY + 5, 6, s.body); }
  else circle(ctx, headX, headY, 10, s.body);

  // oreilles
  if (skin === 'wolf') {
    ctx.fillStyle = s.ear;
    ctx.beginPath(); ctx.moveTo(headX - 6, headY - 8); ctx.lineTo(headX - 2, headY - 18); ctx.lineTo(headX + 2, headY - 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(headX + 4, headY - 8); ctx.lineTo(headX + 8, headY - 18); ctx.lineTo(headX + 11, headY - 6); ctx.fill();
  } else if (robot) {
    ctx.strokeStyle = s.ear; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(headX, headY - 9); ctx.lineTo(headX, headY - 15); ctx.stroke();
    circle(ctx, headX, headY - 16, 2.5, ulti || petted ? '#ff5d8f' : '#3dd7d0'); // antenne réactive
  } else {
    ellipse(ctx, headX - 7, headY - 4 + Math.abs(wag) * 3, 4, 7, s.ear, -0.5);
    ellipse(ctx, headX + 8, headY - 4 - Math.abs(wag) * 3, 4, 7, s.ear, 0.5);
  }

  // museau + yeux
  if (robot) {
    ctx.fillStyle = '#1a2630'; rr(ctx, headX - 3, headY - 3, 12, 7, 2); ctx.fill();
    circle(ctx, headX + 3, headY + 0.5, 2.2, ulti ? '#ffd166' : '#3dd7d0'); // visière LED
  } else {
    circle(ctx, headX + 4, headY - 2, 2.1, '#222');                 // œil
    ellipse(ctx, headX + 9, headY + 3, 4, 3.2, '#3a2a20');           // truffe/museau
    circle(ctx, headX + 10, headY + 2, 1.4, '#111');
  }

  // langue qui sort quand on le câline / ulti
  if (petted || ulti) {
    ctx.fillStyle = '#ff8da6'; rr(ctx, headX + 7, headY + 4, 5, 7, 2.5); ctx.fill();
  }

  // petits cœurs de contentement
  if (happy > 0.5) {
    ctx.globalAlpha = Math.min(1, (happy - 0.5) * 2);
    drawHeart(ctx, headX, headY - 16 - Math.sin(t * 5) * 2, 7, '#ff5d8f');
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/* =============================== ENNEMIS =============================== */
export function drawEnemy(ctx: Ctx, id: string, x: number, y: number, t: number, face: number): void {
  const mini = id === 'minibot';
  shadow(ctx, x, y + (mini ? 9 : 14), mini ? 8 : 13);
  ctx.save(); ctx.translate(x, y);
  if (mini) ctx.scale(0.6, 0.6);
  const drawId = mini ? 'vacuum' : id;

  if (drawId === 'stress') {
    const jit = () => (Math.random() - 0.5) * 1.5; // tremblote nerveuse
    ctx.translate(jit(), jit());
    ellipse(ctx, 0, 0, 15, 16, '#8e7bff');
    ellipse(ctx, 0, 3, 12, 11, '#a695ff');
    // sourcils inquiets
    ctx.strokeStyle = '#3a2f66'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-3, -3); ctx.moveTo(8, -6); ctx.lineTo(3, -3); ctx.stroke();
    circle(ctx, -4, -1, 3, '#fff'); circle(ctx, 4, -1, 3, '#fff');
    circle(ctx, -4, -1, 1.5, '#111'); circle(ctx, 4, -1, 1.5, '#111');
    // bouche tremblante
    ctx.beginPath(); ctx.moveTo(-4, 7); ctx.quadraticCurveTo(0, 5 + Math.sin(t * 20), 4, 7); ctx.stroke();
  } else if (drawId === 'vacuum') {
    // corps robot aspirateur
    ctx.fillStyle = '#46566b'; rr(ctx, -14, -10, 28, 20, 6); ctx.fill();
    ctx.fillStyle = '#5e7186'; rr(ctx, -14, -10, 28, 8, 6); ctx.fill();
    // œil rouge hostile
    const blink = (Math.sin(t * 4) > -0.9) ? 1 : 0.2;
    ctx.globalAlpha = blink; circle(ctx, 3, -2, 4, '#ff4d4d'); ctx.globalAlpha = 1;
    circle(ctx, 3, -2, 1.6, '#ffd0d0');
    // buse d'aspiration
    ctx.fillStyle = '#2c3947'; rr(ctx, -16, 6, 10, 5, 2); ctx.fill();
    // roues
    circle(ctx, -8, 10, 3, '#222'); circle(ctx, 8, 10, 3, '#222');
  } else if (drawId === 'mail') {
    // facteur furax : corps rouge qui fonce
    const lean = Math.sin(t * 16) * 2;
    ctx.fillStyle = '#e8534e'; rr(ctx, -10, -8 + lean, 20, 20, 6); ctx.fill();
    // sacoche
    ctx.fillStyle = '#9c3a36'; rr(ctx, -13, 0, 8, 9, 2); ctx.fill();
    // tête
    circle(ctx, 0, -10 + lean, 7, '#ffd3a8');
    // casquette de facteur
    ctx.fillStyle = '#2a59c4'; rr(ctx, -7, -16 + lean, 14, 5, 2); ctx.fill();
    // yeux furieux
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -11 + lean); ctx.lineTo(-1, -9 + lean); ctx.moveTo(4, -11 + lean); ctx.lineTo(1, -9 + lean); ctx.stroke();
    // enveloppe brandie
    ctx.save(); ctx.translate(11, -2); ctx.rotate(Math.sin(t * 16) * 0.3);
    ctx.fillStyle = '#fff'; rr(ctx, -4, -3, 9, 7, 1); ctx.fill();
    ctx.strokeStyle = '#bbb'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(0.5, 1); ctx.lineTo(5, -3); ctx.stroke(); ctx.restore();
  } else { // cat
    ctx.scale(face, 1);
    ellipse(ctx, 0, 2, 13, 12, '#ffd166');
    // oreilles
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(-9, -7); ctx.lineTo(-12, -16); ctx.lineTo(-3, -9); ctx.fill();
    ctx.beginPath(); ctx.moveTo(9, -7); ctx.lineTo(12, -16); ctx.lineTo(3, -9); ctx.fill();
    // yeux jaloux (verts)
    ellipse(ctx, -4, -1, 2.2, 3.2, '#2ecc71'); ellipse(ctx, 4, -1, 2.2, 3.2, '#2ecc71');
    ctx.fillStyle = '#111'; rr(ctx, -4.6, -3, 1.2, 6, 0.6); ctx.fill(); rr(ctx, 3.4, -3, 1.2, 6, 0.6); ctx.fill();
    // moustaches
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(2, 3); ctx.lineTo(12, 1); ctx.moveTo(2, 5); ctx.lineTo(12, 6); ctx.stroke();
    // queue agitée
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-11, 4); ctx.quadraticCurveTo(-20, Math.sin(t * 10) * 6, -16, -6); ctx.stroke();
  }
  ctx.restore();
}

/* =============================== BOSS =============================== */
export function drawBoss(
  ctx: Ctx, x: number, y: number, t: number, hpFrac: number, face: number, hitFlash: number,
): void {
  ctx.save();
  ctx.save(); ctx.globalAlpha = 0.32; ellipse(ctx, x, y + 50, 52, 16, '#000'); ctx.restore();
  ctx.translate(x, y);
  const breathe = Math.sin(t * 2.4) * 3;
  const angry = hpFrac < 0.34;
  const flash = hitFlash > 0.5;
  const bodyCol = flash ? '#ffffff' : (angry ? '#7a3b46' : '#46566b');
  const trim = flash ? '#ffffff' : (angry ? '#9c4f5c' : '#5e7186');

  // bras-tuyaux qui ondulent
  ctx.strokeStyle = '#2c3947'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 30, -6);
    ctx.quadraticCurveTo(s * 64, 6 + Math.sin(t * 4 + s) * 10, s * 52, 40 + Math.sin(t * 5) * 6);
    ctx.stroke();
    circle(ctx, s * 52, 42 + Math.sin(t * 5) * 6, 7, '#222');
  }

  // châssis
  ctx.fillStyle = bodyCol; rr(ctx, -46, -46 + breathe, 92, 86, 20); ctx.fill();
  ctx.fillStyle = trim; rr(ctx, -46, -46 + breathe, 92, 24, 20); ctx.fill();
  ctx.fillStyle = '#2c3947';
  for (const rx of [-36, -12, 12, 36]) circle(ctx, rx, -34 + breathe, 2.5, '#2c3947');

  // gros œil cyclope
  const eyeR = 16, ex = 0, ey = -2 + breathe;
  circle(ctx, ex, ey, eyeR + 4, '#1a2230');
  const glow = angry ? '#ff2d2d' : '#ff5a5a';
  const blink = Math.sin(t * 3) > -0.85 ? 1 : 0.15;
  ctx.save();
  ctx.globalAlpha = blink; circle(ctx, ex, ey, eyeR, glow);
  ctx.globalAlpha = blink * 0.6; circle(ctx, ex, ey, eyeR + 8, glow);
  ctx.restore();
  circle(ctx, ex + face * 4, ey - 2, 5, '#ffd9d9');

  if (angry) {
    ctx.strokeStyle = '#2c1116'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, -20 + breathe); ctx.lineTo(-4, -12 + breathe);
    ctx.moveTo(18, -20 + breathe); ctx.lineTo(4, -12 + breathe); ctx.stroke();
  }

  // buse d'aspiration
  ctx.fillStyle = '#1c2430'; rr(ctx, -20, 28, 40, 16, 8); ctx.fill();
  ctx.fillStyle = '#0d1218';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 7, 30); ctx.lineTo(i * 7 - 2, 42); ctx.lineTo(i * 7 + 4, 42); ctx.fill(); }

  ctx.restore();
}
