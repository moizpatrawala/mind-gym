'use strict';
/* Mind Gym — app logic. State lives in localStorage under KEY. */
const KEY = 'mindgym_v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = n => Number(n).toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dkey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const L = id => LESSONS.find(l => l.id === id);

const DEF = () => ({
  v: 1, created: dkey(), days: {}, lessons: {}, mem: {}, sprints: [],
  palace: ['Front door', 'Shoe rack', 'Sofa', 'TV', 'Dining table', 'Kitchen sink', 'Fridge', 'Bathroom mirror', 'Bed', 'Wardrobe'],
  books: { smm: { page: 27, read: [] }, mwe: { page: 10, read: [] } },
});
let S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v) return Object.assign(DEF(), s); } catch (e) {} return DEF(); })();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

/* ════════════ MATH GENERATORS ════════════ */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MCODE = [6, 2, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
const pad2 = n => String(n).padStart(2, '0');

const sig = (x, s) => { const p = 10 ** Math.max(0, String(Math.round(x)).length - s); return Math.round(x / p) * p; };
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/* Every maths question comes in three levels. Level 1 teaches, 2 is the real thing, 3 stretches.
   You move up when you are both accurate and quick, see track(). */
const GEN = {
  badd(l) { const a = l === 1 ? R(12, 59) : l === 2 ? R(12, 89) : R(123, 899), b = l === 1 ? R(11, 49) : l === 2 ? R(12, 89) : R(23, 99); return { q: `${a} + ${b}`, a: a + b }; },
  bsub(l) { const x = l < 3 ? R(41, 99) : R(123, 899), y = l === 1 ? R(12, Math.min(49, x - 11)) : l === 2 ? R(12, x - 11) : R(23, 99); return { q: `${x} − ${y}`, a: x - y }; },
  bmul(l) { const a = l === 1 ? R(3, 9) : l === 2 ? R(3, 12) : R(6, 19), b = l === 1 ? R(12, 49) : l === 2 ? R(12, 99) : R(23, 99); return { q: `${a} × ${b}`, a: a * b }; },
  bdiv(l) { const d = l < 3 ? R(3, 9) : R(6, 12), r = l === 1 ? R(12, 29) : l === 2 ? R(12, 49) : R(31, 99); return { q: `${d * r} ÷ ${d}`, a: r }; },
  pct(l) { const p = pick(l === 1 ? [5, 10, 15, 20, 25, 50] : l === 2 ? [5, 10, 15, 20, 25, 30, 50] : [15, 30, 35, 40, 45, 60, 65, 70, 75, 80, 90]), n = (l < 3 ? R(2, 60) : R(6, 99)) * 20; return { q: `${p}% of ${n}`, a: Math.round(p * n / 100) }; },
  mul11(l) { const n = l < 3 ? R(12, 99) : R(112, 989); return { q: `${n} × 11`, a: n * 11 }; },
  sq5(l) { const d = l < 3 ? R(1, 9) : R(10, 19), n = d * 10 + 5; return { q: `${n}²`, a: n * n }; },
  sum10(l) { const d = l < 3 ? R(1, 9) : R(10, 19), u = R(1, 9), x = d * 10 + u, y = d * 10 + 10 - u; return { q: `${x} × ${y}`, a: x * y }; },
  add(l) { const x = l === 1 ? R(120, 499) : l === 2 ? R(120, 989) : R(1200, 9899), y = l === 1 ? R(120, 499) : l === 2 ? R(120, 989) : R(340, 989); return { q: `${x} + ${y}`, a: x + y }; },
  sub(l) {
    if (l < 3 && Math.random() < .35) { let y; do { y = R(101, 989); } while (y % 10 === 0); return { q: `1000 − ${y}`, a: 1000 - y }; }
    const y = l === 1 ? R(150, 490) : R(150, 890), x = l === 1 ? R(y + 100, 999) : l === 2 ? R(y + 100, 1999) : R(2000, 9899); return { q: `${x} − ${y}`, a: x - y };
  },
  mul21(l) { const x = l === 1 || (l === 2 && Math.random() < .4) ? R(13, 99) : R(112, 899), y = l < 3 ? R(3, 9) : R(6, 9); return { q: `${x} × ${y}`, a: x * y }; },
  sq2(l) { let n; do { n = l === 1 ? R(13, 59) : l === 2 ? R(13, 99) : R(41, 99); } while (n % 10 === 0); return { q: `${n}²`, a: n * n }; },
  mul22(l) { const x = l === 1 ? R(12, 59) : l === 2 ? R(12, 89) : R(36, 98), y = l === 1 ? R(1, 4) * 10 + pick([1, 2, 3, 8, 9]) : l === 2 ? R(12, 89) : R(36, 98), z = Math.random() < .5; return { q: z ? `${x} × ${y}` : `${y} × ${x}`, a: x * y }; },
  close(l) {
    const t = Math.random(), m = l === 1 ? 9 : 12;
    if (l === 3 && t < .4) { const x = 100 + R(1, 12), y = 100 + R(1, 9); return { q: `${x} × ${y}`, a: x * y }; }
    if (t < .65) { const x = 100 - R(1, m), y = 100 - R(1, m); return { q: `${x} × ${y}`, a: x * y }; }
    const base = pick([20, 30, 40, 50, 60, 70]), x = base + R(1, l === 1 ? 4 : 6), y = base + R(1, l === 1 ? 4 : 6); return { q: `${x} × ${y}`, a: x * y };
  },
  div1(l) {
    if (Math.random() < .25) { const q = R(21, 399); return { q: `${fmt(q * 5)} ÷ 5`, a: q }; }
    const d = l < 3 ? R(3, 9) : pick([6, 7, 8, 9, 11, 12]), q = l === 1 ? R(42, 299) : R(112, 999); return { q: `${fmt(q * d)} ÷ ${d}`, a: q };
  },
  divis(l) {
    const k = pick([3, 4, 6, 8, 9, 11]), yes = Math.random() < .5; let n;
    do { n = l === 1 ? R(1000, 9999) : l === 2 ? R(1000, 99999) : R(100000, 999999); } while ((n % k === 0) !== yes);
    return { q: `${fmt(n)} ÷ ${k}?`, a: yes ? 'yes' : 'no', kind: 'yn', small: true };
  },
  est(l) { const x = l < 3 ? R(120, 980) : R(1200, 9800), y = l === 1 ? R(21, 59) : l === 2 ? R(21, 89) : R(210, 890); return { q: `≈ ${x} × ${y}`, a: x * y, tol: .05, kind: 'est', small: l === 3 }; },
  dow(l) { const y = l === 1 ? R(2020, 2029) : l === 2 ? R(1980, 2049) : R(1900, 2099), m = R(0, 11), d = R(1, new Date(y, m + 1, 0).getDate()); return { q: `${d} ${MONTHS[m].slice(0, 3)} ${y}`, a: new Date(y, m, d).getDay(), kind: 'dow', small: true }; },
  life(l) {
    const t = R(0, 4), hard = l === 3;
    if (t === 0) { const p = pick(hard ? [5, 15, 20, 25, 30] : [10, 15, 20]), bill = R(6, hard ? 150 : 60) * 20; return { q: `${p}% tip on ₹${fmt(bill)}`, a: Math.round(bill * p / 100), small: true }; }
    if (t === 1) { const c = pick(hard ? [20, 25, 30, 40, 60, 70] : [10, 20, 25, 30, 40, 50]), p = hard ? R(16, 180) * 20 : R(5, 60) * 100; return { q: `₹${fmt(p)}, ${c}% off`, a: Math.round(p * (100 - c) / 100), small: true }; }
    if (t === 2) { const k = R(3, hard ? 9 : 6), per = R(15, 120) * 10; return { q: `₹${fmt(per * k)} split ${k} ways`, a: per, small: true }; }
    if (t === 3) { const x = (hard ? R(41, 199) : R(2, 40)) * 50; return { q: `₹${fmt(x)} + 18% GST`, a: Math.round(x * 118 / 100), small: true }; }
    const a = R(120, 890), b = R(120, 890), pay = a + b < 1000 ? 1000 : 2000; return { q: `Pay ₹${fmt(pay)} for ₹${a} + ₹${b}. Change?`, a: pay - a - b, small: true };
  },
  leap(l) { const m = l === 1 ? 9 : l === 2 ? 15 : 40, s = [R(1, m), R(1, m)]; while (s.length < 10) s.push(s[s.length - 1] + s[s.length - 2]); return { q: s.join(', '), a: s[6] * 11, tiny: true }; },
  miss(l) {
    const n = l === 1 ? R(1000, 9999) : l === 2 ? R(10000, 999999) : R(1000000, 99999999), m = +shuffle(String(n).split('')).join(''), x = Math.abs(n - m); if (!x) return GEN.miss(l);
    const ds = String(x).split('').map(Number), nz = ds.map((v, i) => [v, i]).filter(([v]) => v > 0), [mv, mi] = pick(nz), rest = ds.filter((_, i) => i !== mi);
    return { q: `They read out: ${shuffle(rest).join(' · ')}`, a: mv, small: true };
  },
  r70(l) {
    if (Math.random() < .6) { const r = pick(l === 1 ? [2, 5, 7, 10, 14] : [2, 2.5, 3.5, 4, 5, 6, 7, 8, 10, 12, 14]); return { q: `At ${r}% a year, years to double?`, a: 70 / r, kind: 'est', tol: .04, small: true }; }
    const y = pick([5, 7, 10, 14, 20, 35]); return { q: `Double in ${y} years — % a year?`, a: 70 / y, kind: 'est', tol: .04, small: true };
  },
  frac(l) {
    const E = [[1, 8], [3, 8], [5, 8], [7, 8]], N = [[1, 9], [2, 9], [4, 9], [5, 9], [7, 9], [8, 9]], T = [[1, 3], [2, 3], [3, 4], [1, 6], [5, 6]], V = [[1, 11], [2, 11], [3, 11], [5, 11], [7, 11]], Z = [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]], X = [[1, 12], [5, 12], [7, 12], [3, 16]];
    const [a, b] = pick(pick(l === 1 ? [E, N, T] : l === 2 ? [E, N, T, V, Z] : [E, V, Z, Z, X])); return { q: `${a}/${b}`, a: a / b, kind: 'dec', tol: .0011 };
  },
  div2(l) { const d = l === 1 ? R(12, 25) : l === 2 ? R(12, 49) : R(23, 79), q = R(21, 99); return { q: `${fmt(d * q)} ÷ ${d}`, a: q }; },
  sqrt(l) { let n; do { n = l === 1 ? R(10, 99) : l === 2 ? R(10, 199) : R(100, 899); } while (Number.isInteger(Math.sqrt(n))); const r = Math.floor(Math.sqrt(n)); return { q: `√${n}`, a: Math.sqrt(n), alt: (r + n / r) / 2, kind: 'abs', tol: .05 }; },
  sq3(l) { const base = R(1, 9) * 100, m = l === 1 ? 9 : l === 2 ? 15 : 25; let d = R(1, m) * (Math.random() < .5 ? -1 : 1); if (base === 100) d = Math.abs(d); const n = base + d; return { q: `${n}²`, a: n * n }; },
  cube(l) { const n = l === 1 ? R(11, 49) : R(11, 99); return { q: `∛ ${usf(n ** 3)}`, a: n }; },
  chg(l) { let a, p, up; do { a = (l === 1 ? R(1, 10) * 5 : R(2, l === 2 ? 40 : 95)) * 20; p = l === 1 ? pick([10, 20, 30, 50]) : R(1, l === 2 ? 12 : 19) * 5; up = Math.random() < .6; } while (p >= 100 && !up); const b = a + (up ? 1 : -1) * Math.round(a * p / 100); return { q: `₹${fmt(a)} → ₹${fmt(b)}. ${up ? 'Up' : 'Down'} what %?`, a: p, small: true }; },
  succ(l) { const s = l < 3 ? 100 : pick([200, 300, 400, 500, 800]), p = R(1, 5) * 10, r = R(1, 5) * 10, u = l === 1 ? 1 : Math.random() < .6 ? 1 : 0, v = u && Math.random() < (l === 1 ? .5 : .25) ? 1 : 0; return { q: `₹${s} ${u ? 'up' : 'down'} ${p}%, then ${v ? 'up' : 'down'} ${r}%. Now?`, a: Math.round(s * (100 + (u ? p : -p)) * (100 + (v ? r : -r)) / 10000), small: true }; },
  wavg(l) { const [n, m] = pick(l === 1 ? [[1, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4]] : [[1, 3], [2, 3], [3, 2], [1, 4], [4, 1], [3, 7], [7, 3], [2, 8], [1, 5], [5, 1]]), g = (n + m) * R(1, l === 1 ? 4 : 6), a = R(4, l === 3 ? 30 : 12) * 5, up = Math.random() < .7 || a - g < 5, b = up ? a + g : a - g; return { q: `${n} at ${a}, ${m} at ${b}. Average?`, a: a + (b - a) * m / (n + m), small: true }; },
  k1089() { let n; do { n = R(201, 987); } while (Math.abs(Math.floor(n / 100) - n % 10) < 2); return { q: `Start with ${n}`, a: 1089, small: true }; },
  fact() {
    const t = R(0, 2);
    if (t === 0) { const a = R(11, 89), b = R(2, 9); return { q: `${a} + ${b}`, a: a + b, g: 'badd', fact: true }; }
    if (t === 1) { const x = R(21, 99), y = R(2, 9); return { q: `${x} − ${y}`, a: x - y, g: 'bsub', fact: true }; }
    const a = R(2, 9), b = R(2, 9); return { q: `${a} × ${b}`, a: a * b, g: 'bmul', fact: true };
  },
  hard() { return GEN[pick(['sq2', 'mul22', 'close', 'sq3', 'div2', 'mul21', 'chg', 'wavg'])](); },
  exam() { return GEN[pick(['mul11', 'sq5', 'sum10', 'add', 'sub', 'mul21', 'sq2', 'mul22', 'close', 'div1', 'life', 'dow', 'frac', 'div2', 'sq3', 'cube', 'leap', 'chg', 'succ', 'wavg', 'est', 'sqrt'])](2); },
};
function usf(n) { return Number(n).toLocaleString('en-US'); }
/* seconds per question that count as quick, at levels 1, 2 and 3 */
const TGT = { badd: [7, 5, 7], bsub: [7, 5, 7], bmul: [10, 8, 10], bdiv: [10, 8, 11], pct: [9, 6, 9], mul11: [7, 4.5, 10], sq5: [6, 4, 8], sum10: [8, 5, 9], add: [12, 9, 12], sub: [12, 9, 13], mul21: [12, 11, 14], sq2: [16, 12, 11], mul22: [20, 20, 20], close: [13, 10, 11], div1: [15, 14, 16], divis: [11, 9, 9], est: [15, 12, 15], dow: [26, 20, 16], life: [15, 12, 13], leap: [10, 8, 9], miss: [11, 9, 9], r70: [8, 7, 6], frac: [9, 8, 7], div2: [20, 18, 21], sqrt: [18, 15, 17], sq3: [20, 17, 20], cube: [15, 12, 8], chg: [14, 13, 13], succ: [15, 14, 15], wavg: [16, 14, 14] };
const lvOf = g => (S.skill && S.skill[g] && S.skill[g].lv) || 1;
const seen = id => { const r = S.lessons[id]; return !!(r && (r.seen || r.runs)); };
const SPRINTABLE = ['badd', 'bsub', 'bmul', 'bdiv', 'pct', 'mul11', 'sq5', 'sum10', 'add', 'sub', 'mul21', 'sq2', 'mul22', 'close', 'div1'];
/* the sprint only ever asks number facts and tricks that have been taught */
GEN.sprint = () => {
  const ok = SPRINTABLE.filter(g => LESSONS.some(l => l.drill === g && seen(l.id)));
  return ok.length && Math.random() < .55 ? GEN[pick(ok)](1) : GEN.fact();
};
/* every question remembers which method solves it */
Object.keys(GEN).forEach(k => { const f = GEN[k]; GEN[k] = lv => { const l = lv || (TGT[k] ? lvOf(k) : 1), it = f(l); if (!it.g) it.g = k; if (!it.lv) it.lv = l; return it; }; });

const stepVal = a => typeof a === 'number' ? String(+a.toFixed(4)) : a;
const howHTML = st => `<ol class="howto">${st.map(x => `<li><span>${esc(x.t)}</span>${x.q !== undefined ? `<b>${esc(x.q)} → ${esc(stepVal(x.a))}</b>` : ''}</li>`).join('')}</ol>`;
const median = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
/* accuracy and speed per trick. Eight or more at one level, 85% right and inside the target time → next level. */
function track(it, ok, ms) {
  if (!it.g || it.fact) return null;
  const all = S.skill || (S.skill = {}); let k = all[it.g];
  if (!k) k = all[it.g] = { n: 1, acc: ok ? 1 : 0, ms: ok ? ms : 0, first: ok ? ms : 0 };
  else { k.n++; const r = Math.max(.12, 1 / k.n); k.acc += ((ok ? 1 : 0) - k.acc) * r; if (ok) { if (!k.first) k.first = ms; k.ms = k.ms ? k.ms * .85 + ms * .15 : ms; } }
  if (!TGT[it.g]) return null; if (!k.lv) k.lv = 1; if (it.lv !== k.lv) return null;
  k.rec = (k.rec || []).concat([[ok ? 1 : 0, ms]]).slice(-10); if (k.rec.length < 8) return null;
  const acc = k.rec.reduce((a, x) => a + x[0], 0) / k.rec.length, med = median(k.rec.filter(x => x[0]).map(x => x[1])) / 1000;
  if (acc >= .85 && med <= TGT[it.g][k.lv - 1]) { if (k.lv < 3) { k.lv++; k.rec = []; return { g: it.g, up: k.lv }; } if (!k.flu) { k.flu = dkey(); return { g: it.g, flu: true }; } }
  else if (acc < .55 && k.lv > 1) { k.lv--; k.rec = []; return { g: it.g, down: k.lv }; }
  return null;
}
const nameOf = g => { const l = LESSONS.find(x => x.track === 'math' && x.drill === g); return l ? l.title : g; };
const lvNote = ev => ev.map(e => e.flu ? `🏆 <b>${esc(nameOf(e.g))}</b>: mastered at full speed.` : e.up ? `⬆ <b>${esc(nameOf(e.g))}</b> is now level ${e.up}. Harder numbers from here.` : `<b>${esc(nameOf(e.g))}</b> goes back to level ${e.down} for a bit.`).join('<br>');
function goalNote(g) { const k = S.skill && S.skill[g]; if (!k || !TGT[g] || k.flu || !k.rec || k.rec.length < 4) return ''; const med = median(k.rec.filter(x => x[0]).map(x => x[1])) / 1000, t = TGT[g][(k.lv || 1) - 1]; return !med ? '' : med > t ? `Level ${k.lv || 1}: you take about ${med.toFixed(1)}s. Get under ${t}s with 85% right to move up.` : `Level ${k.lv || 1}: quick enough. Keep it at 85% right to move up.`; }

/* Major System word reader. Some spellings can be said two ways (tiGer / Gem, lauGH / thouGH),
   so it returns every reading, and any word whose sounds fit counts as right. */
function majorCodes(w) {
  w = w.toLowerCase().replace(/[^a-z]/g, ''); if (!w) return new Set();
  w = w.replace(/^(kn|gn|pn)/, 'n').replace(/^wr/, 'r').replace(/^ps/, 's').replace(/^x/, 'z').replace(/mb(s?)$/, 'm$1').replace(/mn$/, 'm').replace(/^wh/, 'w');
  const M = { s: '0', z: '0', t: '1', d: '1', n: '2', m: '3', r: '4', l: '5', j: '6', k: '7', q: '7', f: '8', v: '8', p: '9', b: '9' };
  let outs = [['', '']]; // [digits so far, digit just added if the previous letter was a consonant]
  const add = opts => { const nx = []; outs.forEach(([o, last]) => opts.forEach(d => nx.push([d === '' ? o : o + d, d]))); outs = nx.filter((x, i) => nx.findIndex(y => y[0] === x[0] && y[1] === x[1]) === i); };
  for (let i = 0; i < w.length; i++) {
    const r = w.slice(i), c = w[i], n = w[i + 1] || '', soft = /[eiy]/.test(n);
    if (/^(tch|sch|sh|ch)/.test(r)) { const m = r.match(/^(tch|sch|sh|ch)/)[0]; add(m === 'ch' ? ['6', '7'] : m === 'sch' ? ['07', '6'] : ['6']); i += m.length - 1; continue; }
    if (/^(tion|sion|cian|cial|tial)/.test(r)) { add(['6']); i++; continue; }
    if (/^ture/.test(r)) { add(['64', '14']); i += 3; continue; }
    if (/^dg/.test(r)) { add(['6', '17']); i++; continue; }
    if (/^th/.test(r)) { add(['1']); i++; continue; }
    if (/^ph/.test(r)) { add(['8']); i++; continue; }
    if (/^gh/.test(r)) { add(i === 0 ? ['7'] : ['', '8', '7']); i++; continue; }
    if (/^ck/.test(r)) { add(['7']); i++; continue; }
    if (/^sc[eiy]/.test(r)) { add(['0']); i++; continue; }
    if (/^cc[eiy]/.test(r)) { add(['70']); i++; continue; }
    if (/^gg/.test(r)) { add(['7']); i++; continue; }
    if (/^stle/.test(r)) { add(['05']); i += 3; continue; }
    if (/^l[kmfv]/.test(r) && /[ao]/.test(w[i - 1] || '')) { add(['', '5']); continue; }
    if (c === 'x') { add(['70']); continue; }
    if (c === 'c') { add([soft ? '0' : '7']); if (n === 'c') i++; continue; }
    if (c === 'g') { add(soft ? ['6', '7'] : ['7']); continue; }
    if (/^su[gr]/.test(r) && i === 0) { add(['6', '0']); continue; }
    if (M[c]) { add([M[c]]); if (n === c) i++; continue; }
  }
  return new Set(outs.map(x => x[0]));
}

function check(item, raw) {
  const v = String(raw).trim().toLowerCase().replace(/[,₹\s]/g, '');
  if (!v) return null;
  if (item.test) return !!item.test(v);
  if (item.kind === 'yn') { if (v[0] === 'y') return item.a === 'yes'; if (v[0] === 'n') return item.a === 'no'; return false; }
  if (item.kind === 'dow') {
    if (/^[0-7]$/.test(v)) return (+v % 7) === item.a;
    const i = DAYS.findIndex(d => d.toLowerCase().startsWith(v)); return v.length >= 2 && i === item.a;
  }
  if (item.kind === 'word') return v === item.a.toLowerCase() || (v.length > 1 && majorCodes(v).has(item.code));
  const num = Number(v); if (isNaN(num)) return false;
  if (item.kind === 'est') return Math.abs(num - item.a) / item.a <= item.tol;
  if (item.kind === 'dec') return Math.abs(num - item.a) <= item.tol;
  if (item.kind === 'abs') return Math.abs(num - item.a) <= item.tol || Math.abs(num - item.alt) <= .02;
  return Math.abs(num - item.a) < 1e-9;
}
const shown = item => item.show ? item.show : item.kind === 'dec' ? item.a.toFixed(3) : item.kind === 'abs' ? '≈ ' + item.a.toFixed(2) : item.kind === 'est' && item.a < 100 ? '≈ ' + (+item.a.toFixed(1)) : item.kind === 'dow' ? DAYS[item.a] : item.kind === 'yn' ? item.a : item.kind === 'est' ? `≈ ${fmt(item.a)}` : item.kind === 'word' ? item.a : fmt(item.a);

/* ════════════ YOUR OWN BOOKS (kept on this device only) ════════════ */
const BookStore = {
  open() { return this._db || (this._db = new Promise((res, rej) => { const r = indexedDB.open('mindgym-books', 1); r.onupgradeneeded = () => r.result.createObjectStore('pdf'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('pdf', mode), q = fn(t.objectStore('pdf')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); },
  put(id, blob) { return this.tx('readwrite', st => st.put(blob, id)); },
  get(id) { return this.tx('readonly', st => st.get(id)).catch(() => null); },
  drop(id) { return this.tx('readwrite', st => st.delete(id)); },
};
const bookURL = {};
async function loadBooks() {
  for (const id of Object.keys(BOOKS)) { const blob = await BookStore.get(id); if (bookURL[id]) URL.revokeObjectURL(bookURL[id]); bookURL[id] = blob ? URL.createObjectURL(blob) : null; }
  S.hasBook = Object.fromEntries(Object.keys(BOOKS).map(id => [id, !!bookURL[id]])); save();
}
async function addBook(id, file) {
  if (!file || !/pdf$/i.test(file.type || file.name)) { alert('Pick a PDF file.'); return; }
  try { await BookStore.put(id, file); } catch (e) { alert('This browser would not keep the file. Private windows cannot store books, so open the site in a normal window.'); return; }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  await loadBooks(); save(); if (F.hidden && !$('.boot')) route();
}
async function dropBook(id) { if (!confirm('Take your copy of this book off this device?')) return; await BookStore.drop(id); await loadBooks(); route(); }
const offsetOf = id => (S.bookOffset && S.bookOffset[id]) || 0;
const pdfSrc = (id, page) => `${bookURL[id]}#page=${Math.max(1, page + offsetOf(id))}&view=FitH`;
const chapterOf = (id, page) => { const ch = BOOKS[id].chapters.filter(c => c.p <= page).pop(); return ch ? `Ch. ${ch.n} · ${ch.t}` : ''; };
const bookPicker = (id, label) => `<label class="btn sm pickbook" style="cursor:pointer">${label}<input type="file" accept="application/pdf,.pdf" hidden data-addbook="${id}"></label>`;
const wireBookPickers = root => $$('[data-addbook]', root).forEach(i => i.onchange = () => addBook(i.dataset.addbook, i.files[0]));

const haveBooks = () => Object.keys(BOOKS).every(id => bookURL[id]);
const chapOf = (bid, p) => BOOKS[bid].chapters.filter(c => c.p <= p).pop() || BOOKS[bid].chapters[0];
const chapName = (bid, p) => { const c = chapOf(bid, p); return (/\d/.test(c.n) ? `Chapter ${c.n}, ` : '') + c.t; };
/* both books are needed before the first session */
function booksView() {
  const el = layer(`<div class="sheet"><div class="form"><h1><span>Required reading</span><span>One time only</span></h1><h2>Your two books</h2><p>The course reads through both of these a few pages at a time. Add your own PDF of each. They stay on this device and are never uploaded.</p>
    ${Object.values(BOOKS).map(b => `<div class="addb"><div><b>${esc(b.title)}</b><small>${esc(b.author)}</small></div>${bookURL[b.id] ? '<em>Added</em>' : bookPicker(b.id, 'Add PDF')}</div>`).join('')}
    <button class="cta" data-go ${haveBooks() ? '' : 'disabled'}>Start today <kbd class="kh">Enter</kbd></button></div></div>`, { cls: 'scroll' });
  $$('[data-addbook]', el).forEach(i => i.onchange = async () => { await addBook(i.dataset.addbook, i.files[0]); if (el.isConnected) booksView(); });
  const go = () => haveBooks() && runSession(); $('[data-go]', el).onclick = go; onEnter(go);
}

/* ════════════ FOCUS MODE ════════════ */
const F = $('#focus');
let fkeys = null; // current key handler
let ROOM = null; // which piece of equipment we are on, sets the look of every drill
function openFocus(accent) { F.hidden = false; F.dataset.room = ROOM || (accent === 'mem' ? 'cipher' : 'calc'); rain(false); setHeat(0); document.body.style.overflow = 'hidden'; }
let SESSION = false;
function closeFocus(pause) {
  clearInterval(F._t); fkeys = null;
  if (pause !== true && F._next) { const f = F._next; F._next = null; F.innerHTML = ''; f(); return; }
  F._next = null; SESSION = false; ROOM = null; F.hidden = true; F.innerHTML = ''; document.body.style.overflow = ''; route();
}
const doneLabel = () => SESSION ? 'Next' : 'Done';
function frame(title, sub) {
  F.innerHTML = `<header><div class="t"><b>${esc(title)}</b>${sub ? '<span> ' + esc(sub) + '</span>' : ''}</div><div class="fbar"><i style="width:0"></i></div><div class="clock"></div><button class="x" data-x><span class="kh">Esc · </span>quit</button></header>${decor()}<div class="fstage"></div><div class="ftap" hidden><button></button></div><div class="fhelp"></div>`;
  $('[data-x]', F).onclick = () => closeFocus(true);
  if (SESSION) $('[data-x]', F).innerHTML = '<span class="kh">Esc · </span>pause';
  const bar = $('.ftap', F), tb = $('button', bar); keepKeyboard(tb);
  const tap = (label, fn) => { bar.hidden = !label; tb.textContent = label || ''; tb.onclick = fn || (() => press('Enter')); };
  return { tap, stage: $('.fstage', F), bar: $('.fbar i', F), clock: $('.clock', F), help: $('.fhelp', F) };
}
document.addEventListener('keydown', e => {
  if (!F.hidden) { e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); closeFocus(true); return; } if (fkeys) fkeys(e); return; }
  if (e.target.matches('input,textarea,select')) return;
  const n = +e.key; if (n >= 1 && n <= 6 && !e.metaKey && !e.ctrlKey) location.hash = '#/' + ['today', 'learn', 'drills', 'memory', 'library', 'progress'][n - 1];
});

/* ════════════ PHONE ════════════
   Phones have no Enter or ? key, so every screen gets a tap bar at the bottom. */
const isTouch = () => matchMedia('(pointer:coarse)').matches || innerWidth <= 700;
const setTouch = () => document.documentElement.classList.toggle('touch', isTouch());
setTouch(); addEventListener('resize', setTouch);
const press = key => { if (fkeys) fkeys({ key, target: document.activeElement || document.body, preventDefault() {}, stopPropagation() {} }); };
const keepKeyboard = el => el.addEventListener('mousedown', e => e.preventDefault());
function nextBox(ins) {
  const i = ins.indexOf(document.activeElement), to = i < 0 ? ins.find(x => !x.value) : ins[i + 1];
  if (to) to.focus(); else document.activeElement && document.activeElement.blur();
}
/* keep the drill above the on-screen keyboard */
if (window.visualViewport) {
  const fit = () => { const v = visualViewport, on = document.documentElement.classList.contains('touch') && v.scale < 1.02; F.style.height = on ? v.height + 'px' : ''; F.style.top = on ? v.offsetTop + 'px' : ''; F.style.bottom = on ? 'auto' : ''; };
  visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); fit();
}
/* Phone browsers only show page 1 of a PDF inside a page, so draw the pages ourselves */
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
let pdfLib = null;
const loadPdfLib = () => pdfLib || (pdfLib = new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js'; s.crossOrigin = 'anonymous';
  s.integrity = 'sha512-q+4liFwdPC/bNdhUpZx6aXDx/h77yEQtn4I1slHydcbZK34nLaR3cAeYSJshoxIOq3mjEf7xJE8YWIUHMn+oCQ==';
  s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; res(window.pdfjsLib); };
  s.onerror = () => { pdfLib = null; s.remove(); rej(new Error('offline')); }; document.head.appendChild(s);
}));
const phoneReader = () => matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 0 && innerWidth <= 700);
let openPdf = null;
async function mountBook(frameEl, file, page, offset, onPage) {
  if (!phoneReader()) return;
  const box = document.createElement('div'); box.className = 'pages'; box.innerHTML = '<p class="pmsg">Opening your book…</p>'; frameEl.replaceWith(box);
  try {
    const lib = await loadPdfLib();
    if (!openPdf || openPdf.file !== file) { if (openPdf) openPdf.doc.destroy(); openPdf = { file, doc: await lib.getDocument({ url: file, isEvalSupported: false }).promise }; }
    const doc = openPdf.doc; if (!box.isConnected) return;
    const start = Math.min(doc.numPages, Math.max(1, page + offset)), vp = (await doc.getPage(start)).getViewport({ scale: 1 });
    let zoom = 1; box.innerHTML = '<div class="pz"><button data-z="-1" aria-label="Smaller">A−</button><button data-z="1" aria-label="Bigger">A+</button></div><div class="plist"></div>';
    const list = $('.plist', box), shells = [];
    for (let n = 1; n <= doc.numPages; n++) { const d = document.createElement('div'); d.className = 'pg'; d.dataset.n = n; d.style.aspectRatio = `${vp.width}/${vp.height}`; list.appendChild(d); shells.push(d); }
    const draw = async d => {
      if (d.dataset.z === String(zoom)) return; const z = d.dataset.z = String(zoom);
      const p = await doc.getPage(+d.dataset.n), v1 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: d.clientWidth / v1.width * Math.min(2, devicePixelRatio || 1) });
      if (d.dataset.z !== z) return; const c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
      await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; if (d.dataset.z === z) { d.style.aspectRatio = `${v1.width}/${v1.height}`; d.replaceChildren(c); }
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) draw(e.target).catch(() => {}); else if (e.target.dataset.z) { delete e.target.dataset.z; e.target.replaceChildren(); } }), { root: box, rootMargin: '900px 0px' });
    const current = () => { const y = box.scrollTop + box.clientHeight / 3; return (shells.findLast ? shells.findLast(d => d.offsetTop <= y) : shells.filter(d => d.offsetTop <= y).pop()) || shells[0]; };
    const go = (d, f) => { box.scrollTop = d.offsetTop + d.offsetHeight * (f || 0); box.scrollLeft = (list.offsetWidth - box.clientWidth) / 2; };
    go(shells[start - 1]); shells.forEach(d => io.observe(d));
    let t; box.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => onPage && box.isConnected && onPage(Math.max(1, +current().dataset.n - offset)), 150); });
    $$('[data-z]', $('.pz', box)).forEach(b => b.onclick = () => {
      const z = Math.min(2, Math.max(1, zoom + +b.dataset.z * .25)); if (z === zoom) return; const d = current(), f = Math.max(0, (box.scrollTop - d.offsetTop) / d.offsetHeight);
      zoom = z; list.style.width = z * 100 + '%'; go(d, f); shells.filter(x => x.dataset.z).forEach(x => draw(x).catch(() => {}));
    });
  } catch (err) { if (box.isConnected) box.innerHTML = `<p class="pmsg">Couldn’t open the book here. Check your internet, or open it in a new tab.<br><br><a class="btn sm" href="${file}" target="_blank" rel="noopener">Open the PDF</a></p>`; }
}

/* Question–answer drill (math, Major pegs). opts: {title, gen, count | seconds, accent, onDone} */
function runQA(opts) {
  const lf = LIFT; LIFT = null; openFocus(opts.accent);
  const ui = frame(opts.title, opts.seconds ? `${opts.seconds}s sprint` : `${opts.count} questions`);
  ui.help.innerHTML = 'Type the answer — it moves on by itself when right · <kbd>Enter</kbd> give up / next · <kbd>Esc</kbd> quit';
  const lively = !opts.exam && opts.accent !== 'mem'; let run = 0;
  const st = { ev: [], res: [], item: null, t0: Date.now(), q0: 0, wait: false, over: false };
  ui.stage.innerHTML = `${lively ? GAUGE : ''}<div class="fq"></div><input class="fin" autocomplete="off" autocorrect="off" spellcheck="false"><div class="daybtns" hidden></div><div class="ffb tall"></div>${opts.seconds || opts.exam ? '' : '<button class="toggle" data-how>Show me how <kbd>?</kbd></button>'}`;
  const q = $('.fq', ui.stage), inp = $('.fin', ui.stage), fb = $('.ffb', ui.stage), days = $('.daybtns', ui.stage), how = $('[data-how]', ui.stage);
  gear(ui.stage, opts); const paper = opts.accent === 'mem', lead = lf ? watchLift(lf) : 0; st.t0 += lead;
  if (opts.seconds) {
    const end = st.t0 + opts.seconds * 1000;
    F._t = setInterval(() => { if (Date.now() < st.t0) return; const left = Math.max(0, end - Date.now()); watchTime(opts, Date.now() - st.t0); ui.clock.textContent = Math.ceil(left / 1000) + 's'; ui.bar.style.width = (100 - left / opts.seconds / 10) + '%'; if (!left) finish(); }, 100);
  } else { F._t = setInterval(() => { ui.clock.textContent = Math.floor((Date.now() - st.t0) / 1000) + 's'; watchTime(opts, Date.now() - st.t0); }, 250); }
  function next() {
    if (!opts.seconds && st.res.length >= opts.count) return finish();
    let it, t = 0; const g = st.again && GEN[st.again] ? GEN[st.again] : opts.gen, retry = !!st.again; st.again = null; do { it = g(); } while (st.item && it.q === st.item.q && ++t < 40);
    it.retry = retry; if (how) how.hidden = !howFor(it);
    st.item = it; st.q0 = Date.now(); st.wait = false;
    q.textContent = it.q; q.className = 'fq' + (it.tiny ? ' tiny' : it.small ? ' small' : '') + (it.card ? ' ascard' + (it.card.red ? ' red' : '') : it.g === 'peg' && !it.small ? ' astag' : '') + ' in';
    if (it.card) sfx('card');
    inp.value = ''; inp.disabled = false; inp.style.display = ''; inp.placeholder = it.kind === 'yn' ? 'y / n' : it.kind === 'dow' ? 'day' : it.kind === 'word' ? 'word' : '';
    inp.inputMode = !paper && isTouch() ? 'none' : it.kind === 'yn' || it.kind === 'dow' || it.kind === 'word' ? 'text' : 'decimal';
    days.hidden = it.kind !== 'dow';
    if (it.kind === 'yn') { days.hidden = false; days.innerHTML = '<button data-d="y">Yes</button><button data-d="n">No</button>'; }
    ui.tap('Skip');
    if (it.kind === 'dow') days.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<button data-d="${d}">${DAYS[d].slice(0, 3)}</button>`).join('');
    fb.innerHTML = it.kind === 'abs' ? 'Two decimal places is plenty. <span class="kh">Press <kbd>Enter</kbd> to submit.</span>' : it.kind === 'est' ? 'Estimate — within 5% counts. <span class="kh">Press <kbd>Enter</kbd> to submit.</span>' : '';
    if (!opts.seconds) ui.bar.style.width = (st.res.length / opts.count * 100) + '%';
    ui.stage.classList.toggle('choose', it.kind === 'yn' || it.kind === 'dow'); inp.focus();
  }
  function help() {
    const x = howFor(st.item); if (!x || st.wait || st.over || opts.seconds || opts.exam) return;
    st.item.helped = true; how.hidden = true; fb.innerHTML = howHTML(x); inp.focus();
  }
  if (how) { how.onclick = help; keepKeyboard(how); }
  keepKeyboard(days);
  function answer(given) {
    const it = st.item, right = check(it, given) === true, ok = right && !it.helped, ms = Date.now() - st.q0, x = howFor(it);
    const hint = it.hint || (x ? x.filter(y => y.q !== undefined).map(y => `${y.q} → ${stepVal(y.a)}`).join(' · ') : '');
    st.res.push({ q: it.q, a: shown(it), given: right && it.helped ? 'with help' : given, ok, ms, hint, g: it.g });
    if (!opts.seconds && !opts.exam) { const e = track(it, ok, ms); if (e) st.ev.push(e); } if (opts.onAns) opts.onAns(it, ok, ms);
    if (how) how.hidden = true; watchAns(st, opts, right);
    if (!ok && !opts.seconds && !opts.exam && !it.retry && GEN[it.g]) st.again = it.g;
    run = ok ? run + 1 : 0; if (lively) setHeat(run); sfx(right ? 'right' : 'wrong', lively ? run - 1 : 2); if (!opts.exam) react(right ? 'yay' : 'oops'); if (ok && (run % 5 === 0 || it.card) && !opts.exam) sparks(q);
    if (right) { q.classList.remove('flash-ok'); void q.offsetWidth; q.classList.add('flash-ok'); fb.innerHTML = `<span class="good">✓</span>`; setTimeout(next, it.kind === 'est' || it.kind === 'yn' || it.kind === 'dow' ? 380 : 120); st.wait = 'auto'; }
    else { st.wait = true; inp.disabled = true; days.hidden = true; ui.tap('Next'); fb.innerHTML = `<span class="bad">${given ? '✗ ' : ''}${esc(shown(it))}</span>${opts.exam ? '' : x && !opts.seconds ? howHTML(x) + `<small>${st.again ? 'Next one is the same type. ' : ''}<span class="kh"><kbd>Enter</kbd> to carry on</span></small>` : hint ? `<small>${esc(hint)}</small>` : ''}`; }
  }
  inp.addEventListener('input', () => {
    if (st.wait || st.over) return; const it = st.item, v = inp.value; ui.tap(v.trim() ? 'Check' : 'Skip');
    if (it.kind === 'yn' && /^[yn]/i.test(v)) return answer(v);
    if (it.kind === 'dow' && (/^[0-7]$/.test(v.trim()) || v.trim().length >= 2)) return answer(v);
    if (it.kind !== 'est' && it.kind !== 'abs' && it.kind !== 'word' && check(it, v) === true) answer(v);
    if (it.kind === 'word' && v.trim().toLowerCase() === it.a.toLowerCase()) answer(v);
  });
  days.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b && !st.wait) answer(b.dataset.d); });
  fkeys = e => {
    if (st.over) { if (e.key === 'Enter') { e.preventDefault(); $('[data-done]', F)?.click(); } if (e.key.toLowerCase() === 'r') $('[data-again]', F)?.click(); return; }
    if (e.key === '?') { e.preventDefault(); return help(); }
    if (e.key !== 'Enter') return; e.preventDefault();
    if (st.wait === true) return next();
    if (st.wait) return;
    answer(inp.value);
  };
  function finish() {
    if (st.over) return; st.over = true; const wt = inUse(); if (wt) { wt.over = true; wt.stop(); sfx('push'); } clearInterval(F._t); ui.tap('');
    const res = st.res.filter(r => r.given !== undefined), correct = res.filter(r => r.ok).length, total = res.length;
    const acc = total ? correct / total : 0, avg = res.filter(r => r.ok).reduce((a, r) => a + r.ms, 0) / Math.max(1, correct);
    const sum = { correct, total, acc, avg, res };
    const note = [lvNote(st.ev), opts.onDone ? opts.onDone(sum) : ''].filter(Boolean).join('<br>');
    ui.bar.style.width = '100%'; ui.stage.classList.remove('calcstage'); setTimeout(() => roomEnd(acc >= .9), 0);
    const misses = res.filter(r => !r.ok); logRes(opts.title, { ok: correct, n: total, avg, sec: opts.seconds, test: !!opts.exam, mem: opts.accent === 'mem', miss: opts.accent === 'mem' ? [] : misses.filter(m => m.q.length < 12).map(m => m.q) });
    ui.stage.innerHTML = `<div class="res"><div class="score">${opts.seconds ? correct : Math.round(acc * 100) + '%'}</div>
      <div class="sub">${opts.seconds ? `correct in ${opts.seconds} seconds · ${Math.round(acc * 100)}% accuracy` : `${correct} of ${total} right`} · ${(avg / 1000).toFixed(1)}s per right answer</div>
      ${note ? `<div class="note">${note}</div>` : ''}
      ${misses.length ? `<div class="misses">${misses.map(m => `<div><span>${esc(m.q)} <em>${m.given ? esc(m.given) : '—'}</em></span><span>${esc(m.a)} <small>${esc(m.hint || '')}</small></span></div>`).join('')}</div>` : ''}
      <div class="fbtns">${opts.exam || opts.noAgain ? '' : '<button class="btn ghost" data-again>Again <kbd>R</kbd></button>'}<button class="btn" data-done>${doneLabel()} <kbd>Enter</kbd></button></div></div>`;
    ui.help.textContent = '';
    const ag = $('[data-again]', F); if (ag) ag.onclick = () => runQA(opts);
    if (wt) { const fz = document.createElement('div'), z = $('.pu.z', wt); fz.className = 'froz'; fz.append(wt); $('.res', F).classList.add('wres'); $('.res', F).prepend(fz); wt.stop(); if (ag) z.onclick = () => { wt.push('z'); sfx('push'); setTimeout(() => ag.isConnected && ag.click(), 160); }; else z.disabled = true; }
    $('[data-done]', F).onclick = () => closeFocus();
  }
  const begin = () => { if (!q.isConnected) return; watchStart(opts); next(); }; lead ? setTimeout(begin, lead) : begin();
}

/* ════════════ GUIDED PRACTICE ════════════
   Example 1: every step explained. Example 2: just the small questions. Example 3: alone, steps only if stuck. */
function stepOK(x, raw) {
  const v = String(raw).trim().toLowerCase().replace(/[,₹%\s]/g, '').replace('−', '-'); if (!v) return false;
  if (x.a === 'yes' || x.a === 'no') return v[0] === x.a[0];
  const n = Number(v); return !isNaN(n) && Math.abs(n - x.a) <= (x.tol || 1e-9);
}
function runGuided(o) {
  openFocus(o.accent || 'math'); const ui = frame(o.title, 'step by step'); clearInterval(F._t);
  const HEAD = ['Example 1 of 3 · follow along', 'Example 2 of 3 · you know the steps', 'Example 3 of 3 · on your own'];
  let ex = 0, it, steps, si, solo, tries, wait, last = '';
  const load = () => { let t = 0; do { it = GEN[o.gen](1); } while (it.q === last && ++t < 40); last = it.q; steps = howFor(it); si = 0; solo = ex === 2; tries = 0; draw(); };
  function draw(msg) {
    wait = false; ui.bar.style.width = (ex / 3 * 100 + (solo ? 0 : si / steps.length * 33)) + '%';
    const x = steps[si], yn = solo ? it.kind === 'yn' : x.a === 'yes' || x.a === 'no';
    if (!$('.guide', ui.stage)) {
      ui.stage.innerHTML = `<div class="guide"><div class="gtop"></div><div class="gnow"><div class="gask"></div><input class="fin" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><div class="gfb"></div><button class="toggle only-touch" data-steps>Show me the steps</button></div></div>`;
      const sb = $('[data-steps]', ui.stage); keepKeyboard(sb); sb.onclick = () => { if (solo && !wait) reveal(); };
    }
    $('.gtop', ui.stage).innerHTML = `<div class="eyebrow">${HEAD[ex]}</div><div class="gq${it.q.length > 14 ? ' long' : ''}">${esc(it.q)}</div>
      ${solo ? '' : `<ol class="howto done">${steps.slice(0, si).map(y => `<li><span>${esc(y.t)}</span><b>${esc(y.q)} → ${esc(stepVal(y.a))}</b></li>`).join('')}</ol>`}`;
    $('.gask', ui.stage).innerHTML = `${solo ? '<p>Same steps, in your head. What is the answer?</p>' : `${ex === 0 || msg ? `<p>${esc(x.t)}</p>` : ''}<div class="gs">${esc(x.q)}</div>`}`;
    $('.gfb', ui.stage).innerHTML = msg || ''; $('[data-steps]', ui.stage).hidden = !solo; ui.tap('Check');
    ui.help.innerHTML = solo ? '<kbd>Enter</kbd> check · <kbd>?</kbd> show me the steps' : 'Type the answer to the small step · <kbd>Enter</kbd> check';
    const inp = $('.fin', ui.stage); inp.value = ''; inp.placeholder = yn ? 'y / n' : solo && it.kind === 'dow' ? 'day' : '';
    inp.inputMode = yn || o.gen === 'divis' || (solo && it.kind === 'dow') ? 'text' : 'decimal'; inp.focus();
    inp.oninput = () => { if (wait) return; if (solo ? !it.kind && check(it, inp.value) === true : !x.tol && stepOK(x, inp.value)) right(); };
  }
  function right() {
    wait = true; sfx('right', si); const g = $('.gfb', ui.stage); g.innerHTML = '<span class="good">✓</span>';
    setTimeout(() => { if (F.hidden || !ui.stage.isConnected) return; tries = 0; if (!solo && si < steps.length - 1) { si++; return draw(); } ex++; if (ex >= 3) return end(); load(); }, solo || si === steps.length - 1 ? 650 : 260);
  }
  const reveal = () => { solo = false; si = 0; tries = 0; draw('Let’s take it one step at a time.'); };
  function submit() {
    if (wait) return; const inp = $('.fin', ui.stage), x = steps[si]; if (!inp.value.trim()) return;
    if (solo ? check(it, inp.value) === true : stepOK(x, inp.value)) return right();
    if (solo) return reveal();
    if (++tries < 2) { $('.gfb', ui.stage).innerHTML = `<span class="bad">Not quite.</span> ${esc(x.t)} Try again.`; inp.select(); return; }
    wait = 'shown'; ui.tap('Next'); $('.gfb', ui.stage).innerHTML = `It’s <b>${esc(stepVal(x.a))}</b>. <span class="kh">Press <kbd>Enter</kbd> to carry on.</span>`;
  }
  function end() {
    ui.bar.style.width = '100%'; ui.tap('');
    ui.stage.innerHTML = `<div class="res"><div class="score words" style="font-size:72px">You’ve got the method.</div><div class="sub">${SESSION ? 'Now a few on your own. Stuck? <span class="kh">Press ? on any question.</span><span class="only-touch">Tap “Show me how”.</span>' : 'Run the drill to lock it in.'}</div><div class="fbtns"><button class="btn" data-done>${doneLabel()} <kbd>Enter</kbd></button></div></div>`;
    ui.help.textContent = ''; $('[data-done]', F).onclick = () => o.end ? o.end() : closeFocus();
    fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); $('[data-done]', F)?.click(); } };
  }
  fkeys = e => {
    if (e.key === '?' && solo && !wait) { e.preventDefault(); return reveal(); }
    if (e.key !== 'Enter') return; e.preventDefault();
    if (wait === 'shown') { tries = 0; if (si < steps.length - 1) { si++; return draw(); } ex++; return ex >= 3 ? end() : load(); }
    submit();
  };
  load();
}
const guideOf = l => l.id === 'm1089' ? 'k1089' : l.track === 'math' && HOW[l.drill] ? l.drill : null;

/* ════════════ RECORDING ════════════ */
function today() { const k = dkey(); if (!S.days[k]) S.days[k] = { done: {} }; return S.days[k]; }
function markBlock(k) { today().done[k] = true; save(); }
function recordLesson(id, sum) {
  const r = S.lessons[id] || (S.lessons[id] = { runs: 0, best: 0 });
  r.runs++; r.last = dkey(); r.lastAcc = sum.acc; r.best = Math.max(r.best, sum.acc); r.avg = sum.avg;
  const was = r.mastered; if (sum.acc >= .8 && sum.total >= 8) r.mastered = true; save();
  return !was && r.mastered ? '🎉 Mastered — this one now comes back in reviews.' : !r.mastered ? 'Hit 80% to master this lesson.' : '';
}
function lessonDrill(l, after) {
  ROOM = null;
  if (!l.drill) return;
  if (l.track === 'math') {
    runQA({ title: l.title, gen: GEN[l.drill], count: 12, accent: 'math', onDone: s => { const n = recordLesson(l.id, s); after && after(s); return n; } });
  } else MEM[l.drill]({ ...(l.drillOpts || {}), title: l.title, lesson: l, n: l.drillN, onDone: s => { const n = recordLesson(l.id, { acc: s.acc, total: 10 }); after && after(s); return n; } });
}

/* ════════════ MEMORY DRILLS ════════════ */
/* step: how much a list grows · floor: seconds per item that is as fast as it needs to get · rec: seconds per item to recall */
const MDEF = {
  words: { n: 8, step: 4, min: 4, max: 60, floor: 2.5, start: 6, rec: 3 }, palace: { n: 10, step: 2, min: 5, max: 40, floor: 3, start: 7, rec: 3 },
  numbers: { n: 8, step: 4, min: 4, max: 100, floor: 1.2, start: 4, rec: 1.5 }, names: { n: 5, step: 2, min: 3, max: 24, floor: 5, start: 10, rec: 4 },
  cards: { n: 6, step: 4, min: 4, max: 52, floor: 4, start: 8, rec: 3, long: true }, major: { n: 20, step: 0, min: 20 }, sounds: { n: 14, step: 0, min: 14 },
  vocab: { n: 5, step: 1, min: 4, max: 10, start: 12, rec: 5, long: true }, dates: { n: 5, step: 2, min: 3, max: 20, floor: 4, start: 10, rec: 4 },
  pi: { n: 10, step: 6, min: 10, max: 100, start: 4, rec: 1.5, long: true },
};
const mlevel = k => (S.mem[k] && Number.isFinite(S.mem[k].n) && S.mem[k].n) || MDEF[k].n;
const secs = s => s >= 60 && s % 60 === 0 ? `${s / 60} minute${s > 60 ? 's' : ''}` : s < 100 ? `${Math.round(s)} seconds` : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, '0')}`;
const paceOf = k => (S.mem[k] && S.mem[k].pace) || 0;
const goalLine = (k, n, o) => o.limit ? `<p class="goal">You have ${secs(o.limit)}. Get as many as you can${k === 'names' ? '' : ', in order'}.</p>` : !o.n && !MDEF[k].long && paceOf(k) ? `<p class="goal">Goal: ready in ${secs(paceOf(k) * n)}</p>` : '';
const memMins = k => { const D = MDEF[k], n = mlevel(k); return Math.max(2, Math.min(9, Math.round(n * ((paceOf(k) || D.start || 5) + (D.rec || 3)) / 60 + .5))); };
/* Right and inside the goal time → alternately a longer list and a tighter goal. Right but slow → same again. Under 60% → ease off. */
function memResult(k, acc, n, fixedN, t) {
  const D = MDEF[k], m = S.mem[k] || (S.mem[k] = { n: D.n, best: 0, runs: 0, hist: [] });
  m.runs++; m.hist.push({ d: dkey(), n, acc: +acc.toFixed(2), t: t ? Math.round(t) : undefined }); if (m.hist.length > 60) m.hist.shift();
  if (acc >= .8) m.best = Math.max(m.best, n);
  let msg = '';
  if (!fixedN && D.step) {
    const per = t ? t / n : 0, grow = () => { const was = m.n; m.n = Math.min(D.max || 999, n + D.step); return m.n > was || m.n > n; };
    if (acc >= .9) {
      if (D.long || !per) msg = grow() ? `Aced it. Next time: <b>${m.n}</b>.` : 'Aced it, and that is as far as this one goes.';
      else if (!m.pace) { m.pace = Math.max(D.floor, Math.min(20, per)); grow(); msg = `Aced it. Next time: <b>${m.n}</b>, at the same pace.`; }
      else if (per <= m.pace * 1.05) {
        m.slow = 0; m.turn = !m.turn;
        if (m.turn || m.pace <= D.floor || n >= D.max) { if (grow()) msg = `Right and on time. Next time: <b>${m.n}</b>.`; else { m.pace = Math.max(D.floor, m.pace * .9); msg = `Right and on time. Next time, be ready in <b>${secs(m.pace * n)}</b>.`; } }
        else { m.pace = Math.max(D.floor, Math.min(m.pace, per) * .92); msg = `Right and on time. Same number next time, but be ready in <b>${secs(m.pace * n)}</b>.`; }
      } else if ((m.slow = (m.slow || 0) + 1) >= 2) { m.slow = 0; m.pace = per * .95; msg = `All there. I’ve reset your goal to <b>${secs(m.pace * n)}</b>, just under what you did.`; }
      else msg = `All there, just slower than the goal. Same again next time: ${n} in <b>${secs(m.pace * n)}</b>.`;
    }
    else if (acc < .6) { m.n = Math.max(D.min, n - D.step); if (m.pace) m.pace = Math.min(20, m.pace * 1.1); msg = `Tough one. Easing to <b>${m.n}</b> next time. Make the pictures bigger and stranger.`; }
    else msg = `Staying at <b>${n}</b> until you score 90%.`;
  }
  save(); return msg;
}
function memFrame(o, kind) {
  openFocus('mem'); clearInterval(F._t); const ui = frame(o.title, kind); let t0 = Date.now();
  F._t = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); if (o.limit && ui.t === undefined) { const left = Math.max(0, o.limit - s); ui.clock.textContent = left + 's'; ui.bar.style.width = (100 - left / o.limit * 100) + '%'; if (!left && ui.go) ui.go(); } else ui.clock.textContent = s + 's'; }, 250);
  ui.reset = () => { if (ui.t === undefined) ui.t = (Date.now() - t0) / 1000; ui.bar.style.width = '0'; t0 = Date.now(); ui.tap(''); ui.stage.scrollTop = 0; }; return ui;
}
/* the last list of a session is asked for again at the start of the next one */
function keepFor(o, data) { if (o.keep) { S.last = Object.assign({ d: C().day }, data); save(); } }
function memFinish(ui, o, k, acc, n, detail, fixedN) {
  clearInterval(F._t); ui.tap('');
  const right = Math.round(acc * n), msg = o.test ? '' : memResult(k, acc, n, fixedN, ui.t); const extra = o.onDone ? o.onDone({ acc, right, t: ui.t }) : ''; if (!o.test && ui.t && k !== 'vocab') detail += ` · ready in ${secs(ui.t)}`;
  logRes(o.title, { ok: right, n, mem: true, test: !!o.test, note: o.test ? `${right}${k === 'names' ? ' of ' + n : ''} in ${secs(o.limit || 120)}` : '' });
  ui.bar.style.width = '100%'; setTimeout(() => roomEnd(o.test || acc >= .9), 0);
  const box = document.createElement('div'); box.className = 'res';
  box.innerHTML = `<div class="score">${o.test ? right : Math.round(acc * 100) + '%'}</div><div class="sub">${detail}</div>${msg || extra ? `<div class="note">${[msg, extra].filter(Boolean).join('<br>')}</div>` : ''}
    <div class="fbtns">${o.test ? '' : '<button class="btn ghost" data-again>Again <kbd>R</kbd></button>'}<button class="btn" data-done>${doneLabel()} <kbd>Enter</kbd></button></div>`;
  ui.stage.prepend(box); ui.stage.scrollTop = 0;
  const ag = $('[data-again]', F); if (ag) ag.onclick = () => MEM[k](o);
  $('[data-done]', F).onclick = () => closeFocus();
  ui.help.textContent = '';
  fkeys = e => { if (e.target.matches('input') && e.key !== 'Enter') return; if (e.key === 'Enter') { e.preventDefault(); closeFocus(); } if (e.key.toLowerCase() === 'r' && !o.test && !e.target.matches('input')) MEM[k](o); };
}
/* picture ideas are on for the first few goes of each drill, then they are a key press away */
function coach(k, o) { if (o.test) return false; const c = S.coach || (S.coach = {}); c[k] = (c[k] || 0) + 1; save(); return c[k] <= 4; }
const ideaBtn = on => `<button class="toggle" data-idea>${on ? 'Hide' : 'Show'} picture ideas <kbd>C</kbd></button>`;
const norm = s => s.trim().toLowerCase().replace(/[^a-z0-9]/g, '').replace(/(es|s)$/, '');

/* word list → recall in order (used by words + palace) */
function listDrill(o, k, n, loci) {
  const ui = memFrame(o, loci ? 'memory palace' : 'word list');
  const words = shuffle(WORDS).slice(0, n); let on = coach(k, o);
  const idea = i => loci ? spotIdea(words[i], loci[i]) : i ? linkIdea(words[i - 1], words[i]) : 'Start here. See it huge, right in front of you.';
  const cell = (w, i) => `<div class="wcell loc"><small>${i + 1}${loci ? ' · ' + esc(loci[i]) : ''}</small><b>${w}</b>${on ? `<em class="idea">${esc(idea(i))}</em>` : ''}</div>`;
  const paint = () => {
  ui.stage.innerHTML = `<div class="stagehead"><h2>${o.limit ? 'Memorise as many as you can' : `Memorise these ${n} ${loci ? 'items in your palace' : 'words, in order'}`}</h2><p>${loci ? 'Put each one at its spot. Make it big, strange and doing something.' : 'Link each word to the next with one crazy picture. Close your eyes and watch each one for two seconds.'} <span class="kh">Press <kbd>Enter</kbd> when ready.</span></p>${goalLine(k, n, o)}${o.test ? '' : ideaBtn(on)}</div>
    <div class="study ${loci ? 'doors' : 'frames'} ${o.test ? 'words' : 'vocab'}">${words.map(cell).join('')}</div>`; const b = $('[data-idea]', ui.stage); if (b) b.onclick = () => { on = !on; paint(); }; };
  paint();
  ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready · <kbd>Esc</kbd> quit'; ui.tap('I’m ready');
  fkeys = e => { if (e.key.toLowerCase() === 'c' && !o.test) { on = !on; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
  ui.go = recall;
  function recall() {
    ui.reset(); keepFor(o, { k: loci ? 'palace' : 'words', items: words.slice(0, 24), loci: loci ? loci.slice(0, Math.min(n, 24)) : null });
    ui.stage.innerHTML = `<div class="stagehead"><h2>Now recall them</h2><p>${loci ? 'Walk your route. What is at each spot?' : 'In order. Let each picture pull up the next one. Leave blanks if stuck.'} <span class="kh"><kbd>Enter</kbd> jumps to the next box.</span></p></div>
      <div class="recall ${loci ? 'doors' : 'frames'}">${words.map((w, i) => `<label class="rcell">${loci ? `<small>${esc(loci[i])}</small>` : ''}<span>${i + 1}</span><input data-i="${i}" autocomplete="off" autocorrect="off" spellcheck="false"></label>`).join('')}</div>
      <div class="fbtns" style="margin-top:22px"><button class="btn" data-check>Check answers</button></div>`;
    ui.help.innerHTML = '<kbd>Enter</kbd> next box · on the last box, checks';
    const ins = $$('input', ui.stage); ins[0].focus();
    fkeys = e => { if (e.key !== 'Enter') return; e.preventDefault(); const i = ins.indexOf(document.activeElement); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else grade(); }; ui.tap('Next box', () => nextBox(ins));
    $('[data-check]', ui.stage).onclick = grade;
    function grade() {
      let right = 0; const missed = [];
      ins.forEach((inp, i) => { const ok = norm(inp.value) === norm(words[i]); if (ok) right++; inp.disabled = true; const c = inp.parentElement; c.style.setProperty('--i', Math.min(i, 24)); c.classList.add(ok ? 'ok' : 'bad'); if (!ok) { c.insertAdjacentHTML('beforeend', `<em>${words[i]}</em>`); c.title = idea(i); missed.push(i); } });
      if (missed.length) ui.stage.insertAdjacentHTML('beforeend', `<div class="fixes"><div class="eyebrow">Stronger pictures for the ones you missed</div>${missed.slice(0, 6).map(i => `<p><b>${words[i]}</b> ${esc(idea(i))}</p>`).join('')}</div>`);
      $('[data-check]', ui.stage).remove();
      memFinish(ui, o, k, right / n, n, `${right} of ${n} in the right spot`, !!o.n);
    }
  }
}
const MEM = {
  words(o) { o = Object.assign({ title: 'Word list' }, o); listDrill(o, 'words', o.n || mlevel('words')); },
  palace(o) {
    o = Object.assign({ title: 'Memory palace' }, o);
    const loci = S.palace.filter(Boolean);
    if (loci.length < 5) { alert('Set up at least 5 spots in your memory palace first (Memory tab).'); location.hash = '#/memory'; return; }
    listDrill(o, 'palace', Math.min(loci.length, o.n || mlevel('palace')), loci);
  },
  numbers(o) {
    o = Object.assign({ title: 'Number memory' }, o);
    const n = o.n || mlevel('numbers'); const known = trOf('peg').open;
    let digits = ''; while (digits.length < n) digits += !o.test && known >= 10 ? pad2(R(0, known - 1)) : R(0, 9); digits = digits.slice(0, n);
    const ui = memFrame(o, `${n} digits`); let pegs = coach('numbers', o); const prs = digits.match(/.{2}/g) || [];
    const story = () => `<div class="fixes"><div class="eyebrow">A story for these pairs</div>${prs.map((p, i) => `<p><b>${p}</b> ${i ? esc(linkIdea(PEGS[+prs[i - 1]], PEGS[+p])) : `Start with ${esc(aThing(PEGS[+p]))}, huge, right in front of you.`}</p>`).join('')}</div>`;
    const draw = () => `<div class="stagehead"><h2>${o.limit ? 'Memorise as many digits as you can' : `Memorise ${n} digits`}</h2><p>Split into pairs, turn each pair into its peg word, chain or place them. <span class="kh"><kbd>Enter</kbd> when ready.</span></p><button class="toggle" data-peg>${pegs ? 'Hide' : 'Show'} pegs <kbd>P</kbd></button>${goalLine('numbers', n, o)}</div>
      <div class="digits${n > 40 ? ' many' : ''}">${digits.match(/.{1,2}/g).map(p => `<div><b>${p}</b><small>${pegs && p.length === 2 ? PEGS[+p] : ''}</small></div>`).join('')}</div>${pegs ? story() : ''}`;
    const paint = () => { ui.stage.innerHTML = draw(); $('[data-peg]', ui.stage).onclick = () => { pegs = !pegs; paint(); }; };
    paint();
    ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready · <kbd>P</kbd> peg hints'; ui.tap('I’m ready');
    fkeys = e => { if (e.key.toLowerCase() === 'p') { pegs = !pegs; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
    ui.go = recall;
    function recall() {
      ui.reset(); keepFor(o, { k: 'numbers', digits: digits.slice(0, 40) });
      ui.stage.innerHTML = `<div class="stagehead"><h2>${o.limit ? 'Type them out, in order' : `Type the ${n} digits`}</h2><p>Decode your images back into numbers.</p></div><input class="fin" style="width:min(900px,95%);font-size:40px;letter-spacing:.12em" inputmode="numeric" autocomplete="off" autocorrect="off"><div class="ffb"></div>`;
      const inp = $('.fin', ui.stage), tum = tumblers(inp, n); inp.focus(); ui.help.innerHTML = '<kbd>Enter</kbd> check';
      fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); grade(); } }; ui.tap('Check');
      function grade() {
        const g = inp.value.replace(/\D/g, ''); let right = 0;
        const view = digits.split('').map((d, i) => { const ok = g[i] === d; if (ok) right++; return `<i class="${ok ? 'ok' : 'bad'}" style="--i:${Math.min(i, 40)}">${d}</i>`; }).join('');
        tum.remove(); $('.ffb', ui.stage).innerHTML = `<div class="tumblers graded${n > 60 ? ' tiny' : n > 24 ? ' many' : ''}"><div class="cells">${view}</div></div><small>you typed: ${esc(g) || '—'}</small>`;
        memFinish(ui, o, 'numbers', right / n, n, `${right} of ${n} digits in the right place`, !!o.n);
      }
    }
  },
  names(o) {
    o = Object.assign({ title: 'Names & faces' }, o);
    const n = o.n || mlevel('names'); const names = shuffle(FIRST_NAMES).slice(0, n);
    const jobs = shuffle(JOBS), used = new Set();
    const people = names.map((nm, i) => { let av, t = 0; do { av = avatar(Math.floor(Math.random() * 1e9)); } while (used.has(av.feature) && ++t < 30); used.add(av.feature); return Object.assign({ name: nm, job: jobs[i % jobs.length] }, av); });
    const ui = memFrame(o, `${n} people`); let on = coach('names', o);
    const paint = () => { ui.stage.innerHTML = `<div class="stagehead"><h2>Meet ${n} people</h2><p>Turn each name into an image and glue it to the feature underlined below the face. Say the name out loud once. <span class="kh"><kbd>Enter</kbd> when ready.</span></p>${goalLine('names', n, o)}${o.test ? '' : ideaBtn(on)}</div>
      <div class="people">${people.map(p => `<div class="person">${p.svg}<b>${p.name}</b><small>${p.job}</small><div class="feat">${p.feature}</div>${on && NAME_IMG[p.name] ? `<em class="idea">Picture ${esc(NAME_IMG[p.name])}, stuck to the ${esc(p.feature)}.</em>` : ''}</div>`).join('')}</div>`; const ib = $('[data-idea]', ui.stage); if (ib) ib.onclick = () => { on = !on; paint(); }; };
    paint(); ui.go = recall;
    ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready'; ui.tap('I’m ready');
    fkeys = e => { if (e.key.toLowerCase() === 'c' && !o.test) { on = !on; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
    function recall() {
      ui.reset(); keepFor(o, { k: 'names', people: people.slice(0, 12).map(p => ({ name: p.name, svg: p.svg })) }); const order = shuffle(people.map((p, i) => i));
      ui.stage.innerHTML = `<div class="stagehead"><h2>Who’s who?</h2><p>Shuffled. Type each first name. <span class="kh"><kbd>Enter</kbd> moves on.</span></p></div>
        <div class="people">${order.map(i => `<div class="person" data-i="${i}">${people[i].svg}<input autocomplete="off" autocorrect="off" spellcheck="false" placeholder="name"></div>`).join('')}</div>
        <div class="fbtns" style="margin-top:22px"><button class="btn" data-check>Check</button></div>`;
      const ins = $$('input', ui.stage); ins[0].focus();
      fkeys = e => { if (e.key !== 'Enter') return; e.preventDefault(); const i = ins.indexOf(document.activeElement); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else grade(); }; ui.tap('Next box', () => nextBox(ins));
      ui.help.innerHTML = '<kbd>Enter</kbd> next face'; $('[data-check]', ui.stage).onclick = grade;
      function grade() {
        let right = 0;
        $$('.person', ui.stage).forEach((c, ci) => { c.style.setProperty('--i', ci); const p = people[+c.dataset.i], inp = $('input', c), ok = norm(inp.value) === norm(p.name); if (ok) right++; inp.disabled = true; c.classList.add(ok ? 'ok' : 'bad'); c.insertAdjacentHTML('beforeend', `<b style="margin-top:6px">${p.name}</b><small>${p.job}</small>`); });
        $('[data-check]', ui.stage).remove();
        memFinish(ui, o, 'names', right / n, n, `${right} of ${n} names`, !!o.n);
      }
    }
  },
  major(o) { if (!SESSION) ROOM = 'cipher'; trainer('peg', Object.assign({}, o, { title: (o || {}).title || 'Peg trainer' })); },
  cardt(o) { trainer('card', o); },
  sounds(o) {
    o = Object.assign({ title: 'The ten sounds' }, o); let i = 0; const ds = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), ws = shuffle(DECODE);
    runQA({ title: o.title, count: 16, accent: 'mem', noAgain: SESSION, gen: () => { const k = i++; if (k < 10) return { g: 'sound', q: `Which digit is ${DIGIT_SOUNDS[ds[k]]}?`, a: ds[k], small: true }; const w = ws[k % ws.length], code = [...majorCodes(w)][0]; return { g: 'sound', q: `${w} = ?`, a: +code, code, word: w, small: true }; },
      onDone: s => o.onDone ? o.onDone({ acc: s.acc }) : '' });
  },
  cards(o) {
    o = Object.assign({ title: 'Cards' }, o);
    const deck = DECK.slice(0, trOf('card').open || 52), n = Math.min(deck.length, o.n || mlevel('cards'));
    const seq = shuffle(deck).slice(0, n); let words = coach('cards', o);
    const ui = memFrame(o, `${n} cards`);
    const face = (c, i) => `<div class="pcard${c.red ? ' red' : ''}" style="--i:${Math.min(i, 26)}"><span>${c.r}</span><span class="s">${c.sy}</span><span class="r2">${c.r}</span>${words ? `<small>${c.w}</small>` : ''}</div>`;
    const paint = () => { ui.stage.innerHTML = `<div class="stagehead"><h2>Memorise ${n} cards, in order</h2><p>Each card → its word → an image at a palace spot. <span class="kh"><kbd>Enter</kbd> when ready.</span></p><button class="toggle" data-w>${words ? 'Hide' : 'Show'} card words <kbd>W</kbd></button></div><div class="cards deal" style="row-gap:34px">${seq.map(face).join('')}</div>`; $('[data-w]', ui.stage).onclick = () => { words = !words; paint(); }; };
    paint(); ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready · <kbd>W</kbd> word hints'; ui.tap('I’m ready');
    fkeys = e => { if (e.key.toLowerCase() === 'w') { words = !words; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
    function recall() {
      ui.reset(); const picked = [];
      ui.stage.innerHTML = `<div class="stagehead"><h2>Rebuild the order</h2><p>Pick the cards in sequence. <span class="kh"><kbd>Backspace</kbd> undoes.</span></p></div><div class="seq"></div>
        <div class="picker">${deck.map(c => `<button class="${c.red ? 'red' : ''}" data-id="${c.id}">${c.r}${c.sy}</button>`).join('')}</div>`;
      const sq = $('.seq', ui.stage);
      const draw = () => { sq.innerHTML = picked.map(c => `<span class="${c.red ? 'red' : ''}">${c.r}${c.sy}</span>`).join('') || '<span style="opacity:.3">…</span>'; $$('.picker button', ui.stage).forEach(b => b.disabled = picked.some(p => p.id === b.dataset.id)); ui.help.innerHTML = '<kbd>Backspace</kbd> takes the last card back'; if (picked.length === n) grade(); };
      $('.picker', ui.stage).onclick = e => { const b = e.target.closest('[data-id]'); if (b && picked.length < n) { picked.push(deck.find(c => c.id === b.dataset.id)); sfx('card'); draw(); } };
      fkeys = e => { if (e.key === 'Backspace') { picked.pop(); draw(); } }; ui.tap('Undo last card', () => press('Backspace'));
      draw();
      function grade() {
        let right = 0; sq.innerHTML = picked.map((c, i) => { const ok = c.id === seq[i].id; if (ok) right++; return `<span class="${c.red ? 'red' : ''} ${ok ? 'ok' : 'bad'}">${c.r}${c.sy}</span>`; }).join('');
        $('.picker', ui.stage).outerHTML = `<div class="cards" style="margin-top:20px;row-gap:34px">${seq.map(face).join('')}</div>`;
        memFinish(ui, o, 'cards', right / n, n, `${right} of ${n} cards in the right place`, !!o.n);
      }
    }
  },
};

Object.assign(MEM, {
  vocab(o) {
    o = Object.assign({ title: 'Vocabulary' }, o);
    const n = o.n || mlevel('vocab'), V = S.vocab || (S.vocab = {}), day = (S.course && S.course.day) || 1;
    const due = shuffle(VOCAB.filter(([w]) => V[w] && V[w].due <= day)), fresh = shuffle(VOCAB.filter(([w]) => !V[w]));
    const set = [...due, ...fresh, ...shuffle(VOCAB)].filter((x, i, a) => a.indexOf(x) === i).slice(0, n);
    const ui = memFrame(o, `${n} words`);
    ui.stage.innerHTML = `<div class="stagehead"><h2>${n} words to own</h2><p>Each has a sound-alike picture. See it for a few seconds, or make up a better one. <span class="kh"><kbd>Enter</kbd> when ready.</span></p></div>
      <div class="study vocab">${set.map(([w, d]) => `<div class="wcell loc"><b>${w}</b><small>${d}</small>${VOCAB_IMG[w] ? `<em class="idea">${esc(VOCAB_IMG[w])}</em>` : ''}${V[w] ? '<span class="rev">review</span>' : ''}</div>`).join('')}</div>`;
    ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready'; ui.tap('I’m ready');
    fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); quiz(); } };
    let i = 0, right = 0; const order = shuffle(set);
    function quiz() {
      ui.reset(); if (i >= order.length) return grade();
      const [w, d] = order[i], opts = shuffle([w, ...shuffle(VOCAB.filter(x => x[0] !== w)).slice(0, 3).map(x => x[0])]);
      ui.bar.style.width = (i / order.length * 100) + '%';
      ui.stage.innerHTML = `<div class="stagehead"><p>Which word means…</p><h2 style="max-width:760px;margin:10px auto 0">${d}</h2></div><div class="choices">${opts.map((x, k) => `<button data-c="${x}"><kbd>${k + 1}</kbd> ${x}</button>`).join('')}</div><div class="ffb"></div>`;
      ui.help.innerHTML = 'Press <kbd>1</kbd>–<kbd>4</kbd> or click';
      let locked = false;
      const choose = x => {
        if (locked) return; locked = true; const ok = x === w; sfx(ok ? 'right' : 'wrong', i); if (ok) right++;
        const r = V[w] || (V[w] = { box: 0, due: 0 }); r.box = ok ? Math.min(r.box + 1, 5) : 0; r.due = day + [1, 2, 4, 7, 14, 30][r.box]; save();
        $$('.choices button', ui.stage).forEach(b => b.classList.add(b.dataset.c === w ? 'ok' : b.dataset.c === x ? 'bad' : 'dim'));
        setTimeout(() => { i++; quiz(); }, ok ? 450 : 1300);
      };
      $$('.choices button', ui.stage).forEach(b => b.onclick = () => choose(b.dataset.c));
      fkeys = e => { const k = +e.key; if (k >= 1 && k <= 4) choose(opts[k - 1]); };
    }
    function grade() {
      ui.stage.innerHTML = `<div class="study vocab">${set.map(([w, d]) => `<div class="wcell loc"><b>${w}</b><small>${d}</small></div>`).join('')}</div>`;
      memFinish(ui, o, 'vocab', right / n, n, `${right} of ${n} words matched · ${Object.keys(V).length} of ${VOCAB.length} words met so far`, !!o.n);
    }
  },
  dates(o) {
    o = Object.assign({ title: 'Dates' }, o);
    const n = o.n || mlevel('dates'), set = shuffle(EVENTS).slice(0, n);
    const ui = memFrame(o, `${n} dates`);
    ui.stage.innerHTML = `<div class="stagehead"><h2>Lock in ${n} dates</h2><p>Last two digits → peg word → glue it to the event. <span class="kh"><kbd>Enter</kbd> when ready.</span></p>${goalLine('dates', n, o)}</div>
      <div class="study vocab">${set.map(([e, y]) => `<div class="wcell loc"><small>${e}</small><b>${y}</b><span class="rev">${pad2(y % 100)} = ${PEGS[y % 100]}</span><em class="idea">Put ${esc(aThing(PEGS[y % 100]))}, giant, in the middle of that scene.</em></div>`).join('')}</div>`;
    ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready'; ui.tap('I’m ready');
    fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); recall(); } };
    function recall() {
      ui.reset(); const ord = shuffle(set);
      ui.stage.innerHTML = `<div class="stagehead"><h2>When did it happen?</h2><p>Type the year. <span class="kh"><kbd>Enter</kbd> moves on.</span></p></div><div class="recall">${ord.map(([e]) => `<label class="rcell"><small>${e}</small><span>›</span><input inputmode="numeric" autocomplete="off" autocorrect="off"></label>`).join('')}</div><div class="fbtns" style="margin-top:22px"><button class="btn" data-check>Check</button></div>`;
      const ins = $$('input', ui.stage); ins[0].focus();
      fkeys = e => { if (e.key !== 'Enter') return; e.preventDefault(); const i = ins.indexOf(document.activeElement); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else grade(); }; ui.tap('Next box', () => nextBox(ins));
      $('[data-check]', ui.stage).onclick = grade;
      function grade() {
        let right = 0; ins.forEach((inp, i) => { const ok = +inp.value.trim() === ord[i][1]; if (ok) right++; inp.disabled = true; inp.parentElement.classList.add(ok ? 'ok' : 'bad'); if (!ok) inp.parentElement.insertAdjacentHTML('beforeend', `<em>${ord[i][1]}</em>`); });
        $('[data-check]', ui.stage).remove();
        memFinish(ui, o, 'dates', right / n, n, `${right} of ${n} years right`, !!o.n);
      }
    }
  },
  pi(o) {
    o = Object.assign({ title: 'Pi' }, o);
    const n = Math.min(100, o.n || mlevel('pi')), digits = PI.slice(0, n); let pegs = coach('pi', o);
    const ui = memFrame(o, `${n} decimals`);
    const paint = () => { ui.stage.innerHTML = `<div class="stagehead"><h2>π = 3.${n} decimals</h2><p>Pairs → pegs → palace. Anything you already know comes first. <span class="kh"><kbd>Enter</kbd> when ready.</span></p><button class="toggle" data-peg>${pegs ? 'Hide' : 'Show'} pegs <kbd>P</kbd></button></div>
      <div class="digits"><div><b>3.</b><small></small></div>${digits.match(/.{1,2}/g).map(p => `<div><b>${p}</b><small>${pegs && p.length === 2 ? PEGS[+p] : ''}</small></div>`).join('')}</div>`; $('[data-peg]', ui.stage).onclick = () => { pegs = !pegs; paint(); }; };
    paint(); ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready · <kbd>P</kbd> peg hints'; ui.tap('I’m ready');
    fkeys = e => { if (e.key.toLowerCase() === 'p') { pegs = !pegs; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
    function recall() {
      ui.reset();
      ui.stage.innerHTML = `<div class="stagehead"><h2>Type the decimals after 3.</h2></div><input class="fin" style="width:min(900px,95%);font-size:36px;letter-spacing:.1em" inputmode="numeric" autocomplete="off" autocorrect="off"><div class="ffb"></div>`;
      const inp = $('.fin', ui.stage), tum = tumblers(inp, n); inp.focus(); ui.help.innerHTML = '<kbd>Enter</kbd> check';
      fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); grade(); } }; ui.tap('Check');
      function grade() {
        const g = inp.value.replace(/\D/g, ''); let k = 0; while (k < n && g[k] === digits[k]) k++;
        tum.remove(); $('.ffb', ui.stage).innerHTML = `<div class="tumblers graded${n > 60 ? ' tiny' : n > 24 ? ' many' : ''}"><div class="cells">${digits.split('').map((d, i) => `<i class="${i < k ? 'ok' : 'bad'}" style="--i:${Math.min(i, 40)}">${d}</i>`).join('')}</div></div><small>${k} correct in a row</small>`;
        memFinish(ui, o, 'pi', k / n, n, `${k} of ${n} decimals before the first slip`, !!o.n);
      }
    }
  },
});

/* every drill runs on its own equipment */
Object.keys(MEM).forEach(k => { const f = MEM[k]; MEM[k] = o => { ROOM = MROOM[k] || ROOM; f(o); }; });


/* ════════════ LAST SESSION’S LIST, FROM COLD ════════════ */
function showAgain(done) {
  const X = S.last; if (!X) return done();
  const o = { title: 'Still in there?' }, ui = memFrame(o, 'last session’s list'); ui.reset(); ui.t = undefined;
  const boxes = X.k === 'names' ? shuffle(X.people).map(p => ({ svg: p.svg, a: p.name })) : X.k === 'numbers' ? [{ a: X.digits, digits: true }] : X.items.map((w, i) => ({ a: w, lab: X.loci ? X.loci[i] : '' }));
  const n = X.k === 'numbers' ? X.digits.length : boxes.length;
  const head = { names: ['Who are these people?', 'You met them last time. Type each first name.'], numbers: [`Last time’s ${n} digits`, 'Run your pictures and type them out.'], palace: ['Walk last time’s palace', 'What was at each spot?'], words: [`Last time’s ${n} words`, 'Start with the first picture and let the story run. Leave blanks if stuck.'] }[X.k];
  ui.stage.innerHTML = `<div class="stagehead"><h2>${head[0]}</h2><p>${head[1]}</p></div>` + (X.k === 'names' ? `<div class="people">${boxes.map(b => `<div class="person">${b.svg}<input autocomplete="off" autocorrect="off" spellcheck="false" placeholder="name"></div>`).join('')}</div>`
    : X.k === 'numbers' ? '<input class="fin" style="width:min(900px,95%);font-size:36px;letter-spacing:.1em" inputmode="numeric" autocomplete="off" autocorrect="off">'
    : `<div class="recall ${X.loci ? 'doors' : 'frames'}">${boxes.map((b, i) => `<label class="rcell">${b.lab ? `<small>${esc(b.lab)}</small>` : ''}<span>${i + 1}</span><input autocomplete="off" autocorrect="off" spellcheck="false"></label>`).join('')}</div>`) + '<div class="fbtns" style="margin-top:22px"><button class="btn" data-check>Check</button></div>';
  ui.help.innerHTML = '<kbd>Enter</kbd> next box · on the last box, checks';
  const ins = $$('input', ui.stage); if (X.k === 'numbers') tumblers(ins[0], n); ins[0].focus();
  fkeys = e => { if (e.key !== 'Enter') return; e.preventDefault(); const i = ins.indexOf(document.activeElement); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else grade(); }; if (ins.length > 1) ui.tap('Next box', () => nextBox(ins)); else ui.tap('Check');
  $('[data-check]', ui.stage).onclick = grade;
  function grade() {
    clearInterval(F._t); ui.tap(''); let right = 0;
    if (X.k === 'numbers') { const g = ins[0].value.replace(/\D/g, ''); const view = X.digits.split('').map((d, i) => { const ok = g[i] === d; if (ok) right++; return `<i class="${ok ? 'ok' : 'bad'}" style="--i:${i}">${d}</i>`; }).join(''); $('.tumblers', ui.stage).outerHTML = `<div class="tumblers graded${n > 24 ? ' many' : ''}"><div class="cells">${view}</div></div>`; }
    else ins.forEach((inp, i) => { const ok = norm(inp.value) === norm(boxes[i].a); if (ok) right++; inp.disabled = true; const c = inp.parentElement; c.style.setProperty('--i', i); c.classList.add(ok ? 'ok' : 'bad'); if (!ok) c.insertAdjacentHTML('beforeend', X.k === 'names' ? `<b>${esc(boxes[i].a)}</b>` : `<em>${esc(boxes[i].a)}</em>`); });
    const acc = right / n; logRes('Still in there?', { ok: right, n, mem: true }); setTimeout(() => roomEnd(acc >= .8), 0); (S.delay || (S.delay = [])).push({ d: dkey(), k: X.k, n, acc: +acc.toFixed(2) }); if (S.delay.length > 100) S.delay.shift(); S.last = null; save();
    $('[data-check]', ui.stage)?.remove(); ui.help.textContent = '';
    const box = document.createElement('div'); box.className = 'res'; box.innerHTML = `<div class="score">${right} of ${n}</div><div class="sub">still there after a break</div><div class="note">${acc >= .8 ? 'That is real memory, not just holding it for a minute.' : acc >= .5 ? 'Good. The ones that went had weak pictures: too small, too normal, or not touching the next one.' : 'Normal at first. Tonight, run through the list once in your head before bed and see what it does.'}</div><div class="fbtns"><button class="btn" data-done>${doneLabel()} <kbd>Enter</kbd></button></div>`;
    ui.stage.prepend(box); ui.stage.scrollTop = 0; $('[data-done]', F).onclick = () => done(); fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); done(); } };
  }
}

/* ════════════ PEG AND CARD TRAINER ════════════
   New pictures come in small sets. Each one has its own schedule, so the ones you miss or hesitate on return first. */
const DECK = ['S', 'H', 'D', 'C'].flatMap(s => ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'].map(r => ({ id: r + s, r, s, sy: { S: '♠', H: '♥', D: '♦', C: '♣' }[s], red: s === 'H' || s === 'D', w: CARD_WORDS[s][r] })));
const TRAIN = { peg: { total: 100, size: 10, name: 'pegs' }, card: { total: 52, size: 13, name: 'cards' } };
const TR_GAPS = [0, 1, 2, 4, 8, 16];
const trOf = k => { const all = S.tr || (S.tr = {}); return all[k] || (all[k] = { open: 0, last: 0, box: {} }); };
const solid = k => Object.values(trOf(k).box).filter(b => b.b >= 3).length;
function canOpen(k, day) {
  const t = trOf(k), D = TRAIN[k]; if (t.open >= D.total) return false; if (!t.open) return true; if (day - t.last < 3) return false;
  const bx = Array.from({ length: D.size }, (_, j) => (t.box[t.open - 1 - j] || { b: 0 }).b), at = b => bx.filter(x => x >= b).length / D.size;
  return at(2) >= .8 || (day - t.last >= 6 && at(1) >= .5); // never stuck on one set for good
}
function trainer(kind, o) {
  ROOM = kind === 'card' ? 'cards' : 'cipher';
  o = o || {}; const t = trOf(kind), D = TRAIN[kind], day = C().day, isNew = canOpen(kind, day), from = t.open, seenToday = new Set(), fast = [];
  const title = o.title || (kind === 'peg' ? 'Peg trainer' : 'Card trainer');
  const ask = (i, flip) => kind === 'card' ? { g: 'card', card: DECK[i], q: DECK[i].r + DECK[i].sy, a: DECK[i].w, kind: 'word', test: v => v === DECK[i].w || (!'JQK'.includes(DECK[i].r) && v[0] === DECK[i].s.toLowerCase() && [...majorCodes(DECK[i].s === 'H' ? v : v.slice(1))].includes(String(DECK[i].r === 'A' ? 1 : +DECK[i].r % 10))), i }
    : flip ? { g: 'peg', q: PEGS[i], a: i, show: pad2(i), small: true, i } : { g: 'peg', q: pad2(i), a: PEGS[i], code: pad2(i), kind: 'word', i };
  const quiz = () => {
    if (isNew) { t.open += D.size; t.last = day; save(); }
    const old = Array.from({ length: isNew ? from : t.open }, (_, i) => i).map(i => ({ i, b: t.box[i] || { b: 0, due: 0 } })).sort((x, y) => (x.b.due > day) - (y.b.due > day) || x.b.b - y.b.b || x.b.due - y.b.due).map(x => x.i);
    const fresh = isNew ? Array.from({ length: D.size }, (_, j) => from + j) : [];
    let bag = shuffle(fresh).map(i => ask(i, false)).concat(shuffle([...fresh.map(i => kind === 'peg' ? ask(i, true) : null).filter(Boolean), ...old.slice(0, isNew ? 6 : 18).map(i => ask(i, kind === 'peg' && Math.random() < .4))]));
    const opts = { title, accent: 'mem', count: bag.length, gen: () => bag.shift() || ask(R(0, t.open - 1), false), noAgain: true,
      onAns: (it, ok, ms) => {
        const b = t.box[it.i] || (t.box[it.i] = { b: 0, due: 0 });
        if (!ok) { b.b = Math.max(0, b.b - 2); b.due = day; seenToday.add(it.i); if (opts.count < 40) { bag.splice(Math.min(3, bag.length), 0, ask(it.i, false)); opts.count++; } }
        else { fast.push(ms); if (!seenToday.has(it.i)) { seenToday.add(it.i); b.b = ms < 6000 ? Math.min(5, b.b + 1) : Math.min(2, b.b + 1); b.due = day + TR_GAPS[b.b]; } }
        save();
      },
      onDone: s => { const left = t.open < D.total ? ` The next ${D.size} open once these stick.` : ''; const a = `<b>${t.open} of ${D.total}</b> ${D.name} opened, <b>${solid(kind)}</b> solid. Usual time ${(median(fast) / 1000).toFixed(1)}s.${left}`; const x = o.onDone ? o.onDone({ acc: s.acc }) : ''; return [a, x].filter(Boolean).join('<br>'); } };
    runQA(opts);
  };
  if (!isNew) return quiz();
  openFocus('mem'); clearInterval(F._t); const ui = frame(title, kind === 'peg' ? `new pegs ${pad2(from)}–${pad2(from + 9)}` : `new suit ${DECK[from].sy}`);
  const say = i => kind === 'peg' ? `${DIGIT_SOUNDS[Math.floor(i / 10)]} + ${DIGIT_SOUNDS[i % 10]}` : 'JQK'.includes(DECK[i].r) ? 'court card, a person' : `${DECK[i].s} + ${DIGIT_SOUNDS[DECK[i].r === 'A' ? 1 : +DECK[i].r % 10]}`;
  ui.stage.innerHTML = `<div class="stagehead"><h2>${kind === 'peg' ? 'Ten new pictures' : 'A new suit'}</h2><p>Look at each one for a few seconds. See the thing, don’t just read the word. <span class="kh"><kbd>Enter</kbd> when ready.</span></p></div><div class="study words newset">${Array.from({ length: D.size }, (_, j) => { const i = from + j; return `<div class="wcell loc"><small>${say(i)}</small><b>${kind === 'peg' ? pad2(i) : DECK[i].r + DECK[i].sy} = ${kind === 'peg' ? PEGS[i] : DECK[i].w}</b></div>`; }).join('')}</div>`;
  ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready'; ui.tap('I’m ready'); fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); quiz(); } };
}

/* ════════════ YOUR PALACE SPOTS ════════════ */
function showSpots(min, done) {
  openFocus('mem'); clearInterval(F._t); const ui = frame('Your memory palace', `${min} spots`), rows = Math.max(min, S.palace.length);
  ui.stage.innerHTML = `<div class="stagehead"><h2>${min > 10 ? `Stretch your route to ${min} spots` : `Pick ${min} spots in your home`}</h2><p>${min > 10 ? 'Carry on past your front door: the lift, the gate, the street, your college. Keep the order you would really walk.' : 'Stand at your front door and walk through. Change these to your real spots, in the order you pass them.'}</p></div><div class="recall doors">${Array.from({ length: rows }, (_, i) => `<label class="rcell"><span>${i + 1}</span><input data-sp value="${esc(S.palace[i] || '')}" placeholder="Spot ${i + 1}" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="40"></label>`).join('')}</div><p class="warn"></p><div class="fbtns" style="margin-top:14px"><button class="btn" data-ok>Save my route</button></div>`;
  const ins = $$('[data-sp]', ui.stage), go = () => {
    const v = ins.map(i => i.value.trim()).filter(Boolean), dup = v.find((x, i) => v.findIndex(y => y.toLowerCase() === x.toLowerCase()) !== i);
    if (dup) { $('.warn', ui.stage).textContent = `“${dup}” is in there twice. Every spot has to be different.`; return; }
    if (v.length < min) { $('.warn', ui.stage).textContent = `${min - v.length} more to go.`; (ins.find(i => !i.value.trim()) || ins[0]).focus(); return; }
    S.palace = v; save(); done();
  };
  ui.help.innerHTML = '<kbd>Enter</kbd> next box'; ui.tap('Next box', () => nextBox(ins)); $('[data-ok]', ui.stage).onclick = go;
  fkeys = e => { if (e.key !== 'Enter' || e.target.matches('button')) return; e.preventDefault(); const i = ins.indexOf(document.activeElement); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else go(); };
}

/* ════════════ THREE THINGS FROM YOUR READING ════════════ */
const lastNote = b => (S.notes || []).filter(x => x.b === b).pop();
function showNotes(st, done) {
  openFocus(BOOKS[st.b].color); clearInterval(F._t); const ui = frame(BOOKS[st.b].title, 'from memory');
  ui.stage.innerHTML = `<div class="stagehead"><h2>Three things you just read</h2><p>Don’t look back. Your own words, a few each.</p></div><div class="recall one">${[1, 2, 3].map(i => `<label class="rcell"><span>${i}</span><input data-nt autocomplete="off" maxlength="200"></label>`).join('')}</div><p class="warn"></p><div class="fbtns" style="margin-top:14px"><button class="btn" data-ok>Save</button></div>`;
  const ins = $$('[data-nt]', ui.stage); ins[0].focus();
  const go = () => { const v = ins.map(i => i.value.trim()); if (v.some(x => x.length < 3)) { $('.warn', ui.stage).textContent = 'All three. The one that takes effort is the one that helps.'; (ins.find(i => i.value.trim().length < 3)).focus(); return; } S.notes = (S.notes || []).concat({ d: dkey(), b: st.b, p: st.p, to: st.to, v }).slice(-100); save(); done(); };
  ui.help.innerHTML = '<kbd>Enter</kbd> next line'; ui.tap('Next', () => { const i = ins.indexOf(document.activeElement); if (i >= 0 && i < 2) ins[i + 1].focus(); else go(); }); $('[data-ok]', ui.stage).onclick = go;
  fkeys = e => { if (e.key !== 'Enter' || e.target.matches('button')) return; e.preventDefault(); const i = ins.indexOf(document.activeElement); if (i >= 0 && i < 2) ins[i + 1].focus(); else go(); };
}
function showRecallNote(st, done) {
  const nt = lastNote(st.b); if (!nt || nt.d === dkey()) return done();
  openFocus(BOOKS[st.b].color); clearInterval(F._t); const ui = frame(BOOKS[st.b].title, 'before you open it');
  ui.stage.innerHTML = `<div class="stagehead"><h2>What were your three things last time?</h2><p>${esc(chapName(nt.b, nt.p))}. Say them in your head first.</p></div><div class="notes" hidden>${nt.v.map(x => `<p>${esc(x)}</p>`).join('')}</div><div class="fbtns"><button class="btn" data-sh>Show me <kbd>Enter</kbd></button></div>`;
  let open = false; const go = () => { if (open) return done(); open = true; $('.notes', ui.stage).hidden = false; $('[data-sh]', ui.stage).innerHTML = 'Open the book <kbd>Enter</kbd>'; };
  ui.help.textContent = ''; $('[data-sh]', ui.stage).onclick = go; fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}

const DECODE = WORDS.filter(w => { const c = [...majorCodes(w)]; return c.length === 1 && c[0].length === 2 && c[0][0] !== '0'; });

/* faces for the names drill are drawn in agency.js */
const avatar = seed => mug(seed);

/* ════════════ 90-DAY COURSE ════════════ */
const PLAN_V = 5, CORE = ['badd', 'bsub', 'bmul', 'bdiv', 'pct'];
const BIG = [28, 56]; // full test days, compared with your starting line
const C = () => S.course || (S.course = { day: 1, log: {}, sr: {}, prog: null, lastDate: null });
const isDone = id => { const r = S.lessons[id]; return r && r.mastered; };
const weakLessons = () => COURSE_ORDER.map(L).filter(l => { const k = S.skill?.[l.drill]; return l.track === 'math' && seen(l.id) && k && k.n >= 6 && k.acc < .7; });
const SR_GAPS = [1, 2, 4, 7, 12, 20];
function srUpdate(id, acc) { const c = C(), r = c.sr[id] || (c.sr[id] = { box: 0, due: 0 }); r.box = acc >= .8 ? Math.min(r.box + 1, 5) : Math.max(0, r.box - 1); r.due = c.day + SR_GAPS[r.box]; r.acc = acc; save(); }
function srPick(list, used) {
  const sr = C().sr, ls = list.filter(l => l.drill && !used.includes(l.id));
  return ls.sort((a, b) => ((sr[a.id]?.due ?? 0) - (sr[b.id]?.due ?? 0)) || ((sr[a.id]?.acc ?? 0) - (sr[b.id]?.acc ?? 0)))[0] || null;
}
const weekOf = d => Math.ceil(d / 7);
/* which memory skill today: longest since last time, weighted by how much practice it needs */
const MEMW = { words: ['r1', 1], palace: ['r3', .9], numbers: ['r6', 1.2], names: ['r4', 1.1], cards: ['r7', 1.7], vocab: ['r11', .6], dates: ['r13', .5], pi: ['r16', .7] };
const MEMT = { words: 'Word list', palace: 'Memory palace', numbers: 'Long numbers', names: 'Names & faces', cards: 'Cards', vocab: 'Vocabulary', dates: 'Dates', pi: 'Pi' };
function pickMem(d, skip) {
  const ks = Object.keys(MEMW).filter(k => k !== skip && seen(MEMW[k][0]) && (k !== 'cards' || trOf('card').open) && (k !== 'palace' || S.palace.filter(Boolean).length >= 5));
  return ks.map(k => { const m = S.mem[k] || {}, h = m.hist && m.hist[m.hist.length - 1]; return [k, (d - (m.day || 0)) * MEMW[k][1] * (h && h.acc < .6 ? 1.4 : 1)]; }).sort((a, b) => b[1] - a[1]).map(x => x[0])[0] || null;
}
/* the trick furthest from its next level */
function focusPick(list, used) {
  const sc = l => { const k = S.skill?.[l.drill] || {}, r = k.rec || [], med = median(r.filter(x => x[0]).map(x => x[1])) / 1000, lv = k.lv || 1; return (k.flu ? 9 : lv) * 10 - Math.min(9, med ? med / TGT[l.drill][lv - 1] * 3 : 3) + (C().focus === l.id ? 15 : 0); };
  return list.filter(l => TGT[l.drill] && !used.includes(l.id)).sort((a, b) => sc(a) - sc(b))[0] || null;
}
const readNo = () => C().rd ?? C().day; // reading runs on its own counter, so test days never skip pages
const readStep = () => { const x = READING[readNo()]; return x ? [{ k: 'read', b: x.b, p: x.p, to: x.to, t: 'Read · ' + BOOKS[x.b].title, s: `${chapName(x.b, x.p)}, pages ${x.p}–${x.to}${seen('r17') ? ', then three things from memory' : ''}`, min: (x.b === 'mwe' ? 8 : 4) + (seen('r17') ? 1 : 0) }] : []; };
const againStep = () => S.last ? [{ k: 'again', t: 'Still in there?', s: 'Last session’s list, from cold', min: 1 }] : [];
const memStep = k => ({ k: 'mem', drill: k, keep: true, t: 'Memory · ' + MEMT[k], s: k === 'palace' ? 'Walk your route' : `${k === 'palace' ? '' : mlevel(k) + ' '}${{ words: 'words', numbers: 'digits', names: 'people', cards: 'cards', vocab: 'words', dates: 'dates', pi: 'decimals' }[k] || ''}${paceOf(k) && !MDEF[k].long ? `, goal ${secs(paceOf(k) * mlevel(k))}` : ''}`, min: memMins(k) });
const lessonSteps = l => {
  const out = [{ k: 'learn', id: l.id, t: 'Learn · ' + l.title, s: guideOf(l) ? 'Why it works, then 3 examples together' : 'How it works', min: guideOf(l) ? 4 : 2, isNew: true }];
  if (l.id === 'r3') out.push({ k: 'spots', n: 10, t: 'Your ten spots', s: 'Set up your own palace', min: 2 });
  if (l.id === 'r12') out.push({ k: 'spots', n: 26, t: 'Your 26 spots', s: 'Room for a whole deck', min: 3 });
  if (l.id === 'r7' || l.id === 'r5b') { out.push({ k: 'train', id: l.id, kind: l.id === 'r7' ? 'card' : 'peg', t: l.id === 'r7' ? 'Your first suit' : 'Practise · Pegs at speed', s: l.id === 'r7' ? '13 new pictures' : 'Aim for under two seconds each', min: 3 }); return out; }
  if (l.drill) out.push({ k: 'drill', id: l.id, t: 'Practise · ' + l.title, s: l.track === 'math' ? '8 questions, help is one key away' : 'With picture ideas to copy', count: 8, min: l.track === 'math' ? 2 : 3 });
  if (l.id === 'r5') out.push({ k: 'train', kind: 'peg', t: 'Your first ten pegs', s: '00 to 09', min: 2 });
  return out;
};
const testSteps = (name, full) => [
  { k: 'test', part: 'core', t: `${name} · maths`, s: '15 questions, same level every time', min: 3 },
  ...(full ? [] : [{ k: 'test', part: 'tricks', t: `${name} · tricks`, s: '8 questions from what you have learned', min: 2 }]),
  { k: 'test', part: 'words', t: `${name} · words`, s: 'How many can you lock in, in two minutes?', min: 4 },
  ...(full ? [{ k: 'test', part: 'digits', t: `${name} · digits`, s: 'How many in two minutes?', min: 3 }, { k: 'test', part: 'faces', t: `${name} · faces`, s: '20 people in 90 seconds. Get as many as you can', min: 3 }] : []),
];
const total = st => st.reduce((x, y) => x + (y.min || 3), 0);
function buildDay(d) {
  const st = [...againStep(), { k: 'warm', t: 'Warm-up sprint', s: 'Only things you already know', min: 2 }], c = C();
  if (d > 85) { const f = st.concat((FINALE[d] || FINALE[90]).map(x => x.k === 'mem' ? Object.assign(memStep(x.drill), x) : x)); return f.concat(readStep()); }
  const due = COURSE_ORDER.filter(id => INTRO[id] <= d && !seen(id)).map(L), test = d % 7 === 0;
  if (!S.base) { // everyone starts with the same test, so progress can be measured
    st.push(...testSteps('Starting line', true)); if (due[0]) st.push(...lessonSteps(due[0])); return st.concat(readStep());
  }
  const learned = COURSE_ORDER.filter(seen).map(L), math = learned.filter(l => l.track === 'math' && l.drill);
  if (test) {
    st.push(...testSteps(BIG.includes(d) ? `Day ${d} test` : `Week ${d / 7} checkpoint`, BIG.includes(d)));
    if (d === 7 && due[0]) st.push(...lessonSteps(due[0])); return st.concat(readStep());
  }
  const used = [], weak = c.fixed === d - 1 ? [] : weakLessons().slice(0, 1);
  weak.forEach(l => { used.push(l.id); st.push({ k: 'guide', id: l.id, t: 'Fix it · ' + l.title, s: 'Your weak spot, one step at a time', min: 2 }, { k: 'drill', id: l.id, t: 'Try again · ' + l.title, s: '8 questions, help is one key away', count: 8, min: 2 }); });
  const newL = due.slice(0, weak.length ? (due.length > 2 ? 1 : 0) : due.length > 1 ? 2 : 1);
  newL.forEach(l => { used.push(l.id); st.push(...lessonSteps(l)); });
  const rd = readStep(), rmin = rd.length ? (seen('r17') ? 6 : 5) : 0, newMem = newL.find(l => l.track === 'mem' && l.drill), trained = st.some(x => x.k === 'train');
  if (seen('r5') && !trained) {
    const cardsOn = seen('r7') && trOf('card').open, pegsOn = trOf('peg').open < 100, kind = cardsOn && (d % 2 === 0 || (!pegsOn && trOf('card').open < 52)) ? 'card' : 'peg', op = canOpen(kind, d);
    st.push({ k: 'train', kind, t: kind === 'peg' ? 'Peg trainer' : 'Card trainer', s: op ? (kind === 'peg' ? 'Ten new ones today' : 'A new suit today') : 'The ones you find hardest', min: 2 });
  }
  if (!newMem) { const k = pickMem(d); if (k) st.push(memStep(k)); }
  let room = 21 - total(st) - rmin;
  if (room >= 2 && math.length) {
    const ids = []; for (let i = 0; i < 5; i++) { const l = srPick(math, used); if (!l) break; used.push(l.id); ids.push(l.id); }
    if (ids.length) { const big = room >= 4 && ids.length > 2; st.push({ k: 'mix', ids, t: 'Mixed review', s: ids.map(id => L(id).title).join(' · '), count: big ? 15 : 10, min: big ? 4 : 3 }); room = 21 - total(st) - rmin; }
  }
  if (room >= 2 && math.length > 3) { const l = focusPick(math, newL.map(x => x.id)); if (l) st.push({ k: 'focus', id: l.id, t: 'Speed · ' + l.title, s: `Level ${lvOf(l.drill)}. Get under ${TGT[l.drill][lvOf(l.drill) - 1]}s each`, count: 10, min: 2 }); }
  return st.concat(rd);
}
/* shuffled rounds, so every trick appears and you have to choose the method yourself */
function mixGen(gens, lv) { let bag = []; return () => { if (!bag.length) bag = shuffle(gens); return GEN[bag.pop()](lv); }; }
function testDone(day, part) {
  const T = S.tests || (S.tests = []); let t = T.find(x => x.day === day); if (!t) T.push(t = { day, d: dkey() });
  Object.assign(t, part); save(); const f = Object.keys(part)[0]; return T.filter(x => x !== t && x[f] !== undefined).pop();
}
const vs = (p, f, now, unit) => !p ? 'That’s your starting line. Same test again in a few weeks.' : `Last time: ${p[f]}${unit}. Now: <b>${now}${unit}</b>.`;
const FINALE = {
  86: [{ k: 'qa', gen: 'hard', count: 20, t: 'Speed test · 20 hard ones', s: 'At your own level', min: 5 }, { k: 'mem', drill: 'names', t: 'Names & faces', min: 4 }, { k: 'train', kind: 'peg', t: 'Peg trainer', s: 'All 100', min: 2 }],
  87: [{ k: 'qa', gen: 'dow', count: 10, t: 'Calendar challenge', s: '10 dates, name the day', min: 4 }, { k: 'mem', drill: 'cards', t: 'Cards', s: 'Push your deck record' }],
  88: [{ k: 'mem', drill: 'pi', t: 'Pi', s: 'As far as you can go' }, { k: 'mem', drill: 'palace', t: 'Memory palace', s: 'Every spot you can' }, { k: 'qa', gen: 'cube', count: 8, t: 'Cube roots', s: 'The finale trick', min: 2 }],
  89: [{ k: 'mem', drill: 'cards', t: 'Cards · the big one', s: 'Your record attempt' }, { k: 'qa', gen: 'life', count: 10, t: 'Real-life round', s: 'Tips, splits, GST', min: 3 }],
  90: [{ k: 'qa', gen: 'exam', count: 20, t: 'Final exam', s: '20 questions from every trick', min: 6 }, ...testSteps('Final test', true)],
};
function dayPlan() {
  const c = C();
  if (!c.prog || c.prog.day !== c.day || (c.prog.v !== PLAN_V && !c.prog.i)) { c.prog = { v: PLAN_V, day: c.day, steps: buildDay(Math.min(c.day, COURSE_DAYS)), i: 0 }; save(); }
  if (c.prog.v !== PLAN_V) { if (!c.prog.steps.some(s => s.k === 'read')) c.prog.steps.push(...readStep()); c.prog.v = PLAN_V; save(); } // a day already under way gets its reading too
  return c.prog;
}
const finished = () => C().day > COURSE_DAYS;
const doneToday = () => C().lastDate === dkey();
/* start each memory drill at the level the test shows, instead of making you climb there */
function placeAt(k, right, t) { const D = MDEF[k], m = S.mem[k] || (S.mem[k] = { n: D.n, best: 0, runs: 0, hist: [] }), n = Math.min(D.max, Math.floor(right / 2) * 2); if (n > m.n) m.n = n; if (!m.pace && right >= 5 && t) m.pace = Math.max(D.floor, Math.min(20, t / right)); save(); }

function runTest(st) {
  const day = C().day, first = !(S.tests || []).some(t => t.words2 !== undefined);
  if (st.part === 'words') return MEM.words({ title: st.t, n: 70, limit: 120, test: true, onDone: s => { if (first) placeAt('words', s.right, s.t); return vs(testDone(day, { words2: s.right }), 'words2', s.right, ' words'); } });
  if (st.part === 'digits') return MEM.numbers({ title: st.t, n: 120, limit: 120, test: true, onDone: s => vs(testDone(day, { digits2: s.right }), 'digits2', s.right, ' digits') });
  if (st.part === 'faces') return MEM.names({ title: st.t, n: 20, limit: 90, test: true, onDone: s => vs(testDone(day, { faces2: s.right }), 'faces2', s.right, ' of 20') });
  if (st.part === 'tricks') {
    const g = COURSE_ORDER.filter(seen).map(L).filter(l => TGT[l.drill] && !CORE.includes(l.drill)).map(l => l.drill);
    return runQA({ title: st.t, gen: mixGen(g.length ? g : ['mul11'], 1), count: 8, exam: true, accent: 'math', onDone: s => { testDone(day, { tacc: s.acc, tavg: s.avg }); return 'New tricks join this one every week, so watch the score more than the speed.'; } });
  }
  return runQA({ title: st.t, gen: mixGen(CORE, 2), count: 15, exam: true, accent: 'math', onDone: s => {
    const p = testDone(day, { acc: s.acc, avg: s.avg }); if (!p || p.avg === undefined) return 'That’s your starting line. The same test comes back every week.';
    return `Last time: ${Math.round(p.acc * 100)}% at ${(p.avg / 1000).toFixed(1)}s each. Now: <b>${Math.round(s.acc * 100)}% at ${(s.avg / 1000).toFixed(1)}s</b>.`;
  } });
}
function runStep(st, done) {
  ROOM = stepRoom(st);
  F._next = done;
  const step = () => { F._next = null; done(); };
  if (st.k === 'again') return showAgain(step);
  if (st.k === 'spots') return showSpots(st.n, step);
  if (st.k === 'train') return trainer(st.kind, { title: st.t, onDone: s => { if (st.id) recordLesson(st.id, { acc: s.acc, total: 10 }); return ''; } });
  if (st.k === 'warm') return runQA({ title: st.t, gen: GEN.sprint, seconds: 90, accent: 'math', onDone: sm => { S.sprints.push({ d: dkey(), c: sm.correct, a: +sm.acc.toFixed(2) }); save(); const best = Math.max(...S.sprints.map(x => x.c)); return S.sprints.length > 1 && sm.correct >= best ? '🔥 New personal best.' : `Best so far: ${best}`; } });
  if (st.k === 'learn') return showLearn(L(st.id));
  if (st.k === 'read') return showRecallNote(st, () => { F._next = () => { const c = C(); c.rd = readNo() + 1; c.rdOn = dkey(); save(); if (seen('r17')) showNotes(st, step); else step(); }; showRead(st); });
  if (st.k === 'qa') return runQA({ title: st.t, gen: () => GEN[st.gen](), count: st.count, accent: 'math' });
  if (st.k === 'guide') return runGuided({ title: st.t, gen: L(st.id).drill });
  if (st.k === 'focus') { C().focus = st.id; save(); return runQA({ title: st.t, gen: () => GEN[L(st.id).drill](), count: st.count, accent: 'math', onDone: s => { srUpdate(st.id, s.acc); return goalNote(L(st.id).drill); } }); }
  if (st.k === 'mix') {
    return runQA({ title: st.t, gen: mixGen(st.ids.map(id => L(id).drill)), count: st.count, accent: 'math', onDone: s => {
      st.ids.forEach(id => { const r = s.res.filter(x => x.g === L(id).drill); if (r.length) { const acc = r.filter(x => x.ok).length / r.length; srUpdate(id, acc); } });
      const w = weakLessons()[0]; return w ? `<b>${esc(w.title)}</b> is your weak spot. We’ll go through it again soon.` : s.acc >= .9 ? 'You’re picking the right method each time. That’s the real skill.' : 'Anything you missed comes back sooner.';
    } });
  }
  if (st.k === 'test') return runTest(st);
  if (st.k === 'mem' && st.test) return runTest({ t: st.t, part: 'words' });
  if (st.k === 'mem') { const day = C().day; return MEM[st.drill]({ title: st.t, keep: st.keep, onDone: () => { S.mem[st.drill].day = day; save(); return ''; } }); }
  const l = L(st.id);
  if (l.track === 'math') return runQA({ title: st.t, gen: () => GEN[l.drill](), count: st.count || 10, accent: 'math', onDone: s => { srUpdate(l.id, s.acc); return [recordLesson(l.id, s), goalNote(l.drill)].filter(Boolean).join('<br>'); } });
  MEM[l.drill]({ title: st.t, keep: true, n: l.drillN, onDone: s => { if (S.mem[l.drill]) S.mem[l.drill].day = C().day; return recordLesson(l.id, { acc: s.acc, total: 10 }); } });
}
function runSession() {
  if (doneToday() || finished()) return;
  if (!haveBooks()) return booksView();
  const pl = dayPlan(); SESSION = true; lastRoom = null; lastObj = 'folder';
  const go = () => { if (pl.i >= pl.steps.length) return finishDay(pl); SESSION = true; const s = pl.steps[pl.i]; walkTo(s, () => { SESSION = true; runStep(s, () => { pl.i++; save(); go(); }); }); };
  go();
}
function runExtra() {
  const known = COURSE_ORDER.filter(seen).map(L), m = known.filter(l => l.track === 'math' && l.drill), f = focusPick(m, []), k = pickMem(C().day);
  const steps = [{ k: 'warm', t: 'Bonus sprint' }];
  if (f) steps.push({ k: 'drill', id: f.id, t: 'Bonus · ' + f.title, count: 10 });
  if (trOf('peg').open) steps.push({ k: 'train', kind: 'peg', t: 'Bonus · Pegs' });
  if (k) steps.push({ k: 'mem', drill: k, t: 'Bonus · ' + MEMT[k] });
  if (C().rdOn !== dkey()) steps.unshift(...readStep()); // the day was closed without any reading
  let i = 0; SESSION = true; lastRoom = null;
  const go = () => { if (i >= steps.length) { SESSION = false; extraDay(); return closeFocus(true); } SESSION = true; walkTo(steps[i], () => { SESSION = true; runStep(steps[i], () => { i++; go(); }); }); };
  go();
}
/* start against now, from the tests that never change */
function beforeAfter() {
  const T = S.tests || [], row = (name, f, show, better) => { const a = T.filter(t => t[f] !== undefined && t.words2 !== undefined); if (!a.length) return ''; const x = a[0][f], y = a[a.length - 1][f]; return `<tr><td>${name}</td><td>${show(x)}</td><td>${a.length > 1 ? `<b>${show(y)}</b>` : '–'}</td><td>${a.length > 1 && x ? better(x, y) : ''}</td></tr>`; };
  const up = (x, y) => y === x ? 'same' : `${y > x ? '+' : '−'}${Math.abs(Math.round((y - x) / x * 100))}%`;
  const r = row('Maths, right', 'acc', v => Math.round(v * 100) + '%', () => '') + row('Maths, per question', 'avg', v => (v / 1000).toFixed(1) + 's', (x, y) => y < x ? `${(x / y).toFixed(1)}× as fast` : 'same or slower') + row('Words in 2 minutes', 'words2', v => v, up) + row('Digits in 2 minutes', 'digits2', v => v, up) + row('Faces in 90 seconds', 'faces2', v => v + '/20', up);
  return r ? `<table class="ptab"><tr><th>Test</th><th>Start</th><th>Now</th><th></th></tr>${r}</table>` : '';
}
function finishDay(pl) {
  const c = C(), d = pl.day; c.log[d] = dkey(); c.lastDate = dkey(); c.day = d + 1; c.prog = null; if (c.rd === undefined) c.rd = d; if (pl.steps.some(x => x.k === 'guide')) c.fixed = d; if ((S.tests || []).some(t => t.faces2 !== undefined)) S.base = S.base || dkey(); markBlock('session'); save();
  const nxt = !finished() && buildDay(c.day).find(s => s.isNew);
  clearInterval(F._t); SESSION = false; F._next = null; ROOM = null; lastRoom = null; endOfDay(d, pl, nxt);
}
function showLearn(l) {
  openFocus(l.track); const ui = frame(l.title, l.track === 'math' ? 'new trick' : 'new technique'); clearInterval(F._t);
  ui.stage.innerHTML = `<div class="learn ${l.track}"><div><div class="eyebrow">${esc(l.tag)}</div><h2>${esc(l.title)}</h2><ol class="lsteps">${l.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${WHY[l.id] ? `<div class="lwhy"><b>Why it works</b>${esc(WHY[l.id])}</div>` : ''}${l.flex ? `<div class="lflex">${esc(l.flex)}</div>` : ''}</div>
    <div class="lex"><div class="eyebrow">Worked example</div><div class="q">${esc(l.example.q)}</div><ol>${l.example.w.map(w => `<li>${esc(w)}</li>`).join('')}</ol><div class="ans">${esc(l.example.a)}</div>
    <button class="btn" data-go style="margin-top:22px">${guideOf(l) ? 'Let’s do one together' : l.drill ? 'Got it, let’s try' : 'Got it'} <kbd>Enter</kbd></button></div></div>`;
  ui.help.innerHTML = 'Read it once, try the example in your head, then <kbd>Enter</kbd>';
  const go = () => { const r = S.lessons[l.id] || (S.lessons[l.id] = { runs: 0, best: 0 }); r.seen = dkey(); if (!l.drill) { r.mastered = true; r.best = 1; r.runs++; } logRes('Learned · ' + l.title, { note: 'In the manual' }); save(); const g = guideOf(l); g ? runGuided({ title: l.title, gen: g }) : closeFocus(); };
  $('[data-go]', F).onclick = go; fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
function showRead(st) {
  const b = BOOKS[st.b]; openFocus(b.color); const ui = frame(b.title, `${chapName(st.b, st.p)}, pages ${st.p}–${st.to}`);
  ui.stage.classList.add('readmode');
  ui.stage.innerHTML = `<iframe src="${pdfSrc(st.b, st.p)}" title="${esc(b.title)}"></iframe>`;
  ui.help.innerHTML = `Read <b>${esc(chapName(st.b, st.p))}</b>, pages <b>${st.p}–${st.to}</b> (about ${st.to - st.p + 1} pages) <button class="btn sm" data-go style="margin-left:14px">Done reading</button>`;
  ui.help.classList.add('keep'); mountBook($('iframe', ui.stage), bookURL[st.b], st.p, offsetOf(st.b));
  const t0 = Date.now(); F._t = setInterval(() => ui.clock.textContent = Math.floor((Date.now() - t0) / 60000) + 'm', 1000); ui.clock.textContent = '0m';
  const go = () => { S.books[st.b].page = st.to; logRes('Read · ' + b.title, { note: `Pages ${st.p}–${st.to}` }); save(); closeFocus(); };
  $('[data-go]', F).onclick = go; fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
function streak() {
  const full = k => { const d = S.days[k]; return d && d.done && (d.done.session || Object.keys(d.done).length >= 4); };
  let n = 0, d = new Date(); if (!full(dkey(d))) d.setDate(d.getDate() - 1);
  while (full(dkey(d))) { n++; d.setDate(d.getDate() - 1); } return n;
}

/* ════════════ VIEWS ════════════ */
const V = $('#view');
const statusChip = id => { const r = S.lessons[id], l = L(id); if (r?.mastered) return '<span class="chip ok">✓ Mastered</span>'; if (r?.runs) return `<span class="chip ${l.track}">Best ${Math.round(r.best * 100)}%</span>`; return '<span class="chip">New</span>'; };

const VIEWS = {
  today() { homeView(); },
  learn() {
    const col = tr => { const ls = LESSONS.filter(l => l.track === tr).sort((a, b) => INTRO[a.id] - INTRO[b.id]); return `<div><div class="track-head"><span class="dot ${tr}"></span><h2>${tr === 'math' ? 'Mental math' : 'Memory'}</h2><span class="muted">${ls.filter(l => isDone(l.id)).length}/${ls.length}</span></div>
      <div class="lessons">${ls.map((l, i) => `<a class="lrow" href="#/lesson/${l.id}"><span class="num">${pad2(i + 1)}</span><div><b>${esc(l.title)}</b><small>${esc(l.tag)} · day ${INTRO[l.id]}</small></div>${statusChip(l.id)}</a>`).join('')}</div></div>`; };
    V.innerHTML = `<div class="head"><div><h1>Field manual</h1><p class="lede">Every trick, in the order that builds on itself. Your daily file picks the next one for you, or you can jump in anywhere.</p></div></div>
      <div class="grid g2" style="gap:28px">${col('math')}${col('mem')}</div>`;
  },
  lesson(id, q) {
    const l = L(id); if (!l) return VIEWS.learn();
    const r = S.lessons[id], fromToday = q.get('today');
    const ref = b => `<a class="bookref" href="#/read/${b.b}/${b.p}"><div class="spine ${b.b}">${b.b.toUpperCase()}</div><div class="sp"><b>${BOOKS[b.b].title}</b><small class="muted" style="display:block">${esc(chapName(b.b, b.p))}</small></div><span class="btn ghost sm">Open</span></a>`;
    V.innerHTML = `<div class="${l.track}"><div class="head"><div><a class="eyebrow" href="#/learn">← ${l.track === 'math' ? 'Mental math' : 'Memory'}</a><h1>${esc(l.title)}</h1><p class="lede">${esc(l.tag)}</p></div>
      <div class="row">${statusChip(id)}${guideOf(l) ? '<button class="btn ghost" data-guide>Walk me through it</button>' : ''}${l.drill ? `<button class="btn ${l.track}" data-drill>Start drill <kbd>Enter</kbd></button>` : `<button class="btn ${l.track}" data-read>Got it <kbd>Enter</kbd></button>`}</div></div>
      <div class="lesson"><div class="card"><div class="eyebrow" style="margin-bottom:16px">How it works</div><ol class="steps">${l.steps.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol>${WHY[id] ? `<div class="why"><b>Why it works</b><p>${esc(WHY[id])}</p></div>` : ''}${l.flex ? `<div class="flex">${esc(l.flex)}</div>` : ''}</div>
      <div class="grid"><div class="example"><div class="eyebrow">Worked example</div><div class="q">${esc(l.example.q)}</div><ol>${l.example.w.map(w => `<li>${esc(w)}</li>`).join('')}</ol><div class="ans">${esc(l.example.a)}</div></div>
      ${l.book ? `<div class="card"><div class="eyebrow" style="margin-bottom:12px">In the book</div><div class="grid" style="gap:8px">${ref(l.book)}${l.book2 ? ref(l.book2) : ''}</div></div>` : ''}
      ${r?.runs ? `<div class="card"><div class="eyebrow">Your record</div><p style="margin-top:6px">${r.runs} run${r.runs > 1 ? 's' : ''} · best ${Math.round(r.best * 100)}% · last ${Math.round((r.lastAcc || 0) * 100)}%</p></div>` : ''}</div></div></div>`;
    const go = () => {
      if (!l.drill) { S.lessons[id] = Object.assign(S.lessons[id] || { runs: 0, best: 1 }, { runs: (r?.runs || 0) + 1, mastered: true, best: 1, last: dkey() }); if (fromToday) markBlock(fromToday); save(); route(); return; }
      lessonDrill(l, () => { if (fromToday) { markBlock(fromToday); history.replaceState(null, '', '#/today'); } });
    };
    const gd = $('[data-guide]'); if (gd) gd.onclick = () => { ROOM = 'manual'; runGuided({ title: l.title, gen: guideOf(l) }); };
    const b = $('[data-drill],[data-read]'); b.onclick = go; VIEWS._enter = go;
  },
  drills() {
    const ml = LESSONS.filter(l => l.track === 'math' && l.drill);
    const sprints = S.sprints.slice(-1)[0];
    V.innerHTML = `<div class="head"><div><h1>Arithmetic</h1><p class="lede">Every maths trick has its own drill. Right answers move on by themselves, so keep typing.</p></div></div>
      <div class="grid g3"><div class="card dcard sprint"><span class="eyebrow">Sprint</span><div class="lvl">60 · 90 · 120s</div><p>Mixed sums, plus any tricks you’ve started. Last: ${sprints ? sprints.c + ' right' : 'none yet'}.</p><div class="row"><button class="btn math sm" data-s="60">60s</button><button class="btn math sm" data-s="90">90s</button><button class="btn math sm" data-s="120">120s</button></div></div>
      ${ml.map(l => `<div class="card dcard"><div class="row"><span class="eyebrow sp">${esc(l.tag)}</span>${statusChip(l.id)}</div><h3>${esc(l.title)}</h3><p>${esc(l.example.q)} = ${esc(l.example.a)}</p><div class="row"><button class="btn math sm" data-l="${l.id}">Drill · 12</button><a class="btn ghost sm" href="#/lesson/${l.id}">Lesson</a></div></div>`).join('')}</div>`;
    $$('[data-s]').forEach(b => b.onclick = () => runQA({ title: 'Sprint', gen: GEN.sprint, seconds: +b.dataset.s, accent: 'math', onDone: s => { if (+b.dataset.s === 90) S.sprints.push({ d: dkey(), c: s.correct, a: +s.acc.toFixed(2) }); save(); return ''; } }));
    $$('[data-l]').forEach(b => b.onclick = () => lessonDrill(L(b.dataset.l)));
  },
  memory() {
    const dr = [['words', 'Word list', 'Remember a list in order. Gets longer, then faster.', 'words'], ['palace', 'Memory palace', 'One item per spot along your own route.', 'spots'], ['numbers', 'Numbers', 'Long digit strings using your peg words.', 'digits'], ['names', 'Names & faces', 'Meet people, then name them shuffled.', 'people'], ['cards', 'Cards', 'Remember a run of playing cards in order.', 'cards'], ['major', 'Peg trainer', 'Number pictures, ten at a time. The ones you miss come back first.', 'of 100'], ['cardt', 'Card pictures', 'One suit at a time, until each card is instant.', 'of 52'], ['vocab', 'Vocabulary', 'Hard words with keyword images, spaced for review.', 'words'], ['dates', 'Dates', 'Historic years locked in with pegs.', 'dates'], ['pi', 'Pi', 'Decimals of π, more each time you nail it.', 'digits']];
    V.innerHTML = `<div class="head"><div><h1>Memory</h1><p class="lede">All of it adjusts to you. Ace a drill and it gets harder, struggle and it eases off.</p></div></div>
      <div class="grid g3">${dr.map(([k, t, s, u]) => `<div class="card dcard rm" data-r="${MROOM[k]}">${mini(MROOM[k])}<span class="eyebrow">${ROOMS[MROOM[k]].n}</span><h3>${t}</h3><div class="lvl">${k === 'palace' ? Math.min(mlevel(k), S.palace.filter(Boolean).length) : k === 'major' ? trOf('peg').open : k === 'cardt' ? trOf('card').open : mlevel(k)} <span style="font-size:15px;color:var(--mut);font-weight:600">${u}</span></div><p>${s}${S.mem[k]?.best ? ` Best: ${S.mem[k].best}.` : ''}</p><button class="btn mem sm" data-m="${k}" style="align-self:flex-start">Start</button></div>`).join('')}</div>
      <div class="section grid g2" style="align-items:start"><div class="card"><div class="row" style="margin-bottom:6px"><h2 class="sp">Your memory palace</h2><button class="btn ghost sm" data-add>+ Spot</button></div><p class="muted" style="margin-bottom:16px">Walk through your home in a fixed order. Name each spot. Use the same route every time.</p>
        <div class="palace-list">${S.palace.map((p, i) => `<label><span>${i + 1}</span><input class="field" data-p="${i}" value="${esc(p)}" placeholder="Spot ${i + 1}"></label>`).join('')}</div></div>
      <div class="card"><h2 style="margin-bottom:12px">Major System</h2><div class="sounds">${DIGIT_SOUNDS.map((s, i) => `<div><b>${i}</b><small>${s}</small></div>`).join('')}</div>
        <div class="pegs">${PEGS.map((w, i) => `<div class="peg"><b>${pad2(i)}</b><small>${w}</small></div>`).join('')}</div></div></div>`;
    $$('[data-m]').forEach(b => b.onclick = () => MEM[b.dataset.m]({}));
    $$('[data-p]').forEach(i => i.onchange = () => { S.palace[+i.dataset.p] = i.value.trim(); save(); });
    $('[data-add]').onclick = () => { if (S.palace.length < 30) { S.palace.push(''); save(); route(); setTimeout(() => $$('[data-p]').pop().focus(), 0); } };
  },
  library() {
    const lessonsIn = (b, c, nx) => LESSONS.filter(l => [l.book, l.book2].some(r => r && r.b === b.id && r.p >= c.p && (!nx || r.p < nx.p)));
    V.innerHTML = `<div class="head"><div><h1>Library</h1><p class="lede">Your own copies open here and never leave this device. Read a chapter and tick it off. The lessons that go with it sit right beside it.</p></div></div>
      <div class="books">${Object.values(BOOKS).map(b => { const rd = S.books[b.id].read; return `<div class="book"><div class="cover ${b.id}"><div><div class="eyebrow" style="color:rgba(255,255,255,.75)">${esc(b.author)}</div><h2 style="margin-top:8px">${esc(b.title)}</h2></div>
        <div>${bookURL[b.id] ? `<div class="row"><span class="sp" style="font-size:13px">${rd.length} of ${b.chapters.length} chapters · bookmark p. ${S.books[b.id].page}</span><a class="btn sm" style="background:#fff;color:#111" href="#/read/${b.id}/${S.books[b.id].page}">Continue</a></div>` : `<div class="row"><span class="sp" style="font-size:13px">Not added yet. Your PDF stays on this device.</span>${bookPicker(b.id, 'Add your PDF')}</div>`}<div class="prog"><i style="width:${rd.length / b.chapters.length * 100}%"></i></div></div></div>
        ${bookURL[b.id] ? `<div class="row bookops"><span class="muted sp" style="font-size:13px">Chapters opening on the wrong page? Your copy may be a different edition. Shift it:</span><button class="btn ghost sm" data-off="${b.id}:-1">−1</button><b style="min-width:34px;text-align:center">${offsetOf(b.id) > 0 ? '+' : ''}${offsetOf(b.id)}</b><button class="btn ghost sm" data-off="${b.id}:1">+1</button><button class="btn ghost sm" data-drop="${b.id}">Remove</button></div>` : ''}<div class="chapters">${b.chapters.map((c, i) => { const ls = lessonsIn(b, c, b.chapters[i + 1]); return `<div class="ch${rd.includes(c.n) ? ' read' : ''}"><span class="n">${c.n}</span><div><a class="t" href="#/read/${b.id}/${c.p}">${esc(c.t)}</a>${ls.length ? `<div class="row wrap" style="gap:4px;margin-top:4px">${ls.map(l => `<a class="chip ${l.track}" href="#/lesson/${l.id}">${esc(l.title)}</a>`).join('')}</div>` : ''}</div><span class="muted" style="font:12px var(--mono)">p.${c.p}</span><button class="tick" data-tick="${b.id}:${c.n}" title="Mark read">✓</button></div>`; }).join('')}</div></div>`; }).join('')}</div>`;
    wireBookPickers(V);
    $$('[data-off]').forEach(x => x.onclick = () => { const [id, dlt] = x.dataset.off.split(':'); S.bookOffset = S.bookOffset || {}; S.bookOffset[id] = offsetOf(id) + +dlt; save(); route(); });
    $$('[data-drop]').forEach(x => x.onclick = () => dropBook(x.dataset.drop));
    $$('[data-tick]').forEach(t => t.onclick = () => { const [b, n] = t.dataset.tick.split(':'), rd = S.books[b].read, i = rd.indexOf(n); i < 0 ? rd.push(n) : rd.splice(i, 1); save(); route(); });
  },
  read(bid, page, q) {
    const b = BOOKS[bid]; if (!b || !bookURL[bid]) return VIEWS.library(); page = +page || S.books[bid].page;
    V.innerHTML = `<div class="reader"><header><a class="btn ghost sm" href="#/library">← Library</a><b>${esc(b.title)}</b>
      <select data-ch>${b.chapters.map(c => `<option value="${c.p}" ${c.p <= page ? 'selected' : ''}>${c.n} · ${esc(c.t)}</option>`).join('')}</select><span class="sp"></span>
      <span class="muted" style="font-size:13px">Bookmark page</span><input type="number" min="1" max="${b.pages}" value="${page}" data-bm><button class="btn ghost sm" data-save>Save</button>
      ${q.get('today') ? `<button class="btn ${b.color === 'math' ? 'math' : 'mem'} sm" data-did>Done reading ✓</button>` : ''}</header>
      <iframe src="${pdfSrc(bid, page)}" title="${esc(b.title)}"></iframe></div>`;
    S.books[bid].page = page; save();
    mountBook($('iframe', V), bookURL[bid], page, offsetOf(bid), p => { const bm = $('[data-bm]'); if (bm) bm.value = p; });
    $('[data-ch]').onchange = e => location.hash = `#/read/${bid}/${e.target.value}${q.get('today') ? '?today=1' : ''}`;
    $('[data-save]').onclick = () => { S.books[bid].page = +$('[data-bm]').value || page; save(); $('[data-save]').textContent = 'Saved ✓'; };
    const did = $('[data-did]'); if (did) did.onclick = () => { S.books[bid].page = +$('[data-bm]').value || page; markBlock('read'); location.hash = '#/today'; };
  },
  progress() {
    const sp = S.sprints.slice(-24), mx = Math.max(10, ...sp.map(x => x.c));
    const days = []; const d0 = new Date(); d0.setDate(d0.getDate() - 7 * 16 + 1 - d0.getDay());
    for (let i = 0; i < 7 * 16; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); if (d > new Date()) break; const n = Object.keys(S.days[dkey(d)]?.done || {}).length; days.push(n === 0 ? '' : S.days[dkey(d)].done.session ? 'l3' : n < 3 ? 'l1' : n < 6 ? 'l2' : 'l3'); }
    const trained = Object.values(S.days).filter(d => Object.keys(d.done || {}).length).length;
    const mb = [['words', 'Word list'], ['palace', 'Palace'], ['numbers', 'Digits'], ['names', 'Names'], ['cards', 'Cards']];
    V.innerHTML = `<div class="head"><div><h1>Your record</h1><p class="lede">Where you started, and where you are now.</p></div></div>
      <div class="grid g4"><div class="card stat"><span class="eyebrow">Streak</span><div class="n">${streak()}</div><span class="muted">days</span></div><div class="card stat"><span class="eyebrow">Days trained</span><div class="n">${trained}</div><span class="muted">total</span></div>
      <div class="card stat"><span class="eyebrow">Lessons</span><div class="n">${LESSONS.filter(l => isDone(l.id)).length}</div><span class="muted">of ${LESSONS.length} mastered</span></div><div class="card stat"><span class="eyebrow">Best sprint</span><div class="n">${sp.length ? Math.max(...S.sprints.map(x => x.c)) : '–'}</div><span class="muted">right in 90s</span></div></div>
      <div class="section grid g2"><div class="card"><h2>90-second sprint</h2><p class="muted">Correct answers per sprint, last ${sp.length || 0}</p>${sp.length ? `<div class="chart">${sp.map(x => `<i style="height:${x.c / mx * 100}%"><span>${x.c}</span></i>`).join('')}</div>` : '<p style="margin-top:20px">Do a warm-up sprint to start the chart.</p>'}</div>
      <div class="card"><h2>Last 16 weeks</h2><p class="muted" style="margin-bottom:14px">Each square is a day. Brighter means more done.</p><div class="heat">${days.map(c => `<i class="${c}"></i>`).join('')}</div></div></div>
      ${beforeAfter() ? `<div class="section card"><h2>Start and now</h2><p class="muted" style="margin-bottom:14px">The same tests every time, so nothing here can flatter you.${(S.delay || []).length ? ` Lists still there a session later: <b>${Math.round(S.delay.slice(-10).reduce((x, y) => x + y.acc, 0) / Math.min(10, S.delay.length) * 100)}%</b>.` : ''}</p>${beforeAfter()}</div>` : ''}
      <div class="section grid g2"><div class="card"><h2>Weekly checkpoint</h2><p class="muted" style="margin-bottom:14px">The same level of test every 7th day, so this is your real improvement.</p>${(S.tests || []).length ? `<table class="ptab"><tr><th>Day</th><th>Right</th><th>Speed</th><th>Words</th></tr>${S.tests.map(t => `<tr><td>${t.day}</td><td>${t.acc === undefined ? '–' : Math.round(t.acc * 100) + '%'}</td><td>${t.avg ? (t.avg / 1000).toFixed(1) + 's' : '–'}</td><td>${t.words2 !== undefined ? t.words2 : t.mem === undefined ? '–' : Math.round(t.mem * 12) + '/12'}</td></tr>`).join('')}</table>` : '<p>Your first one is in your next session.</p>'}</div>
      <div class="card"><h2>Skill by skill</h2><p class="muted" style="margin-bottom:14px">Weakest first. Anything under 70% gets taught again.</p>${Object.keys(S.skill || {}).some(g => LESSONS.some(l => l.drill === g)) ? `<table class="ptab"><tr><th>Trick</th><th>Level</th><th>Right</th><th>First</th><th>Now</th></tr>${Object.entries(S.skill).map(([g, k]) => [LESSONS.find(l => l.drill === g && l.track === 'math'), k]).filter(x => x[0]).sort((a, b) => a[1].acc - b[1].acc).map(([l, k]) => `<tr><td>${esc(l.title)}</td><td>${k.flu ? '🏆' : (k.lv || 1) + ' of 3'}</td><td>${Math.round(k.acc * 100)}%</td><td>${k.first ? (k.first / 1000).toFixed(1) + 's' : '–'}</td><td>${k.ms ? (k.ms / 1000).toFixed(1) + 's' : '–'}</td></tr>`).join('')}</table>` : '<p>Fills in after your next session.</p>'}</div></div>
      <div class="section grid g2"><div class="card"><h2 style="margin-bottom:14px">Memory bests</h2><div class="grid g3">${mb.map(([k, t]) => `<div><span class="eyebrow">${t}</span><div style="font:800 30px var(--disp);color:var(--mem)">${S.mem[k]?.best || '–'}</div><small class="muted">level now ${mlevel(k)}${paceOf(k) && !MDEF[k].long ? `, ${paceOf(k).toFixed(1)}s each` : ''}</small></div>`).join('')}</div></div>
      <div class="card"><h2 style="margin-bottom:14px">Lessons</h2><div class="mastery">${LESSONS.map(l => `<span class="${isDone(l.id) ? 'ok' : S.lessons[l.id]?.runs ? 'tried' : ''}">${esc(l.title)}</span>`).join('')}</div></div></div>
      <div class="section card row wrap"><div class="sp"><h3>Backup</h3><p class="muted">Your progress lives in this browser. Save a copy now and then.</p></div><button class="btn ghost sm" data-exp>Export</button><label class="btn ghost sm">Import<input type="file" accept=".json" hidden data-imp></label></div>`;
    $('[data-exp]').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = `mind-gym-backup-${dkey()}.json`; a.click(); };
    $('[data-imp]').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const s = JSON.parse(t); if (s.v) { S = Object.assign(DEF(), s); save(); route(); } } catch (err) { alert('That file isn’t a Mind Gym backup.'); } }); };
  },
};

function route() {
  const [path, qs] = (location.hash.slice(2) || 'today').split('?'); const [v, ...args] = path.split('/'); const q = new URLSearchParams(qs || '');
  VIEWS._enter = null;
  (VIEWS[v] || VIEWS.today)(...args, q);
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v || (v === 'lesson' && a.dataset.v === 'learn') || (v === 'read' && a.dataset.v === 'library')));
  document.body.dataset.view = VIEWS[v] ? v : 'today';
  if (v !== 'read') window.scrollTo(0, 0);
}
document.addEventListener('keydown', e => { if (F.hidden && e.key === 'Enter' && !e.target.matches('input,textarea,select,button,a') && VIEWS._enter) { e.preventDefault(); VIEWS._enter(); } });
const sndBtn = $('#snd'), sndDraw = () => { sndBtn.textContent = soundOn() ? 'Sound on' : 'Sound off'; sndBtn.setAttribute('aria-pressed', soundOn()); };
sndBtn.onclick = () => { localStorage.setItem('mindgym_sound', soundOn() ? 'off' : 'on'); sndDraw(); sfx('switch'); rain(soundOn() && document.body.dataset.view === 'today'); }; sndDraw();
window.addEventListener('hashchange', route);
loadBooks().catch(() => {}).finally(route);
