'use strict';
/* Recall: the Directorate. The desk, the files, the equipment, sound and movement.
   Nothing in here changes scores, timing or saved progress: story state sits in S.story, beside the course. */
const CALM = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const NUM = '07421';
const pause = ms => new Promise(r => setTimeout(r, CALM() ? Math.min(ms, 60) : ms));
const small = () => innerWidth <= 760;

/* ════════════ STORY STATE ════════════ */
const ST = () => { const s = S.story || (S.story = {}); s.ch = s.ch || {}; s.lk = s.lk || []; s.miss = s.miss || {}; s.med = s.med || {}; return s; };
const say = v => { const t = typeof v === 'function' ? v(ST().ch) : v || ''; return t.replace(/\{n\}/g, () => ST().name || 'Operative'); };
const closedDays = () => C().day - 1;                       // folders finished so far
const rankAt = d => RANKS.reduce((a, r, i) => d >= r[0] ? i : a, 0);
const rankNow = () => rankAt(C().day);
const stamped = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
const refOf = d => REFS[d - 1] || '';
const bars = (t, open) => esc(t).replace(/\[\[([\s\S]*?)\]\]/g, (_, a) => `<span class="rv${open ? ' un' : ''}">${a}</span>`);

/* ════════════ SOUND ════════════ */
let actx = null, OUT = null, NB = null, AMB = null;
const soundOn = () => localStorage.getItem('mindgym_sound') !== 'off';
function wake() {
  if (!soundOn()) { if (OUT) OUT.gain.value = 0; return false; }
  try {
    if (!actx) {
      actx = new (window.AudioContext || window.webkitAudioContext)(); OUT = actx.createGain(); OUT.connect(actx.destination);
      NB = actx.createBuffer(1, actx.sampleRate * 3, actx.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = actx.createBufferSource(), l = actx.createBiquadFilter(), h = actx.createBiquadFilter(); AMB = actx.createGain(); AMB.gain.value = 0; s.buffer = NB; s.loop = true; l.type = 'lowpass'; l.frequency.value = 1500; h.type = 'highpass'; h.frequency.value = 260; s.connect(l).connect(h).connect(AMB).connect(OUT); s.start();
    }
    if (actx.state === 'suspended') actx.resume(); OUT.gain.value = 1; return true;
  } catch (e) { return false; }
}
/* rain on the desk, silence while you work */
const rain = on => { if (AMB && actx) AMB.gain.setTargetAtTime(on ? .017 : 0, actx.currentTime, .5); };
function hiss(dur, f, q, g, type = 'bandpass', f2, at = 0) { const t = actx.currentTime + at, s = actx.createBufferSource(), b = actx.createBiquadFilter(), v = actx.createGain(); s.buffer = NB; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur); b.Q.value = q; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(v).connect(OUT); s.start(t, Math.random() * 2, dur + .05); }
function tone(f, at = 0, dur = .12, g = .06, type = 'triangle', f2) { const t = actx.currentTime + at, o = actx.createOscillator(), v = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(v).connect(OUT); o.start(t); o.stop(t + dur + .02); }
const SND = {
  key() { hiss(.03, 2600 + Math.random() * 500, 1.2, .2); tone(190, 0, .03, .05, 'square'); },
  type() { hiss(.018, 3400 + Math.random() * 900, 2, .05); },
  right(n) { hiss(.016, 3300, 2.5, .42); hiss(.022, 2100, 2, .26, 'bandpass', 0, .045); tone(820 + Math.min(n, 10) * 34, 0, .07, .035, 'sine'); },
  wrong() { tone(92, 0, .08, .4, 'sine', 70); tone(92, .13, .08, .34, 'sine', 66); },
  tick() { hiss(.018, 3000, 2, .12); }, card() { hiss(.09, 2200, .8, .15, 'bandpass', 4200); }, step() { hiss(.26, 700, .7, .2, 'bandpass', 2600); }, paper() { hiss(.34, 1300, .7, .17, 'bandpass', 4200); },
  push() { hiss(.018, 3600, 2.5, .55); tone(1250, 0, .02, .07, 'square', 700); hiss(.03, 1900, 2, .32, 'bandpass', 0, .055); },
  wtick([f, q]) { hiss(.014, f, q * 2, .13); }, tock([f, q]) { hiss(.018, f, q * 2, .42); hiss(.016, f * .74, q * 2, .3, 'bandpass', 0, .5); },
  switch() { hiss(.04, 1700, 1, .5); hiss(.05, 900, 1, .4, 'bandpass', 0, .07); },
  win() { tone(130, 0, .12, .4, 'triangle', 60); hiss(.07, 900, 1, .5); tone(80, .16, .25, .4, 'sine', 45); hiss(.12, 500, 1, .4, 'lowpass', 0, .16); },
  done() { hiss(.04, 2400, 1, .3); hiss(.05, 1500, 1, .25, 'bandpass', 0, .09); }, shut() { SND.done(); },
  stamp() { tone(95, 0, .2, .8, 'sine', 42); hiss(.09, 480, .7, .7, 'lowpass'); },
  static(n = .6) { hiss(n || .6, 1900, .5, .13, 'bandpass', 900); }, voice() { tone(125 + Math.random() * 50, 0, .05, .035, 'sawtooth'); }, other() { tone(92 + Math.random() * 26, 0, .06, .045, 'sawtooth'); },
  twang() { tone(196, 0, .5, .1, 'triangle', 190); hiss(.03, 2500, 1, .2); }, bell() { hiss(.04, 1700, 1, .3); }, ring() { for (let i = 0; i < 16; i++) tone(i % 2 ? 1150 : 940, i * .045, .05, .05, 'square'); },
};
function sfx(k, n = 0) { if (document.hidden || !wake()) return; try { SND[k] && SND[k](n); } catch (e) { /* no sound on this device */ } }
document.addEventListener('visibilitychange', () => { if (actx) document.hidden ? actx.suspend() : actx.resume(); });

/* ════════════ DOT DISPLAY ════════════ */
const GLYPH = {A:'01110100011000111111100011000110001',B:'11110100011000111110100011000111110',C:'01111100001000010000100001000001111',D:'11110100011000110001100011000111110',E:'11111100001000011110100001000011111',F:'11111100001000011110100001000010000',G:'01111100001000010111100011000101111',H:'10001100011000111111100011000110001',I:'11111001000010000100001000010011111',J:'00111000100001000010000101001001100',K:'10001100101010011000101001001010001',L:'10000100001000010000100001000011111',M:'10001110111010110001100011000110001',N:'10001110011010110011100011000110001',O:'01110100011000110001100011000101110',P:'11110100011000111110100001000010000',Q:'01110100011000110001101011001001101',R:'11110100011000111110101001001010001',S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',U:'10001100011000110001100011000101110',V:'10001100011000110001100010101000100',W:'10001100011000110001101011101110001',X:'10001100010101000100010101000110001',Y:'10001100010101000100001000010000100',Z:'11111000010001000100010001000011111',0:'01110100011000110001100011000101110',1:'00100011000010000100001000010001110',2:'01110100010000100110010001000011111',3:'11110000010000101110000010000111110',4:'10010100101001011111000100001000010',5:'11111100001111000001000010000111110',6:'01110100001000011110100011000101110',7:'11111000010001000100010000100001000',8:'01110100011000101110100011000101110',9:'01110100011000101111000010000101110','×':'00000100010101000100010101000100000','%':'11001110010001000100010001001110011','-':'00000000000000011111000000000000000','²':'01100100100010001000111100000000000','.':'00000000000000000000000000110001100','?':'01110100010000100110001000000000100','+':'00000001000010011111001000010000000','÷':'00100000000000011111000000000000100','−':'00000000000000011111000000000000000',',':'00000000000000000000001100010001000','=':'00000000001111100000111110000000000','/':'00001000010001000100010001000010000','√':'00111001000010000100101000110000100','∛':'11111010110101001010110100011000010','≈':'00000010101010000000010101010000000','’':'00100001000100000000000000000000000','█':'1'.repeat(35),' ':'0'.repeat(35)};
const canDot = t => [...String(t).toUpperCase()].every(c => GLYPH[c]);
function dots(c, text, { px = 5, cols, on = '#e8e6df', off = '#e8e6df12', right = false } = {}) {
  text = String(text).toUpperCase(); cols = cols || text.length || 1; text = right ? text.slice(-cols).padStart(cols) : text.slice(0, cols).padEnd(cols);
  const q = 2, W = cols * 6 - 1; c.width = W * px * q; c.height = 7 * px * q; const x = c.getContext('2d');
  [...text].forEach((ch, i) => { const g = GLYPH[ch] || GLYPH[' ']; for (let k = 0; k < 35; k++) { x.fillStyle = g[k] === '1' ? on : off; x.beginPath(); x.arc((i * 6 + k % 5 + .5) * px * q, (Math.floor(k / 5) + .5) * px * q, px * q * .4, 0, 7); x.fill(); } });
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', text.trim()); return c;
}

/* ════════════ EQUIPMENT ════════════ which device each exercise runs on */
const ROOMS = {
  manual: { n: 'Field manual' }, calc: { n: 'Chronograph' }, file: { n: 'Restricted file' }, telex: { n: 'Telex' }, plan: { n: 'Blueprint' }, ids: { n: 'Suspect files' },
  keypad: { n: 'Access keypad' }, cipher: { n: 'Cipher index' }, cards: { n: 'Card table' }, archive: { n: 'Archive' }, code: { n: 'Codebook' },
};
const MROOM = { words: 'telex', palace: 'plan', names: 'ids', numbers: 'keypad', major: 'cipher', sounds: 'cipher', cards: 'cards', cardt: 'cards', dates: 'archive', vocab: 'code', pi: 'keypad' };
function stepRoom(st) {
  if (st.k === 'read') return 'file';
  if (st.k === 'learn' || st.k === 'guide') return 'manual';
  if (st.k === 'spots') return 'plan';
  if (st.k === 'again') return MROOM[S.last && S.last.k] || 'telex';
  if (st.k === 'train') return st.kind === 'card' ? 'cards' : 'cipher';
  if (st.k === 'mem') return MROOM[st.drill] || 'telex';
  if (st.k === 'test') return { words: 'telex', digits: 'keypad', faces: 'ids' }[st.part] || 'calc';
  const l = st.id && L(st.id); return l && l.track === 'mem' ? MROOM[l.drill] || 'manual' : 'calc';
}
const ICON = {
  manual: '<path d="M8 12h20v38H8zM32 12h20v38H32z"/><path d="M13 20h10M13 27h10M37 20h10M37 27h10M37 34h7"/>', calc: '<circle cx="30" cy="30" r="17"/><path d="M22 15l1-11h14l1 11M22 45l1 11h14l1-11M30 30V19M30 30l7 4M47 27h5v6h-5"/>',
  file: '<path d="M8 16h16l4 5h24v29H8z"/>', telex: '<path d="M14 6h32v44l-4-3-4 3-4-3-4 3-4-3-4 3-4-3-4 3z"/><path d="M20 16h20M20 24h20M20 32h13"/>', plan: '<path d="M7 9h46v42H7zM28 9v16M28 34v17M7 32h13M28 22h25"/>', ids: '<path d="M13 6h34v48H13z"/><circle cx="30" cy="22" r="7"/><path d="M18 42q2-11 12-11t12 11M19 48h22"/>',
  keypad: '<rect x="13" y="6" width="34" height="48" rx="3"/><path d="M19 12h22v8H19z"/><path d="M19 28h5M28 28h5M37 28h4M19 37h5M28 37h5M37 37h4M28 46h5"/>', cipher: '<circle cx="30" cy="30" r="23"/><circle cx="30" cy="30" r="13"/><path d="M30 7v10M53 30H43M30 53V43M7 30h10M46 14l-7 7M46 46l-7-7M14 46l7-7M14 14l7 7"/>',
  cards: '<rect x="10" y="14" width="25" height="36" rx="3"/><path d="M29 13l17 5-9 33-3-1"/><path d="M22 26l5 6-5 6-5-6z"/>', archive: '<path d="M9 8h42v14H9zM9 24h42v14H9zM9 40h42v14H9zM26 15h8M26 31h8M26 47h8"/>', code: '<path d="M12 7h32q4 0 4 4v42H16q-4 0-4-4z"/><path d="M12 47q0-3 4-3h32M22 18h16M22 26h10"/>',
};
const mini = id => `<svg class="mini" viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${ICON[id] || ''}</svg>`;

/* ════════════ HOOKS THE DRILLS CALL ════════════ */
const GAUGE = '';
const decor = () => '';
function setHeat(n) { F.style.setProperty('--run', n); const g = $('.run', F); const w = inUse(); if (w) w.glow(n >= 5); if (!g) return; $$('i', g).forEach((x, i) => x.classList.toggle('on', i < Math.min(10, n))); $('b', g).textContent = n >= 3 ? `${n} in a row` : ''; }
function react(k) { const m = $('.mach,.idx', F); if (!m || CALM()) return; m.classList.remove('hit', 'miss'); void m.offsetWidth; m.classList.add(k === 'oops' ? 'miss' : 'hit'); }
const sparks = () => {};
function roomEnd(good) {
  const r = $('.res', F); if (!r) return sfx('done'); const s = document.createElement('div'); s.className = 'stamp' + (good ? '' : ' ink'); s.innerHTML = good ? 'CLEARED' : 'LOGGED'; s.setAttribute('aria-hidden', 'true');
  const at = $('.score', r); at && at.append(s); sfx('stamp');
}
/* what today’s work produced, for the debrief */
function logRes(t, x) {
  const p = C().prog; if (!SESSION || !p || !p.steps[p.i]) return; const r = p.res || (p.res = []), o = r.find(y => y.i === p.i), v = Object.assign({ i: p.i, t }, x); if (o) Object.assign(o, v); else r.push(v);
  (x.miss || []).forEach(q => { const m = ST().miss; m[q] = (m[q] || 0) + 1; }); const ks = Object.keys(ST().miss); if (ks.length > 150) delete ST().miss[ks[0]]; save();
}

/* the number keys under the watch */
function feed(inp, k) {
  if (k === '=') return press('Enter'); if (inp.disabled) return;
  inp.value = k === 'C' ? '' : k === '⌫' ? inp.value.slice(0, -1) : inp.value + k; inp.dispatchEvent(new Event('input', { bubbles: true }));
}
function wireKeys(box, inp) {
  keepKeyboard(box); const down = k => { const b = box.querySelector(`[data-k="${CSS.escape(k)}"]`); if (!b) return; b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 90); };
  box.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; sfx('key'); down(b.dataset.k); feed(inp, b.dataset.k); if (!inp.disabled) inp.focus({ preventScroll: true }); });
  inp.addEventListener('keydown', e => { const k = { Backspace: '⌫', Enter: '=' }[e.key] || e.key; if (/^[\d.]$|⌫|=/.test(k)) { sfx('key'); down(k); } });
}
function gear(stage, opts) {
  const q = $('.fq', stage), inp = $('.fin', stage), fb = $('.ffb', stage), days = $('.daybtns', stage), how = $('[data-how]', stage), side = document.createElement('div'); side.className = 'side';
  if (opts.accent === 'mem') { // an index card that turns over
    const box = document.createElement('div'); box.className = 'idx'; box.innerHTML = '<div class="rail"></div>'; box.append(q, inp); side.append(fb); if (how) side.append(how); stage.append(box, side); days.remove(); side.append(days); return;
  }
  stage.classList.add('calcstage'); side.append(fb); if (how) side.append(how); machine(stage, opts, inp); stage.append(side);
}
/* the keypad: digits drop into the display as you press them */
function tumblers(inp, n) {
  const box = document.createElement('div'); box.className = 'tumblers' + (n > 60 ? ' tiny' : n > 24 ? ' many' : ''); inp.replaceWith(box);
  const cells = document.createElement('div'); cells.className = 'cells'; cells.innerHTML = Array.from({ length: n }, () => '<i></i>').join(''); box.append(cells, inp); inp.classList.add('ghosted'); inp.removeAttribute('style'); inp.setAttribute('aria-label', `Type ${n} digits`);
  const ks = [...cells.children]; let was = 0;
  const draw = () => { const v = inp.value.replace(/\D/g, '').slice(0, n); ks.forEach((c, i) => { if (c.textContent !== (v[i] || '')) c.textContent = v[i] || ''; c.className = i < v.length ? 'in' : i === v.length ? 'at' : ''; }); if (v.length > was) sfx('tick'); was = v.length; const at = ks[Math.min(v.length, n - 1)]; if (at && n > 24) at.scrollIntoView({ block: 'nearest' }); };
  inp.addEventListener('input', draw); draw();
  if (n <= 24 || isTouch()) { const p = document.createElement('div'); p.className = 'pad'; p.innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '='].map(k => `<button type="button" tabindex="-1" data-k="${k}" class="${/\d/.test(k) ? '' : 'c'}">${k === '=' ? 'Send' : k === '⌫' ? 'Back' : k}</button>`).join(''); box.append(p); wireKeys(p, inp); if (isTouch()) inp.inputMode = 'none'; }
  inp.focus(); return box;
}

/* ════════════ FROM ONE DEVICE TO THE NEXT ════════════
   A short cut to black with the name of the equipment. Once a day the case itself interrupts. */
let lastRoom = null;
function walkTo(st, then) {
  const to = stepRoom(st), from = lastRoom, p = C().prog; lastRoom = to; ROOM = to;
  const mid = p && SESSION && p.steps[p.i] === st && !p.mid && p.i > 0 && p.i >= Math.floor(p.steps.length / 2) && DAY[p.day] ? say(DAY[p.day].m) : '';
  if (mid) { p.mid = 1; save(); }
  if (!mid && (to === from || document.hidden)) return then();
  F.hidden = false; F.dataset.room = 'cut'; document.body.style.overflow = 'hidden'; clearInterval(F._t); rain(false);
  F.innerHTML = `<button class="walk${mid ? ' mid' : ''}" aria-label="${mid ? 'Continue' : 'Go straight in'}">${mid ? `<span class="slip"><small>${new Date().toTimeString().slice(0, 5)}</small><span class="st" aria-live="polite"></span></span>` : ''}<span class="eq">${mini(to)}<canvas></canvas><small>${esc(st.t)}</small></span></button>`;
  const w = $('.walk', F), cv = $('canvas', w), name = ROOMS[to].n.toUpperCase(); let gone = false, t2;
  const go = () => { if (gone || !w.isConnected) return; gone = true; clearTimeout(t2); then(); };
  cv.style.setProperty('--n', name.length);
  if (CALM()) dots(cv, name, { px: 5 }); else { let k = 0; const f = () => { if (!w.isConnected || k > name.length) return; dots(cv, name.slice(0, k) + (k < name.length ? '█' : ''), { px: 5, cols: name.length }); k += 2; if (k - 2 < name.length) setTimeout(f, 26); }; f(); }
  sfx(mid ? 'static' : 'step');
  let typed = !mid; if (mid) typeInto($('.st', w), mid, 16, () => { typed = true; t2 = setTimeout(go, CALM() ? 4000 : 1500 + mid.length * 22); });
  else t2 = setTimeout(go, CALM() ? 500 : 640);
  const next = () => { if (!typed) { w.skip = true; return; } go(); };
  w.onclick = next; w.focus({ preventScroll: true }); fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); next(); } };
}
/* typewriter: stops when its element goes, finishes at once if the parent asks */
function typeInto(el, text, ms, end, tick) {
  let i = 0; const root = el.closest('.walk,.tx,.boot') || el, step = () => {
    if (!el.isConnected) return; if (root.skip || CALM()) i = text.length; else i++;
    el.textContent = text.slice(0, i); const ch = text[i - 1] || ''; if (tick) tick(ch, i); else if (i % 2 && /\w/.test(ch)) sfx('type');
    if (i >= text.length) return end && end(); setTimeout(step, ch === '.' || ch === '?' ? ms * 9 : ch === '\n' ? ms * 6 : ms);
  }; step();
}

/* ════════════ SUSPECT PHOTOGRAPHS ════════════ one clear feature each, so there is something to hang a name on */
function mug(seed) {
  let s = seed; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296, rp = a => a[Math.floor(rnd() * a.length)], id = 'm' + seed.toString(36);
  const [skin, dark, lit] = rp([['#c9a78c', '#8f6e56', '#dcbfa6'], ['#b98f6d', '#7d5b41', '#cfa988'], ['#9a7152', '#634530', '#b48a69'], ['#7a5339', '#4c3222', '#966b4e'], ['#5b3d2b', '#36231a', '#74523c'], ['#d4b7a2', '#9d7e6a', '#e6cfbd']]);
  const [hc, hl, hn] = rp([['#171412', '#2e2925', 'black'], ['#35261c', '#523c2d', 'dark brown'], ['#5e4330', '#7d5d45', 'brown'], ['#8a4a26', '#b06a3e', 'ginger'], ['#b49a68', '#d3bd8d', 'blond'], ['#85837e', '#aaa8a2', 'grey'], ['#cfcdc6', '#eceae4', 'white']]);
  const style = rp(['short', 'long', 'bun', 'bald', 'curly', 'parted', 'fringe', 'swept']), special = rp(['none', 'none', 'round glasses', 'square glasses', 'dark glasses', 'eye patch', 'scar on the cheek', 'flat cap', 'hoop earrings', 'beauty spot', 'thick eyebrows', 'broken nose', 'headscarf']);
  const facial = !['bun', 'long'].includes(style) && special !== 'headscarf' && rnd() < .3 ? rp(['full beard', 'moustache', 'goatee']) : '', w = 24 + rnd() * 5, jaw = .55 + rnd() * .35, ny = 60 + rnd() * 3, coat = rp(['#23262b', '#34302b', '#2c332f', '#3b2f2f', '#474641']), open = rnd() < .5;
  const top = 60 - 33, hair = special === 'headscarf' ? `<path d="M${60 - w - 9} 104Q${60 - w - 13} 20 60 17Q${60 + w + 13} 20 ${60 + w + 9} 104L${60 + w - 1} 82Q${60 + w + 1} 38 60 35Q${60 - w - 1} 38 ${60 - w + 1} 82z" fill="#5f6b66"/><path d="M${60 - w - 9} 104Q60 112 ${60 + w + 9} 104L${60 + w - 2} 80Q60 100 ${60 - w + 2} 80z" fill="#4b5551"/>` : {
    short: `<path d="M${60 - w - 2} 56Q${60 - w - 5} ${top - 6} 60 ${top - 8}Q${60 + w + 5} ${top - 6} ${60 + w + 2} 56Q${60 + w - 3} 40 60 38Q${60 - w + 3} 40 ${60 - w - 2} 56z" fill="url(#h${id})"/>`,
    parted: `<path d="M${60 - w - 2} 58Q${60 - w - 7} ${top - 6} 56 ${top - 9}Q${60 + w + 6} ${top - 8} ${60 + w + 2} 58Q${60 + w - 1} 42 50 34Q44 42 ${60 - w - 2} 58z" fill="url(#h${id})"/>`,
    fringe: `<path d="M${60 - w - 5} 74Q${60 - w - 8} ${top - 8} 60 ${top - 9}Q${60 + w + 8} ${top - 8} ${60 + w + 5} 74L${60 + w - 2} 74Q${60 + w} 50 ${60 + w - 4} 46L${60 - w + 4} 46Q${60 - w} 50 ${60 - w + 2} 74z" fill="url(#h${id})"/>`,
    swept: `<path d="M${60 - w - 2} 54Q${60 - w - 8} ${top - 14} 58 ${top - 16}Q${60 + w + 12} ${top - 16} ${60 + w + 2} 56Q${60 + w - 2} 36 60 36Q${60 - w + 2} 36 ${60 - w - 2} 54z" fill="url(#h${id})"/>`,
    long: `<path d="M${60 - w - 8} 106Q${60 - w - 12} ${top - 9} 60 ${top - 9}Q${60 + w + 12} ${top - 9} ${60 + w + 8} 106L${60 + w - 2} 100Q${60 + w + 2} 44 62 36Q${60 - w - 2} 44 ${60 - w + 2} 100z" fill="url(#h${id})"/>`,
    bun: `<circle cx="60" cy="${top - 13}" r="11" fill="url(#h${id})"/><path d="M${60 - w - 1} 56Q${60 - w - 4} ${top - 5} 60 ${top - 6}Q${60 + w + 4} ${top - 5} ${60 + w + 1} 56Q${60 + w - 3} 37 60 36Q${60 - w + 3} 37 ${60 - w - 1} 56z" fill="url(#h${id})"/>`,
    curly: Array.from({ length: 11 }, (_, i) => { const a = Math.PI + i * Math.PI / 10; return `<circle cx="${(60 + Math.cos(a) * (w + 3)).toFixed(1)}" cy="${(52 + Math.sin(a) * 27).toFixed(1)}" r="8.6" fill="url(#h${id})"/>`; }).join(''), bald: '',
  }[style];
  const eye = (x, d) => special === 'eye patch' && d > 0 ? `<path d="M${60 - w} 44L${x + 9} 54Q${x} 72 ${x - 9} 54z" fill="#101010"/><path d="M${60 - w} 43L${60 + w} 58" stroke="#101010" stroke-width="2"/>` : `<path d="M${x - 6.4} 57Q${x} ${open ? 52 : 53.6} ${x + 6.4} 57Q${x} 60.6 ${x - 6.4} 57z" fill="#e9e4da"/><circle cx="${x + .4}" cy="56.8" r="2.7" fill="#1b1815"/><path d="M${x - 6.8} 56.4Q${x} ${open ? 51 : 52.6} ${x + 6.8} 56.4" stroke="#1d1613" stroke-width="1.5" fill="none"/>`;
  const thick = special === 'thick eyebrows' ? 4.6 : 2, brow = hn === 'white' || hn === 'grey' ? '#77746d' : hc, bx = special === 'broken nose' ? 4.5 : 0;
  const gl = { 'round glasses': `<g fill="#fff2" stroke="#141414" stroke-width="2"><circle cx="48" cy="57" r="9.4"/><circle cx="72" cy="57" r="9.4"/><path d="M57 56h6M38 55l-5-2M82 55l5-2" fill="none"/></g>`, 'square glasses': `<g fill="#fff2" stroke="#141414" stroke-width="2.4"><path d="M38 49h19v15H38zM63 49h19v15H63zM57 55h6M38 53l-5-1M82 53l5-1"/></g>`, 'dark glasses': `<g fill="#0e0e0e" stroke="#0e0e0e" stroke-width="2"><path d="M37 50h20l-2 14H40zM63 50h20l-3 14H65zM57 53h6M37 52l-5-1M83 52l5-1"/></g>` }[special] || '';
  const beard = { 'full beard': `<path d="M${60 - w} 62Q${60 - w + 1} 97 60 98Q${60 + w - 1} 97 ${60 + w} 62Q${60 + w - 5} 74 72 72Q60 67 48 72Q${60 - w + 5} 74 ${60 - w} 62z" fill="url(#h${id})"/><path d="M53 78.500h14" stroke="#5a3027" stroke-width="2.4" stroke-linecap="round"/>`, moustache: `<path d="M46 77Q52 69 60 71.500Q68 69 74 77Q66 76 60 75Q54 76 46 77z" fill="url(#h${id})"/>`, goatee: `<path d="M51 84Q60 81 69 84Q68 97 60 98Q52 97 51 84z" fill="url(#h${id})"/>` }[facial] || '';
  const feats = []; if (special !== 'none') feats.push(special); if (facial) feats.push(`${hn} ${facial}`); if (style === 'bald' && !['flat cap', 'headscarf'].includes(special)) feats.push('bald head'); else if (special !== 'headscarf') feats.push(`${hn} ${{ short: 'short hair', long: 'long hair', bun: 'hair in a bun', curly: 'curly hair', parted: 'side parting', fringe: 'blunt fringe', swept: 'swept-back hair', bald: 'short hair' }[style]}`);
  if (style === 'bald' && !feats.length) feats.push('bald head');
  const cap = special === 'flat cap' ? `<path d="M${60 - w - 7} 44Q${60 - w - 6} 18 62 17Q${60 + w + 12} 19 ${60 + w + 9} 44Q60 34 ${60 - w - 7} 44z" fill="#4b4840"/><path d="M${60 - w - 13} 47Q${60 - w - 2} 38 62 38Q${60 + w + 8} 39 ${60 + w + 9} 44Q60 42 ${60 - w - 13} 47z" fill="#2f2d28"/>` : '';
  const svg = `<svg viewBox="0 0 120 120"><defs><linearGradient id="s${id}"><stop stop-color="${dark}"/><stop offset=".42" stop-color="${skin}"/><stop offset="1" stop-color="${lit}"/></linearGradient><linearGradient id="h${id}"><stop stop-color="${hc}"/><stop offset="1" stop-color="${hl}"/></linearGradient></defs><rect width="120" height="120" fill="#8b8d86"/><path d="M0 20h120M0 40h120M0 60h120M0 80h120M0 100h120" stroke="#72746d" stroke-width=".8"/><path d="M6 120Q10 96 44 92h32Q110 96 114 120z" fill="${coat}"/><path d="M46 93L60 110L74 93z" fill="#d5d1c5"/><path d="M50 78h20v16L60 104L50 94z" fill="${dark}"/>${style === 'long' && special !== 'headscarf' ? hair : ''}<ellipse cx="${60 - w}" cy="60" rx="4.500" ry="7" fill="${dark}"/><ellipse cx="${60 + w}" cy="60" rx="4.500" ry="7" fill="${skin}"/><path d="M${60 - w} 52Q${60 - w} 26 60 26Q${60 + w} 26 ${60 + w} 52Q${60 + w} 74 ${60 + w * jaw} 86Q60 98 ${60 - w * jaw} 86Q${60 - w} 74 ${60 - w} 52z" fill="url(#s${id})"/>${style !== 'long' && special !== 'headscarf' ? hair : ''}${style === 'long' && special !== 'headscarf' ? `<path d="M${60 - w - 1} 60Q${60 - w - 2} 27 60 26Q${60 + w + 2} 27 ${60 + w + 1} 60Q${60 + w - 4} 42 58 36Q${60 - w + 4} 44 ${60 - w - 1} 60z" fill="url(#h${id})"/>` : ''}${special === 'headscarf' ? hair : ''}
    ${eye(48, -1)}${eye(72, 1)}<path d="M40 49.500Q48 45.500 55 48.500M65 48.500Q72 45.500 80 49.500" stroke="${brow}" stroke-width="${thick}" fill="none" stroke-linecap="round"/><path d="M60 54L${60 + 4 + bx} ${ny + 4}Q${60 + bx} ${ny + 8} ${55 + bx} ${ny + 5}" stroke="${dark}" stroke-width="1.900" fill="none" stroke-linejoin="round"/>${facial === 'full beard' ? '' : `<path d="M52 79Q60 ${81 + (open ? 2 : -1)} 68 79" stroke="#5a3027" stroke-width="2.200" fill="none" stroke-linecap="round"/>`}${beard}${gl}${cap}
    ${special === 'scar on the cheek' ? '<path d="M75 63L84 80" stroke="#6b2f27" stroke-width="2.6" stroke-linecap="round"/><path d="M74 71l6-3M78 77l6-3" stroke="#6b2f27" stroke-width="1.4"/>' : ''}${special === 'hoop earrings' ? `<g fill="none" stroke="#d6b45c" stroke-width="2.4"><circle cx="${60 - w - 2}" cy="73" r="6.500"/><circle cx="${60 + w + 2}" cy="73" r="6.500"/></g>` : ''}${special === 'beauty spot' ? '<circle cx="73" cy="73" r="2.6" fill="#22130d"/>' : ''}</svg>`;
  return { svg, feature: feats[0] };
}

/* ════════════ THE DESK ════════════ */
let camF = null, lampF = null, lastObj = null, lampPos = { x: 800, y: 420 }, lampTo = null;
const rad = '<div class="rad"><div class="grille"></div><div class="dial"><span></span><i></i></div><div class="knob"></div></div>';
const foldHTML = (d, t) => `<div class="fold"><div class="fhead">Directorate of Cognitive Intelligence<small>Return to the registry. Do not copy.</small></div><div class="flabel"><small>Operation ${pad2(d)}</small><b>${esc(t)}</b></div><div class="secret">CLASSIFIED</div><div class="fbar2"></div></div>`;
const FACE = '<svg viewBox="0 0 60 72"><rect width="60" height="72" fill="#454843"/><g stroke="#5d605a" stroke-width="1"><path d="M0 14h60M0 28h60M0 42h60"/></g><path d="M4 72q2-22 26-22t26 22z" fill="#0f0f0f"/><path d="M24 40h12v13H24z" fill="#171717"/><ellipse cx="30" cy="30" rx="12.5" ry="16" fill="#171717"/><rect x="13" y="22" width="34" height="9" fill="#000"/></svg>';
const cardHTML = (r = rankNow()) => `<div class="idc"><i class="slot"></i><div class="org">Directorate of Cognitive<br>Intelligence</div><div class="ph">${FACE}</div><dl><dt>Codename</dt><dd>${esc(ST().name || 'UNASSIGNED')}</dd><dt>Rank</dt><dd>${RANKS[r][1]}</dd></dl><canvas data-num></canvas><div class="lv">Clearance ${pad2(r + 1)}</div><i class="sheen"></i></div>`;
const nums = r => $$('[data-num]', r).forEach(c => dots(c, NUM, { px: 6 }));
/* transmissions heard so far, oldest first */
const calls = () => { const o = []; for (let d = 1; d <= Math.min(closedDays(), COURSE_DAYS); d++) if (DAY[d].r) o.push([d, ...DAY[d].r]); return o; };
const unread = () => calls().filter(x => x[0] > (ST().heard || 0)).length;
const linksReady = () => LINKS.filter(l => Math.max(LINK_DAY(l[0]), LINK_DAY(l[1])) <= closedDays());
const linksLeft = () => linksReady().filter(l => !ST().lk.includes(l[2])).length;

function homeView() {
  const c = C(), fin = finished(), dt = doneToday(), pl = fin ? null : dayPlan(), d = fin ? COURSE_DAYS : dt ? pl.day - 1 : pl.day, D = DAY[d], closed = fin || dt;
  const mins = pl ? pl.steps.slice(pl.i).reduce((a, x) => a + (x.min || 3), 0) : 0, st = streak(), stage = d >= 57 ? 4 : d >= 29 ? 3 : d >= 15 ? 2 : 1, nl = linksLeft(), un = unread();
  const ob = (id, label, body, cls = '') => `<button class="ob ${cls}" id="o-${id}" data-o="${id}" aria-label="${label}"><span class="b">${body}</span></button>`;
  V.innerHTML = `<div class="home" data-stage="${stage}"><div class="cam"><div class="wood"></div><div class="blot"></div><div class="ring"></div>
    ${ob('map', 'Map', '<span class="fmap"><canvas></canvas></span>')}
    ${ob('board', 'Evidence board', '<span class="print"><canvas></canvas></span><span class="print"><canvas></canvas></span><span class="print"><canvas></canvas></span><svg class="twine" viewBox="0 0 290 216"><path d="M150 12Q230 60 330 34" /></svg>')}
    ${ob('files', 'Closed files', `<span class="cal"><small>DAY</small><b>${d}</b><i>${closed ? 'closed' : 'of 90'}</i></span>`)}
    ${ob('manual', 'Field manual, every lesson', '<span class="book1"><b>Field manual</b><small>Not to be removed</small></span>')}
    ${ob('folder', closed ? 'Read the closed folder' : 'Start today’s file', `<span class="tab">${esc(refOf(d)) || '&nbsp;'}</span>${foldHTML(d, D.t)}${closed ? '<span class="stamp still">COMPLETE</span>' : ''}`)}
    ${ob('id', 'Your identity card', cardHTML())}
    ${ob('radio', 'Radio', rad)}
    <div class="pencil"></div>
    <div class="ob" id="o-watch"><button class="hit" data-o="watch" aria-label="Your chronograph: a 60 second sprint"></button></div>
    ${ob('books', 'Your two books', '<span class="bk2 a"><b>Moonwalking with Einstein</b></span><span class="bk2 z"><b>Secrets of Mental Math</b></span>')}
    ${stage >= 3 ? '<div class="monitor"><canvas></canvas></div>' : ''}${stage >= 4 ? '<div class="redphone"><i></i><b></b></div>' : ''}${owned().length > 1 ? ob('roll', 'Watch roll', '<canvas></canvas>') : '<div class="mug"></div>'}<div class="lamp"></div><i class="led${un ? ' on' : ''}"></i></div>
    <div class="shade"></div>
    <div class="hud"><button class="go" ${closed ? 'data-extra' : 'data-start'}>${closed ? 'Extra work' : pl.i ? 'Carry on' : 'Start today'}<kbd class="kh">Enter</kbd></button><p><b>${closed ? (fin ? 'All ninety files are closed' : `File ${d} is closed`) : esc(D.t)}</b><span>${closed ? (fin ? EPILOGUE : 'The next one arrives in the morning.') : pl.i ? `About ${mins} minutes left` : `${D.c}, about ${mins} minutes`}${st > 1 ? `${closed ? '' : '.'} ${st} days in a row` : ''}</span>${closed || pl.i ? '' : `<em>${esc(say(D.b))}</em>`}</p>
      <div class="hbtns">${closed ? '' : '<button data-o2="brief">Briefing</button>'}<button data-o2="radio">Radio${un ? `<i>${un}</i>` : ''}</button><button data-o2="board">Evidence${nl ? `<i>${nl}</i>` : ''}</button><button data-o2="files">Files</button><button data-o2="id">Identity</button><button data-o2="roll">Watches</button><button data-o2="map">Map</button></div></div></div>`;
  const root = $('.home', V), cam = $('.cam', V), P = small(), W = P ? 700 : 1600, H = P ? 1180 : 880; let base, busy = false;
  const fit = () => { const top = P ? 60 : 58, bot = P ? 190 : 84, s = P ? innerWidth / W : Math.min(innerWidth / W, (innerHeight - top - bot + 40) / H); base = { s, x: (innerWidth - W * s) / 2, y: P ? top : top + Math.max(0, (innerHeight - top - bot - H * s) / 2) }; if (!busy) at(); };
  const at = el => { if (!el) { cam.style.transform = `translate(${base.x}px,${base.y}px) scale(${base.s})`; return; } const w = el.offsetWidth, h = el.offsetHeight, s = Math.min(innerHeight * .86 / h, innerWidth * .8 / w, base.s * 2.8); cam.style.transform = `translate(${innerWidth / 2 - (el.offsetLeft + w / 2) * s}px,${innerHeight / 2 - (el.offsetTop + h / 2) * s}px) scale(${s})`; };
  /* dress the desk */
  nums(root); world($('#o-map canvas', V), 620, '#2b322b', 3.4);
  const ev = Object.keys(EVIDENCE).filter(e => LINK_DAY(e) <= closedDays()).slice(-3); $$('#o-board canvas', V).forEach((x, i) => { const e = EVIDENCE[ev[i]]; e ? pic(x, ...e[1], { k: 1 }) : pic(x, ...D.p, { k: 1 }); });
  const ow = $('#o-watch', V), dwt = deskWatch(ow, myWatch()), gls = $('.gl', dwt); ow.append($('.hit', ow)); const rl = $('#o-roll canvas', V); if (rl) drawRoll(rl);
  const mon = $('.monitor canvas', V); if (mon) pic(mon, ...D.p, { k: 1 });
  const lamp = $('.lamp', V), objs = $$('.ob', cam).map(o => [o, o.offsetLeft + o.offsetWidth / 2, o.offsetTop + o.offsetHeight / 2]);
  const light = (x, y) => { lampPos = { x, y }; lamp.style.transform = `translate(${x}px,${y}px) scale(8)`; gls.style.transform = `rotate(${((x - 800) * .11).toFixed(1)}deg)`; }, shade = (x, y) => { objs.forEach(([o, a, b]) => { o.style.setProperty('--sx', ((a - x) * .017).toFixed(1) + 'px'); o.style.setProperty('--sy', (3 + (b - y) * .02).toFixed(1) + 'px'); }); };
  if (P) lampPos = { x: 350, y: 560 }; else lampPos = { x: 800, y: 420 }; light(lampPos.x, lampPos.y); shade(lampPos.x, lampPos.y);
  cancelAnimationFrame(lampF); lampTo = null; let run = false; const loop = () => { run = false; if (!root.isConnected || !lampTo || busy || !F.hidden) return; const x = lampPos.x + (lampTo.x - lampPos.x) * .11, y = lampPos.y + (lampTo.y - lampPos.y) * .11; if (Math.abs(x - lampPos.x) + Math.abs(y - lampPos.y) < .3) return; light(x, y); run = true; lampF = requestAnimationFrame(loop); };
  root.onpointermove = e => { if (e.pointerType === 'touch' || P || CALM()) return; if (!run) { run = true; lampF = requestAnimationFrame(loop); } lampTo = { x: 800 + ((e.clientX - base.x) / base.s - 800) * .28, y: 420 + ((e.clientY - base.y) / base.s - 420) * .28 }; };
  removeEventListener('resize', camF); camF = () => root.isConnected && fit(); addEventListener('resize', camF);
  /* come back out of whatever was open */
  const from = lastObj && $('#o-' + lastObj, V); lastObj = null; cam.style.transition = 'none'; fit(); void cam.offsetWidth; cam.style.transition = '';
  if (from && !CALM()) { cam.style.transition = 'none'; at(from); void cam.offsetWidth; cam.style.transition = ''; at(); }
  const open = async (id, fn) => { if (busy) return; busy = true; root.classList.add('busy'); sfx('paper'); const el = $('#o-' + id, V); if (el) { lastObj = id; el.classList.add('up'); at(el); await pause(430); } if (root.isConnected) fn(); };
  const start = () => { if (busy) return; busy = true; sfx('paper'); runSession(); }, OPEN = {
    brief: () => open('folder', () => briefing(d)),
    folder: () => closed ? open('folder', () => fileView(d)) : start(), id: () => open('id', idView), radio: () => open('radio', () => radioView()), map: () => open('map', mapView), board: () => open('board', boardView), files: () => open('files', filesView),
    manual: () => { sfx('paper'); location.hash = '#/learn'; }, watch: () => { if (busy) return; busy = true; takeWatch(() => runQA({ title: 'Sprint', gen: GEN.sprint, seconds: 60, accent: 'math' })); }, roll: () => open('roll', rollView), books: () => { sfx('paper'); location.hash = '#/library'; },
  };
  $$('[data-o]', V).forEach(b => b.onclick = () => { if (!busy) OPEN[b.dataset.o](); }); $$('[data-o2]', V).forEach(b => b.onclick = () => OPEN[b.dataset.o2]());
  const s1 = $('[data-start]', V); if (s1) { s1.onclick = start; VIEWS._enter = () => { if (!busy) start(); }; } const ex = $('[data-extra]', V); if (ex) ex.onclick = runExtra;
  wakeRain(); if (!ST().name) boot();
}
addEventListener('hashchange', () => { if (!(location.hash.slice(2) || 'today').startsWith('today')) rain(false); });
function wakeRain() { if (actx && soundOn()) rain(F.hidden && document.body.dataset.view !== 'x'); }
['pointerdown', 'keydown'].forEach(k => addEventListener(k, () => { if (!actx && wake()) rain(F.hidden && (location.hash.slice(2) || 'today').startsWith('today')); }, true));

/* ════════════ OVERLAYS ════════════ everything you pick up off the desk */
function layer(html, { see = true, back = 'Back to desk', cls = '' } = {}) {
  F.hidden = false; F.dataset.room = see ? 'ov' : 'dark'; clearInterval(F._t); fkeys = null; document.body.style.overflow = 'hidden';
  F.innerHTML = `<div class="ov ${cls}">${html}</div>${back ? `<button class="ovx" data-x>${back}</button>` : ''}`; const x = $('[data-x]', F); if (x) x.onclick = () => closeFocus(true); return $('.ov', F);
}
const onEnter = fn => { fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); fn(); } }; };
function stampOn(el, txt, css = '') { sfx('stamp'); const s = document.createElement('div'); s.className = 'stamp'; s.style.cssText = css; s.innerHTML = `${txt}<small>${stamped()}</small>`; el.append(s); const p = el.closest('.spread,.sheet,.idv') || el; p.classList.remove('thud'); void p.offsetWidth; p.classList.add('thud'); }
const fourPeople = d => d >= 50 && d < 64 ? 'CONTROL' : d >= 64 && d < 71 ? 'Osei' : d >= 71 && d < 78 ? '' : 'Voss';

/* ════════════ BRIEFING ════════════ */
function briefing(d) {
  const D = DAY[d], pl = dayPlan(), mins = pl.steps.reduce((a, x) => a + (x.min || 3), 0), c = C(), gap = c.lastDate ? Math.round((new Date(dkey()) - new Date(c.lastDate)) / 864e5) : 0, by = fourPeople(d), note = say(D.n);
  const steps = pl.steps.map(x => `<li><b>${esc(x.t)}</b><span>${ROOMS[stepRoom(x)].n}, ${x.min || 3} min</span></li>`).join('');
  layer(`<div class="spread"><div class="back"></div><div class="pg right"><div class="form"><h1><span>Assignment</span><span>${d} of 90</span></h1><h2>${esc(D.t)}</h2>
    <div class="fg"><div><small>Operative</small>${esc(ST().name)}</div><div><small>Location</small>${D.c}</div><div><small>Time needed</small>${mins} minutes</div><div><small>Reference</small>${esc(refOf(d)) || '<span class="rx">NONE GIVEN</span>'}</div></div>
    <p>${esc(say(D.b))}</p><ol class="duty${pl.steps.length > 6 ? ' two' : ''}">${steps}</ol><button class="cta" data-acc>Accept <kbd class="kh">Enter</kbd></button></div></div>
    <div class="cover"><div>${foldHTML(d, D.t)}</div><div class="in"><div class="clip"><canvas></canvas><span>${D.c}, exhibit ${d}</span></div><div class="hand">${gap >= 2 && d < 50 ? esc(GONE(gap)) + '<br><br>' : ''}${note ? esc(note).replace(/ {2}(O\.)$/, '<br><br>$1') : ''}${note && by === 'Voss' ? '<br><br>Voss' : ''}</div></div></div></div>`);
  const rp = $('.right', F), fm = $('.form', F); if (!small()) for (let z = 1; rp.scrollHeight > rp.clientHeight + 1 && z > .74; z -= .02) fm.style.fontSize = z + 'em';
  pic($('.clip canvas', F), ...D.p); const sp = $('.spread', F); setTimeout(() => { if (sp.isConnected) { sfx('paper'); sp.classList.add('op'); } }, CALM() ? 0 : 160);
  let done = false; const acc = async () => { if (done) return; done = true; stampOn($('.right', F), 'ACCEPTED', 'right:1.2em;bottom:2em'); await pause(620); if (sp.isConnected) runSession(); };
  $('[data-acc]', F).onclick = acc; onEnter(acc);
}

/* ════════════ END OF THE DAY ════════════ */
const MEDALS = [
  ['clean', 'Clean sheet', 'A whole day without one mistake', p => p && (p.res || []).filter(r => r.n).length >= 4 && p.res.every(r => !r.n || r.ok === r.n)],
  ['week', 'Seven nights', 'Seven days in a row', () => streak() >= 7], ['month', 'Thirty nights', 'Thirty days in a row', () => streak() >= 30],
  ['digits', 'Long number', 'Twenty digits held', () => (S.mem.numbers?.best || 0) >= 20], ['room', 'Full room', 'Fifteen strangers named', () => (S.mem.names?.best || 0) >= 15],
  ['half', 'Half the deck', 'Twenty-six cards in order', () => (S.mem.cards?.best || 0) >= 26], ['deck', 'The whole deck', 'Fifty-two cards in order', () => (S.mem.cards?.best || 0) >= 52],
  ['fast', 'Quick hands', 'Forty right in one sprint', () => S.sprints.some(x => x.c >= 40)], ['pegs', 'Index', 'Fifty pegs known cold', () => solid('peg') >= 50],
  ['late', 'Night porter', 'A file closed after eleven at night', p => p && new Date().getHours() >= 23], ['string', 'Red string', 'Every connection found', () => ST().lk.length >= LINKS.length],
];
function medals(p) { const m = ST().med, got = MEDALS.filter(x => !m[x[0]] && x[3](p)); got.forEach(x => m[x[0]] = dkey()); if (got.length) save(); return got; }
function remark(d, res) {
  const who = fourPeople(d), scored = res.filter(r => r.n >= 5 && !r.test), worst = scored.slice().sort((a, b) => a.ok / a.n - b.ok / b.n)[0], acc = worst ? worst.ok / worst.n : 1, miss = ST().miss, told = ST().told || (ST().told = {});
  const rep = Object.keys(miss).find(q => miss[q] >= 2 && !told[q]), o = a => a[d % a.length]; if (rep && who === 'Voss') { told[rep] = 1; return `That is the second time you have lost ${rep}. Say it to yourself on the stairs tonight.`; }
  if (!scored.length) return who === 'CONTROL' ? 'Your results have been noted. CONTROL' : 'Filed. We compare it with the next one, not with anybody else’s.';
  const t = worst.t.replace(/^.*? · /, ''), mem = worst.mem;
  if (who === 'CONTROL') return (acc >= .95 ? 'Flawless. We have shown it to several people.' : `${t}: ${worst.ok} of ${worst.n}. This is within tolerance. Please do not be upset.`) + ' CONTROL';
  if (who === 'Osei') return acc >= .95 ? 'Perfect. I am putting this one in a good folder.  O.' : `${t} got away from you a little. More tea, then again tomorrow.  O.`;
  if (acc >= .95) return o(['Nothing to correct. I looked twice.', 'That will do. That will do very well.', 'Clean. Go home before I find something.']);
  if (acc >= .75) return mem ? o([`Good. The ones you lost in ${t} had small pictures. Make them ruder.`, `Nearly all of ${t}. Touch each picture to the next one and it will be all.`]) : o([`${t} is nearly there. You are hurrying the last step.`, 'Good work. You were quick before you were right, twice.']);
  return mem ? `${t} got away from you. Fewer, slower, stranger. It comes back.` : `${t} slipped today. Get it right first and fast afterwards. It is on the list to come back.`;
}
const resRow = r => r.sec ? `${r.ok} right in ${r.sec} seconds` : r.note ? r.note : r.n ? `${r.ok} of ${r.n}${r.avg ? `, ${(r.avg / 1000).toFixed(1)}s each` : ''}` : 'Done';
function endOfDay(d, pl, nxt) {
  const D = DAY[d], last = d >= COURSE_DAYS, big = BIG.includes(d) || last, res = pl.res || [], up = !last && rankAt(d + 1) > rankAt(d), got = medals(pl), ev = D.e && EVIDENCE[D.e], text = say(D.f);
  const next = nxt ? `Next time you learn <b>${esc(L(nxt.id).title)}</b>.` : last ? '' : C().day % 7 === 0 ? 'Next time is your weekly assessment.' : 'Next time is practice, memory and reading.';
  layer(`<div class="sheet"><div class="form"><h1><span>Debrief</span><span>${d} of 90</span></h1><h2>${esc(D.t)}</h2>
    ${big ? beforeAfter() : `<table class="rtab"><tr><th>Exercise</th><th>Result</th></tr>${res.slice(0, 9).map(r => `<tr><td>${esc(r.t)}</td><td>${resRow(r)}</td></tr>`).join('') || '<tr><td>Today’s work</td><td>Done</td></tr>'}</table>`}
    <div class="find"><canvas></canvas><div><p>${bars(text)}</p></div></div><div class="hand2">${esc(remark(d, res))}</div>
    <div class="after" hidden>${ev ? `<p>Added to your evidence: <b>${esc(ev[0])}</b>.</p>` : ''}${WATCHES.some(w => w.d === d) ? `<p>Stores have issued you a new watch: <b>${esc(WATCHES.find(w => w.d === d).n)}</b>. It is in your watch roll.</p>` : ''}${got.length ? `<p>Something heavy has been left in your drawer. <b>${got.map(x => x[1]).join(', ')}</b>.</p>` : ''}${last ? '' : `<p>${next}${S.last ? ' It starts by asking for today’s list, so run through it once before bed.' : ''}</p>`}</div>
    <button class="cta" data-dec>Declassify <kbd class="kh">Enter</kbd></button></div></div>`, { back: null, cls: 'scroll' });
  const cv = $('.find canvas', F), b = $('[data-dec]', F), sheet = $('.sheet', F); pic(cv, ...(ev ? ev[1] : D.p)); cv.classList.add('dim'); sfx('paper'); let st = 0;
  const after = () => { if (D.r) return radioView({ d, next: ask }); ask(); }, ask = () => D.q ? choiceView(d, promo) : promo(), promo = () => last ? endingView() : up ? promoView(d, home) : home(), home = () => { lastObj = 'folder'; closeFocus(true); };
  const go = async () => {
    if (st === 1) return; if (st === 2) return after(); st = 1; b.style.visibility = 'hidden';
    for (const v of $$('.rv', sheet)) { v.classList.add('un'); sfx('paper'); await pause(520); if (!sheet.isConnected) return; }
    cv.classList.remove('dim'); sfx('shut'); await pause(380); if (!sheet.isConnected) return; stampOn(sheet, last ? 'CLOSED' : 'COMPLETE', 'right:1em;bottom:.8em;font-size:1.9em');
    $('.after', F).hidden = false; b.innerHTML = `${D.r ? (last ? 'He is waiting' : 'Answer the radio') : D.q ? 'Decide' : up ? 'One more thing' : 'Back to the desk'} <kbd class="kh">Enter</kbd>`; b.style.visibility = ''; st = 2; b.scrollIntoView({ block: 'nearest' });
  };
  b.onclick = go; onEnter(go); setTimeout(() => { if (sheet.isConnected && st === 0) go(); }, CALM() ? 300 : 1100);
}
function choiceView(d, next, again) {
  const q = DAY[d].q, st = ST(), old = st.ch[q.k], ks = ['a', 'b', 'c'].filter(k => q[k]);
  layer(`<div class="choose2"><p class="cq">${{ told: 'Has somebody contacted you?', mira: 'What do you do with Mira Sand?', line: 'Voss needs an answer.', kestrel: 'Kestrel is waiting.', file: 'Osei has his hand on the page.', geneva: 'You have one Thursday.', end: 'What do you do?' }[q.k]}</p><div class="copts">${ks.map((k, i) => `<button data-c="${k}"><kbd class="kh">${i + 1}</kbd>${esc(q[k][1])}</button>`).join('')}</div><p class="creply" aria-live="polite"></p><button class="cta lt" data-dec hidden>Go on <kbd class="kh">Enter</kbd></button></div>`, { see: false, back: again ? 'Back to desk' : null });
  let hit = false; const take = k => {
    if (hit || !q[k]) return; hit = true; st.ch[q.k] = q[k][0]; save(); sfx('stamp'); $$('[data-c]', F).forEach(b => b.classList.add(b.dataset.c === k ? 'sel' : 'off')); const g = $('[data-dec]', F), end = () => { g.hidden = false; g.onclick = next; onEnter(next); };
    if (q.k === 'end') return setTimeout(next, CALM() ? 50 : 700); typeInto($('.creply', F), q['y' + k], 20, end);
  };
  $$('[data-c]', F).forEach(b => b.onclick = () => take(b.dataset.c)); fkeys = e => { const k = ks[+e.key - 1]; if (k) { e.preventDefault(); take(k); } };
}
function promoView(d, next) {
  const a = rankAt(d), b = a + 1; layer(`<div class="idv promo"><div class="flip"><div>${cardHTML(a)}<div class="bk2c">${cardHTML(b)}</div></div></div><div class="ptxt"><h3>${RANKS[b][1]}</h3><p>Your old card has been cancelled. Clearance ${pad2(b + 1)}.${{ 15: ' There is a blotter on your desk now.', 29: ' Somebody has put a monitor on your desk.', 57: ' A red telephone has been installed. It only receives.' }[d + 1] || ''}</p><button class="cta lt" data-dec>Back to the desk <kbd class="kh">Enter</kbd></button></div></div>`, { back: null });
  nums(F); const f = $('.flip', F); setTimeout(() => { if (f.isConnected) { sfx('card'); f.classList.add('fl'); setTimeout(() => f.isConnected && sfx('stamp'), CALM() ? 0 : 480); } }, CALM() ? 0 : 520); $('[data-dec]', F).onclick = next; onEnter(next);
}
function endingView() {
  const k = ST().ch.end || 'read', [t, body] = ENDINGS[k], names = [...REFS.slice(0, 89), ST().name || 'Orpheus'];
  const o = layer(`<div class="roll" aria-hidden="true"><div>${names.map(n => `<span>${esc(n)}</span>`).join('')}</div></div><div class="endt"><h2>${t}</h2><div class="tx"><div class="msg" style="min-height:0"></div></div><button class="cta lt" data-dec hidden>Close the last file <kbd class="kh">Enter</kbd></button></div>`, { see: false, back: null, cls: 'ending scroll' });
  const b = $('[data-dec]', o), box = $('.tx', o), end = () => { closeFocus(true); }; sfx('static'); fkeys = e => { if (e.key === 'Enter') { e.preventDefault(); box.skip = true; } }; box.onclick = () => box.skip = true;
  setTimeout(() => box.isConnected && typeInto($('.msg', o), body, 24, () => { b.hidden = false; b.onclick = end; onEnter(end); b.scrollIntoView({ block: 'nearest' }); }), CALM() ? 0 : 900);
}

/* ════════════ RADIO ════════════ */
function radioView({ d, next } = {}) {
  const list = calls(); if (d && !list.some(x => x[0] === d) && DAY[d].r) list.push([d, ...DAY[d].r]); let i = d ? list.findIndex(x => x[0] === d) : Math.max(0, list.findIndex(x => x[0] > (ST().heard || 0)) < 0 ? list.length - 1 : list.findIndex(x => x[0] > (ST().heard || 0)));
  if (!list.length) list.push([0, 'v', `{n}. You have a desk, a card and a number. That is more than most people get on a first day.\n\nThere is a folder in front of you. I will be listening.`]);
  const show = () => {
    const [day, who, text] = list[i], unk = who === 'u', msg = say(text), o = layer(`<div class="tx ${unk ? 'unk' : ''}">${rad}<div class="from">${unk ? (day >= 70 ? 'YOU, ELEVEN YEARS AGO' : 'UNKNOWN SENDER') : 'VOSS'}${day ? `<span>day ${day}</span>` : ''}</div><div class="msg" aria-live="polite"></div><div class="txb"><button class="cta lt" data-dec>${next ? 'Go on' : i < list.length - 1 ? 'Next message' : 'Back to desk'} <kbd class="kh">Enter</kbd></button>${!next && i > 0 ? '<button class="cta gh" data-prev>Earlier</button>' : ''}</div></div>`, { see: false, back: next ? null : 'Back to desk' });
    const box = $('.tx', o), dial = $('.dial', o); dial.innerHTML = '<canvas></canvas>'; const cv = $('canvas', dial), x = cv.getContext('2d'); cv.width = 640; cv.height = 200; let amp = 0;
    const draw = t => { if (!cv.isConnected) return; x.fillStyle = '#0d100d'; x.fillRect(0, 0, 640, 200); x.strokeStyle = unk ? '#e0604f' : '#a8c5a0'; x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 640; k += 4) { const e = Math.sin(k / 640 * Math.PI); x.lineTo(k, 100 + Math.sin(k * .05 + t * .011) * Math.sin(k * .021 - t * .004) * amp * 78 * e + (Math.random() - .5) * (4 + amp * 10)); } x.stroke(); amp *= .93; if (!CALM()) requestAnimationFrame(draw); }; requestAnimationFrame(draw);
    let fin = false; const b = $('[data-dec]', o), done = () => { fin = true; box.classList.add('txdone'); if (day > (ST().heard || 0)) { ST().heard = day; save(); } sfx('static', .25); }, go = () => { if (!fin) { box.skip = true; return; } if (next) return next(); if (i < list.length - 1) { i++; return show(); } closeFocus(true); };
    b.onclick = go; onEnter(go); const p = $('[data-prev]', o); if (p) p.onclick = () => { i--; show(); }; box.onclick = e => { if (!e.target.closest('button')) box.skip = true; };
    sfx('static', .9); setTimeout(() => box.isConnected && typeInto($('.msg', o), msg, 27, done, (ch, n) => { if (/\w/.test(ch)) { amp = Math.min(1, amp + .35); if (n % 2) sfx(unk ? 'other' : 'voice'); } }), CALM() ? 0 : 650);
  }; show();
}

/* ════════════ CLOSED FILES ════════════ */
function filesView() {
  const n = Math.min(closedDays(), COURSE_DAYS), o = layer(`<div class="drawer"><h2>Closed files</h2><p class="dsub">${n ? `${n} of 90. Read any of them again${n > 1 ? ', or start from the beginning.' : '.'}` : 'Nothing here yet. Finish today’s file and it goes in this drawer.'}</p>${n > 1 ? '<button class="cta lt" data-all>Read from the start</button>' : ''}
    <div class="dlist">${CHAPTERS.map(([t, c], w) => { const a = w * 7 + 1, z = Math.min(90, a + 6); return `<section><h3>${a <= C().day ? esc(t) : '<span class="rx">classified</span>'}<small>${a <= C().day ? c : ''}</small></h3>${Array.from({ length: z - a + 1 }, (_, i) => a + i).map(d => d <= n ? `<button data-f="${d}"><span>${pad2(d)}</span>${esc(DAY[d].t)}</button>` : `<div class="lock"><span>${pad2(d)}</span><i style="width:${30 + d * 37 % 45}%"></i></div>`).join('')}</section>`; }).join('')}</div></div>`, { see: false, cls: 'scroll' });
  $$('[data-f]', o).forEach(b => b.onclick = () => fileView(+b.dataset.f, true)); const al = $('[data-all]', o); if (al) { al.onclick = () => fileView(1, true); onEnter(al.onclick); }
}
function fileView(d, drawer) {
  const D = DAY[d], n = Math.min(closedDays(), COURSE_DAYS), ev = D.e && EVIDENCE[D.e], q = D.q, ch = q && ST().ch[q.k], pickd = q && ch && ['a', 'b', 'c'].find(k => q[k] && q[k][0] === ch), more = drawer && d < n;
  const o = layer(`<div class="spread op flat"><div class="back"></div><div class="pg right"><div class="form"><h1><span>Closed</span><span>${d} of 90</span></h1><h2>${esc(D.t)}</h2><p>${esc(say(D.b))}</p><p class="mid">${esc(say(D.m))}</p><p class="fnd">${bars(say(D.f), true)}</p>${q ? `<p class="dec">${pickd ? `Your decision: ${esc(q[pickd][1])}.` : 'You were never asked about this one.'} <button data-q>${pickd && q.k !== 'end' ? 'Change it' : pickd ? 'Choose again' : 'Decide now'}</button></p>` : ''}
    <div class="fnav">${drawer && d > 1 ? '<button class="cta gh" data-p>Previous</button>' : ''}<button class="cta" data-dec>${more ? 'Next file' : drawer ? 'Back to the drawer' : 'Back to desk'} <kbd class="kh">Enter</kbd></button></div></div></div>
    <div class="pg left"><div class="clip"><canvas></canvas><span>${D.c}, exhibit ${d}</span></div>${D.r ? `<div class="log"><b>${D.r[0] === 'u' ? (closedDays() >= 70 ? 'You, eleven years ago' : 'Unknown sender') : 'Voss, by radio'}</b>${esc(say(D.r[1])).replace(/\n+/g, '<br>')}</div>` : `<div class="hand">${esc(say(D.n)).replace(/ {2}(O\.)$/, '<br>$1')}</div>`}</div></div>`);
  pic($('.clip canvas', o), ...(ev ? ev[1] : D.p)); sfx('paper'); const go = () => more ? fileView(d + 1, true) : drawer ? filesView() : closeFocus(true); $('[data-dec]', o).onclick = go; onEnter(go);
  const p = $('[data-p]', o); if (p) p.onclick = () => fileView(d - 1, true); const qb = $('[data-q]', o); if (qb) qb.onclick = () => choiceView(d, () => q.k === 'end' ? endingView() : fileView(d, drawer), true);
}

/* ════════════ EVIDENCE BOARD ════════════ drag a string from one piece to another, or click both */
function boardView() {
  const n = closedDays(), items = Object.keys(EVIDENCE).filter(e => LINK_DAY(e) <= n), W = 1230, cols = 7, pos = {}; const all = Object.keys(EVIDENCE);
  items.forEach((e, k) => { const i = all.indexOf(e), r = rng(i + 5), row = Math.floor(k / cols); pos[e] = [56 + (k % cols) * 164 + (row % 2) * 34 + r() * 26, 60 + row * 184 + r() * 26, (r() - .5) * 9]; }); const H = Math.max(860, 120 + Math.ceil(items.length / cols) * 190);
  const o = layer(`<div class="bwrap"><div class="bscroll"><div class="cork" style="width:${W}px;height:${H}px"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"></svg>${items.map(e => `<button class="pin" data-e="${e}" style="left:${pos[e][0]}px;top:${pos[e][1]}px;--t:${pos[e][2].toFixed(1)}deg"><canvas></canvas><span>${esc(EVIDENCE[e][0])}</span></button>`).join('')}</div></div>
    <aside class="bside"><h2>Evidence</h2><p class="bcount"></p><div class="bnow"></div><div class="bdone"></div></aside></div>`, { see: false, cls: 'boardov' });
  const svg = $('svg', o), cork = $('.cork', o), scr = $('.bscroll', o), now = $('.bnow', o); let sel = null, drag = null, scale = 1; items.forEach(e => pic($(`[data-e="${e}"] canvas`, o), ...EVIDENCE[e][1], { k: 1 }));
  const fit = () => { scale = small() ? .8 : Math.min(1, scr.clientWidth / W); cork.style.zoom = scale; }; fit(); scr.scrollTop = 0;
  const mid = e => [pos[e][0] + 68, pos[e][1] + 6], sag = (a, b) => `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + Math.min(60, Math.hypot(a[0] - b[0], a[1] - b[1]) * .12)} ${b[0]} ${b[1]}`;
  const strings = fresh => { svg.innerHTML = LINKS.filter(l => ST().lk.includes(l[2])).map(l => `<path class="str${l[2] === fresh ? ' new' : ''}" pathLength="1" d="${sag(mid(l[0]), mid(l[1]))}"/>`).join('') + '<path class="str loose" d=""/>'; };
  const side = () => { const ready = linksReady(), left = linksLeft(), f = LINKS.filter(l => ST().lk.includes(l[2])); $('.bcount', o).textContent = !items.length ? 'Nothing pinned up yet. Every file you close can add something.' : left ? `${left} connection${left > 1 ? 's' : ''} to find. Join two pieces that belong together.` : ready.length ? 'Everything here is connected, for now.' : 'Not enough to connect yet.'; $('.bdone', o).innerHTML = f.map(l => `<details><summary>${esc(l[2])}</summary><p>${esc(l[3])}</p></details>`).reverse().join(''); };
  const tell = e => { const d = LINK_DAY(e); now.innerHTML = `<b>${esc(EVIDENCE[e][0])}</b><small>File ${d}, ${esc(DAY[d].t)}</small><p>${bars(say(DAY[d].f), true)}</p>`; };
  const choose = e => { $$('.pin', o).forEach(p => p.classList.toggle('sel', p.dataset.e === e)); sel = e; if (e) tell(e); };
  const join = (a, b) => {
    const l = LINKS.find(x => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a)); if (l && ST().lk.includes(l[2])) { choose(b); return; }
    if (!l) { sfx('wrong'); [a, b].forEach(e => { const p = $(`[data-e="${e}"]`, o); p.classList.remove('no'); void p.offsetWidth; p.classList.add('no'); }); choose(null); now.innerHTML = '<p>Those two don’t hold. The string comes away.</p>'; return; }
    ST().lk.push(l[2]); save(); const got = medals(); sfx('twang'); setTimeout(() => sfx('win'), 420); choose(null); strings(l[2]); side(); now.innerHTML = `<b class="found">${esc(l[2])}</b><p>${esc(l[3])}</p>${got.length ? `<p>Something heavy has been left in your drawer. <b>${got[0][1]}</b>.</p>` : ''}`;
  };
  const pt = e => { const b = cork.getBoundingClientRect(), k = b.width / W; return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; };
  cork.onpointerdown = e => { const p = e.target.closest('.pin'); if (!p) return; if (e.pointerType === 'touch') return; e.preventDefault(); drag = { a: p.dataset.e, x: e.clientX, y: e.clientY, on: false }; cork.setPointerCapture(e.pointerId); };
  cork.onpointermove = e => { if (!drag) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) { drag.on = true; choose(drag.a); } if (drag.on) $('.loose', svg).setAttribute('d', sag(mid(drag.a), pt(e))); };
  cork.onpointerup = e => { if (!drag) return; const g = drag; drag = null; $('.loose', svg).setAttribute('d', ''); const t = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest && x.closest('.pin')).find(Boolean); if (g.on) { if (t && t.dataset.e !== g.a) join(g.a, t.dataset.e); return; } tap(g.a); };
  const tap = e => { sfx('tick'); if (sel && sel !== e) join(sel, e); else choose(sel === e ? null : e); };
  cork.onclick = e => { const p = e.target.closest('.pin'); if (p && (e.detail === 0 || e.pointerType === 'touch')) tap(p.dataset.e); };
  strings(); side();
}

/* ════════════ IDENTITY ════════════ */
function idView() {
  const m = S.mem, avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, T = (S.tests || []).filter(t => t.avg), t = T[T.length - 1], dl = (S.delay || []).slice(-10).map(x => x.acc), lr = linksReady().length, cap = x => x == null ? null : Math.max(.04, Math.min(1, x));
  const v = { Recall: cap(avg(dl)), Retention: m.words || m.numbers ? cap(Math.max((m.words?.best || 0) / 40, (m.numbers?.best || 0) / 40)) : null, Computation: t ? cap(t.acc) : null, Perception: m.names ? cap((m.names.best || 0) / 20) : null, Deduction: lr ? cap((lr - linksLeft()) / lr) : null, Velocity: t ? cap(1.12 - t.avg / 14000) : null };
  const ks = Object.keys(v), pt = (i, q) => { const a = i * Math.PI / 3 - Math.PI / 2; return [100 + Math.cos(a) * 74 * q, 100 + Math.sin(a) * 74 * q].map(n => n.toFixed(1)).join(); }, hex = q => ks.map((_, i) => pt(i, q)).join(' '), any = ks.some(k => v[k] != null), md = ST().med;
  const o = layer(`<div class="idv"><div class="flip"><div>${cardHTML()}<div class="bk2c"><div class="idc rear"><svg viewBox="0 0 200 200" fill="none" stroke="#555">${[.33, .66, 1].map(q => `<polygon points="${hex(q)}"/>`).join('')}${ks.map((_, i) => `<path d="M100 100L${pt(i, 1)}"/>`).join('')}${any ? `<polygon points="${ks.map((k, i) => pt(i, Math.max(.05, v[k] || 0))).join(' ')}" stroke="#a8c5a0" stroke-width="2.5" fill="#a8c5a044"/>` : ''}</svg><ul>${ks.map(k => `<li><span>${k}</span><span class="${v[k] == null ? 'nd' : ''}">${v[k] == null ? 'no data' : Math.round(v[k] * 100)}</span></li>`).join('')}</ul></div></div></div></div></div>
    <div class="medals">${MEDALS.map(x => md[x[0]] ? `<div class="medal" title="${esc(x[2])}"><i></i><b>${x[1]}</b><small>${x[2]}</small></div>` : '<div class="medal no" aria-label="Not awarded"><i></i></div>').join('')}</div><button class="cta lt idt" data-dec>Turn it over <kbd class="kh">Enter</kbd></button>`, { cls: 'idov' });
  nums(o); const f = $('.flip', o), go = () => { sfx('card'); f.classList.toggle('fl'); }; $('[data-dec]', o).onclick = go; f.onclick = go; onEnter(go);
}

/* ════════════ MAP ════════════ */
function mapView() {
  const d = Math.min(C().day, 90), at = CITIES.filter(c => c[4] <= d).length - 1, o = layer(`<div class="wmap"><canvas></canvas>${CITIES.map(([n, , , side, day], i) => `<div class="city ${i <= at ? 'on' : ''} ${i === at ? 'here' : ''} ${side}">${i <= at ? n : `<span class="rx">${n}</span>`}</div>`).join('')}<p class="cap">${at >= 6 ? 'There is nowhere further to go.' : d >= 60 ? 'London. Berlin. Istanbul. Mumbai. Tokyo. Every time, in that order.' : `You are in ${CITIES[at][0]}. The next city opens on day ${CITIES[at + 1][4]}.`}</p></div>`, { see: false });
  const cv = $('canvas', o), [W, H, x] = world(cv, 1840, '#454741'), P = CITIES.map(c => [mapX(c[1]) * W, mapY(c[2]) * H]);
  $$('.city', o).forEach((c, i) => { c.style.left = P[i][0] / W * 100 + '%'; c.style.setProperty('--y', P[i][1] / H); });
  const base = x.getImageData(0, 0, W, H), arc = (a, b, t) => { const m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - Math.abs(a[0] - b[0]) * .2]; x.beginPath(); x.moveTo(...a); for (let k = 0; k <= t; k += .02) x.lineTo((1 - k) ** 2 * a[0] + 2 * k * (1 - k) * m[0] + k * k * b[0], (1 - k) ** 2 * a[1] + 2 * k * (1 - k) * m[1] + k * k * b[1]); x.stroke(); };
  let t0; const run = t => { if (!cv.isConnected) return; t0 = t0 || t; const g = CALM() ? 99 : (t - t0) / 420; x.putImageData(base, 0, 0); x.lineWidth = 3; x.strokeStyle = '#c94c40'; for (let i = 0; i < at; i++) if (g > i) arc(P[i], P[i + 1], Math.min(1, g - i)); if (g < at) requestAnimationFrame(run); }; requestAnimationFrame(run); onEnter(() => closeFocus(true));
}

/* ════════════ FIRST CONTACT ════════════ only ever happens once */
function boot() {
  const late = closedDays(), b = document.createElement('div'); b.className = 'boot'; b.innerHTML = '<div><p class="now"></p><p class="dim">Press any key to connect. Better with sound on.</p></div>'; document.body.append(b); const o = $('div', b);
  const line = (t, c = '') => new Promise(r => { const p = document.createElement('p'); p.className = c; o.append(p); typeInto(p, t, 22, r); });
  const stop = e => { if (!b.isConnected) return; e.stopImmediatePropagation(); if (e.type === 'keydown' && !e.target.matches('input')) e.preventDefault(); }; let go = null, asking = false;
  const key = e => { if (!b.isConnected) return removeEventListener('keydown', key, true); if (asking) { if (e.key === 'Enter' && !e.target.matches('button')) { e.preventDefault(); asking(); } e.stopPropagation(); return; } stop(e); if (go) { const g = go; go = null; g(); } else b.skip = true; };
  addEventListener('keydown', key, true); b.onclick = () => { if (go) { const g = go; go = null; g(); } else if (asking) $('input', b).focus(); else b.skip = true; };
  go = async () => {
    wake(); o.innerHTML = ''; sfx('static', .5); await line('Establishing secure connection'); await pause(b.skip ? 0 : 400); await line('Connection established', 'ok'); await pause(b.skip ? 0 : 300); await line('Identity unknown'); await pause(b.skip ? 0 : 300); if (!b.isConnected) return;
    const p = document.createElement('p'); p.innerHTML = '<label>Choose a codename: <input maxlength="10" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="WRAITH"></label>'; const k = document.createElement('p'); k.innerHTML = '<button class="cta lt" data-ok>Confirm</button>'; const bk = document.createElement('div'); bk.className = 'bbooks'; if (!haveBooks()) { bk.innerHTML = `<p>Training needs two books. Add your own PDF of each:</p>${Object.values(BOOKS).map(x => `<div class="bbook"><span>${esc(x.title)}</span><button data-pick="${x.id}"></button><input type="file" accept="application/pdf,.pdf" hidden data-file="${x.id}"></div>`).join('')}<p class="dim" data-note>They stay on this device and are never uploaded.</p>`; k.insertAdjacentHTML('beforeend', '<button class="blater">Add the books later</button>'); }
    o.append(p, bk, k); const i = $('input', p); bk.onclick = e => e.stopPropagation();
    const marks = () => { $$('[data-pick]', bk).forEach(x => { const ok = !!bookURL[x.dataset.pick]; x.textContent = ok ? 'Added' : 'Add PDF'; x.classList.toggle('got', ok); }); $('[data-ok]', k).disabled = !haveBooks(); const l = $('.blater', k); if (l) l.hidden = haveBooks(); };
    $$('[data-pick]', bk).forEach(x => x.onclick = () => $(`[data-file="${x.dataset.pick}"]`, bk).click()); $$('[data-file]', bk).forEach(x => x.onchange = async () => { const f = x.files[0]; if (!f) return; await addBook(x.dataset.file, f); x.value = ''; marks(); if (!haveBooks()) { $('[data-note]', bk).textContent = 'They stay on this device and are never uploaded.'; $('[data-note]', bk).className = 'dim'; } if (haveBooks()) { $('[data-note]', bk).textContent = 'Both books received.'; $('[data-note]', bk).className = 'ok'; i.focus(); } }); marks(); i.focus(); i.oninput = () => sfx('type');
    await new Promise(r => { asking = () => { if (haveBooks()) return r(); const t = $('[data-note]', bk); t.className = 'bneed'; t.textContent = 'Add both PDFs first, or choose to add them later.'; }; $$('button', k).forEach(x => x.onclick = e => { e.stopPropagation(); r(); }); }); asking = false; b.skip = false; k.remove(); bk.remove();
    let nm = i.value.toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim() || 'WRAITH'; ST().name = nm; if (late) ST().from = C().day; save(); i.value = nm; i.disabled = true;
    await line(`Operative ${NUM}. Recruitment approved.`, 'ok'); if (late) { await pause(b.skip ? 0 : 400); await line(`Your first ${late === 1 ? 'day is' : late + ' days are'} already on file. Start there.`); }
    await pause(b.skip ? 0 : 900); removeEventListener('keydown', key, true); b.remove(); const h = $('.home', V); route(); const n = $('.home', V); sfx('switch'); if (n && !CALM()) { n.classList.add('off'); await pause(420); n.classList.remove('off'); await pause(60); n.classList.add('off'); await pause(90); n.classList.remove('off'); } if (late && n) { await pause(500); lastObj = 'files'; fileView(1, true); }
  };
}
