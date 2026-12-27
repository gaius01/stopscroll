{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Hero ---------- */
const im = (k, x, y, w, hh, cls = '', x2 = '') => `<g class="${cls}"><image href="assets/${k}.webp" x="${x}" y="${y}" width="${w}" height="${hh}" ${x2}/></g>`;
const REAL = {
  fan: `<div class="art trio" aria-hidden="true"><i></i><i></i><i></i></div>`,
  pocket: `<svg class="art" viewBox="0 0 600 600" aria-hidden="true"><circle cx="300" cy="310" r="265" fill="#c8f53c"/><g class="nod">${im('aphrodite', 76, 8, 448, 591)}${im('shades', 152, 317, 323, 101, '', 'transform="rotate(3 313 367)"')}</g></svg>`,
  hush: `<svg class="art" viewBox="0 0 600 600" aria-hidden="true"><circle cx="300" cy="330" r="270" fill="#ffc400"/><svg x="0" y="0" width="600" height="600" viewBox="0 0 600 600"><g class="nod">${hushHead(104, 62, 400)}</g></svg></svg>`,
  film: `<video class="art" src="assets/clips/spin.mp4" poster="assets/clips/spin.jpg" muted loop playsinline preload="auto"></video>`,
};
const WORLDS = [
  { art: 'fan', tab: 'Brands', w: '#ffd400', t: '#0b0b0b', lines: ['Design like', 'the brands', 'you know'], p: 'Learn the rules the biggest brands follow, then put your own name on them.', href: 'brands.html', cta: 'Start with your brand' },
  { art: 'hush', tab: 'Designs', w: '#ff5a1f', t: '#0b0b0b', lines: ['Make things', 'people stop', 'scrolling for'], p: 'Open a finished ad, change the words and colours, and download it.', href: 'designs.html', cta: 'See the designs' },
  { art: 'film', tab: 'Video', w: '#0b0b0b', t: '#ffffff', lines: ['Cut a real', 'soda ad in', 'your browser'], p: 'Nine shots, one beat and three short lessons. Export the finished video when it’s good.', href: 'video.html', cta: 'Start cutting' },
  { art: 'lens', tab: 'Spot the Fake', w: '#1f4fe0', t: '#ffffff', lines: ['Train your', 'eye before', 'your AI'], p: 'You can’t fix what you can’t see. Play a ten-second game and you’ll never unsee it.', href: '#spot', cta: 'Play Spot the Fake' },
  { art: 'patient', tab: 'Fix It Lab', w: '#c8102e', t: '#ffffff', lines: ['This poster', 'is not', 'feeling well'], p: 'Change the colour, type and spacing with your own hands and watch it recover.', href: 'lab.html', cta: 'Open the Fix It Lab' },
  { art: 'pocket', tab: 'Studio', w: '#0a4dff', t: '#ffffff', lines: ['Your idea.', 'AI’s hands.', 'Your call.'], p: 'Bring your own AI key. Direct a poster, ask for changes and download it.', href: 'studio.html', cta: 'Open the Studio' },
];
const hero = $('#hero');
hero.innerHTML = WORLDS.map((w, i) => `<div class="world ${w.art} ${i ? '' : 'now'}" style="--w:${w.w};--t:${w.t}" ${i ? 'inert' : ''}><div class="wrap"><div><${i ? 'h2' : 'h1'} class="hx">${w.lines.map((l, j) => `<span style="--i:${j}"><b>${l}</b></span>`).join('')}</${i ? 'h2' : 'h1'}><p class="lead">${w.p}</p><div class="row"><a class="btn" href="${w.href}">${w.cta}</a></div></div><button class="stage" aria-label="${i ? 'Next scene' : 'Shuffle the posters'}">${REAL[w.art] || artSVG(w.art)}</button></div></div>`).join('')
  + `<div class="ticks"><div class="wrap">${WORLDS.map((w, i) => `<button class="tab" data-i="${i}" aria-label="Scene: ${w.tab}"><i></i>${w.tab}</button>`).join('')}<button class="pause">Pause</button></div></div>`;
const worlds = $$('.world', hero), tabs = $$('.tab', hero), pause = $('.pause', hero);
let cur = 0, prog = 0, playing = !calm, hold = false, moving = false, last = 0;
const paint = () => { const f = $('video', hero); if (WORLDS[cur].art === 'film' && !calm) f.play().catch(() => {}); else f.pause(); tabs.forEach((t, i) => { t.setAttribute('aria-current', i === cur); t.style.setProperty('--p', i === cur ? prog : 0); }); pause.textContent = playing ? 'Pause' : 'Play'; };
function show(n, x, y) {
  if (moving || n === cur) return; moving = true;
  const a = worlds[cur], b = worlds[n];
  if (x != null) { b.style.setProperty('--x', x + 'px'); b.style.setProperty('--y', y + 'px'); }
  b.classList.add('in'); b.inert = false; a.inert = true; cur = n; prog = playing ? 0 : 1; paint();
  setTimeout(() => { a.classList.remove('now', 'popped'); b.classList.add('now'); setTimeout(() => { b.classList.remove('in'); moving = false; }, 700); }, calm ? 20 : 1000);
}
tabs.forEach((t, i) => t.onclick = e => { const r = hero.getBoundingClientRect(); show(i, (e.clientX || r.width / 2) - r.left, (e.clientY || r.bottom) - r.top); });
pause.onclick = () => { playing = !playing; if (playing && prog >= 1) prog = 0; paint(); };
$$('.stage', hero).forEach((s, i) => s.onclick = () => {
  const r = hero.getBoundingClientRect(), b = (s.querySelector('.trio') || s).getBoundingClientRect();
  if (!i) worlds[0].classList.add('popped');
  setTimeout(() => show((i + 1) % WORLDS.length, b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top), i || calm ? 0 : 620);
});
hero.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = true; }); hero.addEventListener('pointerleave', () => hold = false);
hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hold = true; }); hero.addEventListener('focusout', () => hold = false);
let seen = true; new IntersectionObserver(e => seen = e[0].isIntersecting).observe(hero);
requestAnimationFrame(function tick(t) {
  const dt = Math.min(60, t - last); last = t;
  if (playing && !hold && !window.TOURING && seen && !moving && !document.hidden) { prog += dt / 7000; tabs[cur].style.setProperty('--p', Math.min(1, prog)); if (prog >= 1) show((cur + 1) % WORLDS.length, hero.clientWidth * .72, hero.clientHeight * .6); }
  requestAnimationFrame(tick);
});
paint();
/* Eyes follow the pointer */
if (!calm) addEventListener('pointermove', e => { const w = worlds[cur], p = $('.pupils', w); if (!p || !seen) return; const r = p.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260) * 15; p.style.transform = `translate(${dx / d * k}px,${dy / d * k}px)`; }, { passive: true });

/* ---------- Spot the Fake ---------- */
const game = $('#game'), gate = $('#gate'), tells = $$('[data-tell]', game), RING = '<svg class="mark" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="M6 54C2 10 94 -4 97 46C100 104 8 108 4 58C2 26 50 -2 88 14"/></svg>';
let found = 0, clicks = 0, live = false, clock = 0, end = 0;
const label = $('#found'), secs = $('#secs'), tbar = $('#tbar'), verdict = $('#verdict');
const lock = v => $$('[data-tell],[data-ok]', game).forEach(b => b.disabled = v); lock(true);
const circle = (el, cls) => { el.classList.add(cls); el.insertAdjacentHTML('beforeend', RING + `<span class="tag">${el.dataset.tell}</span>`); };
function start(timed) {
  tells.forEach(t => { t.classList.remove('hit', 'missed'); $$('.mark,.tag', t).forEach(n => n.remove()); });
  found = clicks = 0; live = true; gate.hidden = true; verdict.textContent = ''; label.textContent = '0 of 8'; lock(false);
  tbar.style.transform = 'scaleX(1)'; secs.textContent = timed ? '10.0 s' : 'No clock'; clearInterval(clock);
  const top = game.getBoundingClientRect().top; if (top > 160 || top < 60) scrollBy({ top: top - 140, behavior: 'instant' });
  if (timed) { end = performance.now() + 10000; clock = setInterval(() => { const l = Math.max(0, end - performance.now()); secs.textContent = (l / 1000).toFixed(1) + ' s'; tbar.style.transform = `scaleX(${l / 10000})`; if (!l) finish(); }, 50); }
}
function finish() {
  live = false; clearInterval(clock); lock(true);
  tells.filter(t => !t.classList.contains('hit')).forEach(t => circle(t, 'missed'));
  let best = found; try { best = Math.max(found, +localStorage.getItem('ss-best') || 0); localStorage.setItem('ss-best', best); } catch {}
  const line = found === 8 ? 'All eight. You have the eye; now go and use it.' : found > 4 ? `${found} of 8. The ones you missed are ringed in yellow.` : `${found} of 8. They’re everywhere once you know them. The yellow rings show what you missed.`;
  verdict.innerHTML = `<p>${line}${clicks ? ` You also accused ${clicks} innocent ${clicks > 1 ? 'things' : 'thing'}.` : ''} Best so far: ${best}.</p><div class="row" style="margin-top:18px"><button class="btn" id="again">Play again</button><a class="btn line" href="lab.html">Fix a bad poster</a></div>`;
  $('#again').onclick = () => start(true);
}
game.addEventListener('click', e => {
  if (!live) return; const t = e.target.closest('[data-tell]'), ok = e.target.closest('[data-ok]');
  if (t && !t.classList.contains('hit')) { circle(t, 'hit'); label.textContent = `${++found} of 8`; if (found === 8) finish(); }
  else if (ok) { clicks++; ok.classList.remove('nope'); void ok.offsetWidth; ok.classList.add('nope'); verdict.textContent = ok.dataset.ok; }
});
$('#go').onclick = () => start(true); $('#slow').onclick = () => start(false);

/* ---------- Before / after ---------- */
const wipe = $('#wipe'); $('#wash').innerHTML = artSVG('washer');
new ResizeObserver(() => requestAnimationFrame(() => { const k = wipe.clientWidth / 1000; wipe.style.height = 700 * k + 'px'; $$('.pane', wipe).forEach(p => p.style.transform = `scale(${k})`); })).observe(wipe);
const wr = $('input', wipe); wr.oninput = () => { touched = true; wipe.style.setProperty('--c', wr.value + '%'); }; let touched = false;
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); if (calm) return; const s = performance.now(); requestAnimationFrame(function f(t) { if (touched) return; const p = Math.min(1, (t - s) / 1900); wr.value = 50 + Math.sin(p * Math.PI * 2) * 38 * (1 - p * .3); wipe.style.setProperty('--c', wr.value + '%'); if (p < 1) requestAnimationFrame(f); }); }, { threshold: .55 }).observe(wipe);
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); } }), { threshold: 1 }).observe($('.ring'));

/* ---------- Designs preview ---------- */
Poster.fontsReady().then(() => {
  $('#mosaic').innerHTML = ['hush', 'tempo', 'form', 'bluehour', 'pocket', 'both'].map(id => ADS.find(a => a.id === id)).map(a => `<a class="tile" href="edit.html#poster/${a.id}" aria-label="Edit the ${a.brand} poster">${adSVG(a)}</a>`).join('') + `<a class="tile more" href="designs.html"><strong>See more</strong><span>${ADS.length + CARTOONS.length} designs to open, change and download</span></a>`;
  document.querySelectorAll('.trio').forEach(f => ['signs', 'dots', 'shout'].forEach((k, i) => f.children[i].innerHTML = brandSVG(k, 'post', {})));
  const y = $('#yours'), row = () => { const n = y.value.trim(); $('#tryrow').innerHTML = ['shout', 'monogram', 'costume', 'stack'].map(k => { const s = SYSTEMS.find(x => x.id === k); return `<a href="brands.html#${k}${n ? '/' + encodeURIComponent(n) : ''}" aria-label="${s.name}, from ${s.from}">${brandSVG(k, 'post', n ? { name: n, head: { shout: `${n} or nothing`, monogram: `Only ${n}.`, costume: `Turn up ${n}.`, stack: `This is ${n}.` }[k], line: 'Your line goes here' } : {})}<b>${s.name}</b><span>from ${s.from}</span></a>`; }).join(''); $('#trygo').href = 'brands.html#shout' + (n ? '/' + encodeURIComponent(n) : ''); };
  y.oninput = row; row();
  drawLooks(); drawThumbs();
});
const tv = $('.vteaser video'); new IntersectionObserver(e => { if (calm) return; e[0].isIntersecting ? tv.play().catch(() => {}) : tv.pause(); }).observe(tv);

/* ---------- Three looks ---------- */
const T = (x, y, s, f, t, fill = '#0b0b0b', extra = '') => `<text x="${x}" y="${y}" font-size="${s}" font-family="'${f}',sans-serif" fill="${fill}" ${extra}>${t}</text>`;
const noodles = (n, c, w) => Array.from({ length: n }, (_, i) => `<path d="M${96 + i * 25} 330C${70 + i * 25} 250 ${130 + i * 25} 190 ${92 + i * 25} 110S${120 + i * 25} 20 ${100 + i * 25} -20" stroke="${c}" stroke-width="${w}" fill="none"/>`).join('');
const LOOKS = [
  { name: 'Cut paper at midnight', bg: 'Layers of flat paper, with a moon for a bowl', pic: 'Paper collage, no outlines, hard shadows', type: 'Londrina Solid, cut with the same scissors',
    svg: `<svg viewBox="0 0 400 500" role="img" aria-label="Cut-paper poster for a midnight noodle bar"><rect width="400" height="500" fill="#17205c"/><path d="M0 330L70 280L120 330L180 260L250 340L320 290L400 340V500H0Z" fill="#0d1440"/><circle cx="206" cy="250" r="122" fill="#0a1035"/><circle cx="200" cy="242" r="122" fill="#ffe08a"/><circle cx="160" cy="206" r="17" fill="#f2c95c"/><circle cx="238" cy="186" r="10" fill="#f2c95c"/><g transform="translate(30 -20) scale(.86)">${noodles(9, '#c98a1b', 11).replace(/330C/g, '334C')}${noodles(9, '#fff3cf', 9)}</g><path d="M50 262H350C350 368 290 414 200 414S50 368 50 262Z" fill="#7d0f24" transform="translate(6 8)"/><path d="M50 262H350C350 368 290 414 200 414S50 368 50 262Z" fill="#ff4b3a"/><path d="M50 262H350L346 296H54Z" fill="#fff"/><path d="M78 268l16 22 16-22 16 22 16-22 16 22 16-22 16 22 16-22 16 22 16-22 16 22 16-22 16 22 16-22" fill="none" stroke="#17205c" stroke-width="5"/><path d="M262 30L228 262M296 34L246 262" stroke="#0a1035" stroke-width="11"/><path d="M258 26L224 258M292 30L242 258" stroke="#ff9bbd" stroke-width="10"/>${T(24, 474, 60, 'Londrina Solid', 'After Midnight', '#fff', 'font-weight="900"')}</svg>` },
  { name: 'The receipt', bg: 'A till receipt lying on a steel counter', pic: 'No picture at all; the format is the picture', type: 'Courier Prime, straight from the printer',
    svg: `<svg viewBox="0 0 400 500" role="img" aria-label="Receipt poster for a midnight noodle bar"><rect width="400" height="500" fill="#8b98a3"/><path d="M0 60H400M0 170H400M0 290H400M0 410H400" stroke="#98a5af" stroke-width="22"/><g transform="rotate(-4 200 250)"><path d="M82 34H332V540H82Z" fill="#59656f"/><path d="M70 26l12 9 13-9 12 9 13-9 12 9 13-9 12 9 13-9 12 9 13-9 12 9 13-9 12 9 13-9 12 9 13-9 12 9 13-9 12 9 13-9V560H70Z" fill="#fff"/><g font-weight="700">${T(195, 78, 25, 'Courier Prime', 'AFTER MIDNIGHT', '#0b0b0b', 'text-anchor="middle"')}${T(195, 100, 13, 'Courier Prime', 'noodles, 00:00 to 05:00', '#0b0b0b', 'text-anchor="middle"')}<path d="M90 118H300M90 330H300" stroke="#0b0b0b" stroke-width="2" stroke-dasharray="6 5"/>${[['1 bad day', '0.00'], ['1 missed bus', '0.00'], ['3 texts, no reply', '0.00'], ['1 big bowl', '9.50'], ['extra chilli', '1.00'], ['1 kind word', 'free']].map((r, i) => T(90, 150 + i * 29, 15, 'Courier Prime', r[0]) + T(300, 150 + i * 29, 15, 'Courier Prime', r[1], '#0b0b0b', 'text-anchor="end"')).join('')}${T(90, 370, 27, 'Courier Prime', 'TOTAL')}${T(300, 370, 27, 'Courier Prime', '10.50', '#0b0b0b', 'text-anchor="end"')}${T(195, 408, 14, 'Courier Prime', 'Feel better soon.', '#0b0b0b', 'text-anchor="middle"')}</g>${[4, 2, 7, 3, 2, 5, 2, 3, 6, 2, 4, 3, 7, 2, 5, 3].map((w, i) => `<rect x="${100 + i * 12.4}" y="428" width="${w}" height="46"/>`).join('')}</g><ellipse cx="318" cy="430" rx="58" ry="58" fill="none" stroke="#a3341a" stroke-width="7" opacity=".55"/></svg>` },
  { name: 'One enormous slurp', bg: 'Flat orange, edge to edge', pic: 'A close-up so big it stops being food', type: 'Gasoek One, with a noodle through the O',
    svg: `<svg viewBox="0 0 400 500" role="img" aria-label="Giant type poster for a midnight noodle bar"><rect width="400" height="500" fill="#ff6a13"/><g font-size="124" letter-spacing="-3">${T(12, 128, 132, 'Gasoek One', 'SLU')}${T(12, 250, 132, 'Gasoek One', 'UUU')}${T(12, 372, 132, 'Gasoek One', 'URP')}</g><path d="M-20 420C80 380 60 210 160 200S260 320 330 260S330 60 420 40" fill="none" stroke="#0b0b0b" stroke-width="42"/><path d="M-20 420C80 380 60 210 160 200S260 320 330 260S330 60 420 40" fill="none" stroke="#fff1b8" stroke-width="29"/><path d="M-20 412C74 372 54 202 156 192" fill="none" stroke="#fff" stroke-width="6"/>${T(18, 440, 25, 'Radio Canada Big', 'After Midnight noodles', '#0b0b0b', 'font-weight="700" letter-spacing="-.6"')}${T(18, 470, 21, 'Radio Canada Big', 'Doors open at 00:00', '#0b0b0b', 'font-weight="700" letter-spacing="-.4"')}</svg>` },
];
function drawLooks() {
  const row = $('#lookrow'), why = $('#lookwhy');
  row.innerHTML = LOOKS.map((l, i) => `<button class="look" aria-pressed="false" data-i="${i}"><div>${l.svg}</div><strong>${l.name}</strong></button>`).join('');
  const pick = i => { $$('.look', row).forEach((b, j) => b.setAttribute('aria-pressed', i === j)); const l = LOOKS[i]; why.innerHTML = [['Background', l.bg], ['Picture', l.pic], ['Type', l.type]].map(x => `<p><b>${x[0]}.</b> ${x[1]}.</p>`).join(''); };
  row.onclick = e => { const b = e.target.closest('.look'); if (b) pick(+b.dataset.i); }; pick(0);
}

/* ---------- Shrink test ---------- */
function drawThumbs() {
  const time = `<rect x="1108" y="636" width="142" height="58" rx="8" fill="#0b0b0b"/><text x="1179" y="678" font-size="38" font-weight="700" fill="#fff" text-anchor="middle" font-family="'Radio Canada Big',sans-serif">12:04</text>`;
  const busy = `<svg viewBox="0 0 1280 720" role="img" aria-label="Crowded thumbnail"><rect width="1280" height="720" fill="#d8e9d0"/>${[['cactus', 30, 330], ['egg', 420, 380], ['ghost', 820, 330], ['washer', 960, 60]].map(a => `<svg x="${a[1]}" y="${a[2]}" width="330" height="330" viewBox="0 0 600 600">${ART[a[0]]()}</svg>`).join('')}<g font-family="'Radio Canada Big',sans-serif" fill="#33402f"><text x="50" y="92" font-size="50" font-weight="700">I ate nothing but fried eggs for thirty days</text><text x="50" y="146" font-size="34">and here is everything I learned about breakfast, money and myself</text><text x="50" y="230" font-size="30">Part 1 of 3, with a doctor, a chef and my mum</text><text x="50" y="280" font-size="30">Watch until the end for the full results</text></g>${time}</svg>`;
  const clear = `<svg viewBox="0 0 1280 720" role="img" aria-label="Clear thumbnail"><rect width="1280" height="720" fill="#e4002b"/><svg x="420" y="-120" width="960" height="960" viewBox="0 0 600 600">${g0()}</svg><g font-family="'Gasoek One',sans-serif" fill="#fff"><text x="56" y="330" font-size="220">Day</text><text x="56" y="540" font-size="220">30</text></g>${time}</svg>`;
  $('#thumbs').innerHTML = [busy, clear].map(s => `<div class="thumb"><div>${s}</div></div>`).join('');
  const r = $('#shrink'), v = $('#shrinkv');
  r.oninput = () => { $('#thumbs').style.setProperty('--s', r.value / 100); v.textContent = r.value > 98 ? 'full size' : `${Math.round($('.thumb').clientWidth * r.value / 100)} pixels`; };
}
/* A sick egg: the yolk on its own, very large. */
function g0() { const k = '#121212'; return `<g stroke="${k}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M70 330C30 240 130 190 190 206C220 110 370 96 412 186C500 160 590 230 552 320C610 400 520 480 430 452C370 530 240 520 204 456C120 480 40 410 70 330Z" fill="#fff"/><circle cx="306" cy="318" r="128" fill="#ffc400"/><path d="M376 212C440 250 456 350 402 404C370 438 320 450 280 442C370 410 410 310 376 212Z" fill="#f09a00" stroke="none"/><circle cx="306" cy="318" r="128"/><circle cx="262" cy="300" r="34" fill="#fff"/><circle cx="354" cy="300" r="34" fill="#fff"/><circle cx="268" cy="308" r="10" fill="${k}"/><circle cx="348" cy="308" r="10" fill="${k}"/><path d="M224 250L278 262M392 250L338 262M258 388C276 360 290 392 308 370S342 392 358 368"/></g>`; }
$('#endart').innerHTML = artSVG('blender');
/* If the browser blocked the moving pictures, start them on the first click. */
addEventListener('click', () => { if (calm) return; $$('video').forEach(v => { if (!v.free) { v.free = true; v.play().then(() => { const r = v.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || getComputedStyle(v).visibility === 'hidden') v.pause(); }).catch(() => {}); } }); }, true);
}
