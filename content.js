/* Mind Gym — lessons, books and word banks.
   Lesson text is written for this app; page numbers point into the user's own PDFs. */

const BOOKS = {
  smm: {
    id: 'smm', title: 'Secrets of Mental Math', author: 'Arthur Benjamin & Michael Shermer',
    pages: 305, color: 'math',
    chapters: [
      { n: 'F', t: 'Forewords and introduction', p: 13 },
      { n: '0', t: 'Quick Tricks', p: 27 },
      { n: '1', t: 'Mental Addition and Subtraction', p: 37 },
      { n: '2', t: 'Basic Multiplication', p: 55 },
      { n: '3', t: 'Intermediate Multiplication', p: 79 },
      { n: '4', t: 'Mental Division', p: 106 },
      { n: '5', t: 'Guesstimation', p: 134 },
      { n: '6', t: 'Pencil-and-Paper Math', p: 157 },
      { n: '7', t: 'Memorizing Numbers', p: 177 },
      { n: '8', t: 'Advanced Multiplication', p: 189 },
      { n: '9', t: 'Mathematical Magic', p: 225 },
      { n: 'E', t: 'Epilogue', p: 248 },
      { n: 'A', t: 'Answers to the exercises', p: 259 },
    ],
  },
  mwe: {
    id: 'mwe', title: 'Moonwalking with Einstein', author: 'Joshua Foer',
    pages: 269, color: 'mem',
    chapters: [
      { n: 'P', t: 'Prologue', p: 9 },
      { n: '1', t: 'The Smartest Man Is Hard to Find', p: 10 },
      { n: '2', t: 'The Man Who Remembered Too Much', p: 24 },
      { n: '3', t: 'The Expert Expert', p: 46 },
      { n: '4', t: 'The Most Forgetful Man in the World', p: 62 },
      { n: '5', t: 'The Memory Palace', p: 77 },
      { n: '6', t: 'How to Memorize a Poem', p: 91 },
      { n: '7', t: 'The End of Remembering', p: 114 },
      { n: '8', t: 'The OK Plateau', p: 135 },
      { n: '9', t: 'The Talented Tenth', p: 155 },
      { n: '10', t: 'The Little Rain Man in All of Us', p: 174 },
      { n: '11', t: 'The U.S. Memory Championship', p: 196 },
    ],
  },
};

/* A lesson: steps (what to do), example (worked), drill (generator or memory drill id),
   book refs { b: book id, p: start page, to: end page }. */
const LESSONS = [
  // ───────── MATH ─────────
  {
    id: 'm11', track: 'math', title: 'Times 11, instantly', tag: 'Your first party trick',
    steps: [
      'Take any two-digit number, like 52.',
      'Add its two digits: 5 + 2 = 7.',
      'Put that sum in the middle: 5 [7] 2 → 572.',
      'If the sum is 10 or more, keep the last digit in the middle and add 1 to the first digit.',
    ],
    example: { q: '76 × 11', w: ['7 + 6 = 13', 'Middle digit 3, carry 1 onto the 7', '7+1 = 8 → 836'], a: '836' },
    flex: 'Works for three digits too: 314 × 11 → 3, (3+1), (1+4), 4 → 3454.',
    drill: 'mul11', book: { b: 'smm', p: 27, to: 30 },
  },
  {
    id: 'msq5', track: 'math', title: 'Squares ending in 5', tag: '85² in one breath',
    steps: [
      'Take the first digit and multiply it by the next number up.',
      'Write 25 after it. Done.',
    ],
    example: { q: '65²', w: ['6 × 7 = 42', 'Stick 25 on the end'], a: '4225' },
    flex: 'Bonus: same first digit and last digits adding to 10 works the same way — 83 × 87: 8×9 = 72, 3×7 = 21 → 7221.',
    drill: 'sq5', book: { b: 'smm', p: 30, to: 32 },
  },
  {
    id: 'mten', track: 'math', title: 'The “sum to 10” twins', tag: '43 × 47 without blinking',
    steps: [
      'Check: both numbers start with the same digit, and the last digits add to 10.',
      'First digit × (first digit + 1) gives the front of the answer.',
      'Multiply the last digits for the back (always two digits: 1 × 9 = 09).',
    ],
    example: { q: '42 × 48', w: ['4 × 5 = 20', '2 × 8 = 16'], a: '2016' },
    drill: 'sum10', book: { b: 'smm', p: 31, to: 32 },
  },
  {
    id: 'madd', track: 'math', title: 'Add left to right', tag: 'How calculators-in-humans add',
    steps: [
      'School taught you right to left. Your head works better left to right — you say the answer as you build it.',
      'Add the hundreds, then the tens, then the units, keeping a running total.',
      'Break the second number into pieces: 467 + 389 = 467 + 300 + 80 + 9.',
    ],
    example: { q: '467 + 389', w: ['467 + 300 = 767', '767 + 80 = 847', '847 + 9 = 856'], a: '856' },
    drill: 'add', book: { b: 'smm', p: 37, to: 47 },
  },
  {
    id: 'msub', track: 'math', title: 'Subtract by overshooting', tag: 'Turn ugly subtraction into easy addition',
    steps: [
      'Round the number you are taking away UP to something easy (587 → 600).',
      'Subtract the easy number.',
      'Add back what you over-took (600 − 587 = 13).',
      'For “1000 minus”: take each digit from 9, the last from 10. 1000 − 467 → 5, 3, 3 → 533.',
    ],
    example: { q: '1241 − 587', w: ['1241 − 600 = 641', 'You took 13 too many', '641 + 13 = 654'], a: '654' },
    drill: 'sub', book: { b: 'smm', p: 47, to: 54 },
  },
  {
    id: 'mtip', track: 'math', title: 'Tips, discounts & splits', tag: 'The everyday one',
    steps: [
      '10%: move the decimal one place left. ₹640 → 64.',
      '5% is half of 10%. 20% is double. 15% = 10% + 5%.',
      'x% of y = y% of x. 8% of 50 = 50% of 8 = 4.',
      'A discount of 30% means you pay 70% — work out 70% directly.',
      'Splits: round to a friendly number, divide, then fix the leftover.',
    ],
    example: { q: '15% tip on ₹840', w: ['10% = 84', '5% = 42', '84 + 42'], a: '126' },
    drill: 'life', book: { b: 'smm', p: 34, to: 34 }, book2: { b: 'smm', p: 148, to: 150 },
  },
  {
    id: 'm21', track: 'math', title: 'Big × small, left to right', tag: '2-by-1 and 3-by-1 multiplication',
    steps: [
      'Split the big number into hundreds, tens and units.',
      'Multiply the biggest piece first and keep a running total.',
      '78 × 6 = 70×6 + 8×6 = 420 + 48 = 468.',
    ],
    example: { q: '347 × 6', w: ['300 × 6 = 1800', '40 × 6 = 240 → 2040', '7 × 6 = 42 → 2082'], a: '2082' },
    drill: 'mul21', book: { b: 'smm', p: 55, to: 69 },
  },
  {
    id: 'msq', track: 'math', title: 'Square any 2-digit number', tag: 'The signature move',
    steps: [
      'Go up and down by the same amount to hit a round number. 47: up 3 to 50, down 3 to 44.',
      'Multiply those two: 50 × 44 = 2200.',
      'Add the square of the amount you moved: 3² = 9.',
    ],
    example: { q: '47²', w: ['47 + 3 = 50, 47 − 3 = 44', '50 × 44 = 2200', '+ 3² = 9'], a: '2209' },
    flex: 'Pick the direction that lands on a multiple of 10. 82²: down 2 to 80, up 2 to 84 → 6720 + 4 = 6724.',
    drill: 'sq2', book: { b: 'smm', p: 70, to: 76 },
  },
  {
    id: 'm22', track: 'math', title: '2-digit × 2-digit', tag: 'Add, subtract or factor',
    steps: [
      'Addition method: split one number. 46 × 42 = 46×40 + 46×2 = 1840 + 92 = 1932.',
      'Subtraction method: if a number ends in 8 or 9, round up. 38 × 79 = 38×80 − 38 = 3040 − 38 = 3002.',
      'Factoring method: break one number into small factors. 46 × 42 = 46 × 6 × 7 = 276 × 7 = 1932.',
      'Pick whichever feels easiest — that choice is the real skill.',
    ],
    example: { q: '53 × 29', w: ['Round 29 up to 30', '53 × 30 = 1590', '1590 − 53'], a: '1537' },
    drill: 'mul22', book: { b: 'smm', p: 79, to: 95 },
  },
  {
    id: 'mclose', track: 'math', title: 'Numbers close together', tag: 'Near-100 and near-round',
    steps: [
      'Near 100: 96 × 97. How far below 100? 4 and 3.',
      'Take one distance off the other number: 96 − 3 = 93 (or 97 − 4). That is the front.',
      'Multiply the distances: 4 × 3 = 12. That is the back → 9312.',
      'Near any round number: 22 × 23 = 20 × 25 + 2 × 3 = 500 + 6 = 506.',
    ],
    example: { q: '94 × 98', w: ['Distances 6 and 2', '94 − 2 = 92', '6 × 2 = 12'], a: '9212' },
    drill: 'close', book: { b: 'smm', p: 32, to: 32 }, book2: { b: 'smm', p: 189, to: 200 },
  },
  {
    id: 'mdiv', track: 'math', title: 'Divide left to right', tag: 'Short division in your head',
    steps: [
      'Ask how many times the divisor fits into the front of the number, then carry the rest along.',
      '1736 ÷ 7: 17 → 2 rem 3 · 33 → 4 rem 5 · 56 → 8 → 248.',
      'Dividing by 5? Double it, then divide by 10. 435 ÷ 5 = 870 ÷ 10 = 87.',
    ],
    example: { q: '2952 ÷ 8', w: ['29 → 3, rem 5', '55 → 6, rem 7', '72 → 9'], a: '369' },
    drill: 'div1', book: { b: 'smm', p: 107, to: 113 },
  },
  {
    id: 'mdivis', track: 'math', title: 'Divisibility at a glance', tag: 'Is it divisible? Know in a second',
    steps: [
      '2: last digit even. 5: ends in 0 or 5. 10: ends in 0.',
      '3: digit sum divisible by 3. 9: digit sum divisible by 9.',
      '4: last two digits divisible by 4. 8: last three divisible by 8.',
      '6: passes both 2 and 3.',
      '11: alternate + and − on the digits; if the result is 0 or a multiple of 11, it divides.',
    ],
    example: { q: 'Is 5,841 divisible by 9?', w: ['5 + 8 + 4 + 1 = 18', '18 is a multiple of 9'], a: 'yes' },
    drill: 'divis', book: { b: 'smm', p: 124, to: 127 },
  },
  {
    id: 'mest', track: 'math', title: 'Guesstimation', tag: 'Close enough, fast',
    steps: [
      'Round both: the big number to two figures, the small one to one figure. 687 × 42 → 690 × 40.',
      'Multiply without the zeros, then put them back: 69 × 4 = 276 → 27,600.',
      'Now fix it. You dropped 2 from the 42, so add back 2 × 690, about 1,400 → 29,000.',
      'Within 5% counts as correct here. The fix is what gets you there.',
    ],
    example: { q: '≈ 687 × 42', w: ['690 × 40 = 27,600', '42 is 2 more than 40: add 2 × 690 ≈ 1,400'], a: '≈ 29,000 (exact: 28,854)' },
    drill: 'est', book: { b: 'smm', p: 134, to: 156 },
  },
  {
    id: 'mdow', track: 'math', title: 'The day of any date', tag: 'Ultimate genius move',
    steps: [
      'Days are numbers: Mon 1, Tue 2, Wed 3, Thu 4, Fri 5, Sat 6, Sun 0.',
      'Month codes: Jan 6, Feb 2, Mar 2, Apr 5, May 0, Jun 3, Jul 5, Aug 1, Sep 4, Oct 6, Nov 2, Dec 4. In a leap year Jan is 5 and Feb is 1.',
      'Year code for 20YY: YY + (YY ÷ 4, drop the remainder), then take away 7s. 2026 → 26 + 6 = 32 → 4.',
      'For the 1900s add 1 to the year code.',
      'Add month code + date + year code, take away 7s. What is left is the day.',
    ],
    example: { q: '17 Dec 2026', w: ['Dec = 4', 'Date = 17', 'Year 2026 = 4', '4 + 17 + 4 = 25 → 25 − 21 = 4'], a: 'Thursday' },
    flex: 'Memory hooks: W-I-N-T-E-R has 6 letters (Jan 6), May-0, A-P-R-I-L has 5 (Apr 5).',
    drill: 'dow', book: { b: 'smm', p: 240, to: 247 },
  },
  {
    id: 'm1089', track: 'math', title: 'Magic 1089', tag: 'A trick to perform, not drill',
    steps: [
      'Ask a friend to secretly write a 3-digit number with the first and last digits differing by 2 or more. Say 852.',
      'Reverse it and subtract the smaller from the bigger: 852 − 258 = 594.',
      'Reverse that and add: 594 + 495 = 1089.',
      'It is always 1089. Write 1089 on paper beforehand, fold it, and reveal it.',
    ],
    example: { q: 'Start with 731', w: ['731 − 137 = 594', '594 + 495'], a: '1089' },
    drill: null, book: { b: 'smm', p: 226, to: 228 },
  },

  // ───────── MEMORY ─────────
  {
    id: 'r1', track: 'mem', title: 'Why memory is trainable', tag: 'The Baker / baker trick',
    steps: [
      'Tell two people a man is a baker, and tell two others his surname is Baker. The “baker” group remembers far more often.',
      'Why? “baker” comes with smells, flour, a white hat — lots of hooks. “Baker” the name is an empty sound.',
      'All memory techniques do one thing: turn empty information into vivid, meaningful pictures. This is called elaborative encoding.',
      'Rule of thumb: make it big, weird, funny, moving and multi-sensory.',
    ],
    example: { q: 'Remember “Reykjavik”', w: ['Picture a RAKE stuck in a VIKING’s helmet', 'Rake-ya-vik'], a: 'image beats repetition' },
    drill: 'words', drillN: 6, book: { b: 'mwe', p: 43, to: 44 }, book2: { b: 'mwe', p: 77, to: 78 },
  },
  {
    id: 'r2', track: 'mem', title: 'The story chain', tag: 'Link images into a crazy story',
    steps: [
      'Turn each item into an image.',
      'Make image 1 do something to image 2, image 2 to image 3, and so on.',
      'Example list: elephant, umbrella, toast. An elephant opens an umbrella that rains toast.',
      'The crazier the action, the stickier it is.',
    ],
    example: { q: 'milk, keys, lamp, shoe', w: ['A carton of milk spills over your keys', 'The keys start a lamp like a car', 'The lamp kicks a shoe across the room'], a: '4 items locked in' },
    drill: 'words', drillN: 8, book: { b: 'mwe', p: 91, to: 100 },
  },
  {
    id: 'r3', track: 'mem', title: 'The memory palace', tag: 'The technique champions use',
    steps: [
      'Pick a place you know cold — your home. Choose a fixed route through it.',
      'Mark 10 spots along the route (door, shoe rack, sofa, TV…). These are your loci.',
      'To memorise a list, put one vivid image at each spot and make it interact with the spot.',
      'To recall, walk the route in your head and “see” what is at each spot.',
      'Next you type in ten spots from your own home. Every palace drill uses them.',
    ],
    example: { q: 'Palace: door, sofa, fridge', w: ['A giant banana is wedged in the door', 'A goat is sleeping on your sofa', 'Your fridge is full of glitter'], a: 'banana, goat, glitter' },
    drill: 'palace', book: { b: 'mwe', p: 77, to: 90 },
  },
  {
    id: 'r4', track: 'mem', title: 'Names and faces', tag: 'Never forget a name again',
    steps: [
      'Say it back: “Nice to meet you, Rohan.”',
      'Turn the name into an image: Rohan → ROWING. Priya → a PIER. Karan → a CRANE.',
      'Pick one stand-out feature on the face — eyebrows, glasses, beard.',
      'Glue the image to the feature: Rohan rowing a boat across his thick eyebrows.',
    ],
    example: { q: 'Meet “Tanvi”, round glasses', w: ['Tanvi → TAN VAN', 'A tan van drives through her round glasses'], a: 'Tanvi' },
    drill: 'names', book: { b: 'mwe', p: 43, to: 45 },
  },
  {
    id: 'r5', track: 'mem', title: 'The Major System', tag: 'Turn numbers into words',
    steps: [
      'Each digit is a consonant sound: 0 s/z · 1 t/d · 2 n · 3 m · 4 r · 5 l · 6 j/sh/ch · 7 k/g · 8 f/v · 9 p/b.',
      'Hooks: 1 has one down-stroke (t), n has 2 legs, m has 3, R is the last sound of “four”, L is Roman 50, 7 looks like a k, 8 looks like a looped f, 9 flipped is p.',
      'Vowels and w, h, y are free fillers. 32 = M-N → MOON. 86 = F-SH → FISH.',
      'Next you practise the ten sounds. After that you learn the 100 peg words (00–99) ten at a time, and the ones you miss come back sooner.',
    ],
    example: { q: '41 · 27 · 95', w: ['41 = R-T → RAT', '27 = N-K → NECK', '95 = B-L → BELL'], a: 'a rat with a bell round its neck' },
    drill: 'major', book: { b: 'mwe', p: 135, to: 136 }, book2: { b: 'smm', p: 177, to: 188 },
  },
  {
    id: 'r6', track: 'mem', title: 'Memorise long numbers', tag: 'Phone numbers, PINs, pi',
    steps: [
      'Chop the number into pairs: 9820417356 → 98 20 41 73 56.',
      'Turn each pair into its peg word: beef, nose, rat, comb, leech.',
      'Put each image at a spot in your memory palace — or chain them into a story.',
      'Recall by walking the route and decoding each word back into digits.',
    ],
    example: { q: '4 7 1 2 9 0', w: ['47 = ROCK, 12 = TIN, 90 = BUS', 'A rock smashes a tin can on a bus'], a: '471290' },
    drill: 'numbers', book: { b: 'mwe', p: 135, to: 137 }, book2: { b: 'smm', p: 184, to: 188 },
  },
  {
    id: 'r7', track: 'mem', title: 'A picture for every card', tag: 'The deck-of-cards party trick',
    steps: [
      'Every card gets one fixed picture. The suit gives the first letter: Spades S, Hearts H, Diamonds D, Clubs C.',
      'The value gives the second sound, using the number sounds you know. 5♥ = H-L → HILL, 7♣ = C-K → COOK. Ten counts as 0.',
      'Jacks, queens and kings are people starting with the suit letter: K♥ HULK, Q♣ CLEOPATRA, J♦ DWARF.',
      'You learn one suit at a time. Then place the pictures along your palace, or chain them.',
      'Champions go further with PAO: a person, an action and an object for every card, so three cards make one image.',
    ],
    example: { q: '3♠  9♦  K♥', w: ['3♠ = S-M → SUMO', '9♦ = D-P → DIP', 'K♥ = HULK'], a: 'A sumo dips the Hulk into salsa' },
    drill: 'cards', book: { b: 'mwe', p: 136, to: 138 },
  },
  {
    id: 'r8', track: 'mem', title: 'Breaking the OK plateau', tag: 'How to keep getting better',
    steps: [
      'Most skills stop improving once they feel automatic — the “OK plateau”. You get good enough and coast.',
      'To keep improving: practise slightly faster or harder than is comfortable, so you fail sometimes.',
      'Get instant feedback and study your mistakes — which items did you drop, and why?',
      'This app does it for you: maths and memory drills both get harder once you are accurate and quick, and ease off when you struggle.',
    ],
    example: { q: 'Typing / cards / sums', w: ['Push past your speed', 'Notice the errors', 'Fix that weak spot'], a: 'deliberate practice' },
    drill: null, book: { b: 'mwe', p: 141, to: 146 },
  },
];

const COURSE = (() => { // interleave math & memory
  const m = LESSONS.filter(l => l.track === 'math'), r = LESSONS.filter(l => l.track === 'mem');
  const out = []; const n = Math.max(m.length, r.length);
  for (let i = 0; i < n; i++) { if (m[i]) out.push(m[i].id); if (r[i]) out.push(r[i].id); }
  return out;
})();

/* Major System peg words 00–99 */
const PEGS = ['sauce','suit','sun','sumo','sore','sail','sash','sock','sofa','soap',
  'toes','tot','tin','tomb','tire','towel','dish','tack','dove','tub',
  'nose','net','nun','name','Nero','nail','notch','neck','knife','knob',
  'mouse','mat','moon','mummy','mower','mule','match','mug','movie','mop',
  'rose','rat','rain','ram','rower','roll','roach','rock','roof','rope',
  'lace','light','lion','lime','lure','lily','leech','log','lava','lip',
  'cheese','sheet','chain','jam','jar','jail','judge','chalk','chef','ship',
  'case','cat','coin','comb','car','coal','cage','cake','cave','cape',
  'face','foot','phone','foam','fire','file','fish','fog','fife','fob',
  'bus','bat','bun','bomb','bear','bell','beach','book','beef','baby'];
const DIGIT_SOUNDS = ['s / z','t / d','n','m','r','l','j / sh / ch','k / g','f / v','p / b'];

/* Card words: suit sound + value sound (A=1 … 10=0). Court cards are people: kings powerful men, queens women, jacks small or cheeky. */
const CARD_WORDS = {
  S: { A:'suit', 2:'sun', 3:'sumo', 4:'sore', 5:'sail', 6:'sash', 7:'sock', 8:'sofa', 9:'soap', 10:'seas', J:'scout', Q:'siren', K:'sultan' },
  H: { A:'hat', 2:'hen', 3:'ham', 4:'hare', 5:'hill', 6:'hash', 7:'hook', 8:'hoof', 9:'hoop', 10:'hose', J:'hobbit', Q:'heiress', K:'hulk' },
  D: { A:'dot', 2:'dune', 3:'dome', 4:'door', 5:'doll', 6:'dish', 7:'duck', 8:'dove', 9:'dip', 10:'dice', J:'dwarf', Q:'diva', K:'dracula' },
  C: { A:'cat', 2:'can', 3:'cam', 4:'car', 5:'coal', 6:'cash', 7:'cook', 8:'cafe', 9:'cap', 10:'case', J:'clown', Q:'cleopatra', K:'cowboy' },
};

const WORDS = ('apple anchor ant arrow axe baby balloon banana barrel basket bat bathtub beard bed bee bell bicycle'
 + ' bird blanket boat bomb bone book boot bottle bow bowl box bracelet bread brick bridge broom brush bucket bull'
 + ' butter butterfly button cactus cake camel camera candle cannon car carpet carrot castle cat chain chair cheese'
 + ' cherry chicken chimney cigar clock cloud clown coat coconut coffee coin comb compass cow crab crown cup curtain'
 + ' diamond dice dinosaur dog doll dolphin donkey door dragon drum duck eagle egg elephant envelope eye feather'
 + ' fence fire fish flag flute football fork fountain fox frog garlic ghost giraffe glasses glove goat gold grapes'
 + ' guitar hammer hat helicopter helmet honey horse hose iceberg igloo jacket jar jelly kangaroo kettle key kite'
 + ' knife ladder lamp lemon lighthouse lion lipstick lizard lobster lock magnet mango map mask match mattress'
 + ' microphone mirror monkey moon mop motorbike mouse mushroom nail necklace needle nest octopus onion orange owl'
 + ' paint panda pancake parachute parrot peacock pear pen penguin piano pickle pig pillow pineapple pirate pizza'
 + ' plane plate popcorn pot potato pumpkin rabbit radio rainbow rat ring robot rocket rope rose ruler sandwich'
 + ' saxophone scissors shark sheep shell ship shoe skateboard skull snake snowman sock sofa spider spoon squirrel'
 + ' stamp star statue strawberry submarine suitcase sun swan sword table taco teapot telephone tent tiger toaster'
 + ' toilet tomato toothbrush torch tractor train trampoline tree trophy trumpet turtle umbrella unicorn vase violin'
 + ' volcano waffle wallet watch watermelon whale wheel whistle window wizard wolf zebra').split(' ');

const FIRST_NAMES = ['Aarav','Rohan','Kabir','Vihaan','Arjun','Ishaan','Dev','Karan','Nikhil','Rahul','Zayn','Omar',
  'Yusuf','Imran','Sameer','Aditya','Kunal','Neil','Ravi','Siddharth','Liam','Noah','Lucas','Leo','Oscar','Felix',
  'Priya','Ananya','Diya','Isha','Meera','Tanvi','Kavya','Riya','Sana','Zara','Aisha','Nisha','Pooja','Neha',
  'Anika','Mira','Emma','Chloe','Sofia','Hannah','Freya','Ruby','Maya','Lara','Ines','Elena'];
const JOBS = ['dentist','pilot','chef','DJ','architect','lawyer','barista','surgeon','banker','photographer','teacher',
  'tattoo artist','engineer','florist','journalist','personal trainer','vet','fashion designer','accountant','actor',
  'baker','shipping broker','perfumer','game designer','marine biologist','stand-up comic'];

/* ───────────── 3-month course: extra lessons ───────────── */
LESSONS.push(
  {
    id: 'mleap', track: 'math', title: 'Leapfrog addition', tag: 'Add 10 numbers in one second',
    steps: [
      'Ask a friend for any two starting numbers. Each next number is the sum of the two before it (like 3, 7, 10, 17, 27…).',
      'Let them write ten numbers in total.',
      'The sum of all ten is always 11 × the 7th number. Spot the 7th, multiply by 11 (you already know that trick) and say it before they reach for a calculator.',
    ],
    example: { q: '2, 5, 7, 12, 19, 31, 50, 81, 131, 212', w: ['7th number = 50', '50 × 11 = 550'], a: '550' },
    drill: 'leap', book: { b: 'smm', p: 229, to: 231 },
  },
  {
    id: 'mmiss', track: 'math', title: 'The missing digit', tag: 'A mind-reading trick',
    steps: [
      'Have a friend write a big number, scramble its digits into another number, and subtract the smaller from the larger.',
      'The answer is always a multiple of 9, so its digits add up to a multiple of 9.',
      'They circle one digit (not a 0) and read out the rest to you.',
      'Add what they read out. The missing digit is whatever takes the total up to the next multiple of 9. If it is already a multiple of 9, the missing digit is 9.',
    ],
    example: { q: 'They read 4, 1, 7, 2', w: ['4 + 1 + 7 + 2 = 14', 'Next multiple of 9 is 18', '18 − 14'], a: '4' },
    drill: 'miss', book: { b: 'smm', p: 228, to: 229 },
  },
  {
    id: 'mr70', track: 'math', title: 'Money doubling: the Rule of 70', tag: 'Interest in your head',
    steps: [
      'Money at r% a year doubles in roughly 70 ÷ r years.',
      '7% → 10 years. 10% → 7 years. 5% → 14 years.',
      'Works for anything growing: prices at 6% inflation double in about 12 years.',
      'Flip it: to double in 5 years you need about 70 ÷ 5 = 14% a year.',
    ],
    example: { q: 'Doubling at 3.5%?', w: ['70 ÷ 3.5', '= 700 ÷ 35'], a: '20 years' },
    drill: 'r70', book: { b: 'smm', p: 151, to: 153 },
  },
  {
    id: 'mfrac', track: 'math', title: 'Fractions to decimals', tag: 'Know 3/8 = 0.375 cold',
    steps: [
      'Eighths: 1/8 = 0.125, so 3/8 = 0.375, 5/8 = 0.625, 7/8 = 0.875.',
      'Ninths repeat their digit: 4/9 = 0.444…, 7/9 = 0.777…',
      'Elevenths: 9 × the top, repeating: 3/11 = 0.2727… (3 × 9 = 27).',
      'Sevenths all use 142857: 1/7 = 0.142857, 2/7 = 0.285714, 3/7 = 0.428571 — start at a different spot in the loop.',
      'Answer to 3 decimal places.',
    ],
    example: { q: '5/7', w: ['5/7 ≈ 0.71', 'Start the 142857 loop at 7'], a: '0.714' },
    drill: 'frac', book: { b: 'smm', p: 119, to: 124 },
  },
  {
    id: 'mdiv2', track: 'math', title: 'Dividing by 2-digit numbers', tag: '1,593 ÷ 27',
    steps: [
      'Estimate first: how many times does the divisor go into the front part?',
      'Take that chunk away, then deal with what is left.',
      '1593 ÷ 27: 27 × 50 = 1350, leaves 243. 27 × 9 = 243. Total 59.',
      'If the divisor is even, halve both first: 1,428 ÷ 28 = 714 ÷ 14 = 51.',
    ],
    example: { q: '2,072 ÷ 37', w: ['37 × 50 = 1850, leaves 222', '37 × 6 = 222', '50 + 6'], a: '56' },
    drill: 'div2', book: { b: 'smm', p: 113, to: 119 },
  },
  {
    id: 'msqrt', track: 'math', title: 'Square roots: divide & average', tag: '√19 ≈ 4.36',
    steps: [
      'Find the nearest perfect square below: for 19 that is 16, so the root is 4-point-something.',
      'Divide the number by that root: 19 ÷ 4 = 4.75.',
      'Average the two: (4 + 4.75) ÷ 2 ≈ 4.375. That is your estimate.',
      'Within 0.05 counts as correct here.',
    ],
    example: { q: '√40', w: ['6² = 36, so 6.something', '40 ÷ 6 ≈ 6.67', 'Average of 6 and 6.67'], a: '≈ 6.33' },
    drill: 'sqrt', book: { b: 'smm', p: 143, to: 147 },
  },
  {
    id: 'msq3', track: 'math', title: 'Squaring 3-digit numbers', tag: 'Same trick, bigger numbers',
    steps: [
      'Same up/down move, but go to the nearest hundred.',
      '108²: down 8 to 100, up 8 to 116. 100 × 116 = 11,600. Add 8² = 64 → 11,664.',
      '412²: down 12 to 400, up 12 to 424. 400 × 424 = 169,600. Add 12² = 144 → 169,744.',
      'Learn the squares up to 25² so the last step is instant.',
    ],
    example: { q: '207²', w: ['200 × 214 = 42,800', '7² = 49'], a: '42,849' },
    drill: 'sq3', book: { b: 'smm', p: 97, to: 102 },
  },
  {
    id: 'mcube', track: 'math', title: 'Instant cube roots', tag: 'The finale trick',
    steps: [
      'A friend cubes any number from 10 to 99 on a calculator and tells you the result. You name the number.',
      'Memorise the cubes 1–9: 1, 8, 27, 64, 125, 216, 343, 512, 729.',
      'Last digit: each cube ends in a different digit. 1→1, 4→4, 5→5, 6→6, 9→9, 0→0 match; 2↔8 and 3↔7 swap.',
      'First digit: drop the last three digits and see which cubes the rest sits between. 300,763 → 300 is between 216 (6³) and 343 (7³) → 6.',
      'So ∛300,763: first digit 6, ends in 3 → 7. Answer 67.',
    ],
    example: { q: '∛ 148,877', w: ['148 is between 125 (5³) and 216', 'Ends in 7 → 3'], a: '53' },
    drill: 'cube', book: { b: 'smm', p: 235, to: 237 },
  },

  {
    id: 'r5b', track: 'mem', title: 'Pegs at full speed', tag: 'From knowing them to seeing them',
    steps: [
      'By now you have most of the pegs. Knowing one after five seconds is too slow to use, so now you chase speed.',
      'Say the image, not the word — see the lion, smell the cheese.',
      'Goal: any two-digit number turns into a picture in under a second.',
      'If a standard word does not stick, use your own word with the same sounds. Any valid word counts in the drill.',
    ],
    example: { q: '58 · 76 · 92', w: ['58 = L-V → LAVA', '76 = K-J → CAGE', '92 = B-N → BUN'], a: 'lava pours over a cage full of buns' },
    drill: 'major', book: { b: 'mwe', p: 135, to: 137 },
  },
  {
    id: 'r9', track: 'mem', title: 'Chunking', tag: 'How experts see more',
    steps: [
      'Your short-term memory holds about 4–7 things. Experts do not have bigger memories — they pack more into each thing.',
      'Chess masters see a board as a few familiar patterns, not 25 separate pieces.',
      'You do it already: 1-9-4-7 is hard, “1947” (Independence) is one chunk.',
      'Practise: look for meaning in numbers — years, prices, cricket scores, times on a clock.',
    ],
    example: { q: '2 0 0 7 1 9 8 3 1 9 4 7', w: ['2007 — first iPhone', '1983 — World Cup win', '1947 — Independence'], a: '12 digits = 3 chunks' },
    drill: 'numbers', book: { b: 'mwe', p: 55, to: 60 },
  },
  {
    id: 'r13', track: 'mem', title: 'Dates and history', tag: 'Become the person who knows when',
    steps: [
      'A year is just a 4-digit number. Drop the obvious century and you only need the last two digits.',
      'Turn those into the peg word and make it interact with the event.',
      'Moon landing, 1969: 69 = SHIP → a ship parked on the Moon.',
      'For a different century, add a marker: anything 1800s is in black-and-white.',
    ],
    example: { q: 'Berlin Wall falls — 1989', w: ['89 = F-B → FOB (a key fob)', 'Smash the wall with a giant key fob'], a: '1989' },
    drill: 'dates', book: { b: 'mwe', p: 135, to: 137 },
  },
  {
    id: 'r11', track: 'mem', title: 'Words & vocabulary', tag: 'Learn hard words in one go',
    steps: [
      'Find an ordinary word that sounds like part of the new one. “Lethargic” → LETHAL + GARLIC.',
      'Make a picture of the keyword acting out the meaning: someone so sleepy and sluggish after lethal garlic they cannot move.',
      'Done once properly, this beats writing a word out ten times.',
      'The drill brings each word back days later, just before you would lose it.',
    ],
    example: { q: '“Frugal” = careful with money', w: ['FRU-GAL → a FRUIT GAL', 'A girl on a fruit stall cuts one grape into four portions'], a: 'frugal = thrifty' },
    drill: 'vocab', book: { b: 'mwe', p: 77, to: 78 },
  },
  {
    id: 'r12', track: 'mem', title: 'Bigger palaces', tag: 'From 10 spots to 30',
    steps: [
      'One palace is not enough for a deck of cards or long numbers. Add more spots: the building stairwell, your street, your college.',
      'Keep spots distinct — two similar doors get mixed up.',
      'You can reuse a palace. Old images fade in a day or two; if they are still there, use another palace.',
      'Next you stretch your route to 26 spots. That is enough for a full deck at two cards a spot.',
    ],
    example: { q: 'Spots 11–15', w: ['Lift button', 'Building gate', 'Watchman’s chair', 'Paan shop', 'Bus stop'], a: 'a 15-spot route' },
    drill: 'palace', book: { b: 'mwe', p: 90, to: 100 },
  },
  {
    id: 'r15', track: 'mem', title: 'Beating the forgetting curve', tag: 'Spaced repetition',
    steps: [
      'Hermann Ebbinghaus showed in the 1880s that we forget most new things within days — unless we review.',
      'Each review, just before you would forget, makes the memory last longer: 1 day, then 3, then a week, then a month.',
      'Mind Gym already does this — every day’s review drill is the trick you are closest to forgetting.',
      'Use the same rule for anything: vocab, formulas, names from last week’s party.',
    ],
    example: { q: 'Review schedule', w: ['Day 1 learn', 'Day 2 review', 'Day 5 review', 'Day 12 review', 'Day 30 review'], a: 'locked in for good' },
    drill: 'vocab', book: { b: 'mwe', p: 21, to: 25 },
  },
  {
    id: 'r16', track: 'mem', title: 'Memorising pi', tag: 'The classic flex',
    steps: [
      'π = 3.14159 26535 89793 23846 26433 83279 50288 …',
      'Chop the decimals into pairs and use your pegs: 14 TIRE, 15 TOWEL, 92 BUN, 65 JAIL, 35 MULE …',
      'Place the images along your palace and walk it.',
      'The drill adds more digits every time you get them all.',
    ],
    example: { q: '3.14 15 92 65', w: ['A TIRE wrapped in a TOWEL', 'eating a BUN in JAIL'], a: '3.14159265' },
    drill: 'pi', book: { b: 'mwe', p: 194, to: 196 },
  },
  {
    id: 'r14', track: 'mem', title: 'Towards a full deck', tag: 'The ultimate party trick',
    steps: [
      'Memory athletes memorise a shuffled deck in under 30 seconds. Your goal: the whole deck in under 10 minutes.',
      'Use a palace with 26+ spots and put 2 cards per spot (two images meeting).',
      'Speed comes from instant card → image. Drill the card words until you never pause.',
      'The Cards drill grows every time you ace it. Keep pushing.',
    ],
    example: { q: '7♣ 4♥ at the front door', w: ['7♣ = COOK, 4♥ = HARE', 'A cook chases a hare out of the door'], a: '2 cards, 1 spot' },
    drill: 'cards', book: { b: 'mwe', p: 196, to: 212 },
  },
);
LESSONS.find(l => l.id === 'r5').drill = 'sounds';

/* Order in which the 90-day course introduces lessons */
const COURSE_ORDER = ['m11', 'r1', 'msq5', 'r2', 'mten', 'madd', 'r3', 'msub', 'mtip', 'r4', 'm21', 'mleap',
  'r5', 'msq', 'm22', 'r5b', 'mclose', 'r9', 'mdiv', 'mdivis', 'r6', 'mmiss', 'mest', 'r8', 'mr70', 'r13',
  'mdow', 'r11', 'm1089', 'mfrac', 'r12', 'mdiv2', 'r7', 'msqrt', 'r15', 'msq3', 'r16', 'mcube', 'r14'];
const COURSE_DAYS = 90;

/* Reading plan: odd days Secrets of Mental Math, even days Moonwalking with Einstein */
const READING = (() => {
  const smmSegs = [[27, 156], [177, 188], [225, 247]], mweSegs = [[10, 223]];
  const split = (segs, n) => {
    const pages = []; segs.forEach(([a, b]) => { for (let p = a; p <= b; p++) pages.push(p); });
    return Array.from({ length: n }, (_, k) => { const s = Math.floor(k * pages.length / n), e = Math.floor((k + 1) * pages.length / n) - 1; return [pages[s], pages[e]]; });
  };
  const s = split(smmSegs, 43), m = split(mweSegs, 42), plan = {};
  for (let i = 0; i < 4; i++) s[34 + i] = [177 + i * 3, 179 + i * 3]; // chapter 7 over four days, then straight to chapter 9: no day runs across the gap
  s[33][1] = 156; s[38][0] = 225;
  for (let d = 1; d <= 85; d++) plan[d] = d % 2 ? { b: 'smm', p: s[(d - 1) / 2][0], to: s[(d - 1) / 2][1] } : { b: 'mwe', p: m[d / 2 - 1][0], to: m[d / 2 - 1][1] };
  [[157, 160], [161, 164], [165, 168], [169, 172], [173, 176]].forEach(([p, to], i) => plan[86 + i] = { b: 'smm', p, to }); // chapter 6 fills the last five days
  return plan;
})();

const PI = '1415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679';

const EVENTS = [
  ['Indian Independence', 1947], ['First Moon landing', 1969], ['Berlin Wall falls', 1989], ['First iPhone released', 2007],
  ['Titanic sinks', 1912], ['World War II ends', 1945], ['World War I begins', 1914], ['French Revolution begins', 1789],
  ['US Declaration of Independence', 1776], ['Columbus reaches the Americas', 1492], ['Magna Carta signed', 1215],
  ['Battle of Hastings', 1066], ['Wright brothers’ first flight', 1903], ['Euro notes and coins arrive', 2002], ['Sputnik launched', 1957],
  ['Gandhi’s Salt March', 1930], ['Soviet Union dissolves', 1991], ['Google founded', 1998], ['Facebook launched', 2004],
  ['Apple founded', 1976], ['Microsoft founded', 1975], ['Lehman Brothers collapses', 2008], ['First football World Cup', 1930],
  ['India wins its first Cricket World Cup', 1983], ['India wins the 2nd Cricket World Cup', 2011], ['Irish Free State founded', 1922],
  ['Chernobyl disaster', 1986], ['Einstein’s special relativity', 1905], ['Darwin publishes On the Origin of Species', 1859],
  ['Newton publishes the Principia', 1687], ['Shakespeare born', 1564], ['Great Fire of London', 1666], ['American Civil War ends', 1865],
  ['Penicillin discovered', 1928], ['Structure of DNA described', 1953], ['First summit of Everest', 1953], ['Nelson Mandela freed', 1990],
  ['Brexit referendum', 2016], ['Burj Khalifa opens', 2010], ['Eiffel Tower completed', 1889], ['Statue of Liberty dedicated', 1886],
  ['Suez Canal opens', 1869], ['First modern Olympics', 1896], ['Telephone patented by Bell', 1876], ['Bitcoin’s first block mined', 2009],
  ['COVID-19 declared a pandemic', 2020], ['Wall Street Crash', 1929], ['Bombay renamed Mumbai', 1995], ['Mandela becomes president', 1994],
];

const VOCAB = [
  ['meticulous', 'extremely careful about small details'], ['pragmatic', 'dealing with things in a practical, realistic way'],
  ['ambiguous', 'open to more than one meaning'], ['candid', 'honest and direct'], ['lucid', 'clear and easy to understand'],
  ['tenacious', 'refusing to give up'], ['frugal', 'careful not to waste money'], ['prolific', 'producing a lot of work'],
  ['eloquent', 'speaking or writing fluently and persuasively'], ['ephemeral', 'lasting a very short time'],
  ['mitigate', 'to make something less severe'], ['exacerbate', 'to make a problem worse'], ['alleviate', 'to ease pain or difficulty'],
  ['scrutinise', 'to examine very closely'], ['corroborate', 'to confirm with extra evidence'], ['refute', 'to prove a claim wrong'],
  ['deter', 'to discourage someone from acting'], ['foster', 'to encourage something to develop'], ['undermine', 'to weaken gradually, often secretly'],
  ['bolster', 'to support or strengthen'], ['curtail', 'to cut short or reduce'], ['augment', 'to make bigger by adding to'],
  ['plausible', 'seeming reasonable or likely'], ['viable', 'able to work successfully'], ['robust', 'strong and hard to break'],
  ['volatile', 'liable to change suddenly and sharply'], ['stagnant', 'not moving or developing'], ['lucrative', 'making a lot of money'],
  ['prudent', 'acting with care for the future'], ['arbitrary', 'based on chance or whim, not reason'], ['coherent', 'logical and consistent'],
  ['concise', 'brief but complete'], ['verbose', 'using more words than needed'], ['redundant', 'no longer needed; unnecessary repetition'],
  ['obsolete', 'out of date, no longer used'], ['contentious', 'likely to cause an argument'], ['consensus', 'general agreement'],
  ['discrepancy', 'a difference between things that should match'], ['anomaly', 'something that breaks the normal pattern'],
  ['paradox', 'a statement that seems to contradict itself but may be true'], ['dichotomy', 'a split into two opposite parts'],
  ['empirical', 'based on observation or experiment'], ['anecdotal', 'based on personal stories, not research'],
  ['inherent', 'existing as a natural, permanent part'], ['implicit', 'suggested but not stated directly'], ['explicit', 'stated clearly and in detail'],
  ['tacit', 'understood without being said'], ['covert', 'secret, hidden'], ['benevolent', 'kind and well-meaning'],
  ['altruistic', 'caring about others more than yourself'], ['apathetic', 'showing no interest or enthusiasm'],
  ['ambivalent', 'having mixed feelings'], ['diligent', 'hard-working and careful'], ['lethargic', 'sluggish and lacking energy'],
  ['resilient', 'able to recover quickly from setbacks'], ['scrupulous', 'very honest and careful to do right'],
  ['impartial', 'treating all sides equally'], ['stringent', 'strict and precise'], ['rigorous', 'extremely thorough'],
  ['superficial', 'only on the surface; shallow'], ['profound', 'very deep or intense'], ['pivotal', 'of crucial importance'],
  ['paramount', 'more important than anything else'], ['negligible', 'so small it does not matter'], ['incremental', 'increasing in small steps'],
  ['unprecedented', 'never done or known before'], ['inevitable', 'certain to happen'], ['imminent', 'about to happen'],
  ['sporadic', 'happening now and then, irregularly'], ['transient', 'lasting only a short time; passing'], ['ubiquitous', 'found everywhere'],
  ['complacent', 'smugly satisfied, ignoring risks'], ['conspicuous', 'standing out, easy to notice'], ['meagre', 'lacking in quantity or quality'],
  ['lavish', 'rich, generous, extravagant'], ['austere', 'plain and severe; without comfort'], ['affluent', 'wealthy'],
  ['indigenous', 'native to a place'], ['proliferate', 'to increase rapidly in number'], ['dwindle', 'to shrink gradually'],
  ['emulate', 'to copy someone you admire'], ['circumvent', 'to find a way around an obstacle or rule'], ['elicit', 'to draw out a response'],
  ['allocate', 'to distribute for a purpose'], ['substantiate', 'to back up with evidence'], ['juxtapose', 'to place side by side for contrast'],
  ['nuance', 'a subtle difference in meaning'], ['catalyst', 'something that speeds up change'], ['hegemony', 'dominance of one group over others'],
  ['benign', 'gentle; not harmful'], ['detrimental', 'causing harm'], ['conducive', 'making a result likely'], ['feasible', 'possible to do easily'],
];
