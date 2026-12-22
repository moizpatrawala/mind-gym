'use strict';
/* The chronographs. Case, dial and strap are painted once to a canvas; only the hands move, each on its own layer. */
const WATCHES = [
  { id: 'field', n: 'Field chronograph', s: 'Issued on your first day', d: 0, metal: 'steel', dial: '#242422', sub: '#181817', ink: '#e4d8b6', nums: 'arabic', hand: 'sword', lume: '#d9cd9c', sec: '#b8261d', bez: '#1a1a19', bezInk: '#cfc4a4', strap: 'leather', c: '#432a1b', st: '#d8c9a2', beat: 5, tick: [2600, 1.6] },
  { id: 'pilot', n: 'Pilot’s watch', s: 'Cream dial, brown leather', d: 7, metal: 'steel', dial: '#e2d6b8', sub: '#d3c6a5', ink: '#2b2621', nums: 'arabic', hand: 'sword', lume: '#b6ab84', sec: '#a3271e', bez: '#8b8a85', bezInk: '#24221f', strap: 'leather', c: '#6a4225', st: '#e8dcbb', beat: 5, tick: [2100, 1.4] },
  { id: 'diver', n: 'Diver', s: 'Black dial, rubber strap', d: 14, metal: 'steel', dial: '#0f1112', sub: '#191c1d', ink: '#e6ead9', nums: 'dots', hand: 'block', lume: '#d8e3bf', sec: '#d2571f', bez: '#0b0c0d', bezInk: '#dfe2d4', strap: 'rubber', c: '#161718', beat: 8, tick: [1500, 2] },
  { id: 'panda', n: 'Panda chronograph', s: 'Silver dial, black counters', d: 30, metal: 'steel', dial: '#d7d6cf', sub: '#171717', subInk: '#e9e7df', ink: '#1b1b1a', nums: 'baton', hand: 'baton', lume: '#cfcdb9', sec: '#b8261d', bez: '#131313', bezInk: '#e6e4dc', strap: 'leather', c: '#1d1b1a', st: '#c9c5b8', beat: 8, tick: [3200, 2] },
  { id: 'blue', n: 'Midnight sports watch', s: 'Blue dial, steel bracelet', d: 60, metal: 'steel', dial: '#152138', sub: '#0e1728', ink: '#dfe3e6', nums: 'baton', hand: 'baton', lume: '#d6dfd6', sec: '#c9d0d6', bez: '#a9aaa8', bezInk: '#20242b', strap: 'links', c: '#a8a9a7', beat: 8, tick: [3600, 2.6] },
  { id: 'gold', n: 'Dress chronograph', s: 'Gold, for finishing the course', d: 90, metal: 'gold', dial: '#e9e0ca', sub: '#ded3b9', ink: '#5e451c', nums: 'roman', hand: 'leaf', lume: '', sec: '#7c2a1f', bez: '#c39b52', bezInk: '#4a3512', strap: 'leather', c: '#2b1710', st: '#4b2c1f', beat: 5, tick: [4200, 3] },
  { id: 'titan', n: 'Tactical watch', s: 'Black titanium', d: 180, metal: 'black', dial: '#131313', sub: '#1d1d1c', ink: '#8f8f89', nums: 'arabic', hand: 'block', lume: '#9da08d', sec: '#b8261d', bez: '#161616', bezInk: '#8f8f89', strap: 'rubber', c: '#1b1b1a', beat: 10, tick: [1200, 1.2] },
  { id: 'skel', n: 'Skeleton chronograph', s: 'Nothing left to hide', d: 365, metal: 'steel', dial: 'skel', sub: '#1a1917cc', subInk: '#e8e2d0', ink: '#efe8d6', nums: 'baton', hand: 'open', lume: '#d9cd9c', sec: '#b8261d', bez: '#2a2927', bezInk: '#e0d6bd', strap: 'leather', c: '#2a2320', st: '#a98d57', beat: 4, tick: [2900, 1] },
];
const METAL = { steel: ['#f1f0ec', '#8d8c87', '#cfcec9', '#5f5e5a', '#dddcd7', '#76756f'], gold: ['#fbe7b0', '#9a7230', '#e3bf72', '#6d4d1b', '#f0d28e', '#87622a'], black: ['#5a5a58', '#1f1f1e', '#3c3c3a', '#0f0f0f', '#4a4a48', '#191918'] };
const TAU = Math.PI * 2;
const rnd32 = s => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
/* days that count towards a watch: files closed, then every extra session once the course is over */
const watchDays = () => Math.min(closedDays(), COURSE_DAYS) + (ST().wx || 0);
function extraDay() { if (finished() && ST().wl !== dkey()) { ST().wl = dkey(); ST().wx = (ST().wx || 0) + 1; save(); } }
const owned = () => WATCHES.filter(w => w.d <= watchDays());
const myWatch = () => owned().find(w => w.id === ST().watch) || WATCHES[0];

/* ── painting ── */
function metalRing(x, w, r1, r2, seed) {
  const m = METAL[w.metal], g = x.createConicGradient ? x.createConicGradient(-.7, 500, 500) : x.createLinearGradient(200, 200, 800, 800); [0, .13, .27, .4, .52, .64, .77, .9, 1].forEach((p, i) => g.addColorStop(p, m[[0, 1, 2, 3, 4, 5, 2, 1, 0][i]]));
  x.beginPath(); x.arc(500, 500, r2, 0, TAU); if (r1) x.arc(500, 500, r1, 0, TAU, true); x.fillStyle = g; x.fill();
  const q = rnd32(seed); x.lineWidth = .7; for (let i = 0; i < 260; i++) { const r = r1 + q() * (r2 - r1), a = q() * TAU; x.beginPath(); x.arc(500, 500, r, a, a + .1 + q() * .5); x.strokeStyle = q() < .5 ? '#ffffff1f' : '#0000001f'; x.stroke(); }
}
function scratches(x, w, seed, n, r1, r2) { const q = rnd32(seed); for (let i = 0; i < n; i++) { const a = q() * TAU, r = r1 + q() * (r2 - r1), l = 6 + q() * 26, t = q() * TAU; x.beginPath(); x.moveTo(500 + Math.cos(a) * r, 500 + Math.sin(a) * r); x.lineTo(500 + Math.cos(a) * r + Math.cos(t) * l, 500 + Math.sin(a) * r + Math.sin(t) * l); x.lineWidth = .8 + q(); x.strokeStyle = q() < .6 ? '#ffffff40' : '#00000038'; x.stroke(); } }
const polar = (a, r) => [500 + Math.sin(a) * r, 500 - Math.cos(a) * r];
function txt(x, s, px, py, font, fill, rot = 0) { x.save(); x.translate(px, py); x.rotate(rot); x.font = font; x.fillStyle = fill; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 0); x.restore(); }
function subdial(x, w, cx, cy, r, max, label) {
  const ink = w.subInk || w.ink; x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = w.sub; x.fill(); x.clip();
  for (let k = 4; k < r; k += 3) { x.beginPath(); x.arc(cx, cy, k, 0, TAU); x.lineWidth = .8; x.strokeStyle = k % 2 ? '#ffffff0b' : '#00000018'; x.stroke(); } x.restore();
  x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.lineWidth = 2; x.strokeStyle = '#00000055'; x.stroke(); x.beginPath(); x.arc(cx, cy + 1.5, r + 1, 0, TAU); x.lineWidth = 1; x.strokeStyle = '#ffffff22'; x.stroke();
  const div = max <= 20 ? max : 20; for (let i = 0; i < div; i++) { const a = i / div * TAU, big = max > 20 ? i % 5 === 0 : true; x.beginPath(); x.moveTo(cx + Math.sin(a) * (r - 3), cy - Math.cos(a) * (r - 3)); x.lineTo(cx + Math.sin(a) * (r - (big ? 13 : 9)), cy - Math.cos(a) * (r - (big ? 13 : 9))); x.lineWidth = big ? 2.4 : 1.4; x.strokeStyle = ink; x.stroke(); }
  const parts = max % 4 === 0 ? 4 : max % 3 === 0 ? 3 : max % 5 === 0 ? 5 : 2; for (let i = 1; i <= parts; i++) { const a = i / parts * TAU, v = Math.round(max * i / parts); txt(x, v, cx + Math.sin(a) * (r - 25), cy - Math.cos(a) * (r - 25), `600 ${v > 99 ? 14 : 17}px "Helvetica Neue",Arial,sans-serif`, ink); }
  txt(x, label, cx, cy + r * .33, '600 9.5px "Helvetica Neue",Arial,sans-serif', ink);
}
function gearWheel(x, cx, cy, r, teeth, col, spokes = 5) {
  x.save(); x.translate(cx, cy); x.beginPath(); for (let i = 0; i < teeth * 2; i++) { const a = i / teeth / 2 * TAU, q = i % 2 ? r : r * .92; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.moveTo(r * .74, 0); x.arc(0, 0, r * .74, 0, TAU, true); x.fillStyle = col; x.fill(); x.lineWidth = 1.2; x.strokeStyle = '#0007'; x.stroke();
  for (let i = 0; i < spokes; i++) { x.rotate(TAU / spokes); x.fillRect(-r * .045, 0, r * .09, r * .78); } x.beginPath(); x.arc(0, 0, r * .17, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(0, 0, r * .07, 0, TAU); x.fillStyle = '#9b2b3a'; x.fill(); x.restore();
}
const SUBS = { acc: [628, 500], done: [500, 628], time: [372, 500] }, SR = 70;
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function numerals(x, w, col, glow) {
  if (glow) { x.shadowColor = '#7dff9a'; x.shadowBlur = 26; }
  for (let h = 0; h < 12; h++) {
    const a = h / 12 * TAU, [px, py] = polar(a, 236); if (h === 6) continue;
    if (w.nums === 'arabic') txt(x, h || 12, px, py + 2, `700 ${h === 0 || h > 9 ? 50 : 54}px "DIN Alternate","Helvetica Neue",Arial,sans-serif`, col);
    else if (w.nums === 'roman') txt(x, ROMAN[h], px, py, '500 40px Didot,"Bodoni 72",Georgia,serif', col, h > 3 && h < 9 ? a + Math.PI : a);
    else if (w.nums === 'dots') { x.fillStyle = col; x.beginPath(); if (h % 3) x.arc(...polar(a, 238), 17, 0, TAU); else if (h) { x.save(); x.translate(...polar(a, 236)); x.rotate(a); x.rect(-10, -26, 20, 52); x.restore(); } else { x.moveTo(...polar(-.1, 262)); x.lineTo(...polar(.1, 262)); x.lineTo(500, 500 - 208); } x.fill(); }
    else { x.save(); x.translate(...polar(a, h % 3 ? 238 : 234)); x.rotate(a); x.fillStyle = col; const l = h % 3 ? 44 : 54; if (h) x.fillRect(-6, -l / 2, 12, l); else { x.fillRect(-15, -l / 2, 11, l); x.fillRect(4, -l / 2, 11, l); } x.restore(); }
  }
  x.shadowBlur = 0;
}
/* o.done / o.time: what the lower and left counters run up to in this session */
function paintHead(c, w, px, o = {}) {
  c.width = c.height = px; const x = c.getContext('2d'), k = px / 1000, m = METAL[w.metal], seed = WATCHES.indexOf(w) * 97 + 11; x.scale(k, k);
  // lugs
  const lg = x.createLinearGradient(148, 0, 262, 0); [0, .1, .42, .66, .74, 1].forEach((p, i) => lg.addColorStop(p, m[[3, 1, 2, 5, 0, 3][i]])); x.fillStyle = lg;
  for (const s of [1, -1]) for (const sx of [1, -1]) { x.save(); x.translate(500, 500); x.scale(sx, s); x.beginPath(); x.moveTo(149, -270); x.lineTo(149, -384); x.quadraticCurveTo(151, -397, 166, -397); x.lineTo(176, -395); x.quadraticCurveTo(222, -330, 250, -205); x.closePath(); x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#0008'; x.stroke(); x.beginPath(); x.moveTo(178, -386); x.quadraticCurveTo(213, -322, 238, -215); x.lineWidth = 2.5; x.strokeStyle = '#ffffff66'; x.stroke(); x.restore(); }
  // crown and collar (the pushers are separate, so they can move)
  const cg = x.createLinearGradient(0, 452, 0, 548); [0, .2, .5, .8, 1].forEach((p, i) => cg.addColorStop(p, m[[3, 0, 2, 1, 3][i]])); x.fillStyle = cg; x.fillRect(822, 472, 26, 56); x.beginPath(); x.roundRect ? x.roundRect(842, 446, 48, 108, 9) : x.rect(842, 446, 48, 108); x.fill(); for (let y = 451; y < 552; y += 7) { x.fillStyle = '#0006'; x.fillRect(844, y, 45, 2.6); x.fillStyle = '#ffffff30'; x.fillRect(844, y + 3, 45, 1); }
  metalRing(x, w, 0, 338, seed); x.beginPath(); x.arc(500, 500, 336, 0, TAU); x.lineWidth = 3; x.strokeStyle = '#0007'; x.stroke(); scratches(x, w, seed + 3, w.id === 'gold' ? 14 : 46, 318, 336);
  // countdown bezel: reads the seconds left
  x.beginPath(); x.arc(500, 500, 322, 0, TAU); x.fillStyle = w.bez; x.fill(); const bz = x.createLinearGradient(260, 220, 740, 780); bz.addColorStop(0, '#ffffff2e'); bz.addColorStop(.45, '#ffffff00'); bz.addColorStop(1, '#0000004d'); x.fillStyle = bz; x.fill();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; x.beginPath(); x.moveTo(...polar(a, 319)); x.lineTo(...polar(a, i % 5 ? 312 : 306)); x.lineWidth = i % 5 ? 1.6 : 3; x.strokeStyle = w.bezInk; x.stroke(); if (i % 5 === 0) txt(x, 60 - i, ...polar(a, 296), '700 18px "Helvetica Neue",Arial,sans-serif', w.bezInk, a > 1.6 && a < 4.7 ? a + Math.PI : a); }
  scratches(x, w, seed + 9, 12, 288, 320);
  x.beginPath(); x.arc(500, 500, 283, 0, TAU); x.lineWidth = 6; x.strokeStyle = m[1]; x.stroke(); x.lineWidth = 1.5; x.strokeStyle = m[0] + 'aa'; x.stroke();
  // dial
  x.save(); x.beginPath(); x.arc(500, 500, 280, 0, TAU); x.clip();
  if (w.dial === 'skel') {
    x.fillStyle = '#171614'; x.fillRect(200, 200, 600, 600); gearWheel(x, 400, 380, 110, 44, '#b08d4c'); gearWheel(x, 612, 366, 92, 38, '#8f8d86', 4); gearWheel(x, 640, 640, 104, 42, '#a58446', 6); gearWheel(x, 372, 640, 96, 40, '#94928b', 5); gearWheel(x, 505, 250, 52, 24, '#c7a35c', 4); x.lineWidth = 17; x.strokeStyle = '#6d6b65'; x.beginPath(); x.moveTo(230, 480); x.quadraticCurveTo(500, 560, 770, 470); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#d9d7cf77'; x.stroke();
    x.beginPath(); x.arc(500, 500, 245, 0, TAU); x.lineWidth = 70; x.strokeStyle = '#0e0d0ccc'; x.stroke();
  } else {
    x.fillStyle = w.dial; x.fillRect(200, 200, 600, 600); const q = rnd32(seed + 5), light = parseInt(w.dial.slice(1, 3), 16) > 120; for (let i = 0; i < 9000; i++) { x.fillStyle = q() < .5 ? (light ? '#ffffff30' : '#ffffff12') : (light ? '#5d4a2a14' : '#00000038'); x.fillRect(220 + q() * 560, 220 + q() * 560, 1.7, 1.7); }
    if (w.id === 'blue' || w.id === 'panda') { const g = x.createConicGradient(.6, 500, 500); [0, .12, .25, .38, .5, .62, .75, .88, 1].forEach((p, i) => g.addColorStop(p, i % 2 ? '#ffffff26' : '#00000022')); x.fillStyle = g; x.fillRect(200, 200, 600, 600); }
  }
  const dg = x.createRadialGradient(470, 430, 60, 500, 500, 290); dg.addColorStop(0, '#ffffff10'); dg.addColorStop(.7, '#00000000'); dg.addColorStop(1, '#00000066'); x.fillStyle = dg; x.fillRect(200, 200, 600, 600); x.restore();
  for (let i = 0; i < 240; i++) { if (i % 4 && w.nums === 'roman') continue; const a = i / 240 * TAU, l = i % 20 === 0 ? 13 : i % 4 === 0 ? 9 : 5; x.beginPath(); x.moveTo(...polar(a, 277)); x.lineTo(...polar(a, 277 - l)); x.lineWidth = i % 20 === 0 ? 3 : 1.1; x.strokeStyle = w.ink; x.stroke(); }
  numerals(x, w, w.ink);
  subdial(x, w, ...SUBS.time, SR, o.time || 60, o.unit || 'SEC LEFT'); subdial(x, w, ...SUBS.acc, SR, 100, 'RIGHT %'); subdial(x, w, ...SUBS.done, SR, o.done || 40, 'DONE');
  // emblem: an eye in a triangle of the Directorate
  x.save(); x.translate(500, 352); x.strokeStyle = w.ink; x.fillStyle = w.ink; x.lineWidth = 2.6; x.beginPath(); x.moveTo(0, -23); x.lineTo(24, 18); x.lineTo(-24, 18); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(-12, 6); x.quadraticCurveTo(0, -6, 12, 6); x.quadraticCurveTo(0, 16, -12, 6); x.lineWidth = 1.8; x.stroke(); x.beginPath(); x.arc(0, 5, 3.2, 0, TAU); x.fill(); x.restore();
  txt(x, 'DIRECTORATE', 500, 722, '700 17px "Helvetica Neue",Arial,sans-serif', w.ink); txt(x, 'Precision Instruments Division', 500, 740, '500 10.5px "Helvetica Neue",Arial,sans-serif', w.ink);
  // serial number, engraved along the lower case
  const sn = `No. ${NUM} · ${pad2(WATCHES.indexOf(w) + 1)}`; for (let i = 0; i < sn.length; i++) { const a = Math.PI * 1.245 - i * .03; txt(x, sn[i], ...polar(a, 329.5), '600 12px "Helvetica Neue",Arial,sans-serif', w.metal === 'black' ? '#a5a5a0' : '#1b1a18', a + Math.PI); }
}
function paintGlow(c, w, px) { c.width = c.height = px; const x = c.getContext('2d'); x.scale(px / 1000, px / 1000); numerals(x, w, '#a9f5b4', true); }
function paintGlass(c, px) {
  c.width = c.height = px; const x = c.getContext('2d'); x.scale(px / 1000, px / 1000); x.beginPath(); x.arc(500, 500, 281, 0, TAU); x.clip();
  const e = x.createRadialGradient(500, 500, 232, 500, 500, 282); e.addColorStop(0, '#ffffff00'); e.addColorStop(.75, '#ffffff12'); e.addColorStop(1, '#ffffff3d'); x.fillStyle = e; x.fillRect(200, 200, 600, 600);
  x.save(); x.translate(500, 500); x.rotate(-.62); const g = x.createLinearGradient(0, -270, 0, -90); g.addColorStop(0, '#fff4dc73'); g.addColorStop(.55, '#fff4dc1c'); g.addColorStop(1, '#fff4dc00'); x.beginPath(); x.ellipse(0, -128, 206, 136, 0, 0, TAU); x.ellipse(0, -62, 240, 150, 0, 0, TAU, true); x.fillStyle = g; x.fill('evenodd'); x.restore();
}
/* a band that follows any curve */
function band(x, w, P, W, end) {
  const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60, u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; pts.push([0, 1].map(q => b.reduce((s, v, j) => s + v * P[j][q], 0))); }
  const path = off => { x.beginPath(); pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; x.lineTo(p[0] + nx * off, p[1] + ny * off); }); };
  const at = (t, off = 0) => { const i = Math.round(t * 60), a = pts[Math.max(0, i - 1)], b = pts[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { x: pts[i][0] - d[1] * off, y: pts[i][1] + d[0] * off, a: Math.atan2(d[1], d[0]) }; };
  x.save(); x.lineJoin = 'round'; x.lineCap = end === 'tip' ? 'round' : 'butt'; const stroke = (s, lw, off = 0) => { path(off); x.lineWidth = lw; x.strokeStyle = s; x.stroke(); };
  if (w.strap === 'links') {
    const m = METAL.steel; stroke('#2f2e2c', W); stroke('#8f8e8a', W * .95); stroke('#5d5c58', W * .47); stroke('#a9a8a3', W * .41); stroke('#e9e8e4', W * .05, -W * .34); stroke('#f4f3ef', W * .06, -W * .06); stroke('#6b6a66', W * .08, W * .4); const n = Math.round(Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]) / (W * .24)); x.lineCap = 'butt'; for (let i = 1; i < n; i++) { const q = at(i / n); x.save(); x.translate(q.x, q.y); x.rotate(q.a); x.fillStyle = '#0009'; x.fillRect(-W * .012, -W * .48, W * .024, W * .96); x.fillStyle = '#fff4'; x.fillRect(W * .014, -W * .47, W * .012, W * .94); x.restore(); }
  } else {
    stroke('#0b0706', W); stroke(w.c, W * .95); stroke('#ffffff0d', W * .62); stroke('#ffffff10', W * .34); stroke('#ffffff14', W * .05, -W * .4); stroke('#00000040', W * .08, W * .4);
    if (w.strap === 'rubber') for (const o of [-.22, 0, .22]) { stroke('#000000a0', W * .05, W * o); stroke('#ffffff12', W * .014, W * (o + .035)); }
    else { const q = rnd32(31); for (let i = 0; i < 150; i++) { const p = at(q(), (q() - .5) * W * .88), a = q() * TAU, l = W * (.02 + q() * .09); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x + Math.cos(a) * l, p.y + Math.sin(a) * l); x.lineWidth = W * .008; x.strokeStyle = q() < .5 ? '#ffffff17' : '#0000003a'; x.stroke(); }
      x.setLineDash([W * .055, W * .042]); x.lineCap = 'butt'; for (const s of [-1, 1]) { stroke('#0006', W * .03, s * W * .405 + W * .008); stroke(w.st, W * .022, s * W * .405); } x.setLineDash([]); }
    if (end === 'tip') for (let i = 0; i < 5; i++) { const p = at(.5 + i * .1); x.beginPath(); x.ellipse(p.x, p.y, W * .045, W * .034, p.a, 0, TAU); x.fillStyle = '#050403'; x.fill(); x.lineWidth = W * .01; x.strokeStyle = '#ffffff22'; x.stroke(); }
  }
  if (end === 'buckle') { const p = at(1), m = METAL[w.metal]; x.save(); x.translate(p.x, p.y); x.rotate(p.a); const g = x.createLinearGradient(0, -W * .6, 0, W * .6); [0, .2, .5, .8, 1].forEach((t, i) => g.addColorStop(t, m[[1, 0, 2, 5, 4][i]])); x.strokeStyle = g; x.lineWidth = W * .1; x.lineJoin = 'round'; x.strokeRect(-W * .06, -W * .57, W * .4, W * 1.14); x.lineWidth = W * .07; x.beginPath(); x.moveTo(-W * .04, 0); x.lineTo(W * .4, 0); x.stroke(); x.restore(); }
  x.restore(); return at;
}
const HANDS = {
  sword: (l, b) => `M-4 40L-6 ${-l * .3}L-${b} ${-l * .74}L0 ${-l}L${b} ${-l * .74}L6 ${-l * .3}L4 40z`, block: (l, b) => `M-5 40L-5 ${-l * .34}L-${b} ${-l * .36}L-${b} ${-l * .86}L0 ${-l}L${b} ${-l * .86}L${b} ${-l * .36}L5 ${-l * .34}L5 40z`,
  baton: (l, b) => `M-${b * .62} 40L-${b * .62} ${-l + 5}L0 ${-l}L${b * .62} ${-l + 5}L${b * .62} 40z`, leaf: (l, b) => `M0 40Q-3 0 -3 ${-l * .2}Q-${b * .9} ${-l * .5} 0 ${-l}Q${b * .9} ${-l * .5} 3 ${-l * .2}Q3 0 0 40z`, open: (l, b) => `M-4 40L-6 ${-l * .2}L-${b} ${-l * .74}L0 ${-l}L${b} ${-l * .74}L6 ${-l * .2}L4 40z`,
};
const svgHand = (cls, body, shadow = 7) => `<svg class="hd ${cls}" viewBox="0 0 1000 1000" aria-hidden="true"><g transform="translate(500 500)">${shadow ? `<g transform="translate(${shadow * .5} ${shadow})" opacity=".45" style="--f:#000">${body.replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#000"')}</g>` : ''}${body}</g></svg>`;
function handsHTML(w) {
  const met = w.metal === 'black' ? ['#77776f', '#3b3b38'] : w.metal === 'gold' ? ['#c69a4c', '#7e5a20'] : ['#e9e8e3', '#8a8983'], mk = (l, b) => { const d = HANDS[w.hand](l, b), a = HANDS[w.hand](l * .93, b * .6); return `<path d="${d}" fill="${w.hand === 'open' ? 'none' : met[0]}" stroke="${w.hand === 'open' ? met[0] : met[1]}" stroke-width="${w.hand === 'open' ? 5 : 1.6}"/>${w.lume && w.hand !== 'open' ? `<path d="${a}" transform="translate(0 ${-l * .03})" fill="${w.lume}" clip-path="inset(0 0 45% 0)"/>` : ''}`; };
  const si = w.subInk || w.ink, sub = k => svgHand('sb ' + k, `<g transform="translate(0 0)"><path d="M-2.6 14L-1.4 -52L1.400 -52L2.600 14z" fill="${k === 'acc' ? si : si}"/><circle r="6" fill="${si}"/></g>`, 3);
  return `${w.dial === 'skel' ? '<i class="bal"></i>' : ''}${sub('time')}${sub('acc')}${sub('done')}${svgHand('hr', mk(148, 15))}${svgHand('mi', mk(226, 12))}${svgHand('se', `<path d="M-3.400 74L-1.500 -268L1.500 -268L3.400 74z" fill="${w.sec}"/><circle cy="58" r="10" fill="${w.sec}"/><circle r="13" fill="${w.sec}"/><circle r="5" fill="#d9d8d2"/>`, 9)}`;
}
/* one watch head as an element. .set() moves the counters, .go() starts the red hand, .stop() freezes it */
function watchEl(w, { px = 720, done, time, unit, live = true, pushers = false } = {}) {
  const el = document.createElement('div'); el.className = 'wt'; el.dataset.w = w.id; el.style.setProperty('--sx', '0deg');
  el.innerHTML = `${pushers ? '<button class="pu a" type="button" tabindex="-1" aria-hidden="true"></button><button class="pu z" type="button" tabindex="-1" aria-label="Reset and go again"></button>' : '<i class="pu a"></i><i class="pu z"></i>'}<canvas class="wh"></canvas><canvas class="wg"></canvas><div class="hs">${handsHTML(w)}</div><canvas class="gl"></canvas>`;
  el.style.setProperty('--m1', METAL[w.metal][0]); el.style.setProperty('--m2', METAL[w.metal][1]); el.style.setProperty('--m3', METAL[w.metal][3]);
  const wh = $('.wh', el), rot = (s, d) => { const h = $(s, el); if (h) h.style.transform = `rotate(${d.toFixed(2)}deg)`; }; paintHead(wh, w, px, { done, time, unit }); paintGlass($('.gl', el), Math.min(px, 600));
  const clock = () => { const n = new Date(), mi = n.getMinutes() + n.getSeconds() / 60; rot('.hr', (n.getHours() % 12 + mi / 60) * 30); rot('.mi', mi * 6); }; clock();
  if (live) { const t = setInterval(() => el.isConnected ? clock() : clearInterval(t), 10000); }
  el.style.setProperty('--b', w.beat * 60);
  return Object.assign(el, {
    w, clock,
    real() { const n = new Date(); $('.se', el).style.animation = CALM() ? 'none' : `sec 60s steps(${w.beat * 60}) -${n.getSeconds() + n.getMilliseconds() / 1000}s infinite`; if (CALM()) rot('.se', n.getSeconds() * 6); },
    go(from = 0) { $('.se', el).style.transform = ''; $('.se', el).style.animation = CALM() ? 'none' : `sec 60s steps(${w.beat * 60}) -${from}s infinite`; el.calm = CALM(); }, stop() { const h = $('.se', el), m = new DOMMatrix(getComputedStyle(h).transform); h.style.animation = 'none'; h.style.transform = `rotate(${(Math.atan2(m.b, m.a) * 180 / Math.PI).toFixed(1)}deg)`; }, held(s) { $('.se', el).style.animation = 'none'; rot('.se', s % 60 * 6); },
    set(k, q) { const h = $('.sb.' + k, el); h.style.transform = `rotate(${(q * 360).toFixed(1)}deg)`; },
    glow(on) { const g = $('.wg', el); if (on && !g.dataset.ok) { paintGlow(g, w, Math.min(px, 600)); g.dataset.ok = 1; } el.classList.toggle('lum', on); },
    push(k = 'a') { const p = $('.pu.' + k, el); p.classList.add('dn'); setTimeout(() => p.classList.remove('dn'), 150); },
  });
}
/* the straight strap behind the watch in use */
function strapCanvas(w, px) { const c = document.createElement('canvas'); c.className = 'ws'; c.width = px * .36; c.height = px * 1.5; const x = c.getContext('2d'), k = px / 1000; x.scale(k, k); band(x, w, [[180, 440], [180, 300], [180, 150], [180, -20]], 290, ''); band(x, w, [[180, 1060], [180, 1200], [180, 1350], [180, 1520]], 290, ''); return c; }
/* the watch as it lies on the desk: strap open, tag on the buckle */
function deskWatch(host, w) {
  const W = 470, H = 720, S = 372, cx = 235, cy = 330, q = 2, c = document.createElement('canvas'); c.className = 'dw'; c.width = W * q; c.height = H * q; const x = c.getContext('2d'); x.scale(q, q);
  const B = S * .29, up = [[cx, cy - S * .33], [cx + 2, cy - S * .56], [cx + 34, cy - S * .7], [cx + 74, cy - S * .74]], dn = [[cx, cy + S * .33], [cx - 2, cy + S * .55], [cx - 30, cy + S * .78], [cx - 96, cy + S * .87]];
  const draw = y => { band(y, w, up, B, w.strap === 'links' ? '' : 'buckle'); band(y, w, dn, B, w.strap === 'links' ? '' : 'tip'); };
  x.save(); x.shadowColor = '#000d'; x.shadowBlur = 26 * q; x.shadowOffsetX = 9 * q; x.shadowOffsetY = 15 * q; const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const tx = t.getContext('2d'); tx.scale(q, q); draw(tx); tx.beginPath(); tx.arc(cx, cy, S * .335, 0, TAU); tx.fill(); x.drawImage(t, 0, 0, W, H); x.restore();
  // equipment tag, wired to the buckle
  const bx = cx + 74 + B * .3, by = cy - S * .74; x.beginPath(); x.moveTo(bx, by + B * .3); x.quadraticCurveTo(bx + 34, by + 34, bx + 22, by + 72); x.lineWidth = 1.6; x.strokeStyle = '#b9b6ab'; x.stroke();
  x.save(); x.translate(bx + 22, by + 66); x.rotate(.16); x.shadowColor = '#000c'; x.shadowBlur = 9 * q; x.shadowOffsetY = 4 * q; const g = x.createLinearGradient(-30, 0, 30, 90); g.addColorStop(0, '#dad7cc'); g.addColorStop(.5, '#a5a298'); g.addColorStop(1, '#c6c3b8'); x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(-31, 0, 62, 86, 8) : x.rect(-31, 0, 62, 86); x.fill(); x.shadowColor = 'transparent'; x.beginPath(); x.arc(0, 11, 4.2, 0, TAU); x.fillStyle = '#2a251c'; x.fill(); txt(x, 'DCI', 0, 30, '700 13px "Helvetica Neue",Arial', '#2b2a26'); txt(x, NUM, 0, 47, '600 12px Menlo,monospace', '#2b2a26'); txt(x, 'RETURN TO', 0, 63, '600 7px "Helvetica Neue",Arial', '#2b2a26'); txt(x, 'STORES', 0, 73, '600 7px "Helvetica Neue",Arial', '#2b2a26'); x.restore();
  host.append(c); const el = watchEl(w, { px: 760, live: true }); el.style.cssText += `;left:${cx - S / 2}px;top:${cy - S / 2}px;width:${S}px;height:${S}px`; host.append(el); el.real(); return el;
}

/* ════════════ IN USE ════════════ */
const WKEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', '⌫', '='];
function machine(stage, opts, inp) {
  const w = myWatch(), m = document.createElement('div'), p = SESSION && C().prog, left = p ? Math.max(1, p.steps.slice(p.i).reduce((a, s) => a + (s.min || 3), 0)) : 0; m.className = 'mach';
  const wt = watchEl(w, { px: 860, done: opts.seconds ? 60 : opts.count, time: opts.seconds || (left ? 30 : 60), unit: opts.seconds ? 'SEC LEFT' : left ? 'MIN LEFT' : 'SECONDS', pushers: true }); m.append(strapCanvas(w, 860), wt);
  wt.m0 = left; wt.sec = -1; wt.real(); wt.set('acc', .72); wt.set('done', .35); wt.set('time', .6);
  const k = document.createElement('div'); k.className = 'wkeys'; k.innerHTML = WKEYS.map(x => `<button type="button" tabindex="-1" data-k="${x}" aria-label="${{ '⌫': 'Delete', '=': 'Enter' }[x] || x}">${x === '=' ? 'Enter' : x}</button>`).join(''); wireKeys(k, inp);
  stage.append(m, k); return wt;
}
const inUse = () => $('.mach .wt', F);
/* top pusher: everything to zero, the red hand to twelve, and away */
function watchStart(opts) { const e = inUse(); if (!e) return; e.push('a'); sfx('push'); ['acc', 'done', 'time'].forEach(k => e.set(k, 0)); e.held(0); e.t1 = setTimeout(() => { if (e.isConnected && !e.over) { e.t0 = e.t0 || Date.now(); e.go(((opts.seconds ? -opts.seconds : 0) % 60 + 60) % 60 + (Date.now() - e.t0) / 1000); } }, CALM() ? 0 : 130); e.t0 = Date.now(); }
function watchTime(opts, ms) {
  const e = inUse(); if (!e || !e.t0 || e.over) return; const s = Math.floor(ms / 1000); if (s === e.sec || s < 0) return; e.sec = s; const left = opts.seconds ? opts.seconds - s : 99;
  e.set('time', opts.seconds ? left / opts.seconds : e.m0 ? Math.max(0, e.m0 - s / 60) / 30 : s % 60 / 60); if (e.calm) e.held(s - (opts.seconds || 0)); sfx(left <= 10 ? 'tock' : 'wtick', e.w.tick);
}
function watchAns(st, opts, right) {
  const e = inUse(), r = st.res; if (!e) return; const c = r.filter(x => x.ok).length, max = opts.seconds ? 60 : opts.count; e.set('acc', c / r.length); e.set('done', r.length / max); if (!right && navigator.vibrate) navigator.vibrate([45, 70, 45]);
}
/* picks the watch up off the desk: it lifts, turns upright and comes to rest above the sum */
let LIFT = null;
function takeWatch(go) {
  const d = $('#o-watch .wt', V); if (!d || CALM()) return go(); const b = d.getBoundingClientRect(), cam = new DOMMatrix(getComputedStyle($('.cam', V)).transform).a; LIFT = { x: b.left + b.width / 2, y: b.top + b.height / 2, w: d.offsetWidth * cam, r: small() ? 11 : 13 }; go();
}
function watchLift(l) {
  const m = $('.mach', F), home = $('.home', V), o = $('#o-watch', V); if (!m || !home) return 0; m.style.animation = 'none'; const b = m.getBoundingClientRect(), k = l.w / b.width, x = l.x - b.left - b.width / 2, y = l.y - b.top - b.height / 2, D = 760; F.classList.add('lift'); home.classList.add('far'); o.style.visibility = 'hidden'; sfx('paper');
  m.animate([{ transform: `translate(${x}px,${y}px) rotate(${l.r}deg) scale(${k})`, easing: 'cubic-bezier(.3,0,.3,1)' }, { offset: .26, transform: `translate(${x}px,${y - 16}px) rotate(${l.r * .8}deg) scale(${k * 1.07})`, easing: 'cubic-bezier(.5,0,.15,1)' }, { transform: 'none' }], { duration: D });
  $('.ws', m).animate([{ opacity: 0 }, { offset: .5, opacity: 0 }, { opacity: 1 }], { duration: D }); setTimeout(() => { F.classList.remove('lift'); home.classList.remove('far'); o.style.visibility = ''; }, D); return D + 60;
}
/* ════════════ THE ROLL ════════════ */
function rollView() {
  const n = watchDays(), cur = myWatch(), have = owned().length;
  const el = layer(`<div class="wroll"><h2>Watch roll</h2><p>${have === 1 ? 'One issued so far.' : `${have} of ${WATCHES.length} issued.`} Pick the one you want to wear.</p><div class="wgrid">${WATCHES.map(w => { const ok = w.d <= n; return `<button class="wslot${ok ? '' : ' no'}${w === cur ? ' on' : ''}" data-w="${w.id}" ${ok ? '' : 'disabled'} aria-label="${ok ? esc(w.n) : 'Locked until day ' + w.d}"><span class="hold"></span><b>${ok ? esc(w.n) : 'Day ' + w.d}</b><small>${ok ? (w === cur ? 'Wearing it' : esc(w.s)) : w.d - n + (w.d - n === 1 ? ' day' : ' days') + ' to go'}</small></button>`; }).join('')}</div></div>`, { cls: 'scroll' });
  $$('.wslot', el).forEach(b => { const w = WATCHES.find(x => x.id === b.dataset.w), h = $('.hold', b), e = watchEl(w, { px: 420, live: false }); h.append(strapCanvas(w, 420), e); if (w === cur) e.real(); b.onclick = () => { ST().watch = w.id; save(); e.push('a'); sfx('push'); setTimeout(() => el.isConnected && rollView(), CALM() ? 0 : 170); }; });
}
function drawRoll(c) {
  c.width = 380; c.height = 300; const x = c.getContext('2d'); x.scale(2, 2); x.shadowColor = '#000c'; x.shadowBlur = 24; x.shadowOffsetY = 16; x.shadowOffsetX = 8; const g = x.createLinearGradient(0, 28, 0, 122); [['#2a180e', 0], ['#6b452c', .25], ['#54331f', .5], ['#2b190f', 1]].forEach(([a, b]) => g.addColorStop(b, a)); x.fillStyle = g; x.beginPath(); x.roundRect(12, 28, 160, 92, 26); x.fill(); x.shadowColor = 'transparent';
  x.setLineDash([5, 4]); x.strokeStyle = '#d3bd8b88'; x.lineWidth = 1.4; for (const y of [37, 111]) { x.beginPath(); x.moveTo(36, y); x.lineTo(150, y); x.stroke(); } x.setLineDash([]); for (const p of [58, 118]) { x.fillStyle = '#1d110a'; x.fillRect(p, 25, 13, 98); x.fillStyle = '#ffffff14'; x.fillRect(p + 1, 27, 2, 94); x.strokeStyle = '#b8b5aa'; x.lineWidth = 2.6; x.strokeRect(p - 3, 62, 19, 17); }
}
