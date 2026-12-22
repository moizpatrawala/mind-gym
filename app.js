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

function splitHint(x, y) {
  const s = String(x), parts = [];
  for (let i = 0; i < s.length; i++) { const p = +s[i] * 10 ** (s.length - 1 - i); if (p) parts.push(p); }
  let run = 0; return parts.map(p => { run += p * y; return `${p}×${y} → ${fmt(run)}`; }).join(' · ');
}
function divHint(n, k) {
  const ds = String(n).split('').map(Number), sum = ds.reduce((a, b) => a + b, 0);
  if (k === 3 || k === 9) return `Digit sum ${ds.join('+')} = ${sum}`;
  if (k === 4) return `Last two digits ${pad2(n % 100)} ${n % 100 % 4 ? 'are not' : 'are'} divisible by 4`;
  if (k === 8) return `Last three digits ${String(n % 1000).padStart(3, '0')} ${n % 1000 % 8 ? 'are not' : 'are'} divisible by 8`;
  if (k === 6) return `Even? ${n % 2 ? 'no' : 'yes'} · digit sum ${sum} ${sum % 3 ? 'not' : 'is'} a multiple of 3`;
  if (k === 11) { let alt = 0; ds.forEach((d, i) => alt += (i % 2 ? -d : d)); return `Alternating sum ${ds.map((d, i) => (i ? (i % 2 ? '−' : '+') : '') + d).join('')} = ${alt}`; }
  return '';
}
const sig = (x, s) => { const p = 10 ** Math.max(0, String(Math.round(x)).length - s); return Math.round(x / p) * p; };
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

const GEN = {
  mul11() { const n = R(12, 99), s = Math.floor(n / 10) + n % 10; return { q: `${n} × 11`, a: n * 11, hint: `${Math.floor(n / 10)} + ${n % 10} = ${s}${s > 9 ? ' → write ' + (s % 10) + ', carry 1' : ''} → ${n * 11}` }; },
  sq5() { const d = R(1, 9), n = d * 10 + 5; return { q: `${n}²`, a: n * n, hint: `${d} × ${d + 1} = ${d * (d + 1)}, then 25` }; },
  sum10() { const d = R(1, 9), u = R(1, 9), x = d * 10 + u, y = d * 10 + 10 - u; return { q: `${x} × ${y}`, a: x * y, hint: `${d} × ${d + 1} = ${d * (d + 1)} · ${u} × ${10 - u} = ${pad2(u * (10 - u))}` }; },
  add() { const x = R(120, 989), y = R(120, 989), h = Math.floor(y / 100) * 100, t = Math.floor(y % 100 / 10) * 10; return { q: `${x} + ${y}`, a: x + y, hint: `${x} + ${h} = ${x + h} · + ${t} = ${x + h + t} · + ${y % 10} = ${x + y}` }; },
  sub() {
    if (Math.random() < .35) { let y; do { y = R(101, 989); } while (y % 10 === 0); return { q: `1000 − ${y}`, a: 1000 - y, hint: `Each digit from 9, the last from 10 → ${1000 - y}` }; }
    const y = R(150, 890), x = R(y + 100, 1999), up = Math.ceil(y / 100) * 100;
    return { q: `${x} − ${y}`, a: x - y, hint: up === y ? `${x} − ${y} = ${x - y}` : `${x} − ${up} = ${x - up}, add back ${up - y}` };
  },
  mul21() { const x = Math.random() < .6 ? R(13, 99) : R(112, 899), y = R(3, 9); return { q: `${x} × ${y}`, a: x * y, hint: splitHint(x, y) }; },
  sq2() { let n; do { n = R(13, 99); } while (n % 10 === 0); const r = Math.round(n / 10) * 10, d = Math.abs(n - r), o = 2 * n - r; return { q: `${n}²`, a: n * n, hint: `${r} × ${o} = ${r * o}, + ${d}² = ${d * d} → ${n * n}` }; },
  mul22() {
    const x = R(12, 89), y = R(12, 89);
    if (y % 10 >= 8) { const up = Math.ceil(y / 10) * 10; return { q: `${x} × ${y}`, a: x * y, hint: `${x} × ${up} = ${x * up}, − ${x} × ${up - y} = ${x * (up - y)} → ${x * y}` }; }
    const t = y - y % 10; return { q: `${x} × ${y}`, a: x * y, hint: `${x} × ${t} = ${x * t}, + ${x} × ${y % 10} = ${x * (y % 10)} → ${x * y}` };
  },
  close() {
    if (Math.random() < .6) { const a = R(1, 12), b = R(1, 12), x = 100 - a, y = 100 - b; return { q: `${x} × ${y}`, a: x * y, hint: `Distances ${a} & ${b} · ${x} − ${b} = ${x - b} → ${x - b}00 · + ${a}×${b} = ${a * b} → ${x * y}` }; }
    const base = pick([20, 30, 40, 50, 60, 70]), a = R(1, 5), b = R(1, 5), x = base + a, y = base + b;
    return { q: `${x} × ${y}`, a: x * y, hint: `${base} × ${x + b} = ${base * (x + b)}, + ${a} × ${b} = ${a * b} → ${x * y}` };
  },
  div1() {
    if (Math.random() < .25) { const q = R(21, 399); return { q: `${fmt(q * 5)} ÷ 5`, a: q, hint: `Double it: ${q * 10}, then ÷ 10` }; }
    const d = R(3, 9), q = R(112, 999); return { q: `${fmt(q * d)} ÷ ${d}`, a: q, hint: `${d} × ${q} = ${fmt(q * d)}` };
  },
  divis() {
    const k = pick([3, 4, 6, 8, 9, 11]), yes = Math.random() < .5; let n;
    do { n = R(1000, 99999); } while ((n % k === 0) !== yes);
    return { q: `${fmt(n)} ÷ ${k}?`, a: yes ? 'yes' : 'no', kind: 'yn', small: true, hint: divHint(n, k) };
  },
  est() { const x = R(120, 980), y = R(21, 89), sx = sig(x, 2), sy = sig(y, 1); return { q: `≈ ${x} × ${y}`, a: x * y, tol: .05, kind: 'est', hint: `${sx} × ${sy} ≈ ${fmt(sx * sy)} · exact ${fmt(x * y)}` }; },
  dow() {
    const y = R(1950, 2049), m = R(0, 11), d = R(1, new Date(y, m + 1, 0).getDate()), wd = new Date(y, m, d).getDay();
    const mc = isLeap(y) && m < 2 ? (m === 0 ? 5 : 1) : MCODE[m], yy = y % 100, yc = (yy + Math.floor(yy / 4) + (y < 2000 ? 1 : 0)) % 7, tot = mc + d + yc;
    return { q: `${d} ${MONTHS[m].slice(0, 3)} ${y}`, a: wd, kind: 'dow', small: true, hint: `Month ${mc} + date ${d} + year ${yc} = ${tot} → ${tot % 7} = ${DAYS[wd]}` };
  },
  life() {
    const t = R(0, 4);
    if (t === 0) { const pct = pick([10, 15, 20]), bill = R(6, 60) * 20; return { q: `${pct}% tip on ₹${fmt(bill)}`, a: bill * pct / 100, small: true, hint: `10% = ${bill / 10}${pct === 15 ? `, 5% = ${bill / 20}` : pct === 20 ? ', double it' : ''} → ${bill * pct / 100}` }; }
    if (t === 1) { const pct = pick([10, 20, 25, 30, 40, 50]), p = R(5, 60) * 100; return { q: `₹${fmt(p)}, ${pct}% off`, a: p * (100 - pct) / 100, small: true, hint: `You pay ${100 - pct}% · ${pct}% = ${p * pct / 100} · ${p} − ${p * pct / 100} = ${p * (100 - pct) / 100}` }; }
    if (t === 2) { const k = R(3, 6), per = R(15, 120) * 10; return { q: `₹${fmt(per * k)} split ${k} ways`, a: per, small: true, hint: `${k} × ${per} = ${per * k}` }; }
    if (t === 3) { const x = R(2, 40) * 50; return { q: `₹${fmt(x)} + 18% GST`, a: x * 118 / 100, small: true, hint: `10% = ${x / 10}, 8% = ${x * 8 / 100} → GST ${x * 18 / 100} → ${x * 118 / 100}` }; }
    const a = R(120, 890), b = R(120, 890), pay = (a + b) < 1000 ? 1000 : 2000; return { q: `Pay ₹${fmt(pay)} for ₹${a} + ₹${b}. Change?`, a: pay - a - b, small: true, hint: `${a} + ${b} = ${a + b} · ${pay} − ${a + b} = ${pay - a - b}` };
  },
  basic() {
    const t = R(0, 3);
    if (t === 0) { const a = R(2, 100), b = R(2, 100); return { q: `${a} + ${b}`, a: a + b }; }
    if (t === 1) { const a = R(2, 100), b = R(2, 100); return { q: `${a + b} − ${a}`, a: b }; }
    if (t === 2) { const a = R(2, 12), b = R(2, 100); return { q: `${a} × ${b}`, a: a * b }; }
    const a = R(2, 12), b = R(2, 100); return { q: `${a * b} ÷ ${a}`, a: b };
  },
};
const usf = n => Number(n).toLocaleString('en-US');
Object.assign(GEN, {
  leap() { const s = [R(1, 15), R(1, 15)]; while (s.length < 10) s.push(s[s.length - 1] + s[s.length - 2]); return { q: s.join(', '), a: s[6] * 11, tiny: true, hint: `7th number ${s[6]} × 11 = ${s[6] * 11}` }; },
  miss() {
    const n = R(10000, 999999), m = +shuffle(String(n).split('')).join(''), x = Math.abs(n - m); if (!x) return GEN.miss();
    const ds = String(x).split('').map(Number), nz = ds.map((v, i) => [v, i]).filter(([v]) => v > 0), [mv, mi] = pick(nz), rest = ds.filter((_, i) => i !== mi), sm = rest.reduce((a, b) => a + b, 0);
    return { q: `They read out: ${shuffle(rest).join(' · ')}`, a: mv, small: true, hint: `Sum ${sm} → ${sm % 9 ? 'next multiple of 9 is ' + (sm + 9 - sm % 9) : 'already a multiple of 9'} → ${mv}` };
  },
  r70() {
    if (Math.random() < .6) { const r = pick([2, 2.5, 3.5, 4, 5, 6, 7, 8, 10, 12, 14]); return { q: `At ${r}% a year, years to double?`, a: 70 / r, kind: 'est', tol: .04, small: true, hint: `70 ÷ ${r} ≈ ${+(70 / r).toFixed(1)}` }; }
    const y = pick([5, 7, 10, 14, 20, 35]); return { q: `Double in ${y} years — % a year?`, a: 70 / y, kind: 'est', tol: .04, small: true, hint: `70 ÷ ${y} = ${+(70 / y).toFixed(1)}%` };
  },
  frac() { const [a, b] = pick([[1, 8], [3, 8], [5, 8], [7, 8], [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [1, 9], [2, 9], [4, 9], [5, 9], [7, 9], [8, 9], [1, 11], [2, 11], [3, 11], [5, 11], [7, 11], [1, 6], [5, 6], [1, 12], [5, 12], [7, 12], [3, 16], [1, 3], [2, 3], [3, 4]]); return { q: `${a}/${b}`, a: a / b, kind: 'dec', tol: .0011, hint: `${a}/${b} = ${(a / b).toFixed(6)}…` }; },
  div2() { const d = R(12, 49), q = R(21, 99), t = Math.floor(q / 10) * 10; return { q: `${fmt(d * q)} ÷ ${d}`, a: q, hint: `${d} × ${t} = ${d * t}, leaves ${d * (q - t)} = ${d} × ${q - t} → ${q}` }; },
  sqrt() { let n; do { n = R(5, 150); } while (Number.isInteger(Math.sqrt(n))); const r = Math.floor(Math.sqrt(n)), est = (r + n / r) / 2; return { q: `√${n}`, a: Math.sqrt(n), alt: est, kind: 'abs', tol: .05, hint: `${r}² = ${r * r} · ${n} ÷ ${r} = ${(n / r).toFixed(2)} · average ≈ ${est.toFixed(2)} (exact ${Math.sqrt(n).toFixed(3)})` }; },
  sq3() { const base = pick([100, 200, 300, 400, 500, 600, 700, 800, 900]); let d = R(1, 15) * (Math.random() < .5 ? -1 : 1); if (base === 100 && d < 0) d = -d; const n = base + d; return { q: `${n}²`, a: n * n, hint: `${base} × ${n + d} = ${usf(base * (n + d))}, + ${Math.abs(d)}² = ${d * d} → ${usf(n * n)}` }; },
  cube() { const n = R(11, 99), c = n ** 3, f = Math.floor(n / 10); return { q: `∛ ${usf(c)}`, a: n, hint: `${Math.floor(c / 1000)} is between ${f}³ = ${f ** 3} and ${f + 1}³ = ${(f + 1) ** 3} → ${f} · ends in ${c % 10} → ${n % 10}` }; },
  hard() { return GEN[pick(['sq2', 'mul22', 'close', 'sq3', 'div2', 'mul21'])](); },
  exam() { return GEN[pick(['mul11', 'sq5', 'sum10', 'add', 'sub', 'mul21', 'sq2', 'mul22', 'close', 'div1', 'life', 'dow', 'frac', 'div2', 'sq3', 'cube', 'leap'])](); },
});
Object.assign(GEN, {
  badd() { const a = R(12, 89), b = R(12, 89); return { q: `${a} + ${b}`, a: a + b }; },
  bsub() { const x = R(41, 99), y = R(12, x - 11); return { q: `${x} − ${y}`, a: x - y }; },
  bmul() { const a = R(3, 12), b = R(12, 99); return { q: `${a} × ${b}`, a: a * b }; },
  bdiv() { const d = R(3, 9), r = R(12, 49); return { q: `${d * r} ÷ ${d}`, a: r }; },
  pct() { const p = pick([5, 10, 15, 20, 25, 30, 50]), n = R(2, 60) * 20; return { q: `${p}% of ${n}`, a: p * n / 100 }; },
  k1089() { let n; do { n = R(201, 987); } while (Math.abs(Math.floor(n / 100) - n % 10) < 2); return { q: `Start with ${n}`, a: 1089, small: true }; },
  fact() {
    const t = R(0, 2);
    if (t === 0) { const a = R(11, 89), b = R(2, 9); return { q: `${a} + ${b}`, a: a + b, g: 'badd', fact: true }; }
    if (t === 1) { const x = R(21, 99), y = R(2, 9); return { q: `${x} − ${y}`, a: x - y, g: 'bsub', fact: true }; }
    const a = R(2, 9), b = R(2, 9); return { q: `${a} × ${b}`, a: a * b, g: 'bmul', fact: true };
  },
});
delete GEN.basic;
const seen = id => { const r = S.lessons[id]; return !!(r && (r.seen || r.runs)); };
const SPRINTABLE = ['badd', 'bsub', 'bmul', 'bdiv', 'pct', 'mul11', 'sq5', 'sum10', 'add', 'sub', 'mul21', 'sq2', 'mul22', 'close', 'div1'];
/* the sprint only ever asks number facts and tricks that have been taught */
GEN.sprint = () => {
  const ok = SPRINTABLE.filter(g => LESSONS.some(l => l.drill === g && seen(l.id)));
  return ok.length && Math.random() < .55 ? GEN[pick(ok)]() : GEN.fact();
};
/* every question remembers which method solves it */
Object.keys(GEN).forEach(k => { const f = GEN[k]; GEN[k] = () => { const it = f(); if (!it.g) it.g = k; return it; }; });

const stepVal = a => typeof a === 'number' ? String(+a.toFixed(4)) : a;
const howHTML = st => `<ol class="howto">${st.map(x => `<li><span>${esc(x.t)}</span>${x.q !== undefined ? `<b>${esc(x.q)} → ${esc(stepVal(x.a))}</b>` : ''}</li>`).join('')}</ol>`;
function track(it, ok, ms) {
  if (!it.g || it.fact) return;
  const all = S.skill || (S.skill = {}), k = all[it.g];
  if (!k) all[it.g] = { n: 1, acc: ok ? 1 : 0, ms: ok ? ms : 0, first: ok ? ms : 0 };
  else { k.n++; const r = Math.max(.12, 1 / k.n); k.acc += ((ok ? 1 : 0) - k.acc) * r; if (ok) { if (!k.first) k.first = ms; k.ms = k.ms ? k.ms * .85 + ms * .15 : ms; } }
}

/* Major System word encoder — lets any valid word count, not only the standard peg */
function majorEncode(w) {
  w = w.toLowerCase().replace(/[^a-z]/g, '');
  if (/^kn/.test(w)) w = w.slice(1);
  if (/^wr/.test(w)) w = w.slice(1);
  w = w.replace(/mb$/, 'm').replace(/tch/g, 'ch').replace(/ck/g, 'k').replace(/ph/g, 'f').replace(/gh/g, '').replace(/x/g, 'ks').replace(/dg/g, 'j').replace(/alk/g, 'ak');
  let out = '', last = '';
  for (let i = 0; i < w.length; i++) {
    let c = w[i], n = w[i + 1], d = '';
    if ((c === 's' || c === 'c') && n === 'h') { d = '6'; i++; }
    else if (c === 't' && n === 'h') { d = '1'; i++; }
    else if (c === 'c') d = /[eiy]/.test(n || '') ? '0' : '7';
    else if (c === 'g') d = /[eiy]/.test(n || '') && !['get', 'give', 'gift'].some(x => w.startsWith(x)) ? '6' : '7';
    else d = ({ s: '0', z: '0', t: '1', d: '1', n: '2', m: '3', r: '4', l: '5', j: '6', k: '7', q: '7', f: '8', v: '8', p: '9', b: '9' })[c] || '';
    if (d) { if (!(d === last && w[i - 1] === c)) out += d; last = d; } else last = '';
  }
  return out;
}

function check(item, raw) {
  const v = String(raw).trim().toLowerCase().replace(/[,₹\s]/g, '');
  if (!v) return null;
  if (item.kind === 'yn') { if (v[0] === 'y') return item.a === 'yes'; if (v[0] === 'n') return item.a === 'no'; return false; }
  if (item.kind === 'dow') {
    if (/^[0-7]$/.test(v)) return (+v % 7) === item.a;
    const i = DAYS.findIndex(d => d.toLowerCase().startsWith(v)); return v.length >= 2 && i === item.a;
  }
  if (item.kind === 'word') return v === item.a.toLowerCase() || (v.length > 1 && majorEncode(v) === item.code);
  const num = Number(v); if (isNaN(num)) return false;
  if (item.kind === 'est') return Math.abs(num - item.a) / item.a <= item.tol;
  if (item.kind === 'dec') return Math.abs(num - item.a) <= item.tol;
  if (item.kind === 'abs') return Math.abs(num - item.a) <= item.tol || Math.abs(num - item.alt) <= .02;
  return Math.abs(num - item.a) < 1e-9;
}
const shown = item => item.kind === 'dec' ? item.a.toFixed(3) : item.kind === 'abs' ? '≈ ' + item.a.toFixed(2) : item.kind === 'est' && item.a < 100 ? '≈ ' + (+item.a.toFixed(1)) : item.kind === 'dow' ? DAYS[item.a] : item.kind === 'yn' ? item.a : item.kind === 'est' ? `≈ ${fmt(item.a)}` : item.kind === 'word' ? item.a : fmt(item.a);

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
  await BookStore.put(id, file); if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  await loadBooks(); save(); route();
}
async function dropBook(id) { if (!confirm('Take your copy of this book off this device?')) return; await BookStore.drop(id); await loadBooks(); route(); }
const offsetOf = id => (S.bookOffset && S.bookOffset[id]) || 0;
const pdfSrc = (id, page) => `${bookURL[id]}#page=${Math.max(1, page + offsetOf(id))}&view=FitH`;
const chapterOf = (id, page) => { const ch = BOOKS[id].chapters.filter(c => c.p <= page).pop(); return ch ? `Ch. ${ch.n} · ${ch.t}` : ''; };
const bookPicker = (id, label) => `<label class="btn sm pickbook" style="cursor:pointer">${label}<input type="file" accept="application/pdf,.pdf" hidden data-addbook="${id}"></label>`;
const wireBookPickers = root => $$('[data-addbook]', root).forEach(i => i.onchange = () => addBook(i.dataset.addbook, i.files[0]));

/* ════════════ FOCUS MODE ════════════ */
const F = $('#focus');
let fkeys = null; // current key handler
function openFocus(accent) { F.hidden = false; F.style.setProperty('--accent', accent === 'mem' ? 'var(--mem)' : 'var(--math)'); document.body.style.overflow = 'hidden'; }
let SESSION = false;
function closeFocus(pause) {
  clearInterval(F._t); fkeys = null;
  if (pause !== true && F._next) { const f = F._next; F._next = null; F.innerHTML = ''; f(); return; }
  F._next = null; SESSION = false; F.hidden = true; F.innerHTML = ''; document.body.style.overflow = ''; route();
}
const doneLabel = () => SESSION ? 'Next →' : 'Done';
function frame(title, sub) {
  F.innerHTML = `<header><div class="t"><b>${esc(title)}</b>${sub ? ' · ' + esc(sub) : ''}</div><div class="fbar"><i style="width:0"></i></div><div class="clock"></div><button class="x" data-x><span class="kh">Esc · </span>quit</button></header><div class="fstage"></div><div class="ftap" hidden><button></button></div><div class="fhelp"></div>`;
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
  openFocus(opts.accent);
  const ui = frame(opts.title, opts.seconds ? `${opts.seconds}s sprint` : `${opts.count} questions`);
  ui.help.innerHTML = 'Type the answer — it moves on by itself when right · <kbd>Enter</kbd> give up / next · <kbd>Esc</kbd> quit';
  const st = { res: [], item: null, t0: Date.now(), q0: 0, wait: false, over: false };
  ui.stage.innerHTML = `<div class="fq"></div><input class="fin" autocomplete="off" autocorrect="off" spellcheck="false"><div class="daybtns" hidden></div><div class="ffb tall"></div>${opts.seconds || opts.exam ? '' : '<button class="toggle" data-how>Show me how <kbd>?</kbd></button>'}`;
  const q = $('.fq', ui.stage), inp = $('.fin', ui.stage), fb = $('.ffb', ui.stage), days = $('.daybtns', ui.stage), how = $('[data-how]', ui.stage);
  if (opts.seconds) {
    const end = st.t0 + opts.seconds * 1000;
    F._t = setInterval(() => { const left = Math.max(0, end - Date.now()); ui.clock.textContent = Math.ceil(left / 1000) + 's'; ui.bar.style.width = (100 - left / opts.seconds / 10) + '%'; if (!left) finish(); }, 100);
  } else { F._t = setInterval(() => ui.clock.textContent = Math.floor((Date.now() - st.t0) / 1000) + 's', 250); }
  function next() {
    if (!opts.seconds && st.res.length >= opts.count) return finish();
    let it, t = 0; const g = st.again && GEN[st.again] ? GEN[st.again] : opts.gen, retry = !!st.again; st.again = null; do { it = g(); } while (st.item && it.q === st.item.q && ++t < 40);
    it.retry = retry; if (how) how.hidden = !howFor(it);
    st.item = it; st.q0 = Date.now(); st.wait = false;
    q.textContent = it.q; q.className = 'fq' + (it.tiny ? ' tiny' : it.small ? ' small' : '');
    inp.value = ''; inp.disabled = false; inp.style.display = ''; inp.placeholder = it.kind === 'yn' ? 'y / n' : it.kind === 'dow' ? 'day' : it.kind === 'word' ? 'word' : '';
    inp.inputMode = it.kind === 'yn' || it.kind === 'dow' || it.kind === 'word' ? 'text' : 'decimal';
    days.hidden = it.kind !== 'dow';
    if (it.kind === 'yn') { days.hidden = false; days.innerHTML = '<button data-d="y">Yes</button><button data-d="n">No</button>'; }
    ui.tap('Skip');
    if (it.kind === 'dow') days.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<button data-d="${d}">${DAYS[d].slice(0, 3)}</button>`).join('');
    fb.innerHTML = it.kind === 'abs' ? 'Two decimal places is plenty. <span class="kh">Press <kbd>Enter</kbd> to submit.</span>' : it.kind === 'est' ? 'Estimate — within 5% counts. <span class="kh">Press <kbd>Enter</kbd> to submit.</span>' : '';
    if (!opts.seconds) ui.bar.style.width = (st.res.length / opts.count * 100) + '%';
    inp.focus();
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
    if (!opts.seconds) track(it, ok, ms);
    if (how) how.hidden = true;
    if (!ok && !opts.seconds && !opts.exam && !it.retry) st.again = it.g;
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
    if (st.over) return; st.over = true; clearInterval(F._t); ui.tap('');
    const res = st.res.filter(r => r.given !== undefined), correct = res.filter(r => r.ok).length, total = res.length;
    const acc = total ? correct / total : 0, avg = res.filter(r => r.ok).reduce((a, r) => a + r.ms, 0) / Math.max(1, correct);
    const sum = { correct, total, acc, avg, res };
    const note = opts.onDone ? opts.onDone(sum) : '';
    ui.bar.style.width = '100%';
    const misses = res.filter(r => !r.ok);
    ui.stage.innerHTML = `<div class="res"><div class="score">${opts.seconds ? correct : Math.round(acc * 100) + '%'}</div>
      <div class="sub">${opts.seconds ? `correct in ${opts.seconds} seconds · ${Math.round(acc * 100)}% accuracy` : `${correct} of ${total} right`} · ${(avg / 1000).toFixed(1)}s per right answer</div>
      ${note ? `<div class="note">${note}</div>` : ''}
      ${misses.length ? `<div class="misses">${misses.map(m => `<div><span>${esc(m.q)} <em>${m.given ? esc(m.given) : '—'}</em></span><span>${esc(m.a)} <small>${esc(m.hint || '')}</small></span></div>`).join('')}</div>` : ''}
      <div class="fbtns"><button class="btn ghost" data-again>Again <kbd>R</kbd></button><button class="btn" data-done>${doneLabel()} <kbd>Enter</kbd></button></div></div>`;
    ui.help.textContent = '';
    $('[data-again]', F).onclick = () => runQA(opts);
    $('[data-done]', F).onclick = () => closeFocus();
  }
  next();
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
  const load = () => { let t = 0; do { it = GEN[o.gen](); } while (it.q === last && ++t < 40); last = it.q; steps = howFor(it); si = 0; solo = ex === 2; tries = 0; draw(); };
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
    wait = true; const g = $('.gfb', ui.stage); g.innerHTML = '<span class="good">✓</span>';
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
  if (!l.drill) return;
  if (l.track === 'math') {
    runQA({ title: l.title, gen: GEN[l.drill], count: 12, accent: 'math', onDone: s => { const n = recordLesson(l.id, s); after && after(s); return n; } });
  } else MEM[l.drill]({ ...(l.drillOpts || {}), title: l.title, lesson: l, n: l.drillN, onDone: s => { const n = recordLesson(l.id, { acc: s.acc, total: 10 }); after && after(s); return n; } });
}

/* ════════════ MEMORY DRILLS ════════════ */
const MDEF = { words: { n: 8, step: 2, min: 4, max: 40 }, palace: { n: 10, step: 0, min: 5 }, numbers: { n: 10, step: 2, min: 6, max: 80 }, names: { n: 5, step: 1, min: 3, max: 15 }, cards: { n: 6, step: 2, min: 4, max: 52 }, major: { n: 20, step: 0, min: 20 }, vocab: { n: 5, step: 1, min: 4, max: 10 }, dates: { n: 5, step: 1, min: 3, max: 15 }, pi: { n: 10, step: 4, min: 10, max: 50 } };
const mlevel = k => (S.mem[k] && Number.isFinite(S.mem[k].n) && S.mem[k].n) || MDEF[k].n;
function memResult(k, acc, n, fixedN) {
  const m = S.mem[k] || (S.mem[k] = { n: MDEF[k].n, best: 0, runs: 0, hist: [] });
  m.runs++; m.hist.push({ d: dkey(), n, acc: +acc.toFixed(2) }); if (m.hist.length > 60) m.hist.shift();
  if (acc >= .8) m.best = Math.max(m.best, n);
  let msg = '';
  if (!fixedN && MDEF[k].step) {
    if (acc >= .9) { m.n = Math.min(MDEF[k].max || 999, n + MDEF[k].step); msg = `Aced it — next time: <b>${m.n}</b>. Staying past your comfort zone is how you beat the OK plateau.`; }
    else if (acc < .6) { m.n = Math.max(MDEF[k].min, n - MDEF[k].step); msg = `Tough one — easing to <b>${m.n}</b> next time. Make the images weirder.`; }
    else msg = `Holding at <b>${n}</b> until you score 90%.`;
  }
  save(); return msg;
}
function memFrame(o, kind) { openFocus('mem'); const ui = frame(o.title, kind); let t0 = Date.now(); F._t = setInterval(() => ui.clock.textContent = Math.floor((Date.now() - t0) / 1000) + 's', 250); ui.reset = () => { t0 = Date.now(); ui.tap(''); ui.stage.scrollTop = 0; }; return ui; }
function memFinish(ui, o, k, acc, n, detail, fixedN) {
  clearInterval(F._t); ui.tap('');
  const msg = memResult(k, acc, n, fixedN); const extra = o.onDone ? o.onDone({ acc }) : '';
  ui.bar.style.width = '100%';
  const box = document.createElement('div'); box.className = 'res';
  box.innerHTML = `<div class="score">${Math.round(acc * 100)}%</div><div class="sub">${detail}</div>${msg || extra ? `<div class="note">${[msg, extra].filter(Boolean).join('<br>')}</div>` : ''}
    <div class="fbtns"><button class="btn ghost" data-again>Again <kbd>R</kbd></button><button class="btn" data-done>${doneLabel()} <kbd>Enter</kbd></button></div>`;
  ui.stage.prepend(box); ui.stage.scrollTop = 0;
  $('[data-again]', F).onclick = () => MEM[k](o);
  $('[data-done]', F).onclick = () => closeFocus();
  ui.help.textContent = '';
  fkeys = e => { if (e.target.matches('input') && e.key !== 'Enter') return; if (e.key === 'Enter') { e.preventDefault(); closeFocus(); } if (e.key.toLowerCase() === 'r' && !e.target.matches('input')) MEM[k](o); };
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
  ui.stage.innerHTML = `<div class="stagehead"><h2>Memorise these ${n} ${loci ? 'items in your palace' : 'words, in order'}</h2><p>${loci ? 'Put each one at its spot. Make it big, strange and doing something.' : 'Link each word to the next with one crazy picture. Close your eyes and watch each one for two seconds.'} <span class="kh">Press <kbd>Enter</kbd> when ready.</span></p>${o.test ? '' : ideaBtn(on)}</div>
    <div class="study vocab">${words.map(cell).join('')}</div>`; const b = $('[data-idea]', ui.stage); if (b) b.onclick = () => { on = !on; paint(); }; };
  paint();
  ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready · <kbd>Esc</kbd> quit'; ui.tap('I’m ready');
  fkeys = e => { if (e.key.toLowerCase() === 'c' && !o.test) { on = !on; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
  function recall() {
    ui.reset();
    ui.stage.innerHTML = `<div class="stagehead"><h2>Now recall them</h2><p>${loci ? 'Walk your route. What is at each spot?' : 'In order. Let each picture pull up the next one. Leave blanks if stuck.'} <span class="kh"><kbd>Enter</kbd> jumps to the next box.</span></p></div>
      <div class="recall">${words.map((w, i) => `<label class="rcell">${loci ? `<small>${esc(loci[i])}</small>` : ''}<span>${i + 1}</span><input data-i="${i}" autocomplete="off" autocorrect="off" spellcheck="false"></label>`).join('')}</div>
      <div class="fbtns" style="margin-top:22px"><button class="btn" data-check>Check answers</button></div>`;
    ui.help.innerHTML = '<kbd>Enter</kbd> next box · on the last box, checks';
    const ins = $$('input', ui.stage); ins[0].focus();
    fkeys = e => { if (e.key !== 'Enter') return; e.preventDefault(); const i = ins.indexOf(document.activeElement); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else grade(); }; ui.tap('Next box', () => nextBox(ins));
    $('[data-check]', ui.stage).onclick = grade;
    function grade() {
      let right = 0; const missed = [];
      ins.forEach((inp, i) => { const ok = norm(inp.value) === norm(words[i]); if (ok) right++; inp.disabled = true; const c = inp.parentElement; c.classList.add(ok ? 'ok' : 'bad'); if (!ok) { c.insertAdjacentHTML('beforeend', `<em>${words[i]}</em>`); c.title = idea(i); missed.push(i); } });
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
    listDrill(o, 'palace', Math.min(loci.length, o.n || loci.length), loci);
  },
  numbers(o) {
    o = Object.assign({ title: 'Number memory' }, o);
    const n = o.n || mlevel('numbers'); const digits = Array.from({ length: n }, () => R(0, 9)).join('');
    const ui = memFrame(o, `${n} digits`); let pegs = coach('numbers', o); const prs = digits.match(/.{2}/g) || [];
    const story = () => `<div class="fixes"><div class="eyebrow">A story for these pairs</div>${prs.map((p, i) => `<p><b>${p}</b> ${i ? esc(linkIdea(PEGS[+prs[i - 1]], PEGS[+p])) : `Start with ${esc(aThing(PEGS[+p]))}, huge, right in front of you.`}</p>`).join('')}</div>`;
    const draw = () => `<div class="stagehead"><h2>Memorise ${n} digits</h2><p>Split into pairs, turn each pair into its peg word, chain or place them. <span class="kh"><kbd>Enter</kbd> when ready.</span></p><button class="toggle" data-peg>${pegs ? 'Hide' : 'Show'} pegs <kbd>P</kbd></button></div>
      <div class="digits">${digits.match(/.{1,2}/g).map(p => `<div><b>${p}</b><small>${pegs && p.length === 2 ? PEGS[+p] : ''}</small></div>`).join('')}</div>${pegs ? story() : ''}`;
    const paint = () => { ui.stage.innerHTML = draw(); $('[data-peg]', ui.stage).onclick = () => { pegs = !pegs; paint(); }; };
    paint();
    ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready · <kbd>P</kbd> peg hints'; ui.tap('I’m ready');
    fkeys = e => { if (e.key.toLowerCase() === 'p') { pegs = !pegs; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
    function recall() {
      ui.reset();
      ui.stage.innerHTML = `<div class="stagehead"><h2>Type the ${n} digits</h2><p>Decode your images back into numbers.</p></div><input class="fin" style="width:min(900px,95%);font-size:40px;letter-spacing:.12em" inputmode="numeric" autocomplete="off" autocorrect="off"><div class="ffb"></div>`;
      const inp = $('.fin', ui.stage); inp.focus();
      fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); grade(); } }; ui.tap('Check');
      function grade() {
        const g = inp.value.replace(/\D/g, ''); let right = 0;
        const view = digits.split('').map((d, i) => { const ok = g[i] === d; if (ok) right++; return `<span style="color:${ok ? '#3ddc84' : '#ff6b6b'}">${d}</span>`; }).join('');
        inp.remove(); $('.ffb', ui.stage).innerHTML = `<div style="font:800 40px var(--mono);letter-spacing:.1em;word-break:break-all">${view}</div><small>you typed: ${esc(g) || '—'}</small>`;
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
    const paint = () => { ui.stage.innerHTML = `<div class="stagehead"><h2>Meet ${n} people</h2><p>Turn each name into an image and glue it to the feature in blue. Say the name out loud once. <span class="kh"><kbd>Enter</kbd> when ready.</span></p>${ideaBtn(on)}</div>
      <div class="people">${people.map(p => `<div class="person">${p.svg}<b>${p.name}</b><small>${p.job}</small><div class="feat">${p.feature}</div>${on && NAME_IMG[p.name] ? `<em class="idea">Picture ${esc(NAME_IMG[p.name])}, stuck to the ${esc(p.feature)}.</em>` : ''}</div>`).join('')}</div>`; $('[data-idea]', ui.stage).onclick = () => { on = !on; paint(); }; };
    paint();
    ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready'; ui.tap('I’m ready');
    fkeys = e => { if (e.key.toLowerCase() === 'c') { on = !on; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
    function recall() {
      ui.reset(); const order = shuffle(people.map((p, i) => i));
      ui.stage.innerHTML = `<div class="stagehead"><h2>Who’s who?</h2><p>Shuffled. Type each first name. <span class="kh"><kbd>Enter</kbd> moves on.</span></p></div>
        <div class="people">${order.map(i => `<div class="person" data-i="${i}">${people[i].svg}<input autocomplete="off" autocorrect="off" spellcheck="false" placeholder="name"></div>`).join('')}</div>
        <div class="fbtns" style="margin-top:22px"><button class="btn" data-check>Check</button></div>`;
      const ins = $$('input', ui.stage); ins[0].focus();
      fkeys = e => { if (e.key !== 'Enter') return; e.preventDefault(); const i = ins.indexOf(document.activeElement); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else grade(); }; ui.tap('Next box', () => nextBox(ins));
      $('[data-check]', ui.stage).onclick = grade;
      function grade() {
        let right = 0;
        $$('.person', ui.stage).forEach(c => { const p = people[+c.dataset.i], inp = $('input', c), ok = norm(inp.value) === norm(p.name); if (ok) right++; inp.disabled = true; c.classList.add(ok ? 'ok' : 'bad'); c.insertAdjacentHTML('beforeend', `<b style="margin-top:6px">${p.name}</b><small>${p.job}</small>`); });
        $('[data-check]', ui.stage).remove();
        memFinish(ui, o, 'names', right / n, n, `${right} of ${n} names`, !!o.n);
      }
    }
  },
  major(o) {
    o = Object.assign({ title: 'Major System pegs' }, o);
    runQA({
      title: o.title, count: 20, accent: 'mem',
      gen: () => { const n = R(o.lo || 0, o.hi ?? 99); return Object.assign({ g: 'peg' }, Math.random() < .55 ? { q: pad2(n), a: PEGS[n], code: pad2(n), kind: 'word', hint: `${pad2(n)} = ${DIGIT_SOUNDS[Math.floor(n / 10)]} + ${DIGIT_SOUNDS[n % 10]} · any word with those sounds counts` } : { q: PEGS[n], a: n, small: true, hint: `${PEGS[n]} → ${pad2(n)}` }); },
      onDone: s => { const msg = memResult('major', s.acc, 20, true); const extra = o.onDone ? o.onDone(s) : ''; return [msg, extra].filter(Boolean).join('<br>'); },
    });
  },
  cards(o) {
    o = Object.assign({ title: 'Cards' }, o);
    const n = o.n || mlevel('cards');
    const SUITS = [['S', '♠'], ['H', '♥'], ['D', '♦'], ['C', '♣']], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck = []; SUITS.forEach(([s, sy]) => RANKS.forEach(r => deck.push({ id: r + s, r, s, sy, red: s === 'H' || s === 'D', w: CARD_WORDS[s][r] })));
    const seq = shuffle(deck).slice(0, n); let words = coach('cards', o);
    const ui = memFrame(o, `${n} cards`);
    const face = c => `<div class="pcard${c.red ? ' red' : ''}"><span>${c.r}</span><span class="s">${c.sy}</span><span class="r2">${c.r}</span>${words ? `<small>${c.w}</small>` : ''}</div>`;
    const paint = () => { ui.stage.innerHTML = `<div class="stagehead"><h2>Memorise ${n} cards, in order</h2><p>Each card → its word → an image at a palace spot. <span class="kh"><kbd>Enter</kbd> when ready.</span></p><button class="toggle" data-w>${words ? 'Hide' : 'Show'} card words <kbd>W</kbd></button></div><div class="cards" style="row-gap:34px">${seq.map(face).join('')}</div>`; $('[data-w]', ui.stage).onclick = () => { words = !words; paint(); }; };
    paint(); ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready · <kbd>W</kbd> word hints'; ui.tap('I’m ready');
    fkeys = e => { if (e.key.toLowerCase() === 'w') { words = !words; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
    function recall() {
      ui.reset(); const picked = [];
      ui.stage.innerHTML = `<div class="stagehead"><h2>Rebuild the order</h2><p>Pick the cards in sequence. <span class="kh"><kbd>Backspace</kbd> undoes.</span></p></div><div class="seq"></div>
        <div class="picker">${deck.map(c => `<button class="${c.red ? 'red' : ''}" data-id="${c.id}">${c.r}${c.sy}</button>`).join('')}</div>`;
      const sq = $('.seq', ui.stage);
      const draw = () => { sq.innerHTML = picked.map(c => `<span class="${c.red ? 'red' : ''}">${c.r}${c.sy}</span>`).join('') || '<span style="opacity:.3">…</span>'; $$('.picker button', ui.stage).forEach(b => b.disabled = picked.some(p => p.id === b.dataset.id)); if (picked.length === n) grade(); };
      $('.picker', ui.stage).onclick = e => { const b = e.target.closest('[data-id]'); if (b && picked.length < n) { picked.push(deck.find(c => c.id === b.dataset.id)); draw(); } };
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
        if (locked) return; locked = true; const ok = x === w; if (ok) right++;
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
    ui.stage.innerHTML = `<div class="stagehead"><h2>Lock in ${n} dates</h2><p>Last two digits → peg word → glue it to the event. <span class="kh"><kbd>Enter</kbd> when ready.</span></p></div>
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
    const n = Math.min(50, o.n || mlevel('pi')), digits = PI.slice(0, n); let pegs = coach('pi', o);
    const ui = memFrame(o, `${n} decimals`);
    const paint = () => { ui.stage.innerHTML = `<div class="stagehead"><h2>π = 3.${n} decimals</h2><p>Pairs → pegs → palace. Anything you already know comes first. <span class="kh"><kbd>Enter</kbd> when ready.</span></p><button class="toggle" data-peg>${pegs ? 'Hide' : 'Show'} pegs <kbd>P</kbd></button></div>
      <div class="digits"><div><b>3.</b><small></small></div>${digits.match(/.{1,2}/g).map(p => `<div><b>${p}</b><small>${pegs && p.length === 2 ? PEGS[+p] : ''}</small></div>`).join('')}</div>`; $('[data-peg]', ui.stage).onclick = () => { pegs = !pegs; paint(); }; };
    paint(); ui.help.innerHTML = '<kbd>Enter</kbd> I’m ready · <kbd>P</kbd> peg hints'; ui.tap('I’m ready');
    fkeys = e => { if (e.key.toLowerCase() === 'p') { pegs = !pegs; paint(); } if (e.key === 'Enter') { e.preventDefault(); recall(); } };
    function recall() {
      ui.reset();
      ui.stage.innerHTML = `<div class="stagehead"><h2>Type the decimals after 3.</h2></div><input class="fin" style="width:min(900px,95%);font-size:36px;letter-spacing:.1em" inputmode="numeric" autocomplete="off" autocorrect="off"><div class="ffb"></div>`;
      const inp = $('.fin', ui.stage); inp.focus();
      fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); grade(); } }; ui.tap('Check');
      function grade() {
        const g = inp.value.replace(/\D/g, ''); let k = 0; while (k < n && g[k] === digits[k]) k++;
        inp.remove(); $('.ffb', ui.stage).innerHTML = `<div style="font:800 34px var(--mono);letter-spacing:.08em;word-break:break-all">3.<span style="color:#3ddc84">${digits.slice(0, k)}</span><span style="color:#ff6b6b">${digits.slice(k)}</span></div><small>${k} correct in a row</small>`;
        memFinish(ui, o, 'pi', k / n, n, `${k} of ${n} decimals before the first slip`, !!o.n);
      }
    }
  },
});

/* Simple seeded avatar for the names drill */
function avatar(seed) {
  let s = seed; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const rp = a => a[Math.floor(rnd() * a.length)];
  const skin = rp(['#f6d3b3', '#e8b48c', '#c98d63', '#a3693f', '#7b4a2a', '#5b3620']);
  const hairC = rp([['#1d1a17', 'black'], ['#4a2f1b', 'dark brown'], ['#8a5a2b', 'brown'], ['#c8862f', 'ginger'], ['#e6c36a', 'blond'], ['#9c9c9c', 'grey'], ['#6b3fa0', 'purple']]);
  const style = rp(['short', 'long', 'bun', 'bald', 'curly', 'spiky']);
  const glasses = rnd() < .35 ? rp(['round', 'square']) : null, beard = !glasses && rnd() < .3 ? rp(['full beard', 'moustache']) : null;
  const shirt = rp(['#ff5a1f', '#3346ff', '#139a52', '#f2b705', '#e23b3b', '#111', '#8f8b82', '#0fb5c7']), bg = rp(['#2a2a2a', '#262f3d', '#33282b', '#283329']);
  const brows = rnd() < .3, ear = !beard && rnd() < .3, mole = rnd() < .2;
  const H = hairC[0];
  const hair = { short: `<path d="M34 50 Q36 22 60 22 Q84 22 86 50 Q80 34 60 34 Q40 34 34 50Z" fill="${H}"/>`, long: `<path d="M30 92 Q26 24 60 22 Q94 24 90 92 L82 92 Q84 40 60 34 Q36 40 38 92Z" fill="${H}"/>`, bun: `<circle cx="60" cy="16" r="11" fill="${H}"/><path d="M34 50 Q36 24 60 24 Q84 24 86 50 Q78 34 60 34 Q42 34 34 50Z" fill="${H}"/>`, bald: '', curly: [30, 40, 50, 60, 70, 80, 90].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 26 : 32}" r="10" fill="${H}"/>`).join(''), spiky: `<path d="M34 46 L38 20 L46 32 L52 14 L60 30 L68 14 L74 32 L82 20 L86 46 Q60 32 34 46Z" fill="${H}"/>` }[style];
  const feats = [];
  if (glasses) feats.push(`${glasses} glasses`); if (beard) feats.push(beard); if (style === 'bald') feats.push('bald head'); else if (['curly', 'spiky', 'bun'].includes(style) || ['ginger', 'purple', 'blond', 'grey'].includes(hairC[1])) feats.push(`${hairC[1]} ${style} hair`);
  if (brows) feats.push('thick eyebrows'); if (ear) feats.push('gold earrings'); if (mole) feats.push('beauty spot'); if (!feats.length) feats.push(`${hairC[1]} ${style} hair`);
  const svg = `<svg viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="${bg}"/><path d="M18 120 Q22 88 60 86 Q98 88 102 120Z" fill="${shirt}"/><rect x="52" y="70" width="16" height="18" fill="${skin}"/>
    <ellipse cx="60" cy="54" rx="25" ry="30" fill="${skin}"/>${hair}
    ${brows ? `<rect x="44" y="44" width="12" height="4" rx="2" fill="${H === '#e6c36a' ? '#8a5a2b' : H}"/><rect x="64" y="44" width="12" height="4" rx="2" fill="${H === '#e6c36a' ? '#8a5a2b' : H}"/>` : `<path d="M45 46 h10 M65 46 h10" stroke="#3a2a20" stroke-width="1.6" stroke-linecap="round"/>`}
    <circle cx="50" cy="54" r="2.6" fill="#1a1a1a"/><circle cx="70" cy="54" r="2.6" fill="#1a1a1a"/>
    ${glasses === 'round' ? `<g fill="none" stroke="#111" stroke-width="2.2"><circle cx="50" cy="54" r="8"/><circle cx="70" cy="54" r="8"/><path d="M58 54h4"/></g>` : glasses ? `<g fill="none" stroke="#111" stroke-width="2.2"><rect x="41" y="47" width="17" height="13" rx="2"/><rect x="62" y="47" width="17" height="13" rx="2"/><path d="M58 53h4"/></g>` : ''}
    <path d="M57 62 Q60 66 63 62" stroke="#6b4030" stroke-width="1.6" fill="none"/>
    ${beard === 'full beard' ? `<path d="M35 58 Q36 88 60 88 Q84 88 85 58 Q80 76 60 76 Q40 76 35 58Z" fill="${H === '#e6c36a' ? '#c8a24a' : H}"/>` : ''}
    ${beard === 'moustache' ? `<path d="M50 70 Q60 64 70 70 Q60 68 50 70Z" fill="${H}" stroke="${H}" stroke-width="2"/>` : `<path d="M53 72 Q60 77 67 72" stroke="#7a3a30" stroke-width="2" fill="none" stroke-linecap="round"/>`}
    ${ear ? `<circle cx="35" cy="64" r="3" fill="#f2b705"/><circle cx="85" cy="64" r="3" fill="#f2b705"/>` : ''}${mole ? `<circle cx="72" cy="66" r="1.6" fill="#3a2418"/>` : ''}</svg>`;
  return { svg, feature: feats[0] };
}

/* ════════════ 90-DAY COURSE ════════════ */
const INTRO = {}; COURSE_ORDER.forEach((id, i) => INTRO[id] = i < 8 ? [1, 2, 3, 4, 5, 5, 6, 7][i] : 9 + Math.round((i - 8) * 76 / (COURSE_ORDER.length - 9)));
const PLAN_V = 3, CORE = ['badd', 'bsub', 'bmul', 'bdiv', 'pct'];
const weakLessons = () => COURSE_ORDER.map(L).filter(l => { const k = S.skill?.[l.drill]; return l.track === 'math' && seen(l.id) && k && k.n >= 6 && k.acc < .7; });
const C = () => S.course || (S.course = { day: 1, log: {}, sr: {}, prog: null, lastDate: null });
const isDone = id => { const r = S.lessons[id]; return r && r.mastered; };
const SR_GAPS = [1, 2, 4, 7, 12, 20];
function srUpdate(id, acc) { const c = C(), r = c.sr[id] || (c.sr[id] = { box: 0, due: 0 }); r.box = acc >= .8 ? Math.min(r.box + 1, 5) : Math.max(0, r.box - 1); r.due = c.day + SR_GAPS[r.box]; r.acc = acc; save(); }
function srPick(list, used) {
  const sr = C().sr, ls = list.filter(l => l.drill && !used.includes(l.id) && !used.includes('d:' + l.drill + JSON.stringify(l.drillOpts || '')));
  return ls.sort((a, b) => ((sr[a.id]?.due ?? 0) - (sr[b.id]?.due ?? 0)) || ((sr[a.id]?.acc ?? 0) - (sr[b.id]?.acc ?? 0)))[0] || null;
}
const weekOf = d => Math.ceil(d / 7);
function buildDay(d) {
  const st = [{ k: 'warm', t: 'Warm-up sprint', s: 'Only things you already know', min: 2 }];
  if (d > 85) return st.concat(FINALE[d] || FINALE[90]);
  const test = d % 7 === 0, weak = weakLessons().slice(0, 1), due = COURSE_ORDER.filter(id => INTRO[id] <= d && !seen(id)).map(L);
  const newL = due.slice(0, due.length >= 2 && !weak.length ? 2 : 1);
  const used = [], use = l => { used.push(l.id, 'd:' + l.drill + JSON.stringify(l.drillOpts || '')); };
  weak.forEach(l => { use(l); st.push({ k: 'guide', id: l.id, t: 'Fix it · ' + l.title, s: 'Your weak spot, one step at a time', min: 2 }, { k: 'drill', id: l.id, t: 'Try again · ' + l.title, s: '8 questions, help is one key away', count: 8, min: 2 }); });
  newL.forEach(l => {
    use(l); st.push({ k: 'learn', id: l.id, t: 'Learn · ' + l.title, s: guideOf(l) ? 'Why it works, then 3 examples together' : 'How it works', min: guideOf(l) ? 4 : 2, isNew: true });
    if (l.drill) st.push({ k: 'drill', id: l.id, t: 'Practise · ' + l.title, s: l.track === 'math' ? '8 questions, help is one key away' : 'With picture ideas to copy', count: 8, min: l.track === 'math' ? 2 : 4 });
  });
  const math = COURSE_ORDER.filter(seen).map(L).filter(l => l.track === 'math' && l.drill), mem = COURSE_ORDER.filter(seen).map(L).filter(l => l.track === 'mem');
  if (test) {
    st.push({ k: 'test', t: `Week ${d / 7} checkpoint · maths`, s: '15 questions, same level every week', min: 3 }, { k: 'mem', drill: 'words', test: true, t: `Week ${d / 7} checkpoint · memory`, s: '12 words, no picture ideas', min: 4 });
  } else {
    if (newL.length < 2) {
      const ids = []; for (let i = 0; i < 4; i++) { const l = srPick(math, used); if (!l) break; use(l); ids.push(l.id); }
      if (ids.length) st.push({ k: 'mix', ids, t: 'Mixed review', s: ids.map(id => L(id).title).join(' · '), count: ids.length > 1 ? 10 : 6, min: 3 });
    }
    if (!newL.some(l => l.track === 'mem')) { const rm = srPick(mem, used); if (rm) { use(rm); st.push({ k: 'drill', id: rm.id, t: 'Memory · ' + rm.title, s: 'Adapts to how you did last time', min: 4 }); } }
  }
  if (READING[d]) st.push({ k: 'read', b: READING[d].b, p: READING[d].p, to: READING[d].to, t: 'Read · ' + BOOKS[READING[d].b].title, s: `Pages ${READING[d].p}–${READING[d].to}`, min: 5 });
  const mx = st.find(x => x.k === 'mix'); if (mx && mx.ids.length > 1 && st.reduce((x, y) => x + y.min, 0) < 17) { mx.count = 18; mx.min = 5; }
  return st;
}
/* shuffled rounds, so every trick appears and you have to choose the method yourself */
function mixGen(gens) { let bag = []; return () => { if (!bag.length) bag = shuffle(gens); return GEN[bag.pop()](); }; }
function testDone(day, part) {
  const T = S.tests || (S.tests = []); let t = T.find(x => x.day === day); if (!t) T.push(t = { day, d: dkey() });
  Object.assign(t, part); save(); return T.filter(x => x.day < day).pop();
}
const FINALE = {
  86: [{ k: 'qa', gen: 'hard', count: 20, t: 'Speed test · 20 hard ones', s: 'Squares, 2-by-2s, division', min: 6 }, { k: 'mem', drill: 'names', t: 'Names & faces', s: 'Your current level', min: 4 }, { k: 'mem', drill: 'vocab', t: 'Vocabulary', s: 'Words due for review', min: 3 }],
  87: [{ k: 'qa', gen: 'dow', count: 15, t: 'Calendar challenge', s: '15 dates, name the day', min: 6 }, { k: 'mem', drill: 'cards', t: 'Cards', s: 'Push your deck record', min: 6 }],
  88: [{ k: 'mem', drill: 'pi', t: 'Pi', s: 'As far as you can go', min: 4 }, { k: 'mem', drill: 'palace', t: 'Memory palace', s: 'Every spot you have', min: 5 }, { k: 'qa', gen: 'cube', count: 10, t: 'Cube roots', s: 'The finale trick', min: 3 }],
  89: [{ k: 'mem', drill: 'numbers', t: 'Numbers', s: 'Your record attempt', min: 5 }, { k: 'mem', drill: 'dates', t: 'Dates', s: 'History on demand', min: 4 }, { k: 'qa', gen: 'life', count: 10, t: 'Real-life round', s: 'Tips, splits, GST', min: 3 }],
  90: [{ k: 'qa', gen: 'exam', count: 30, t: 'Final exam', s: '30 questions from every trick', min: 9 }, { k: 'mem', drill: 'words', t: 'Final word list', s: 'Show what your memory can do now', min: 4 }],
};
function dayPlan() {
  const c = C();
  if (!c.prog || c.prog.day !== c.day || (c.prog.v !== PLAN_V && !c.prog.i)) { c.prog = { v: PLAN_V, day: c.day, steps: buildDay(Math.min(c.day, COURSE_DAYS)), i: 0 }; save(); }
  return c.prog;
}
const finished = () => C().day > COURSE_DAYS;
const doneToday = () => C().lastDate === dkey();

function runStep(st, done) {
  F._next = done;
  if (st.k === 'warm') return runQA({ title: st.t, gen: GEN.sprint, seconds: 90, accent: 'math', onDone: sm => { S.sprints.push({ d: dkey(), c: sm.correct, a: +sm.acc.toFixed(2) }); save(); const best = Math.max(...S.sprints.map(x => x.c)); return S.sprints.length > 1 && sm.correct >= best ? '🔥 New personal best.' : `Best so far: ${best}`; } });
  if (st.k === 'learn') return showLearn(L(st.id));
  if (st.k === 'read') return showRead(st);
  if (st.k === 'qa') return runQA({ title: st.t, gen: GEN[st.gen], count: st.count, accent: 'math' });
  if (st.k === 'guide') return runGuided({ title: st.t, gen: L(st.id).drill });
  if (st.k === 'mix') {
    return runQA({ title: st.t, gen: mixGen(st.ids.map(id => L(id).drill)), count: st.count, accent: 'math', onDone: s => {
      st.ids.forEach(id => { const r = s.res.filter(x => x.g === L(id).drill); if (r.length) { const acc = r.filter(x => x.ok).length / r.length; srUpdate(id, acc); } });
      const w = weakLessons()[0]; return w ? `<b>${esc(w.title)}</b> is your weak spot. We’ll go through it again next session.` : s.acc >= .9 ? 'You’re picking the right method each time. That’s the real skill.' : 'Anything you missed comes back sooner.';
    } });
  }
  if (st.k === 'test') {
    const day = C().day, gens = CORE.filter(g => LESSONS.some(l => l.drill === g && seen(l.id)));
    return runQA({ title: st.t, gen: mixGen(gens.length ? gens : ['fact']), count: 15, exam: true, accent: 'math', onDone: s => {
      const p = testDone(day, { acc: s.acc, avg: s.avg }); if (!p || p.avg === undefined) return 'That’s your starting line. Same test next week.';
      return `Last time: ${Math.round(p.acc * 100)}% at ${(p.avg / 1000).toFixed(1)}s each. Now: <b>${Math.round(s.acc * 100)}% at ${(s.avg / 1000).toFixed(1)}s</b>.`;
    } });
  }
  if (st.k === 'mem' && st.test) { const day = C().day; return MEM.words({ title: st.t, n: 12, test: true, onDone: s => { const p = testDone(day, { mem: s.acc }); return p && p.mem !== undefined ? `Last time: ${Math.round(p.mem * 12)} of 12. Now: <b>${Math.round(s.acc * 12)} of 12</b>.` : 'That’s your memory starting line. Same test next week.'; } }); }
  if (st.k === 'mem') return MEM[st.drill]({ title: st.t });
  const l = L(st.id);
  if (l.track === 'math') return runQA({ title: st.t, gen: GEN[l.drill], count: st.count || 10, accent: 'math', onDone: s => { srUpdate(l.id, s.acc); return recordLesson(l.id, s); } });
  MEM[l.drill]({ ...(l.drillOpts || {}), title: st.t, n: l.drillN, onDone: s => { srUpdate(l.id, s.acc); return recordLesson(l.id, { acc: s.acc, total: 10 }); } });
}
function runSession() {
  if (doneToday() || finished()) return;
  const pl = dayPlan(); SESSION = true;
  const go = () => { if (pl.i >= pl.steps.length) return finishDay(pl); SESSION = true; runStep(pl.steps[pl.i], () => { pl.i++; save(); go(); }); };
  go();
}
function runExtra() {
  const known = COURSE_ORDER.filter(seen).map(L), used = [];
  const steps = [{ k: 'warm', t: 'Bonus sprint' }];
  [srPick(known.filter(l => l.track === 'math'), used), srPick(known.filter(l => l.track === 'mem'), used)].forEach(l => l && steps.push({ k: 'drill', id: l.id, t: 'Bonus · ' + l.title, count: 8 }));
  let i = 0; SESSION = true;
  const go = () => { if (i >= steps.length) { SESSION = false; return closeFocus(true); } runStep(steps[i], () => { i++; go(); }); };
  go();
}
function finishDay(pl) {
  const c = C(), d = pl.day; c.log[d] = dkey(); c.lastDate = dkey(); c.day = d + 1; c.prog = null; markBlock('session'); save();
  const nxt = !finished() && buildDay(c.day).find(s => s.isNew);
  openFocus('math'); const ui = frame(`Day ${d} of ${COURSE_DAYS}`, 'complete'); ui.bar.style.width = '100%'; clearInterval(F._t);
  ui.stage.innerHTML = d >= COURSE_DAYS ? `<div class="res"><div class="eyebrow" style="color:#9b978d">Mind Gym · 90 days</div><div class="score" style="font-size:84px;margin-top:10px">Course complete.</div>
      <div class="sub">${LESSONS.filter(l => isDone(l.id)).length} of ${LESSONS.length} lessons mastered · best sprint ${Math.max(0, ...S.sprints.map(x => x.c))} · ${Object.keys(S.vocab || {}).length} words · ${S.mem.cards?.best || 0} cards · ${S.mem.pi?.best || 0} digits of π</div>
      <div class="note">You can square numbers, name the day of any date, read minds with 1089, and remember a room full of names. Go show off.</div><div class="fbtns"><button class="btn" data-done>Finish <kbd>Enter</kbd></button></div></div>`
    : `<div class="res"><div class="score">✓</div><div class="sub" style="font-size:22px;color:#f4f1ea">Day ${d} done${streak() > 1 ? ` · ${streak()}-day streak 🔥` : ''}</div>
      <div class="note">${nxt ? `Tomorrow you learn <b>${esc(L(nxt.id).title)}</b>.` : c.day % 7 === 0 ? 'Tomorrow is your weekly checkpoint.' : 'Tomorrow is a practice day: reviews, memory and reading.'}<br>${COURSE_DAYS - d} days to go.</div>
      <div class="fbtns"><button class="btn" data-done>Back to Today <kbd>Enter</kbd></button></div></div>`;
  SESSION = false; F._next = null;
  $('[data-done]', F).onclick = () => closeFocus(true);
  fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); closeFocus(true); } };
}
function showLearn(l) {
  openFocus(l.track); const ui = frame(l.title, l.track === 'math' ? 'new trick' : 'new technique'); clearInterval(F._t);
  ui.stage.innerHTML = `<div class="learn ${l.track}"><div><div class="eyebrow" style="color:#9b978d">${esc(l.tag)}</div><h2>${esc(l.title)}</h2><ol class="lsteps">${l.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${WHY[l.id] ? `<div class="lwhy"><b>Why it works</b>${esc(WHY[l.id])}</div>` : ''}${l.flex ? `<div class="lflex">${esc(l.flex)}</div>` : ''}</div>
    <div class="lex"><div class="eyebrow" style="color:#9b978d">Worked example</div><div class="q">${esc(l.example.q)}</div><ol>${l.example.w.map(w => `<li>${esc(w)}</li>`).join('')}</ol><div class="ans">${esc(l.example.a)}</div>
    <button class="btn" data-go style="margin-top:22px">${guideOf(l) ? 'Let’s do one together' : l.drill ? 'Got it, let’s try' : 'Got it'} <kbd>Enter</kbd></button></div></div>`;
  ui.help.innerHTML = 'Read it once, try the example in your head, then <kbd>Enter</kbd>';
  const go = () => { const r = S.lessons[l.id] || (S.lessons[l.id] = { runs: 0, best: 0 }); r.seen = dkey(); if (!l.drill) { r.mastered = true; r.best = 1; r.runs++; } save(); const g = guideOf(l); g ? runGuided({ title: l.title, gen: g }) : closeFocus(); };
  $('[data-go]', F).onclick = go; fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
function showRead(st) {
  const b = BOOKS[st.b];
  if (!bookURL[st.b]) {
    openFocus(b.color); const ui = frame(b.title, 'add your copy'); clearInterval(F._t);
    ui.stage.innerHTML = `<div class="res"><div class="eyebrow" style="color:#9b978d">Today’s reading</div><h2 style="color:#fff;font-size:34px;margin:12px 0 8px">${esc(b.title)}</h2><div class="sub">${esc(chapterOf(st.b, st.p))} · pages ${st.p}–${st.to}</div><div class="note">Add your PDF of the book to read it here. It stays on this device only.</div><div class="fbtns">${bookPicker(st.b, 'Add your PDF')}</div></div>`;
    ui.help.classList.add('keep'); ui.help.textContent = 'Reading is part of every day — add the book to carry on.';
    $$('[data-addbook]', F).forEach(i => i.onchange = async () => { await addBook(st.b, i.files[0]); if (bookURL[st.b]) showRead(st); });
    return;
  }
  openFocus(b.color); const ui = frame(b.title, `${chapterOf(st.b, st.p)} · pages ${st.p}–${st.to}`);
  ui.stage.classList.add('readmode');
  ui.stage.innerHTML = `<iframe src="${pdfSrc(st.b, st.p)}" title="${esc(b.title)}"></iframe>`;
  ui.help.innerHTML = `Read <b>${esc(chapterOf(st.b, st.p))}</b>, pages ${st.p}–${st.to} (about ${st.to - st.p + 1} pages) <button class="btn sm" data-go style="margin-left:14px">Done reading →</button>`;
  ui.help.classList.add('keep'); mountBook($('iframe', ui.stage), bookURL[st.b], st.p, offsetOf(st.b));
  const t0 = Date.now(); F._t = setInterval(() => ui.clock.textContent = Math.floor((Date.now() - t0) / 60000) + 'm', 1000); ui.clock.textContent = '0m';
  const go = () => { S.books[st.b].page = st.to; save(); closeFocus(); };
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
  welcome() {
    V.innerHTML = `<div class="welcome"><div class="hero"><div class="orb"></div><div class="orb2"></div><div class="eyebrow">Mind Gym · 90 days · ~20 min a day</div>
      <h1>Become the person who does it in their head.</h1><p>Lightning mental maths and a trained memory — one button a day, everything runs in order.</p></div>
      <div class="grid g2" style="margin-top:14px;align-items:start"><div class="card"><span class="eyebrow">1 · Your name</span><input class="field" data-name placeholder="What should we call you?" style="margin-top:12px;font-size:18px" maxlength="30"></div>
      <div class="card"><span class="eyebrow">2 · Your books</span><p class="muted" style="margin:8px 0 12px">The course reads through two books alongside the lessons: <b>Secrets of Mental Math</b> (Arthur Benjamin) and <b>Moonwalking with Einstein</b> (Joshua Foer). Add a PDF of each — they stay on this device only and open inside the app.</p>
        ${Object.values(BOOKS).map(b => `<div class="row" style="margin-top:8px"><div class="spine ${b.id}">${b.id.toUpperCase()}</div><span class="sp">${esc(b.title)}</span>${S.hasBook && S.hasBook[b.id] ? '<span class="chip ok">✓ Added</span>' : bookPicker(b.id, 'Add PDF')}</div>`).join('')}</div></div>
      <div style="margin-top:22px"><button class="bigbtn" data-begin>Let’s go <span>▶</span></button></div></div>`;
    wireBookPickers(V);
    $$('[data-addbook]', V).forEach(i => i.onchange = async () => { await addBook(i.dataset.addbook, i.files[0]); VIEWS.welcome(); });
    const nm = $('[data-name]'); nm.value = S.pendingName || ''; nm.oninput = () => { S.pendingName = nm.value; save(); }; nm.focus();
    const begin = () => { const v = nm.value.trim(); if (!Object.keys(BOOKS).every(id => bookURL[id])) { alert('Add both books first — the daily reading uses them.'); return; } if (!v) { nm.focus(); nm.classList.add('shake'); setTimeout(() => nm.classList.remove('shake'), 400); return; } S.name = v; delete S.pendingName; save(); route(); };
    $('[data-begin]').onclick = begin; nm.onkeydown = e => { if (e.key === 'Enter') begin(); };
  },
  today() {
    if (!S.name) return VIEWS.welcome();
    const c = C(), fin = finished(), dt = doneToday(), pl = fin ? null : dayPlan(), d = fin ? COURSE_DAYS : pl.day, st = streak();
    const mins = pl ? pl.steps.slice(pl.i).reduce((a, x) => a + (x.min || 3), 0) : 0;
    const learned = COURSE_ORDER.filter(seen).length;
    const h1 = fin ? 'Course complete.' : dt ? `Day ${d - 1} done.` : pl.i ? 'Pick up where you left off.' : d > 85 ? `Challenge day ${d - 85} of 5.` : `Day ${d}.`;
    const sub = fin ? 'All 90 days done. Keep sharp with the drills any time.' : dt ? 'Nice. Day ' + d + ' unlocks tomorrow — keep the streak alive.' : `About ${mins} minutes. Press start and just follow along — everything runs in order.`;
    const cells = Array.from({ length: COURSE_DAYS }, (_, i) => { const n = i + 1; return `<i class="${c.log[n] ? 'done' : n === d && !dt && !fin ? 'now' : n > 85 ? 'chal' : ''}" title="Day ${n}"></i>`; }).join('');
    V.innerHTML = `<div class="today-top"><div class="hero"><div class="orb"></div><div class="orb2"></div>
      <div class="eyebrow">${esc(S.name)} · ${fin ? 'Mind Gym' : `week ${weekOf(d)} of 13 · day ${d} of ${COURSE_DAYS}`}</div><h1>${h1}</h1><p>${sub}</p>
      <div class="go">${!fin && !dt ? `<button class="bigbtn" data-start>${pl.i ? 'Resume' : 'Start'} <span>▶</span></button><span class="muted2"><span class="kh">or press <kbd>Enter</kbd></span></span>` : `<button class="btn" data-extra style="background:#f4f1ea;color:#111">Bonus practice</button>`}</div></div>
      <div class="stats2"><div class="card stat"><span class="eyebrow">Streak</span><div class="n">${st}</div><span class="muted">${st === 1 ? 'day' : 'days'} in a row</span></div>
      <div class="card stat"><span class="eyebrow">Course</span><div class="n">${Math.round(Object.keys(c.log).length / COURSE_DAYS * 100)}<span style="font-size:22px;color:var(--mut)">%</span></div><span class="muted">${Object.keys(c.log).length} of ${COURSE_DAYS} days</span></div>
      <div class="card stat"><span class="eyebrow">Learned</span><div class="n">${learned}<span style="font-size:22px;color:var(--mut)">/${LESSONS.length}</span></div><span class="muted">tricks & techniques</span></div>
      <div class="card stat"><span class="eyebrow">Best sprint</span><div class="n">${S.sprints.length ? Math.max(...S.sprints.map(x => x.c)) : '–'}</div><span class="muted">right in 90 s</span></div></div></div>
      ${pl && !dt ? `<div class="section"><h2>${pl.i ? 'Still to do today' : 'Today’s session'}</h2><div class="blocks plan">${pl.steps.map((x, i) => { const tr = x.k === 'read' ? BOOKS[x.b].color : x.id ? L(x.id).track : x.k === 'mem' ? 'mem' : 'math'; return `<div class="block ${tr}${i < pl.i ? ' done' : ''}${i === pl.i ? ' next' : ''}"><div class="ic">${i < pl.i ? '✓' : i + 1}</div><div><h3>${esc(x.t)}</h3><p>${esc(x.s || '')}</p></div><span class="min">~${x.min || 3} min</span></div>`; }).join('')}</div></div>` : ''}
      <div class="section card"><div class="row" style="margin-bottom:14px"><h2 class="sp">The 90 days</h2><span class="muted" style="font-size:13px">13 weeks · taught first, then practised · checkpoint every 7th day · last 5 days are challenges</span></div><div class="course">${cells}</div></div>`;
    const s1 = $('[data-start]'); if (s1) { s1.onclick = runSession; VIEWS._enter = runSession; }
    const ex = $('[data-extra]'); if (ex) ex.onclick = runExtra;
  },
  learn() {
    const col = tr => { const ls = LESSONS.filter(l => l.track === tr).sort((a, b) => INTRO[a.id] - INTRO[b.id]); return `<div><div class="track-head"><span class="dot ${tr}"></span><h2>${tr === 'math' ? 'Mental math' : 'Memory'}</h2><span class="muted">${ls.filter(l => isDone(l.id)).length}/${ls.length}</span></div>
      <div class="lessons">${ls.map((l, i) => `<a class="lrow" href="#/lesson/${l.id}"><span class="num">${pad2(i + 1)}</span><div><b>${esc(l.title)}</b><small>${esc(l.tag)} · day ${INTRO[l.id]}</small></div>${statusChip(l.id)}</a>`).join('')}</div></div>`; };
    V.innerHTML = `<div class="head"><div><div class="eyebrow">Course</div><h1>Learn</h1><p class="lede">Every trick from both books, in the order that builds on itself. Today’s plan picks the next one for you — or jump in anywhere.</p></div></div>
      <div class="grid g2" style="gap:28px">${col('math')}${col('mem')}</div>`;
  },
  lesson(id, q) {
    const l = L(id); if (!l) return VIEWS.learn();
    const r = S.lessons[id], fromToday = q.get('today');
    const ref = b => `<a class="bookref" href="#/read/${b.b}/${b.p}"><div class="spine ${b.b}">${b.b.toUpperCase()}</div><div class="sp"><b>${BOOKS[b.b].title}</b><small class="muted" style="display:block">Pages ${b.p}${b.to > b.p ? '–' + b.to : ''}</small></div><span class="btn ghost sm">Open</span></a>`;
    V.innerHTML = `<div class="${l.track}"><div class="head"><div><a class="eyebrow" href="#/learn">← ${l.track === 'math' ? 'Mental math' : 'Memory'}</a><h1>${esc(l.title)}</h1><p class="lede">${esc(l.tag)}</p></div>
      <div class="row">${statusChip(id)}${guideOf(l) ? '<button class="btn ghost" data-guide>Walk me through it</button>' : ''}${l.drill ? `<button class="btn ${l.track}" data-drill>Start drill <kbd>Enter</kbd></button>` : `<button class="btn ${l.track}" data-read>Got it <kbd>Enter</kbd></button>`}</div></div>
      <div class="lesson"><div class="card"><div class="eyebrow" style="margin-bottom:16px">How it works</div><ol class="steps">${l.steps.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol>${WHY[id] ? `<div class="why"><b>Why it works</b><p>${esc(WHY[id])}</p></div>` : ''}${l.flex ? `<div class="flex">${esc(l.flex)}</div>` : ''}</div>
      <div class="grid"><div class="example"><div class="eyebrow">Worked example</div><div class="q">${esc(l.example.q)}</div><ol>${l.example.w.map(w => `<li>${esc(w)}</li>`).join('')}</ol><div class="ans">${esc(l.example.a)}</div></div>
      <div class="card"><div class="eyebrow" style="margin-bottom:12px">In the book</div><div class="grid" style="gap:8px">${ref(l.book)}${l.book2 ? ref(l.book2) : ''}</div></div>
      ${r?.runs ? `<div class="card"><div class="eyebrow">Your record</div><p style="margin-top:6px">${r.runs} run${r.runs > 1 ? 's' : ''} · best ${Math.round(r.best * 100)}% · last ${Math.round((r.lastAcc || 0) * 100)}%</p></div>` : ''}</div></div></div>`;
    const go = () => {
      if (!l.drill) { S.lessons[id] = Object.assign(S.lessons[id] || { runs: 0, best: 1 }, { runs: (r?.runs || 0) + 1, mastered: true, best: 1, last: dkey() }); if (fromToday) markBlock(fromToday); save(); route(); return; }
      lessonDrill(l, () => { if (fromToday) { markBlock(fromToday); history.replaceState(null, '', '#/today'); } });
    };
    const gd = $('[data-guide]'); if (gd) gd.onclick = () => runGuided({ title: l.title, gen: guideOf(l) });
    const b = $('[data-drill],[data-read]'); b.onclick = go; VIEWS._enter = go;
  },
  drills() {
    const ml = LESSONS.filter(l => l.track === 'math' && l.drill);
    const sprints = S.sprints.slice(-1)[0];
    V.innerHTML = `<div class="head"><div><div class="eyebrow">Practice</div><h1>Math drills</h1><p class="lede">Every trick has its own drill. Answers move on by themselves when they’re right — just keep typing.</p></div></div>
      <div class="grid g3"><div class="card dcard" style="background:var(--ink);color:#fff;border:0"><span class="eyebrow" style="color:#9b978d">Sprint</span><div class="lvl">60 · 90 · 120s</div><p style="color:#bdb8ad">Mixed sums, plus any tricks you’ve started. Last: ${sprints ? sprints.c + ' right' : 'none yet'}.</p><div class="row"><button class="btn math sm" data-s="60">60s</button><button class="btn math sm" data-s="90">90s</button><button class="btn math sm" data-s="120">120s</button></div></div>
      ${ml.map(l => `<div class="card dcard"><div class="row"><span class="eyebrow sp">${esc(l.tag)}</span>${statusChip(l.id)}</div><h3>${esc(l.title)}</h3><p>${esc(l.example.q)} = ${esc(l.example.a)}</p><div class="row"><button class="btn math sm" data-l="${l.id}">Drill · 12</button><a class="btn ghost sm" href="#/lesson/${l.id}">Lesson</a></div></div>`).join('')}</div>`;
    $$('[data-s]').forEach(b => b.onclick = () => runQA({ title: 'Sprint', gen: GEN.sprint, seconds: +b.dataset.s, accent: 'math', onDone: s => { if (+b.dataset.s === 90) S.sprints.push({ d: dkey(), c: s.correct, a: +s.acc.toFixed(2) }); save(); return ''; } }));
    $$('[data-l]').forEach(b => b.onclick = () => lessonDrill(L(b.dataset.l)));
  },
  memory() {
    const dr = [['words', 'Word list', 'Remember a list in order. Grows by 2 each time you ace it.', 'words'], ['palace', 'Memory palace', 'One item per spot along your own route.', 'spots'], ['numbers', 'Numbers', 'Long digit strings using your peg words.', 'digits'], ['names', 'Names & faces', 'Meet people, then name them shuffled.', 'people'], ['cards', 'Cards', 'Remember a run of playing cards in order.', 'cards'], ['major', 'Peg words', '20 quick Major System flashcards, both ways.', 'pegs'], ['vocab', 'Vocabulary', 'Hard words with keyword images, spaced for review.', 'words'], ['dates', 'Dates', 'Historic years locked in with pegs.', 'dates'], ['pi', 'Pi', 'Decimals of π, 4 more each time you nail it.', 'digits']];
    V.innerHTML = `<div class="head"><div><div class="eyebrow">Practice</div><h1>Memory</h1><p class="lede">Each drill adapts: ace it and it grows, struggle and it eases off. That’s deliberate practice — the way past the OK plateau.</p></div></div>
      <div class="grid g3">${dr.map(([k, t, s, u]) => `<div class="card dcard"><span class="eyebrow">${t}</span><div class="lvl" style="color:var(--mem)">${k === 'palace' ? S.palace.filter(Boolean).length : mlevel(k)} <span style="font-size:15px;color:var(--mut);font-weight:600">${u}</span></div><p>${s}${S.mem[k]?.best ? ` Best: ${S.mem[k].best}.` : ''}</p><button class="btn mem sm" data-m="${k}" style="align-self:flex-start">Start</button></div>`).join('')}</div>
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
    V.innerHTML = `<div class="head"><div><div class="eyebrow">Your books</div><h1>Library</h1><p class="lede">Add your own copies and they open right inside the app. Read a chapter, tick it off — the lessons for each chapter sit right next to it.</p></div></div>
      <div class="books">${Object.values(BOOKS).map(b => { const rd = S.books[b.id].read; return `<div class="book"><div class="cover ${b.id}"><div><div class="eyebrow" style="color:rgba(255,255,255,.75)">${esc(b.author)}</div><h2 style="margin-top:8px">${esc(b.title)}</h2></div>
        <div>${bookURL[b.id] ? `<div class="row"><span class="sp" style="font-size:13px">${rd.length} of ${b.chapters.length} chapters · bookmark p. ${S.books[b.id].page}</span><a class="btn sm" style="background:#fff;color:#111" href="#/read/${b.id}/${S.books[b.id].page}">Continue</a></div>` : `<div class="row"><span class="sp" style="font-size:13px">No copy added yet — your PDF stays on this device only.</span>${bookPicker(b.id, 'Add your PDF')}</div>`}<div class="prog"><i style="width:${rd.length / b.chapters.length * 100}%"></i></div></div></div>
        ${bookURL[b.id] ? `<div class="row bookops"><span class="muted sp" style="font-size:13px">Chapters not starting on the right page? Your copy may be a different edition — nudge it:</span><button class="btn ghost sm" data-off="${b.id}:-1">−1</button><b style="min-width:34px;text-align:center">${offsetOf(b.id) > 0 ? '+' : ''}${offsetOf(b.id)}</b><button class="btn ghost sm" data-off="${b.id}:1">+1</button><button class="btn ghost sm" data-drop="${b.id}">Take off</button></div>` : ''}<div class="chapters">${b.chapters.map((c, i) => { const ls = lessonsIn(b, c, b.chapters[i + 1]); return `<div class="ch${rd.includes(c.n) ? ' read' : ''}"><span class="n">${c.n}</span><div><a class="t" href="#/read/${b.id}/${c.p}">${esc(c.t)}</a>${ls.length ? `<div class="row wrap" style="gap:4px;margin-top:4px">${ls.map(l => `<a class="chip ${l.track}" href="#/lesson/${l.id}">${esc(l.title)}</a>`).join('')}</div>` : ''}</div><span class="muted" style="font:12px var(--mono)">p.${c.p}</span><button class="tick" data-tick="${b.id}:${c.n}" title="Mark read">✓</button></div>`; }).join('')}</div></div>`; }).join('')}</div>`;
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
    for (let i = 0; i < 7 * 16; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); if (d > new Date()) break; const n = Object.keys(S.days[dkey(d)]?.done || {}).length; days.push(n === 0 ? '' : n < 3 ? 'l1' : n < 6 ? 'l2' : 'l3'); }
    const trained = Object.values(S.days).filter(d => Object.keys(d.done || {}).length).length;
    const mb = [['words', 'Word list'], ['palace', 'Palace'], ['numbers', 'Digits'], ['names', 'Names'], ['cards', 'Cards']];
    V.innerHTML = `<div class="head"><div><div class="eyebrow">Stats</div><h1>Progress</h1><p class="lede">Proof you’re getting sharper.</p></div></div>
      <div class="grid g4"><div class="card stat"><span class="eyebrow">Streak</span><div class="n">${streak()}</div><span class="muted">days</span></div><div class="card stat"><span class="eyebrow">Days trained</span><div class="n">${trained}</div><span class="muted">total</span></div>
      <div class="card stat"><span class="eyebrow">Lessons</span><div class="n">${LESSONS.filter(l => isDone(l.id)).length}</div><span class="muted">of ${LESSONS.length} mastered</span></div><div class="card stat"><span class="eyebrow">Best sprint</span><div class="n">${sp.length ? Math.max(...S.sprints.map(x => x.c)) : '–'}</div><span class="muted">right in 90s</span></div></div>
      <div class="section grid g2"><div class="card"><h2>90-second sprint</h2><p class="muted">Correct answers per sprint, last ${sp.length || 0}</p>${sp.length ? `<div class="chart">${sp.map(x => `<i style="height:${x.c / mx * 100}%"><span>${x.c}</span></i>`).join('')}</div>` : '<p style="margin-top:20px">Do a warm-up sprint to start the chart.</p>'}</div>
      <div class="card"><h2>Last 16 weeks</h2><p class="muted" style="margin-bottom:14px">Each square is a day. Darker = more blocks done.</p><div class="heat">${days.map(c => `<i class="${c}"></i>`).join('')}</div></div></div>
      <div class="section grid g2"><div class="card"><h2>Weekly checkpoint</h2><p class="muted" style="margin-bottom:14px">The same level of test every 7th day, so this is your real improvement.</p>${(S.tests || []).length ? `<table class="ptab"><tr><th>Week</th><th>Right</th><th>Speed</th><th>Words</th></tr>${S.tests.map(t => `<tr><td>${t.day / 7}</td><td>${t.acc === undefined ? '–' : Math.round(t.acc * 100) + '%'}</td><td>${t.avg ? (t.avg / 1000).toFixed(1) + 's' : '–'}</td><td>${t.mem === undefined ? '–' : Math.round(t.mem * 12) + '/12'}</td></tr>`).join('')}</table>` : '<p>Your first one is on day 7.</p>'}</div>
      <div class="card"><h2>Skill by skill</h2><p class="muted" style="margin-bottom:14px">Weakest first. Anything under 70% gets taught again.</p>${Object.keys(S.skill || {}).some(g => LESSONS.some(l => l.drill === g)) ? `<table class="ptab"><tr><th>Trick</th><th>Right</th><th>First</th><th>Now</th></tr>${Object.entries(S.skill).map(([g, k]) => [LESSONS.find(l => l.drill === g && l.track === 'math'), k]).filter(x => x[0]).sort((a, b) => a[1].acc - b[1].acc).map(([l, k]) => `<tr><td>${esc(l.title)}</td><td>${Math.round(k.acc * 100)}%</td><td>${k.first ? (k.first / 1000).toFixed(1) + 's' : '–'}</td><td>${k.ms ? (k.ms / 1000).toFixed(1) + 's' : '–'}</td></tr>`).join('')}</table>` : '<p>Fills in after your next session.</p>'}</div></div>
      <div class="section grid g2"><div class="card"><h2 style="margin-bottom:14px">Memory bests</h2><div class="grid g3">${mb.map(([k, t]) => `<div><span class="eyebrow">${t}</span><div style="font:800 30px var(--disp);color:var(--mem)">${S.mem[k]?.best || '–'}</div><small class="muted">level now ${k === 'palace' ? S.palace.filter(Boolean).length : mlevel(k)}</small></div>`).join('')}</div></div>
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
  const st = streak(); $('#sidefoot').innerHTML = `<div class="big">${st}🔥</div><small>${st ? 'day streak — don’t break it' : 'Finish today to start a streak'}</small>`;
  if (v !== 'read') window.scrollTo(0, 0);
}
document.addEventListener('keydown', e => { if (F.hidden && e.key === 'Enter' && !e.target.matches('input,textarea,select,button,a') && VIEWS._enter) { e.preventDefault(); VIEWS._enter(); } });
window.addEventListener('hashchange', route);
loadBooks().catch(() => {}).finally(route);
