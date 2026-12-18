// Pilot edukasi cicak — engine kit cartoon-audio-short, JAKA terkunci.
// Naskah/VO/fakta sama v2 Remotion: 2130 frame / 71 dtk @30fps. Kamera meluncur satu jalur.
export const FPS = 30, TOTAL = 2130, DECK = 0;
export const SHOTS = [{ id: 'glide', a: 0, b: 2129, light: 'sore' }];
export const shotAt = () => SHOTS[0];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

export const LIGHTS = {
  sore: { az: 62, el: 30, sky: '#f2d8b8', ground: '#6a5a42', hemi: 1.35, sun: '#ffd9a0', sunI: 2.9, fog: '#f0cf9f', fogNear: 45, fogFar: 420,
    skyTop: '#5f8fd0', skyHor: '#ffc98a', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', waterDeep: '#2c6c8c', waterShal: '#5aaec4',
    glint: '#ffe2a8', vig: 0.24, shadowExt: 14 },
};
export const lightFor = () => ({ ...LIGHTS.sore });

// Posisi kunci: Jaka duduk bangku (-0.4,0,-0.4) s=0.78; cicak langit-langit (0.9,3.55,0.9) terbalik.
const KEYS = [
  { f: 0,    pos: [0.9, 3.15, 3.4],  look: [0.9, 3.95, 0.9], fov: 40 },   // hook cicak
  { f: 90,   pos: [0.7, 3.2, 3.6],   look: [0.7, 3.8, 0.9],  fov: 40 },
  { f: 200,  pos: [1.1, 1.9, 3.7],   look: [-0.4, 1.25, 0], fov: 42 }, // turun ke Jaka
  { f: 330,  pos: [1.7, 1.7, 3.3],   look: [-0.2, 1.2, 0], fov: 40 },  // telapak dinding
  { f: 470,  pos: [0.4, 2.3, 5.2],   look: [0.2, 1.9, -0.5], fov: 44 },   // ikon dicoret
  { f: 620,  pos: [0.9, 3.3, 3.0],   look: [0.9, 3.95, 0.9], fov: 36 },   // push lamellae
  { f: 790,  pos: [0.9, 3.55, 2.2],  look: [0.9, 4.0, 0.9],  fov: 34 },   // setae
  { f: 940,  pos: [0.75, 3.6, 1.85], look: [0.9, 4.02, 0.9], fov: 33 },   // spatulae
  { f: 1090, pos: [0.9, 3.45, 2.5],  look: [0.9, 3.98, 0.9], fov: 36 },   // molekul
  { f: 1210, pos: [1.6, 3.0, 4.0],   look: [0.9, 3.8, 0.9],  fov: 40 },   // gelantung
  { f: 1340, pos: [1.2, 3.2, 3.4],   look: [0.9, 3.9, 0.9],  fov: 38 },   // tokek tag
  { f: 1460, pos: [0.85, 3.5, 2.3],  look: [0.9, 4.0, 0.9],  fov: 35 },   // kupas selotip
  { f: 1600, pos: [2.4, 3.1, 4.4],   look: [1.7, 3.85, 0.9], fov: 42 },   // cicak berlari
  { f: 1740, pos: [1.3, 1.85, 3.8],   look: [-0.4, 1.25, 0], fov: 42 },  // Jaka telapak kasar
  { f: 1920, pos: [2.8, 2.4, 7.2],   look: [0, 1.9, 0],      fov: 46 },   // pull-back
  { f: 2129, pos: [3.1, 2.6, 8.6],  look: [0, 2.0, 0],      fov: 48 },
];
export const camAt = (f) => {
  let c;
  if (f <= KEYS[0].f) c = { ...KEYS[0] };
  else if (f >= KEYS[KEYS.length - 1].f) c = { ...KEYS[KEYS.length - 1] };
  else for (let i = 0; i < KEYS.length - 1; i++) if (f >= KEYS[i].f && f <= KEYS[i + 1].f) {
    const t = smooth((f - KEYS[i].f) / (KEYS[i + 1].f - KEYS[i].f)), a = KEYS[i], b = KEYS[i + 1];
    c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: 0 };
  }
  c.shadowAt = [0, 1.5, 0];
  return c;
};
export const dofAt = (f) => {
  const macro = (f > 560 && f < 1180) || (f > 1400 && f < 1540);
  return { focus: macro ? 2.2 : 5.2, cinf: macro ? 9 : 5, near: 1 };
};
export const worldAt = () => ({});

const blinkAt = (f, seed) => { const per = 42 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
// cicak x bergerak: diam -> berlari f1540-1660 -> diam di kanan
const geckoX = (f) => 0.9 + 1.7 * smooth(ramp(f, 1540, 1660));
const geckoSwing = (f) => (f > 1140 && f < 1330) ? Math.sin((f - 1140) / 190 * Math.PI * 3) * 9 : 0;

export const actorsAt = (f, T) => {
  const out = [];
  const idle = Math.sin(f * 0.07) * 0.008;
  // JAKA duduk di bangku (kartu diturunkan, kaki di lantai teras)
  let jo = { expr: 'wow', blink: blinkAt(f, 3), look: 0.4, L: 'hang', R: 'hang', bob: q(idle, 3) };
  if (f >= 245 && f < 400) jo = { ...jo, R: 'palm', look: 0.8, expr: 'think' };
  else if (f >= 400 && f < 560) jo = { ...jo, R: 'point', look: 0.5 };
  else if (f >= 560 && f < 1400) jo = { ...jo, R: 'up', look: 0.6 };
  else if (f >= 1640 && f < 1820) jo = { ...jo, R: 'palm', look: 0.8, expr: 'think' };
  else if (f >= 1900) jo = { ...jo, expr: 'smile', R: 'wave', wv: q(f * 0.35, 1), look: 0 };
  out.push({ key: 'jaka' + JSON.stringify(jo), draw: (p) => T.jakaFront(p, jo), x: -0.4, y: -0.12, z: 0.18, s: 0.92, ground: 0 });
  // CICAK terbalik di langit-langit (roll 180)
  const step = q((f % 24) / 24, 2);
  const go = { step: (f < 200 || (f > 1520 && f < 1700)) ? step : 0, look: f < 200 ? 0 : 0.5, hang: (f > 1140 && f < 1330) ? 1 : 0 };
  out.push({ key: 'gecko' + JSON.stringify(go), draw: (p) => T.geckoCard(p, go), x: q(geckoX(f)), y: 4.42, z: 0.9, s: 0.34, roll: 180 + q(geckoSwing(f), 1), blob: false });
  return out;
};

export const fxAt = (f, T) => {
  const out = [];
  const FX = (kind, pos, s, opts = {}) => out.push({ key: kind + JSON.stringify(opts), draw: (p) => T.fxCard(p, kind, opts), x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5 });
  if (f < 150) FX('q', [1.75, 3.15, 1.1], 0.42, { t: q(ramp(f, 30, 60) * (1 - ramp(f, 120, 150))) });
  if (f >= 400 && f < 580) { const n = f < 445 ? 1 : f < 485 ? 2 : 3; FX('icons', [0.3, 1.35, 1.1], 1.05, { n, t: q(ramp(f, 400, 430) * (1 - ramp(f, 545, 580))) }); }
  if (f >= 545 && f < 760) FX('lamellae', [0.9, 3.35, 1.35], 0.46, { t: q(ramp(f, 545, 590) * (1 - ramp(f, 715, 760))) });
  if (f >= 700 && f < 900) FX('setae', [0.9, 3.3, 1.3], 0.48, { t: q(ramp(f, 700, 750) * (1 - ramp(f, 855, 900))) });
  if (f >= 845 && f < 1040) FX('spatulae', [0.9, 3.3, 1.3], 0.48, { t: q(ramp(f, 845, 895) * (1 - ramp(f, 995, 1040))) });
  if (f >= 1000 && f < 1190) FX('molecules', [0.9, 3.35, 1.35], 0.42, { t: q(ramp(f, 1000, 1050) * (1 - ramp(f, 1145, 1190))) });
  if (f >= 1280 && f < 1400) FX('tag', [0.9, 2.75, 1.2], 0.52, { text: '1 jari cukup!', t: q(ramp(f, 1280, 1310) * (1 - ramp(f, 1365, 1400))) });
  if (f >= 1400 && f < 1560) FX('lamellae', [0.9, 3.35, 1.35], 0.44, { t: q(ramp(f, 1400, 1440) * (1 - ramp(f, 1520, 1560))) });
  if (f >= 1980) FX('tag', [0, 3.6, 1.6], 1.15, { text: 'Sains, bukan sulap!', t: q(ramp(f, 1980, 2040)) });
  return out;
};
