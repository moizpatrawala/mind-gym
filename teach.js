'use strict';
/* Mind Gym — the teaching layer. Pure data and helpers; app.js uses it.
   HOW[generator](item) → steps: { t: what to do, q: small question, a: its answer }.
   The same steps power the guided lessons, "Show me how" and mistake explanations. */

/* ───────────── Foundation lessons ───────────── */
LESSONS.push(
  {
    id: 'f1', track: 'math', title: 'Adding two-digit numbers', tag: 'The method behind every quick sum',
    steps: [
      'Keep the first number whole. Only split the second one.',
      'Add its tens first: 47 + 35 → 47 + 30 = 77.',
      'Then add its units: 77 + 5 = 82.',
      'If the second number ends in 8 or 9, round it up instead: 47 + 39 → 47 + 40 = 87, then take 1 back = 86.',
    ],
    example: { q: '58 + 26', w: ['58 + 20 = 78', '78 + 6 = 84'], a: '84' },
    drill: 'badd', book: { b: 'smm', p: 37, to: 41 },
  },
  {
    id: 'f2', track: 'math', title: 'Subtracting two-digit numbers', tag: 'No borrowing, ever',
    steps: [
      'Take away the tens first, then the units: 85 − 32 → 85 − 30 = 55, then 55 − 2 = 53.',
      'If the number you take away ends in 7, 8 or 9, round it up: 85 − 38 → 85 − 40 = 45.',
      'You took away 2 too many, so give 2 back: 47.',
    ],
    example: { q: '93 − 48', w: ['93 − 50 = 43', 'That was 2 too many', '43 + 2 = 45'], a: '45' },
    drill: 'bsub', book: { b: 'smm', p: 47, to: 49 },
  },
  {
    id: 'f3', track: 'math', title: 'Multiplying up to × 12', tag: 'Any two-digit number',
    steps: [
      'Split the bigger number into tens and units: 7 × 46 → 7 × 40 and 7 × 6.',
      'Do the tens first: 280. Then the units: 42. Add: 322.',
      'Shortcuts: × 5 is half of × 10. × 9 is × 10 minus one lot. × 12 is × 10 plus × 2.',
    ],
    example: { q: '8 × 37', w: ['8 × 30 = 240', '8 × 7 = 56', '240 + 56 = 296'], a: '296' },
    drill: 'bmul', book: { b: 'smm', p: 55, to: 61 },
  },
  {
    id: 'f4', track: 'math', title: 'Dividing by small numbers', tag: 'Multiplication in reverse',
    steps: [
      'Do not ask “what is 252 ÷ 7?”. Ask “7 times what gets me near 252?”',
      'Find the biggest round chunk: 7 × 30 = 210.',
      'See what is left: 252 − 210 = 42, and 42 ÷ 7 = 6.',
      'Put the chunks together: 30 + 6 = 36.',
    ],
    example: { q: '192 ÷ 8', w: ['8 × 20 = 160', '192 − 160 = 32', '32 ÷ 8 = 4', '20 + 4 = 24'], a: '24' },
    drill: 'bdiv', book: { b: 'smm', p: 107, to: 110 },
  },
  {
    id: 'f5', track: 'math', title: 'Percentages from 10%', tag: 'One move unlocks them all',
    steps: [
      'Start with 10%: divide by 10. 10% of 840 = 84.',
      '20% is double that. 5% is half of it. 15% is 10% plus 5%.',
      '50% is half. 25% is half of that half.',
    ],
    example: { q: '15% of 840', w: ['10% = 84', '5% = 42', '84 + 42 = 126'], a: '126' },
    drill: 'pct', book: { b: 'smm', p: 34, to: 34 },
  },
);

LESSONS.push(
  {
    id: 'mchg', track: 'math', title: 'Percentage change', tag: 'Up or down by how much?',
    steps: [
      'Find the difference first: 80 to 92 is 12.',
      'Always compare with where it STARTED. 10% of 80 is 8.',
      'How many of those fit in the difference? 12 ÷ 8 = 1.5, so 1.5 lots of 10% = 15%.',
      'Watch out: going from 100 to 150 is +50%, but back from 150 to 100 is only −33%. The start changed.',
    ],
    example: { q: '₹240 → ₹300', w: ['Difference 60', '10% of 240 = 24', '60 ÷ 24 = 2.5 lots of 10%'], a: '25% up' },
    drill: 'chg',
  },
  {
    id: 'msucc', track: 'math', title: 'One change after another', tag: 'Why +20% then −20% is a loss',
    steps: [
      'Never just add the percentages. The second one works on a new number.',
      'Do them one at a time: 100 up 20% is 120. Then 20% of 120 is 24, so down to 96.',
      'Shortcut: add them, then add their product ÷ 100. +20 and −20: 0, then −400 ÷ 100 = −4%.',
      'This is what happens with investments, sales on sale items, and tax on top of a discount.',
    ],
    example: { q: '₹100 up 30%, then down 10%', w: ['100 + 30 = 130', '10% of 130 = 13', '130 − 13'], a: '117' },
    drill: 'succ',
  },
  {
    id: 'mwavg', track: 'math', title: 'Weighted averages', tag: 'Averages when the groups differ',
    steps: [
      'Two groups of different sizes: the average gets pulled towards the bigger one.',
      'Take the gap between the two values. 70 and 80: gap 10.',
      'Move from the first value by the second group’s share. 2 tests at 70 and 3 at 80: the second group is 3 out of 5, so move 3/5 of 10 = 6.',
      '70 + 6 = 76. Much quicker than adding everything up.',
    ],
    example: { q: '1 kg at ₹40 mixed with 3 kg at ₹60', w: ['Gap 20', 'Second share is 3 out of 4 → 15', '40 + 15'], a: '₹55 a kg' },
    drill: 'wavg',
  },
  {
    id: 'r17', track: 'mem', title: 'Remember what you read', tag: 'Close the book, then say it back',
    steps: [
      'Reading something twice feels like learning, but it mostly makes the page look familiar.',
      'What works: close the book and pull the ideas out of your own head. The effort is what stores them.',
      'From today, after each reading you write three things you remember, without looking.',
      'Next time you open that book, try to recall those three before you check them.',
      'Use it on anything: a lecture, an article, a meeting.',
    ],
    example: { q: 'You just read four pages', w: ['Close them', 'What were the three main points?', 'Write them in your own words'], a: 'you keep far more of it' },
    drill: null, book: { b: 'mwe', p: 141, to: 146 },
  },
);

/* The day each lesson first appears. Checkpoint days (every 7th) stay free from day 14. */
const INTRO = { m11: 1, f1: 2, r1: 3, f2: 4, f3: 5, r2: 5, f4: 6, f5: 7, r5: 8, mtip: 9, r17: 10, msq5: 11, r3: 12, madd: 13,
  mten: 15, r9: 16, msub: 17, r6: 18, m21: 19, r4: 20, mleap: 22, msq: 23, r11: 24, m22: 25, r8: 26, mclose: 27,
  r15: 29, mdiv: 30, r7: 32, mdivis: 33, r5b: 36, mchg: 37, mmiss: 38, r13: 39, mest: 40, r12: 41, mr70: 43, r16: 44, msucc: 45, mfrac: 46,
  mdiv2: 48, m1089: 50, r14: 51, mdow: 52, msqrt: 54, msq3: 57, mwavg: 59, mcube: 61 };
COURSE_ORDER.splice(0, COURSE_ORDER.length, ...Object.keys(INTRO));

LESSONS.find(l => l.id === 'mtip').steps.push(
  '18% GST: work out 20%, take away 2% (a tenth of it), then add that to the price.',
  'Change: add up what you are buying, then count up from there to the note you are paying with.');

/* ───────────── Why each trick works ───────────── */
const WHY = {
  f1: 'Your head can only hold a couple of numbers at once. Doing the big part first means you always have one running total, and it is already close to the answer. Carrying, like on paper, makes you juggle three things.',
  f2: 'Borrowing is the hard part of subtraction. Rounding up to a ten removes it completely: you take away a little too much, then hand the extra back.',
  f3: '7 × 46 just means seven 46s. That is the same as seven 40s plus seven 6s, and both of those are in your times tables.',
  f4: 'Dividing is the same question as multiplying, asked backwards. You already know your times tables, so use them to eat the number in big bites.',
  f5: '10% is the only percentage that needs no work, since our numbers are built on tens. Every other common one is a double, a half or a sum of it.',
  m11: '52 × 11 is 52 × 10 plus 52. Write 520 and 52 under each other: the 5 and 2 stay on the outside, and in the middle column the 2 and the 5 meet. So the middle digit is always the sum of the two.',
  msq5: '65 sits exactly halfway between 60 and 70. 65² equals 60 × 70 plus 5². That is 6 × 7 with two zeros, plus 25, so the 25 slots neatly onto the end.',
  mten: 'Numbers like 42 and 48 are the same distance around 45 in the middle, and the two units add to a full ten. That extra ten bumps one of the 4s up to a 5, which leaves 40 × 50 plus 2 × 8.',
  madd: 'You say numbers left to right, so working left to right lets you start saying the answer while you finish it. The biggest part is right first, so even a slip leaves you close.',
  msub: 'Taking away a round hundred is easy. The small amount you overshot by is easy too. Two easy steps beat one hard one.',
  mtip: 'Bills, discounts and tax are all percentages of one number. Once you have 10% of it, everything else is doubling, halving or adding.',
  m21: 'Same idea as two-digit multiplying with one more piece. Starting from the hundreds keeps your running total close to the answer the whole time.',
  msq: 'Moving both numbers the same distance apart, one up and one down, only ever loses the distance squared. So 47 × 47 equals 50 × 44 plus 3 × 3. You swap an ugly sum for a round one.',
  m22: 'There is always more than one way to cut a problem up. If a number is just below a ten, rounding up is quickest. Otherwise, split it.',
  mclose: '96 × 97 is 100 × 100 with a strip missing from each side. Taking both strips off removes the small corner twice, so you add that corner (4 × 3) back once.',
  mdiv: 'You bring down one digit at a time, like short division on paper. The answer also comes out left to right, so you can say each digit as you find it.',
  mdivis: 'Every power of ten is one more than a multiple of 9 (10 = 9 + 1, 100 = 99 + 1). So a number and its digit sum always leave the same remainder when divided by 9 or 3.',
  mest: 'Most real questions only need the right ballpark. Rounding one number up and the other down makes the two errors cancel.',
  mdow: 'A normal year is 52 weeks plus 1 day, so each year moves every date forward one weekday, and a leap year moves it two. The codes just keep count of those shifts for you.',
  m1089: 'Reversing and subtracting always gives a number whose outer digits add to 9 and whose middle digit is 9. Add its reverse and every choice collapses to 1089.',
  mleap: 'Call the two starting numbers a and b. The ten numbers add up to 55a + 88b, and the 7th number is 5a + 8b. That is exactly 11 times smaller.',
  mmiss: 'Scrambling digits does not change their sum, so the two numbers leave the same remainder when divided by 9. Subtract them and the remainder vanishes: the result has to be a multiple of 9.',
  mr70: 'Growth compounds: each year earns on the last one too. Doubling takes about 0.69 ÷ the rate, so 70 ÷ the percentage is an easy stand-in.',
  mfrac: 'A fraction is a division. Only a handful come up in real life, so learn one from each family and scale it: if 1/8 is 0.125, then 3/8 is three of those.',
  mdiv2: 'Same as small division: bite off the biggest round chunk first. What is left is always small enough to finish with your times tables.',
  msqrt: 'If your guess is too small, dividing by it gives a number that is too big. The real root sits between the two, so their average lands very close.',
  msq3: 'The same up-and-down move as two-digit squares. Going to the nearest hundred makes the big multiplication simple.',
  mcube: 'The last digit of a cube depends only on the last digit of the number, and all ten are different. The size of the cube gives you the first digit, so you never actually work out a root.',
  mchg: 'A percentage is always “out of the starting amount”. Using 10% of the start as your measuring stick turns the division into counting.',
  msucc: 'Each percentage is taken from whatever the number is at that moment. After a rise the base is bigger, so the same percentage off takes away more than you gained.',
  mwavg: 'If the groups were equal you would land halfway across the gap. Unequal groups just move you further towards the bigger one, by exactly its share.',
  r17: 'Pulling something out of memory strengthens it far more than putting it in again. If you cannot recall it now, you were not going to have it next week either.',
  r1: 'Your brain evolved to remember places, people and strange events, not bare words. Give a dull word a picture with movement and feeling and it uses the strong part of your memory.',
  r2: 'In a list, forgetting one item loses you. In a chain, each picture hands you the next one, so you only need to remember the first.',
  r3: 'You already know your home without trying. Parking pictures there borrows that memory: the route gives you the order for free.',
  r4: 'A name is just a sound with nothing attached, which is why it slips away. Turn it into a thing you can see, then stick it to the face you will see again.',
  r5: 'Digits all look alike to your memory. Turning each pair into a solid object gives you something to picture.',
  r5b: 'With all 100 pairs, any number you ever meet is already a row of pictures. Once each one takes under two seconds, you can keep up with someone reading a phone number aloud.',
  r6: 'Ten digits is too much to hold. Five pictures in a story is easy.',
  r7: 'Cards are hard because they all look the same. One fixed picture each makes every card different.',
  r8: 'Once something feels easy your brain stops working on it. Pushing slightly past comfortable is what makes it start again.',
  r9: 'Working memory counts chunks, not digits. 1947 as a year takes the same space as a single number.',
  r11: 'A new word has no hooks. A sound-alike plus a picture of the meaning gives it two.',
  r12: 'More spots means more storage. Separate palaces also stop yesterday’s pictures mixing with today’s.',
  r13: 'The century is usually obvious from the event, so there are really only two digits to learn. Two digits is one peg picture.',
  r14: 'Nothing new here. It is pegs, palace and speed put together. Two cards a spot halves the palace you need.',
  r15: 'Each time you pull something back just before it fades, your brain marks it as worth keeping, and it fades more slowly after that.',
  r16: 'Pi never repeats, so you cannot spot a pattern. Pegs turn it into a route full of objects.',
};

/* ───────────── Step-by-step methods ───────────── */
const numsIn = q => (q.replace(/(\d),(?=\d)/g, '$1').match(/\d+(\.\d+)?/g) || []).map(Number);
const tensOf = n => Math.floor(n / 10) * 10;
const SOUND_HOOK = ['“Zero” starts with z.', 't has one down-stroke.', 'n has two legs.', 'm has three legs.', 'R ends the word “four”.', 'L is 50 in Roman numerals.', 'A handwritten j looks like a 6 turned round.', 'Two 7s back to back make a k.', 'A looped f looks like an 8.', '9 flipped is a p.'];
const HOW = {
  badd(it) {
    const [a, b] = numsIn(it.q), u = b % 10, t = tensOf(b);
    if (b < 10 || !u) return [{ t: b < 10 ? `${b} is small, so add it in one go.` : 'A round number: only the tens change.', q: `${a} + ${b}`, a: a + b }];
    if (u >= 8) return [{ t: `${b} is nearly ${t + 10}, so add ${t + 10} instead.`, q: `${a} + ${t + 10}`, a: a + t + 10 }, { t: `You added ${10 - u} too many. Take it back.`, q: `${a + t + 10} − ${10 - u}`, a: a + b }];
    return [{ t: `Split ${b} into ${t} and ${u}. Add the ${t} first.`, q: `${a} + ${t}`, a: a + t }, { t: `Now add the ${u}.`, q: `${a + t} + ${u}`, a: a + b }];
  },
  bsub(it) {
    const [x, y] = numsIn(it.q), u = y % 10, t = tensOf(y);
    if (y < 10 || !u) return [{ t: y < 10 ? `${y} is small, so just count back.` : 'A round number: only the tens change.', q: `${x} − ${y}`, a: x - y }];
    if (u >= 7 && x >= t + 10) return [{ t: `${y} is nearly ${t + 10}, so take away ${t + 10}.`, q: `${x} − ${t + 10}`, a: x - t - 10 }, { t: `You took ${10 - u} too many. Give it back.`, q: `${x - t - 10} + ${10 - u}`, a: x - y }];
    return [{ t: `Take away the ${t} first.`, q: `${x} − ${t}`, a: x - t }, { t: `Then take away the ${u}.`, q: `${x - t} − ${u}`, a: x - y }];
  },
  bmul(it) {
    const [a, b] = numsIn(it.q), t = tensOf(b), u = b % 10;
    if (a === 10) return [{ t: 'Times 10: put a zero on the end.', q: `${b} × 10`, a: b * 10 }];
    if (b < 10) return [{ t: 'Straight from the times tables.', q: `${a} × ${b}`, a: a * b }];
    if (!u) return [{ t: 'Leave the zero out and use your times tables.', q: `${a} × ${b / 10}`, a: a * b / 10 }, { t: 'Put the zero back.', q: `${a * b / 10} × 10`, a: a * b }];
    if (a === 5) return [{ t: '× 5 is half of × 10. Do × 10 first.', q: `${b} × 10`, a: b * 10 }, { t: 'Now halve it.', q: `half of ${b * 10}`, a: b * 5 }];
    if (a === 9) return [{ t: '× 9 is × 10 minus one lot.', q: `${b} × 10`, a: b * 10 }, { t: `Take away one ${b}.`, q: `${b * 10} − ${b}`, a: b * 9 }];
    if (a >= 11) return [{ t: `× ${a} is × 10 plus × ${a - 10}.`, q: `${b} × 10`, a: b * 10 }, { t: 'Now the rest.', q: `${b} × ${a - 10}`, a: b * (a - 10) }, { t: 'Add the two.', q: `${b * 10} + ${b * (a - 10)}`, a: a * b }];
    return [{ t: `Split ${b} into ${t} and ${u}. Tens first.`, q: `${a} × ${t}`, a: a * t }, { t: 'Now the units.', q: `${a} × ${u}`, a: a * u }, { t: 'Add the two.', q: `${a * t} + ${a * u}`, a: a * b }];
  },
  bdiv(it) {
    const [n, d] = numsIn(it.q), r = n / d, t = tensOf(r), left = n - d * t;
    if (d === 10) return [{ t: 'Divide by 10: drop the zero.', q: `${n} ÷ 10`, a: r }];
    if (r < 10 || r % 10 === 0) return [{ t: `Turn it round: ${d} times what makes ${n}?`, q: `${d} × ? = ${n}`, a: r }];
    return [{ t: `Biggest round chunk: ${d} × ${t}.`, q: `${d} × ${t}`, a: d * t }, { t: 'What is left over?', q: `${n} − ${d * t}`, a: left }, { t: `How many ${d}s fit in that?`, q: `${left} ÷ ${d}`, a: left / d }, { t: 'Put the chunks together.', q: `${t} + ${left / d}`, a: r }];
  },
  pct(it) {
    const [p, n] = numsIn(it.q), ten = n / 10, k = Math.floor(p / 10), five = p % 10 === 5;
    if (p === 50) return [{ t: '50% is half.', q: `half of ${n}`, a: n / 2 }];
    if (p === 25 || p === 75) { const s = [{ t: 'Halve it once.', q: `half of ${n}`, a: n / 2 }, { t: 'Halve it again. That is 25%.', q: `half of ${n / 2}`, a: n / 4 }]; if (p === 75) s.push({ t: '75% is the half plus the quarter.', q: `${n / 2} + ${n / 4}`, a: n * .75 }); return s; }
    const s = [{ t: 'Start with 10%: divide by 10.', q: `10% of ${n}`, a: ten }];
    if (p === 90) return s.concat({ t: '90% is everything except that 10%.', q: `${n} − ${ten}`, a: n - ten });
    if (k > 1) s.push({ t: `${k * 10}% is ${k} lots of that.`, q: `${ten} × ${k}`, a: ten * k });
    if (five) { s.push({ t: '5% is half of the 10%.', q: `half of ${ten}`, a: ten / 2 }); if (k) s.push({ t: `Add them: ${k * 10}% + 5%.`, q: `${ten * k} + ${ten / 2}`, a: ten * k + ten / 2 }); }
    return s;
  },
  mul11(it) {
    const [n] = numsIn(it.q), x = Math.floor(n / 10), y = n % 10, s = x + y;
    if (n > 99) return [{ t: '× 11 is × 10 plus one more lot.', q: `${n} × 10`, a: n * 10 }, { t: `Add one more ${n}.`, q: `${n * 10} + ${n}`, a: n * 11 }];
    if (s < 10) return [{ t: 'Add the two digits.', q: `${x} + ${y}`, a: s }, { t: `Slide it between the ${x} and the ${y}.`, q: `${x} [ ${s} ] ${y}`, a: n * 11 }];
    return [{ t: 'Add the two digits.', q: `${x} + ${y}`, a: s }, { t: `${s} is too big for one spot. Keep the ${s - 10} in the middle and carry the 1 to the front.`, q: `${x} + 1`, a: x + 1 }, { t: 'Read it off: front, middle, last.', q: `${x + 1} [ ${s - 10} ] ${y}`, a: n * 11 }];
  },
  sq5(it) { const [n] = numsIn(it.q), d = Math.floor(n / 10); return [{ t: d > 9 ? `The part before the last digit is ${d}. Times the next number up.` : 'First digit times the next number up.', q: `${d} × ${d + 1}`, a: d * (d + 1) }, { t: 'Stick 25 on the end.', q: `${d * (d + 1)} then 25`, a: n * n }]; },
  sum10(it) { const [x, y] = numsIn(it.q), d = Math.floor(x / 10), p = (x % 10) * (y % 10); return [{ t: d > 9 ? `The part before the last digit is ${d}. Times the next number up.` : 'First digit times the next number up.', q: `${d} × ${d + 1}`, a: d * (d + 1) }, { t: 'Multiply the last digits.', q: `${x % 10} × ${y % 10}`, a: p }, { t: 'Join them. The back part always takes two digits.', q: `${d * (d + 1)} then ${String(p).padStart(2, '0')}`, a: x * y }]; },
  add(it) {
    const [x, y] = numsIn(it.q), out = []; let run = x;
    [[Math.floor(y / 100) * 100, 'hundreds'], [tensOf(y % 100), 'tens'], [y % 10, 'units']].forEach(([p, w]) => { if (p) { out.push({ t: `Add the ${w} of ${y}.`, q: `${run} + ${p}`, a: run + p }); run += p; } });
    return out;
  },
  sub(it) {
    const [x, y] = numsIn(it.q), up = Math.ceil(y / 100) * 100;
    if (x === 1000 && y % 10 && y > 99) { const c = String(y).padStart(3, '0').split('').map(Number); return [{ t: 'Take the first digit from 9.', q: `9 − ${c[0]}`, a: 9 - c[0] }, { t: 'Take the second digit from 9.', q: `9 − ${c[1]}`, a: 9 - c[1] }, { t: 'Take the last digit from 10.', q: `10 − ${c[2]}`, a: 10 - c[2] }, { t: 'Read the three digits together.', q: `${9 - c[0]} ${9 - c[1]} ${10 - c[2]}`, a: 1000 - y }]; }
    if (up === y) return [{ t: 'Already a round hundred. Take it straight off.', q: `${x} − ${y}`, a: x - y }];
    return [{ t: `Round ${y} up to ${up} and take that away.`, q: `${x} − ${up}`, a: x - up }, { t: 'How much too many did you take?', q: `${up} − ${y}`, a: up - y }, { t: 'Give it back.', q: `${x - up} + ${up - y}`, a: x - y }];
  },
  mul21(it) {
    const [x, y] = numsIn(it.q), s = String(x), out = []; let run = 0;
    for (let i = 0; i < s.length; i++) { const p = +s[i] * 10 ** (s.length - 1 - i); if (!p) continue; out.push({ t: out.length ? 'Next piece.' : 'Biggest piece first.', q: `${p} × ${y}`, a: p * y }); if (run) out.push({ t: 'Add it to your running total.', q: `${run} + ${p * y}`, a: run + p * y }); run += p * y; }
    return out;
  },
  sq2(it) { const [n] = numsIn(it.q), r = Math.round(n / 10) * 10, d = Math.abs(n - r), o = 2 * n - r; return [{ t: `Move ${d} to reach ${r}. Move ${d} the other way too.`, q: `${n} ${r > n ? '−' : '+'} ${d}`, a: o }, { t: 'Multiply those two.', q: `${r} × ${o}`, a: r * o }, { t: `Add ${d} squared.`, q: `${r * o} + ${d * d}`, a: n * n }]; },
  mul22(it) {
    let [x, y] = numsIn(it.q);
    if (x === y && x % 10) return x % 10 === 5 ? HOW.sq5({ q: `${x}²` }) : HOW.sq2({ q: `${x}²` });
    if (tensOf(x) === tensOf(y) && x % 10 + y % 10 === 10) return HOW.sum10(it);
    if (x === 11 || y === 11) return HOW.mul11({ q: `${x === 11 ? y : x} × 11` });
    const cost = v => { const u = v % 10; return !u ? 0 : u === 9 ? 1 : u === 8 ? 2 : 2 + u; }; if (cost(x) < cost(y)) [x, y] = [y, x];
    const u = y % 10, t = tensOf(y);
    if (!u) return [{ t: `${y} is the easy one. Leave its zero out first.`, q: `${x} × ${y / 10}`, a: x * y / 10 }, { t: 'Put the zero back.', q: `${x * y / 10} × 10`, a: x * y }];
    if (u >= 8) return [{ t: `${y} is nearly ${t + 10}. Use that.`, q: `${x} × ${t + 10}`, a: x * (t + 10) }, { t: `That is ${10 - u === 1 ? 'one lot' : 'two lots'} of ${x} too many.`, q: `${x} × ${10 - u}`, a: x * (10 - u) }, { t: 'Take it off.', q: `${x * (t + 10)} − ${x * (10 - u)}`, a: x * y }];
    return [{ t: `${y} is easier to split: ${t} and ${u}. Tens first.`, q: `${x} × ${t}`, a: x * t }, { t: 'Now the units.', q: `${x} × ${u}`, a: x * u }, { t: 'Add the two.', q: `${x * t} + ${x * u}`, a: x * y }];
  },
  close(it) {
    const [x, y] = numsIn(it.q);
    if (x > 100) { const a = x - 100, b = y - 100; return [{ t: `${x} is ${a} above 100, ${y} is ${b} above. Add the second extra to the first number.`, q: `${x} + ${b}`, a: x + b }, { t: 'That is how many hundreds you have. Now multiply the extras.', q: `${a} × ${b}`, a: a * b }, { t: 'Put them together.', q: `${x + b}00 + ${a * b}`, a: x * y }]; }
    if (x >= 88) { const a = 100 - x, b = 100 - y; return [{ t: `${x} is ${a} below 100, ${y} is ${b} below. Take the second gap off the first number.`, q: `${x} − ${b}`, a: x - b }, { t: 'That is how many hundreds you have. Now multiply the gaps.', q: `${a} × ${b}`, a: a * b }, { t: 'Put them together.', q: `${x - b}00 + ${a * b}`, a: x * y }]; }
    const base = tensOf(x), a = x - base, b = y - base; return [{ t: `Both are just above ${base}. Move the second extra onto the first number.`, q: `${x} + ${b}`, a: x + b }, { t: `Multiply by ${base}.`, q: `${base} × ${x + b}`, a: base * (x + b) }, { t: 'Multiply the two extras.', q: `${a} × ${b}`, a: a * b }, { t: 'Add it on.', q: `${base * (x + b)} + ${a * b}`, a: x * y }];
  },
  chg(it) { const [a, b] = numsIn(it.q), d = Math.abs(a - b), ten = a / 10; return [{ t: 'Find the difference.', q: `${Math.max(a, b)} − ${Math.min(a, b)}`, a: d }, { t: `Compare with the start, ${a}. What is 10% of it?`, q: `10% of ${a}`, a: ten }, { t: 'How many lots of 10% is the difference? Then times 10.', q: `${d} ÷ ${ten} × 10`, a: Math.round(d / ten * 10) }]; },
  succ(it) {
    const [s, p, r] = numsIn(it.q), dir = it.q.match(/up|down/g).map(w => w === 'up' ? 1 : -1), x = s * p / 100, m = s + dir[0] * x, z = Math.round(m * r) / 100;
    return [{ t: 'First change.', q: `${p}% of ${s}`, a: x }, { t: dir[0] > 0 ? 'Add it on.' : 'Take it off.', q: `${s} ${dir[0] > 0 ? '+' : '−'} ${x}`, a: m }, { t: 'The second change works on the NEW number.', q: `${r}% of ${m}`, a: z }, { t: dir[1] > 0 ? 'Add it on.' : 'Take it off.', q: `${m} ${dir[1] > 0 ? '+' : '−'} ${z}`, a: m + dir[1] * z }];
  },
  wavg(it) { const [n, a, m, b] = numsIn(it.q), g = Math.abs(b - a), mv = g / (n + m) * m; return [{ t: 'What is the gap between the two values?', q: `${Math.max(a, b)} − ${Math.min(a, b)}`, a: g }, { t: `The second group is ${m} out of ${n + m}. Take that share of the gap.`, q: `${g} ÷ ${n + m} × ${m}`, a: mv }, { t: `Move that far from ${a} towards ${b}.`, q: `${a} ${b > a ? '+' : '−'} ${mv}`, a: b > a ? a + mv : a - mv }]; },
  sound(it) { return it.word ? [{ t: `Ignore the vowels. Listen for: ${it.code.split('').map(d => DIGIT_SOUNDS[+d]).join(', then ')}.` }, { t: `${it.word.toUpperCase()} = ${it.code}.` }] : [{ t: `${DIGIT_SOUNDS[it.a]} is always ${it.a}. ${SOUND_HOOK[it.a]}` }]; },
  card(it) { const { r, s } = it.card, suit = { S: 'Spades start with S', H: 'Hearts start with H', D: 'Diamonds start with D', C: 'Clubs start with C' }[s]; return [{ t: `${suit}.` }, { t: 'JQK'.includes(r) ? 'Court cards are people: kings are powerful men, queens are women, jacks are small or cheeky.' : `${r} gives the sound ${DIGIT_SOUNDS[r === 'A' ? 1 : +r % 10]}.` }, { t: `So the picture is ${it.a.toUpperCase()}.` }]; },
  div1(it) {
    const [n, d] = numsIn(it.q); if (d === 5) return [{ t: 'Dividing by 5: double it first.', q: `${n} × 2`, a: n * 2 }, { t: 'Then drop the zero.', q: `${n * 2} ÷ 10`, a: n / 5 }];
    const r = n / d, h = Math.floor(r / 100) * 100, t = tensOf(r % 100), u = r % 10, out = []; let left = n;
    [[h, 'hundreds'], [t, 'tens'], [u, 'units']].forEach(([p, w]) => { if (!p) return; out.push({ t: `How many ${w} of ${d} fit? ${d} × ${p}.`, q: `${d} × ${p}`, a: d * p }); left -= d * p; if (left) out.push({ t: 'What is left?', q: `${left + d * p} − ${d * p}`, a: left }); });
    const ps = [h, t, u].filter(Boolean); if (ps.length > 1) out.push({ t: 'Put the pieces together.', q: ps.join(' + '), a: r }); else out.push({ t: 'It fits exactly, so that is the answer.', q: `${n} ÷ ${d}`, a: r }); return out;
  },
  divis(it) {
    const [n, k] = numsIn(it.q), ds = String(n).split('').map(Number), sum = ds.reduce((a, b) => a + b, 0), yes = n % k === 0 ? 'yes' : 'no';
    if (k === 3 || k === 9) return [{ t: 'Add up the digits.', q: ds.join(' + '), a: sum }, { t: `Is that in the ${k} times table?`, q: `${sum} ÷ ${k} exactly?`, a: yes }];
    if (k === 4) return [{ t: 'Only the last two digits matter.', q: `${n % 100} ÷ 4 exactly?`, a: yes }];
    if (k === 8) return [{ t: 'Only the last three digits matter. Halve them.', q: `half of ${n % 1000}, rounded down`, a: Math.floor(n % 1000 / 2) }, { t: 'If it was even, that half must divide by 4.', q: `${n % 1000} ÷ 8 exactly?`, a: yes }];
    if (k === 6) return [{ t: 'It must be even, and its digits must add to a multiple of 3. Add the digits.', q: ds.join(' + '), a: sum }, { t: `The last digit is ${n % 10}. Does it pass both tests?`, q: 'even, and digit sum in the 3s?', a: yes }];
    const alt = ds.reduce((a, d, i) => a + (i % 2 ? -d : d), 0); return [{ t: 'Plus, minus, plus, minus along the digits.', q: ds.map((d, i) => (i ? (i % 2 ? ' − ' : ' + ') : '') + d).join(''), a: alt }, { t: 'Is that 0, or a multiple of 11?', q: `${alt} ÷ 11 exactly?`, a: yes }];
  },
  est(it) { const [x, y] = numsIn(it.q), sx = sig(x, 2), sy = sig(y, 1), e = sx * sy, fix = Math.round((y - sy) * sx / 10) * 10; const s = [{ t: `Round both: ${sx} and ${sy}. Multiply.`, q: `${sx} × ${sy}`, a: e }]; if (sy !== y) s.push({ t: `You rounded ${y} to ${sy}, so fix it by about ${Math.abs(y - sy)} × ${sx}.`, q: `${e} ${fix < 0 ? '−' : '+'} ${Math.abs(fix)}`, a: e + fix }); return s; },
  dow(it) {
    const [d, y] = numsIn(it.q), m = MONTHS.findIndex(x => it.q.includes(x.slice(0, 3))), mc = isLeap(y) && m < 2 ? (m ? 1 : 5) : MCODE[m], yy = y % 100, plus = y < 2000 ? 1 : 0, raw = yy + Math.floor(yy / 4) + plus, yc = raw % 7, tot = mc + d + yc;
    return [{ t: `Year: ${yy} plus a quarter of it, rounded down${plus ? ', plus 1 for the 1900s' : ''}.`, q: `${yy} + ${Math.floor(yy / 4)}${plus ? ' + 1' : ''}`, a: raw }, { t: 'Take away sevens until it is under 7.', q: `${raw} − ${raw - yc}`, a: yc }, { t: `The code for ${MONTHS[m]} is ${mc}${isLeap(y) && m < 2 ? ' (leap year)' : ''}. Add month, date and year.`, q: `${mc} + ${d} + ${yc}`, a: tot }, { t: 'Take away sevens again. 0 is Sunday, 1 is Monday, and so on.', q: `${tot} − ${tot - tot % 7}`, a: tot % 7 }];
  },
  life(it) {
    const n = numsIn(it.q);
    if (/tip/.test(it.q)) return HOW.pct(it);
    if (/off/.test(it.q)) { const [p, c] = n, x = p / 10, s = c === 25 ? [{ t: 'Halve it, then halve again: that is 25%.', q: `quarter of ${p}`, a: p / 4 }] : c === 50 ? [{ t: '50% off is half.', q: `half of ${p}`, a: p / 2 }] : [{ t: 'Start with 10%.', q: `10% of ${p}`, a: x }]; if (c > 10 && c !== 25 && c !== 50) s.push({ t: `${c}% is ${c / 10} lots of that.`, q: `${x} × ${c / 10}`, a: x * c / 10 }); if (c !== 50) s.push({ t: 'Take the discount off the price.', q: `${p} − ${p * c / 100}`, a: p - p * c / 100 }); return s; }
    if (/split/.test(it.q)) { const [tot, k] = n; return [{ t: 'Leave the last zero out and divide.', q: `${tot / 10} ÷ ${k}`, a: tot / 10 / k }, { t: 'Put the zero back.', q: `${tot / 10 / k} × 10`, a: tot / k }]; }
    if (/GST/.test(it.q)) { const p = n[0]; return [{ t: 'Work out 20% first: double 10%.', q: `20% of ${p}`, a: p / 5 }, { t: '2% is a tenth of that. Take it off to get 18%.', q: `${p / 5} − ${p / 50}`, a: p * 18 / 100 }, { t: 'Add the tax to the price.', q: `${p} + ${p * 18 / 100}`, a: p * 118 / 100 }]; }
    const [pay, a, b] = n, h = Math.floor(b / 100) * 100; return [{ t: 'Add the prices, hundreds first.', q: `${a} + ${h}`, a: a + h }, { t: 'Then the rest.', q: `${a + h} + ${b - h}`, a: a + b }, { t: `Count up from there to ${pay}.`, q: `${pay} − ${a + b}`, a: pay - a - b }];
  },
  leap(it) { const s = numsIn(it.q); return [{ t: 'Count along to the 7th number.', q: '7th number', a: s[6] }, { t: 'Times 10.', q: `${s[6]} × 10`, a: s[6] * 10 }, { t: 'Plus one more lot makes × 11.', q: `${s[6] * 10} + ${s[6]}`, a: s[6] * 11 }]; },
  miss(it) { const d = numsIn(it.q), s = d.reduce((a, b) => a + b, 0), up = s + (9 - s % 9); return [{ t: 'Add up what they read out.', q: d.join(' + '), a: s }, { t: s % 9 ? `The next multiple of 9 is ${up}. What gets you there?` : `${s} is already a multiple of 9, so the missing digit is a full 9.`, q: `${up} − ${s}`, a: it.a }]; },
  r70(it) { const [r] = numsIn(it.q); return [{ t: /years to double/.test(it.q) ? 'Divide 70 by the percentage.' : 'Divide 70 by the number of years.', q: `70 ÷ ${r}`, a: 70 / r, tol: Math.max(.05, 70 / r * .04) }]; },
  frac(it) {
    const [a, b] = numsIn(it.q);
    if (b === 8) return [{ t: 'One eighth is 0.125. Multiply it by the top number.', q: `0.125 × ${a}`, a: a / 8 }];
    if (b === 9) return [{ t: 'Ninths repeat the top number forever.', q: `0.${a}${a}${a}…`, a: a / 9, tol: .0011 }];
    if (b === 11) return [{ t: 'Elevenths repeat 9 times the top number.', q: `9 × ${a}`, a: 9 * a }, { t: 'Repeat that after the point (use two digits).', q: `0.${String(9 * a).padStart(2, '0').repeat(2)}…`, a: a / 11, tol: .0011 }];
    if (b === 7) { const f = String(Math.floor(a / 7 * 10)); return [{ t: 'Sevenths loop through 142857. Find the first digit.', q: `${a}0 ÷ 7, whole part`, a: +f }, { t: `Start the loop at ${f} and take three digits.`, q: `0.${f}…`, a: a / 7, tol: .0011 }]; }
    const one = { 6: '1/6 = 0.1667', 12: '1/12 = 0.0833', 16: '1/16 = 0.0625', 3: '1/3 = 0.3333', 4: '1/4 = 0.25' }[b]; return [{ t: `Start from ${one} and multiply by the top number.`, q: `${a} ÷ ${b}`, a: a / b, tol: .0011 }];
  },
  div2(it) { const [n, d] = numsIn(it.q), r = n / d, t = tensOf(r), left = n - d * t; const s = [{ t: `Biggest round chunk: ${d} × ${t}.`, q: `${d} × ${t}`, a: d * t }]; if (left) s.push({ t: 'What is left?', q: `${n} − ${d * t}`, a: left }, { t: `How many ${d}s in that?`, q: `${left} ÷ ${d}`, a: left / d }, { t: 'Put the chunks together.', q: `${t} + ${left / d}`, a: r }); else s.push({ t: 'Nothing left over, so that chunk is the answer.', q: `${n} ÷ ${d}`, a: r }); return s; },
  sqrt(it) { const [n] = numsIn(it.q), r = Math.floor(Math.sqrt(n)), q = n / r; return [{ t: 'Biggest whole number whose square still fits.', q: `? × ? just under ${n}`, a: r }, { t: 'Divide by it.', q: `${n} ÷ ${r}`, a: q, tol: .06 }, { t: 'Average the two.', q: `halfway from ${r} to ${q.toFixed(2)}`, a: (r + q) / 2, tol: .06 }]; },
  sq3(it) { const [n] = numsIn(it.q), r = Math.round(n / 100) * 100, d = Math.abs(n - r), o = 2 * n - r; return [{ t: `Move ${d} to reach ${r}. Move ${d} the other way too.`, q: `${n} ${r > n ? '−' : '+'} ${d}`, a: o }, { t: 'Multiply those two.', q: `${r} × ${o}`, a: r * o }, { t: 'Square the distance.', q: `${d} × ${d}`, a: d * d }, { t: 'Add it on.', q: `${r * o} + ${d * d}`, a: n * n }]; },
  cube(it) { const [c] = numsIn(it.q), n = Math.round(Math.cbrt(c)), f = Math.floor(n / 10); return [{ t: 'Cover the last three digits. Biggest cube that fits: 1, 8, 27, 64, 125, 216, 343, 512, 729.', q: `cube root of ${Math.floor(c / 1000)}, rounded down`, a: f }, { t: 'Now the last digit. 2 and 8 swap, 3 and 7 swap, the rest stay.', q: `ends in ${c % 10}, so`, a: n % 10 }, { t: 'Put them side by side.', q: `${f} then ${n % 10}`, a: n }]; },
  k1089(it) { const [n] = numsIn(it.q), rev = x => +String(x).padStart(3, '0').split('').reverse().join(''), r = rev(n), d = Math.abs(n - r); return [{ t: 'Write it backwards.', q: `${n} reversed`, a: r }, { t: 'Take the smaller from the bigger.', q: `${Math.max(n, r)} − ${Math.min(n, r)}`, a: d }, { t: 'Write that backwards too.', q: `${d} reversed`, a: rev(d) }, { t: 'Add the two.', q: `${d} + ${rev(d)}`, a: 1089 }]; },
  peg(it) {
    const n = typeof it.a === 'number' ? it.a : PEGS.indexOf(it.a), p = String(n).padStart(2, '0');
    return [{ t: `${p[0]} is the sound ${DIGIT_SOUNDS[+p[0]]}.` }, { t: `${p[1]} is the sound ${DIGIT_SOUNDS[+p[1]]}.` }, { t: `Vowels are free, so fill the gaps: ${p} = ${PEGS[n].toUpperCase()}.` }];
  },
};
const howFor = it => it && it.g && HOW[it.g] ? HOW[it.g](it) : null;

/* ───────────── Picture ideas for the memory drills ───────────── */
const DID = {};
('sat on:elephant chair sofa hat whale hen cow|crushed:hammer rock tractor bull brick train log ship|swallowed:shark snake crocodile whale octopus lizard wolf bear lion|bit a chunk out of:dog rat mouse tiger zebra horse camel squirrel rabbit goat donkey'
+ '|chased:fox monkey cat policeman kangaroo unicorn giraffe|stung:bee ant spider crab lobster|pecked holes in:bird chicken duck eagle owl parrot peacock penguin swan dove|sliced up:knife axe sword scissors saw lace|exploded all over:bomb balloon volcano rocket popcorn pumpkin fire'
+ '|melted onto:butter candle cheese honey jelly igloo iceberg snowman|poured all over:coffee kettle teapot sauce lava paint bottle cup jar jug mug hose|splattered:tomato egg pizza cake pie banana mango orange strawberry watermelon cherry grapes pancake waffle taco file'
+ '|ran over:car bicycle motorbike skateboard wheel plane helicopter tire bus|landed on:parachute dragon butterfly moon star sun cloud|swept away:broom brush mop|locked up:lock key chain cage jail padlock handcuffs rope net|buried:carpet blanket pillow mattress curtain coat snow sheet coal|blasted:trumpet drum guitar piano saxophone flute violin radio microphone telephone whistle bell fife phone'
+ '|drowned:bathtub bucket boat fountain submarine rain toilet octopus dolphin fish frog turtle|stabbed:needle nail fork arrow cactus pencil pen feather pin anchor|squeezed:glove belt sock bracelet necklace ring glasses helmet jacket boot shoe|trapped:box basket barrel suitcase envelope wallet fridge door window tent castle cave|glued itself to:stamp magnet mask lipstick wig beard map match|screamed at:baby ghost pirate clown wizard mummy robot doll panda sheep pig judge chef Nero nun|shone a light at:lamp lighthouse torch mirror light diamond gold|bounced off:football dice coin trampoline jam ball tub|whacked:spoon ladder bat bone umbrella flag ruler trophy book|grew roots around:tree rose mushroom lily carrot onion potato pickle garlic pear pineapple lemon|spun round:compass clock watch record|soaked:soap foam towel|stamped on:toes foot boot|bridged over:bridge fence rainbow roof table bed')
  .split('|').forEach(g => { const [v, ws] = g.split(':'); ws.split(' ').forEach(w => { if (!DID[w]) DID[w] = v; }); });
const DID_ANY = ['crashed into', 'danced on top of', 'fell on', 'wrestled with', 'kicked', 'burst out of', 'threw itself at'];
const PLURAL = ['glasses', 'grapes', 'scissors', 'toes', 'dice'], MASS = ['bread', 'butter', 'cheese', 'coffee', 'fire', 'garlic', 'gold', 'honey', 'paint', 'jelly', 'popcorn', 'sauce', 'soap', 'lava', 'fog', 'lace', 'coal', 'foam', 'beef', 'chalk', 'rain', 'jam', 'cash', 'ham'];
const aThing = w => { const W = w.toUpperCase(); return PLURAL.includes(w) || MASS.includes(w) ? `some ${W}` : w === 'Nero' ? W : `${/^[aeiou]/i.test(w) && !/^uni/i.test(w) ? 'an' : 'a'} ${W}`; };
const giant = w => { const W = w.toUpperCase(); return MASS.includes(w) ? `A mountain of ${W}` : PLURAL.includes(w) ? `Giant ${W}` : w === 'Nero' ? `A giant ${W} (the emperor)` : `A giant ${W}`; };
const didOf = w => DID[w] || DID_ANY[[...w].reduce((a, c) => a + c.charCodeAt(0), 0) % DID_ANY.length];
const linkIdea = (a, b) => `${giant(a)} ${didOf(a)} ${aThing(b)}.`;
const spotIdea = (w, spot) => `${giant(w)} ${didOf(w)} your ${spot.toLowerCase().replace(/^tv$/, 'TV')}.`;

const NAME_IMG = {
  Aarav: 'a roaring lion (a-ROAR)', Rohan: 'someone rowing a boat (ROW-an)', Kabir: 'a cab full of beer (CAB-beer)', Vihaan: 'a bee in a van (VEE-van)', Arjun: 'an archer with a bow', Ishaan: 'a fish shining (SHAAN)', Dev: 'a little devil', Karan: 'a building crane (CRANE)', Nikhil: 'a nickel coin', Rahul: 'a hula hoop (ra-HULA)', Zayn: 'a zany clown', Omar: 'the planet Mars (O-MARS)',
  Yusuf: 'a surfboard (you-SURF)', Imran: 'someone running (im-RAN)', Sameer: 'a mirror (sa-MIRROR)', Aditya: 'a calculator adding (ADD-itya)', Kunal: 'a canal', Neil: 'someone kneeling', Ravi: 'a plate of ravioli', Siddharth: 'a dart in a seed (SEED-dart)', Liam: 'a lime', Noah: 'an ark full of animals', Lucas: 'a lock (LOCK-us)', Leo: 'a lion', Oscar: 'the golden film award', Felix: 'a black cat',
  Priya: 'a pier by the sea', Ananya: 'a pineapple (ananas)', Diya: 'a lit oil lamp (a diya)', Isha: 'an ice cube (ICE-sha)', Meera: 'a mirror', Tanvi: 'a tan van', Kavya: 'caviar', Riya: 'a rear-view mirror (REAR)', Sana: 'a sauna', Zara: 'a Zara shopping bag', Aisha: 'a big eye (EYE-sha)', Nisha: 'a bowl of nachos', Pooja: 'a puja thali with flowers', Neha: 'a bent knee (KNEE-ha)',
  Anika: 'an ant in sneakers (ANT-sneaker)', Mira: 'a meerkat', Emma: 'an emu', Chloe: 'a clover leaf', Sofia: 'a sofa', Hannah: 'a hand (HAND-a)', Freya: 'a frying pan (FRY-a)', Ruby: 'a red ruby', Maya: 'a Mayan pyramid', Lara: 'a ladder', Ines: 'a nest (i-NEST)', Elena: 'an elephant leaning',
};

/* sound-alike keyword → picture, for every vocabulary word */
const VOCAB_IMG = {
  meticulous: 'METAL rulers: someone measuring every grain of rice', pragmatic: 'a PRAM fixed with tape: not pretty, but it works', ambiguous: 'a BIG US map with arrows pointing both ways', candid: 'a CANDY jar made of clear glass: nothing hidden', lucid: 'the LID comes off and light floods in', tenacious: 'a TENNIS player who returns every single ball', frugal: 'a FRUIT GAL cutting one grape into four', prolific: 'a PRO painter finishing a canvas every minute', eloquent: 'an ELEPHANT giving a perfect speech', ephemeral: 'a FEMALE mayfly that lives one day',
  mitigate: 'a MITTEN holding back a slamming GATE', exacerbate: 'pouring ACID on a wound', alleviate: 'a LEVER lifting a weight off your chest', scrutinise: 'a SCREW under a giant magnifying glass', corroborate: 'two ROBOTS giving the same alibi', refute: 'a FLUTE snapped in half by a lawyer holding proof', deter: 'a big DETOUR sign turning people away', foster: 'FROST melting so a seedling can grow', undermine: 'someone digging a MINE UNDER a house', bolster: 'a BOULDER rolled in to prop up a leaning wall',
  curtail: 'CUT the TAIL off a kite', augment: 'AUGUST heat making a balloon swell', plausible: 'an audience APPLAUDING: yes, that could be true', viable: 'a seedling in a VIAL that actually grows', robust: 'a ROBOT you hit with a hammer and nothing happens', volatile: 'a VOLCANO calm one second, erupting the next', stagnant: 'a STAG standing in a still, green pond', lucrative: 'a LUCKY CRATE full of cash', prudent: 'a PRUNE stored away for winter', arbitrary: 'a referee (ARBITER) deciding with a coin toss',
  coherent: 'a COAT with every button lined up', concise: 'a CONE squashed into one neat line', verbose: 'a man with VERBS pouring endlessly from his mouth', redundant: 'a RED UNDERCOAT worn under five others', obsolete: 'a SOLE on a worn-out shoe in a museum', contentious: 'a TENT with two families fighting over it', consensus: 'a CENSUS where everyone ticks the same box', discrepancy: 'a DISC that does not fit its case', anomaly: 'one NORMAL line of ducks and a purple one', paradox: 'a PAIR OF DOCS, each saying the other is lying',
  dichotomy: 'a DIE cut clean in two', empirical: 'an EMPEROR in a lab coat counting results', anecdotal: 'an aunt with a NECKLACE telling her one story', inherent: 'something you INHERIT and can never take off', implicit: 'an IMP winking instead of saying it', explicit: 'an EXIT sign in huge letters', tacit: 'a TASSEL handshake with no words', covert: 'a spy hiding under a COVER', benevolent: 'BEN giving away violins', altruistic: 'someone putting their own food on an ALTAR for others',
  apathetic: 'someone on a PATH who cannot be bothered to walk', ambivalent: 'an AMBULANCE at a fork, driving both ways', diligent: 'a GENT polishing every DILL pickle in the jar', lethargic: 'LETHAL GARLIC that puts everyone to sleep', resilient: 'a SILICONE ball that always springs back', scrupulous: 'a SCOOP of sugar returned because it was one grain over', impartial: 'a judge with scales cut into equal PARTS', stringent: 'a STRING pulled painfully tight', rigorous: 'a RIG checked bolt by bolt', superficial: 'a SURFER who never goes under the surface',
  profound: 'a PRO diver who FOUND the sea floor', pivotal: 'one PIVOT screw holding up a whole bridge', paramount: 'a PARROT on a MOUNTAIN top, above everything else', negligible: 'a NECKLACE bead so tiny you lose it', incremental: 'INCH by inch up a ladder', unprecedented: 'a PRESIDENT who is a penguin: never seen before', inevitable: 'a TABLE rolling downhill that nobody can stop', imminent: 'a MINT about to drop off a ledge', sporadic: 'SPORES popping up here and there', transient: 'a TRAIN rushing past and gone',
  ubiquitous: 'the same BISCUIT on every table you see', complacent: 'a man asleep in a PLACE on fire', conspicuous: 'someone in PINK at a funeral', meagre: 'an EAGER boy handed a plate with one pea', lavish: 'a golden LAVATORY', austere: 'an OYSTER on a bare stone table', affluent: 'money in a river FLOWING past', indigenous: 'INDIA’s oldest tree, rooted where it began', proliferate: 'rabbits with LIFE popping out everywhere', dwindle: 'a WINDOW shrinking to a dot',
  emulate: 'an EMU copying your walk', circumvent: 'a CIRCUS performer walking round the fence', elicit: 'LICKING a lolly until the answer comes out', allocate: 'handing each person their own LOCKER', substantiate: 'a SUBSTANCE placed on the table as proof', juxtapose: 'a JUG and a TOAST POSED side by side', nuance: 'a NEW ANT, one shade different from the rest', catalyst: 'a CAT with a LIST making everyone run', hegemony: 'a HEDGEHOG on a throne of MONEY', benign: 'BEN the gentle NINE-year-old',
  detrimental: 'a DENT in a metal car', conducive: 'a train CONDUCTOR waving everyone through', feasible: 'a FEAST you can easily cook',
};
