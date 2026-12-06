'use strict';

/* ============ EDIT HERE ============ */
const CONFIG = {
  password: 'iceng', // case-sensitive. Playful gate only, NOT real security.
  letter: {
    greeting: 'Hey, Wilde.',
    paragraphs: [
      'First of all, congratulations.',
      "You've survived another day. Barely impressive, but I'll take it.",
      "I know things have been a little crazy lately. Exams, deadlines, and all that drama.",
      "So don't forget to take a breath, get some rest, and stop overthinking everything.",
      "You're doing better than you think. Don't let that get to your head, though.",
      "Now go get 'em, fox.",
      'Now go do your thing, Wilde.',
      'And try not to embarrass the ZPD.'
    ],
    signature: '— Judy Hopps',
    role: 'Officer, Zootopia Police Department',
    ps: "P.S. Don't ask for another medal. You haven't earned that one yet."
  }
};

// Every image path lives here. Replace the files in /assets (or edit a path).
const ASSETS = {
  city: 'assets/background.png',
  badge: 'assets/judy-badgee.png',
  confetti: 'assets/judy-badgee-confetti.png', // small cut-out used for the trophy shower
  together: 'assets/judy-and-nick.jpg',
  fullbody: 'assets/judy-fullbody.jpg',
  portrait: 'assets/judy-portrait.jpg'
};
/* =================================== */

const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- assets (with obvious placeholder if a file is missing) ---------- */
function placeholder(path) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600"><rect width="400" height="600" fill="#172B46"/><rect x="12" y="12" width="376" height="576" rx="24" fill="none" stroke="#F28B36" stroke-width="4" stroke-dasharray="14 10"/><text x="200" y="290" fill="#FFF4E5" font-size="22" text-anchor="middle" font-family="sans-serif">Replace this file:</text><text x="200" y="326" fill="#D6A64D" font-size="17" text-anchor="middle" font-family="sans-serif">${path}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
function applyAssets(root) {
  root.querySelectorAll('[data-asset]').forEach(img => {
    const path = ASSETS[img.dataset.asset];
    img.onerror = () => { img.onerror = null; img.src = placeholder(path); };
    img.src = path;
  });
}
applyAssets(document);
const cityProbe = new Image();
cityProbe.onload = () => document.documentElement.style.setProperty('--city', `url("${ASSETS.city}")`);
cityProbe.src = ASSETS.city;

/* subtle parallax on the city (pointer devices) */
if (!reduce) {
  addEventListener('pointermove', e => {
    const x = (e.clientX / innerWidth - .5) * -24, y = (e.clientY / innerHeight - .5) * -16;
    $('#bg').style.translate = `${x}px ${y}px`;
  });
}

/* ---------- navigation: a stack of missions ---------- */
const MISSIONS = { 2: ['MISSION 1/3 • SECURITY', 33], 3: ['MISSION 2/3 • MESSAGE', 66], 4: ['MISSION 3/3 • REWARD', 100], 5: ['BONUS MISSION • TRAINING', 100] };
const stack = [1];
let cur = 1, busy = false, verified = false;
let toastTimer;
function toast(t) {
  const el = $('#toast');
  el.textContent = t; el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2800);
}
async function show(n) {
  busy = true;
  const scan = $('#scan');
  scan.classList.remove('run'); void scan.offsetWidth;
  if (!reduce) scan.classList.add('run');
  await wait(reduce ? 0 : 380);
  $('.stage.active').classList.remove('active');
  cur = n;
  resetGame();
  const s = $('#s' + n);
  s.classList.add('active');
  s.scrollTop = 0;
  $('#hud').hidden = n === 1;
  if (MISSIONS[n]) { $('#prog').textContent = MISSIONS[n][0]; $('#prog').style.setProperty('--p', MISSIONS[n][1]); }
  if (n === 2 && verified) { say('IDENTITY CONFIRMED. WELCOME, OFFICER.', 'ok'); $('#gate .zbtn').textContent = 'Continue'; }
  const h = s.querySelector('h1,h2');
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
  busy = false;
}
async function go(n) { if (busy || n === cur) return; stack.push(n); await show(n); }
async function back() { if (busy || stack.length < 2) return; stack.pop(); await show(stack[stack.length - 1]); }
async function hq() { if (busy || cur === 1) return; stack.length = 1; await show(1); }
$('#back').addEventListener('click', back);
$('#hq').addEventListener('click', hq);

/* ---------- particles / burst ---------- */
function burst(x, y, count, big) {
  if (reduce) return;
  const fx = $('#fx');
  [['#2474B9', 0, .95], ['#F28B36', 140, .85], ['#D6A64D', 280, .5]].forEach(([c, d, peak]) => {
    const r = document.createElement('div');
    r.className = 'ring';
    r.style.cssText = `left:${x}px;top:${y}px;background:radial-gradient(circle,${c} 0 55%,transparent 70%)`;
    fx.append(r);
    r.animate([
      { transform: 'translate(-50%,-50%) scale(0)', opacity: peak },
      { opacity: peak * .8, offset: .5 },
      { transform: `translate(-50%,-50%) scale(${big ? 38 : 24})`, opacity: 0 }
    ], { duration: 1300, delay: d, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }).onfinish = () => r.remove();
  });
  const colors = ['#4A91D8', '#F28B36', '#2474B9', '#FFF4E5', '#D6A64D'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.className = 'p' + (i % 3 === 0 ? ' rib' : '');
    p.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % 5]}`;
    fx.append(p);
    const a = Math.random() * Math.PI * 2, d = (big ? 160 : 100) + Math.random() * (big ? 380 : 220);
    p.animate([
      { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d + 60}px)) scale(.5) rotate(${Math.random() * 720 - 360}deg)`, opacity: 0 }
    ], { duration: 1100 + Math.random() * 900, delay: 300 + Math.random() * 200, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }).onfinish = () => p.remove();
  }
}
const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------- 1 → 2 ---------- */
$('#accept').addEventListener('click', e => {
  burst(...center(e.currentTarget), 14, false);
  go(2).then(() => $('#pw').focus({ preventScroll: true }));
});

/* ---------- 2 · password check ---------- */
let locked = false;
const term = $('#term'), pw = $('#pw'), msg = $('#msg');
function say(text, kind) { msg.textContent = text; msg.className = kind; }
function shake() { term.classList.remove('shake'); void term.offsetWidth; term.classList.add('shake'); }
$('#gate').addEventListener('submit', async e => {
  e.preventDefault();
  if (locked || busy) return;
  if (verified) { go(3); return; } // already verified: progress is kept
  const value = pw.value; // exact, case-sensitive match
  if (!value) { say('TYPE THE PASSWORD FIRST, OFFICER.', 'err'); shake(); return; }
  if (value === CONFIG.password) {
    locked = true;
    verified = true;
    pw.disabled = true;
    term.classList.add('ok');
    say('IDENTITY CONFIRMED. WELCOME, OFFICER.', 'ok');
    toast('Achievement unlocked: identity verified');
    await wait(reduce ? 400 : 1700);
    locked = false;
    if (cur === 2) go(3);
  } else {
    say("ACCESS DENIED. THAT DOESN'T LOOK LIKE OUR GUY.", 'err');
    shake();
    pw.select();
  }
});

/* ---------- 3 · letter ---------- */
function buildLetter() {
  const L = CONFIG.letter;
  const el = $('#letter');
  el.innerHTML = '<img class="photo" data-asset="portrait" alt="Judy Hopps">';
  const add = (cls, text, i) => {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    p.textContent = text;
    if (!reduce) { p.classList.add('rise'); p.style.animationDelay = (0.9 + i * 0.22) + 's'; }
    el.append(p);
  };
  add('hi', L.greeting, 0);
  L.paragraphs.forEach((t, i) => add('', t, i + 1));
  const n = L.paragraphs.length + 1;
  add('sig', L.signature, n);
  add('role', L.role, n + 1);
  add('ps', L.ps, n + 2);
  const stamp = document.createElement('span');
  stamp.className = 'stamp';
  stamp.textContent = 'ZPD • OFFICIAL CORRESPONDENCE';
  el.append(stamp);
  applyAssets(el);
}

$('#open').addEventListener('click', async e => {
  e.currentTarget.disabled = true;
  const seal = $('#seal');
  if (!reduce) { seal.classList.add('charge'); await wait(900); }
  burst(...center(seal), 56, true);
  await wait(reduce ? 0 : 500);
  $('#intro').hidden = true;
  buildLetter();
  toast('Achievement unlocked: classified message opened');
  const letter = $('#letter');
  letter.hidden = false;
  if (!reduce) letter.classList.add('emerge');
  letter.scrollIntoView({ block: 'start' });
  // show "Continue" once the end of the letter has been reached
  const done = () => { $('#toFinal').hidden = false; };
  const io = new IntersectionObserver(en => {
    if (en[0].isIntersecting) { setTimeout(done, reduce ? 0 : 1200); io.disconnect(); }
  }, { threshold: 1 });
  setTimeout(() => io.observe($('#sentinel')), reduce ? 0 : 2500);
});
$('#toFinal').addEventListener('click', () => go(4));

/* ---------- 4 · trophy shower (every click = a new, independent batch) ---------- */
const QUIPS = [
  "Promotion approved. Don't let it get to your head.",
  'Officer Wilde, your questionable performance has been rewarded.',
  'One medal closer to being useful.',
  'Judy says you\'re doing... surprisingly okay.',
  'Congratulations. Try not to lose this one.',
  'ZPD officially recognizes your existence.'
];
let quipIndex = 0;
function shower() {
  const fx = $('#fx'), W = fx.clientWidth, H = fx.clientHeight;
  const n = reduce ? 8 : 20 + Math.floor(Math.random() * 11);          // 20-30 medals per click
  const slots = [...Array(n).keys()].sort(() => Math.random() - .5);   // shuffled slots = even spread across the width
  const small = W < 600;
  for (let i = 0; i < n; i++) {
    if (fx.childElementCount > 220) break;                              // safety cap if someone spams the button
    const size = (small ? 26 : 34) + Math.random() * (small ? 28 : 42);
    const x = (slots[i] + Math.random()) / n * W - size / 2;
    const im = new Image();
    im.src = ASSETS.confetti; im.alt = ''; im.decoding = 'async'; im.className = 'trophy';
    im.onerror = () => { im.onerror = null; im.src = ASSETS.badge; };
    im.style.cssText = `left:0;top:0;width:${size}px`;
    fx.append(im);
    let frames, opts;
    if (reduce) {
      frames = [{ transform: `translate(${x}px,${Math.random() * (H - size)}px)`, opacity: 0 },
                { transform: `translate(${x}px,${Math.random() * (H - size)}px)`, opacity: 1, offset: .3 },
                { transform: `translate(${x}px,${Math.random() * (H - size)}px)`, opacity: 0 }];
      opts = { duration: 1400, fill: 'forwards' };
    } else {
      const y0 = -size - 40, dist = H + size * 2 + 80;                  // start above the screen, end below it
      const speed = 150 + size * 2.2 + Math.random() * 120;             // px/s: bigger medals fall a bit faster
      const drift = (Math.random() - .5) * 160, amp = 12 + Math.random() * 34;
      const phase = Math.random() * 6.28, freq = 1 + Math.random() * 1.5;
      const spin = (Math.random() < .5 ? -1 : 1) * (120 + Math.random() * 600), r0 = Math.random() * 360;
      frames = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        const dx = drift * t + amp * Math.sin(phase + t * freq * 6.28);
        frames.push({ transform: `translate(${x + dx}px,${y0 + dist * Math.pow(t, 1.12)}px) rotate(${r0 + spin * t + 14 * Math.sin(phase + t * 9)}deg)` });
      }
      opts = { duration: dist / speed * 1000, delay: Math.random() * 800, easing: 'linear', fill: 'both' };
    }
    const anim = im.animate(frames, opts);
    anim.onfinish = anim.oncancel = () => im.remove();                  // cleanup
  }
}
$('#trophy').addEventListener('click', () => {
  shower();
  const box = $('#badgebox'), q = $('#quip');
  box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
  q.textContent = QUIPS[quipIndex++ % QUIPS.length];
  q.classList.remove('pop'); void q.offsetWidth; q.classList.add('pop');
});
$('#toBonus').addEventListener('click', () => go(5));

/* ---------- 5 · bonus mission: catch the donut ---------- */
const arena = $('#arena');
let game = null;
function resetGame() {
  if (game) { clearInterval(game.sp); clearInterval(game.tk); }
  game = null;
  arena.replaceChildren();
  $('#score').textContent = 0; $('#time').textContent = 15; $('#result').textContent = '';
  $('#start').textContent = 'Start';
}
function spawnDonut() {
  const d = document.createElement('button');
  d.type = 'button'; d.className = 'donut'; d.setAttribute('aria-label', 'Donut');
  d.style.left = Math.random() * (arena.clientWidth - 56) + 'px';
  d.style.top = Math.random() * (arena.clientHeight - 56) + 'px';
  d.style.setProperty('--r', Math.random() * 360 + 'deg');
  d.addEventListener('click', () => {
    if (!game || game.over || d.classList.contains('got')) return;
    $('#score').textContent = ++game.score;
    d.classList.add('got');
    setTimeout(() => d.remove(), 200);
  });
  arena.append(d);
  setTimeout(() => d.remove(), 1200);
}
function startGame() {
  resetGame();
  const g = game = { score: 0, t: 15, over: false };
  $('#start').textContent = 'Restart';
  spawnDonut();
  g.sp = setInterval(spawnDonut, 550);
  g.tk = setInterval(() => {
    $('#time').textContent = --g.t;
    if (g.t <= 0) endGame();
  }, 1000);
}
function endGame() {
  const g = game;
  clearInterval(g.sp); clearInterval(g.tk);
  g.over = true;
  arena.replaceChildren();
  const s = g.score;
  $('#result').textContent = `${s} donuts. ` + (s < 8 ? 'Impressive. You somehow missed a donut.'
    : s < 16 ? 'Not bad. Your survival instincts are still intact.'
    : "Okay, maybe you're not completely useless.");
}
$('#start').addEventListener('click', startGame);
