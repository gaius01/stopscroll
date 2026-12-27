{
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* On a phone the preview stays pinned above the timeline, and the lesson and footage come after. */
const small = matchMedia('(max-width:760px)'), homes = [['.phone', '#band', 0], ['.vtop h1', '#side', 0], ['#time', '#side', 1], ['#play', '#side', 2], ['.deck', '.vid', 1], ['#inspect', '.vtop', 0], ['#footage', '#deck2 .wrap', 0]].map(([s, to, at]) => { const el = $(s), mark = document.createComment(''); el.before(mark); return { el, mark, to: $(to), at }; });
const arrange = () => { for (const h of homes) small.matches ? h.to.insertBefore(h.el, h.to.children[h.at] || null) : h.mark.after(h.el); };
arrange(); small.addEventListener('change', arrange); $('#jump').onclick = () => $('#tabs').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
const BEAT = .5, W = 720, H = 1280, cv = $('#screen'), cx = cv.getContext('2d');
const SRC = { still: ['The boring one', 3], spin: ['Spin', 2.5], drop: ['Drop', 2.5], fly: ['Fly-in', 2], macro: ['Close-up', 3], juice: ['Fruit', 3], crowd: ['Crowd', 3], low: ['Hero angle', 2.5], crew: ['Crew', 3] };
const BIN = Object.fromEntries(Object.entries(SRC).map(([k, v]) => [k, { name: v[0], dur: v[1], thumb: `assets/clips/${k}.jpg`, url: '' }]));
const START = [['still', 0, 3, ''], ['low', 0, 2.3, 'Introducing an exciting new way to enjoy refreshing blood orange flavour every day'], ['juice', 0, 2.8, ''], ['spin', 0, 1.7, '']];
const make = a => a.map(([src, from, len, cap]) => ({ id: ++uid, src, from, len, cap, zoom: 1, speed: 1 }));
let uid = 0, shots = make(START), sel = 0, t = 0, playing = false, rec = null, past = [], lesson = 0, passed = new Set();
const total = () => shots.reduce((a, s) => a + s.len, 0), startOf = i => shots.slice(0, i).reduce((a, s) => a + s.len, 0);
const at = x => { let a = 0; for (let i = 0; i < shots.length; i++) { if (x < a + shots[i].len || i === shots.length - 1) return [i, x - a]; a += shots[i].len; } return [-1, 0]; };
const snapTo = v => $('#snap').checked ? Math.max(BEAT, Math.round(v / BEAT) * BEAT) : Math.max(.2, Math.round(v * 20) / 20);
const maxLen = s => (BIN[s.src].dur - s.from) / s.speed;
const keep = () => { past.push(JSON.stringify(shots)); if (past.length > 60) past.shift(); };

/* ---------- Footage ---------- */
/* Safari can refuse to start a video unless the start comes straight from a click (always so in Low Power Mode). Shots start by themselves at each cut, so every click unlocks any clip that hasn't been started by hand yet. */
const host = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'reel' })); host.setAttribute('aria-hidden', 'true');
const rest = v => { const s = shots.find(s => pool.get(s.id) === v); if (!s || (playing && shots[at(t)[0]] === s)) return; v.pause(); if (playing || starting || shots[at(t)[0]] !== s) v.currentTime = s.from; else seek(t); };
const unlock = () => pool.forEach(v => { if (v.free || !v.getAttribute('src')) return; v.free = true; v.play().then(() => rest(v)).catch(() => { v.free = false; }); });
addEventListener('click', unlock, true); addEventListener('keydown', unlock, true);
const stills = {}, still = k => { if (!stills[k]) { stills[k] = new Image(); stills[k].onload = () => { if (!playing) paint(); }; stills[k].src = BIN[k].thumb; } return stills[k]; };
const pool = new Map(), base = Object.assign(document.createElement('canvas'), { width: W, height: H }), bx = base.getContext('2d');
const ready = v => v.readyState >= 3 && !v.seeking ? null : new Promise(ok => { const from = performance.now(), i = setInterval(() => { const ms = performance.now() - from; if (!v.seeking && v.readyState >= (ms > 600 ? 2 : 3) || ms > 5000) { clearInterval(i); ok(); } }, 30); });
function el(s) { let v = pool.get(s.id); if (v && BIN[s.src].url && !v.getAttribute('src')) { v.remove(); v = null; } if (!v) { v = document.createElement('video'); v.muted = true; v.setAttribute('muted', ''); v.playsInline = true; v.preload = 'auto'; if (BIN[s.src].url) v.src = BIN[s.src].url; host.append(v);  v.onseeked = () => { if (!playing) paint(); }; v.onloadeddata = () => { if (!playing) paint(); }; pool.set(s.id, v); } return v; }
const sweep = () => { for (const [id, v] of pool) if (!shots.some(s => s.id === id)) { v.removeAttribute('src'); v.load(); v.remove(); pool.delete(id); } };
async function load() {
  await Promise.all(Object.keys(SRC).map(k => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `assets/clips/${k}.js`; s.onload = () => { const b = atob(CLIP[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); BIN[k].url = URL.createObjectURL(new Blob([u], { type: 'video/mp4' })); delete CLIP[k]; ok(); }; s.onerror = no; document.head.append(s); })));
  await document.fonts.load("400 60px 'Gasoek One'"); shots.forEach(el); $('#load').hidden = true; seek(0);
}

/* ---------- Picture ---------- */
function wrap(text, max) { const out = []; let l = ''; for (const w of text.split(/\s+/)) { const n = l ? l + ' ' + w : w; if (l && cx.measureText(n).width > max) { out.push(l); l = w; } else l = n; } if (l) out.push(l); return out; }
function paint() {
  if (!shots.length) { cx.fillStyle = '#0b0b0b'; cx.fillRect(0, 0, W, H); return; }
  const [i, x] = at(t), s = shots[i], v = el(s);
  if (v.readyState >= 2) { const k = Math.max(W / v.videoWidth, H / v.videoHeight) * s.zoom, w = v.videoWidth * k, h = v.videoHeight * k; bx.fillStyle = '#0b0b0b'; bx.fillRect(0, 0, W, H); bx.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); } else if (!playing) { const p = still(s.src); if (p.complete && p.naturalWidth) { const k = Math.max(W / p.naturalWidth, H / p.naturalHeight) * s.zoom, w = p.naturalWidth * k, h = p.naturalHeight * k; bx.drawImage(p, (W - w) / 2, (H - h) / 2, w, h); } }
  cx.drawImage(base, 0, 0);
  if (s.cap) {
    const long = s.cap.split(/\s+/).length > 6; let size = long ? 44 : 104; const face = z => `400 ${z}px 'Gasoek One', sans-serif`; cx.font = face(size); let lines = wrap(s.cap, 600);
    while ((lines.length > (long ? 7 : 3) || lines.some(l => cx.measureText(l).width > 610)) && size > 30) { size -= 4; cx.font = face(size); lines = wrap(s.cap, 600); }
    const pop = playing ? Math.min(1, .7 + x * 3) : 1, lh = size * 1.22, y0 = 1010 - lines.length * lh / 2; cx.save(); cx.translate(W / 2, 1010); cx.scale(pop, pop); cx.translate(-W / 2, -1010); cx.textAlign = 'center'; cx.textBaseline = 'middle';
    lines.forEach((l, n) => { const w = cx.measureText(l).width + 44, y = y0 + n * lh; cx.fillStyle = '#0b0b0b'; cx.beginPath(); cx.moveTo(W / 2 - w / 2 + 9, y); cx.lineTo(W / 2 + w / 2 + 9, y); cx.lineTo(W / 2 + w / 2 - 9, y + lh + 1); cx.lineTo(W / 2 - w / 2 - 9, y + lh + 1); cx.fill(); cx.fillStyle = '#fff'; cx.fillText(l, W / 2, y + lh / 2 + size * .03); }); cx.restore();
  }
}
const clock = () => { $('#time').textContent = `${t.toFixed(1)} of ${total().toFixed(1)} s`; $('#ph').style.left = t / span() * 100 + '%'; if (playing && small.matches) $('#tlwrap').scrollLeft = $('#ph').offsetLeft - $('#tlwrap').clientWidth * .35; };
function seek(x) { t = Math.max(0, Math.min(total() - .001, x)); if (shots.length) { const [i, y] = at(t), s = shots[i], v = el(s); v.currentTime = Math.min(BIN[s.src].dur - .05, s.from + y * s.speed); } clock(); paint(); }

/* ---------- Music, made on the spot ---------- */
let ac, bus, tap, step = 0, t0 = 0;
function hit(kind, when) {
  const g = ac.createGain(); g.connect(bus);
  if (kind === 'kick' || kind === 'bass') { const o = ac.createOscillator(); o.type = kind === 'bass' ? 'square' : 'sine'; const f = kind === 'bass' ? [55, 55, 82.4, 65.4][Math.floor(step / 8) % 4] : 150; o.frequency.setValueAtTime(f, when); if (kind === 'kick') o.frequency.exponentialRampToValueAtTime(42, when + .12); let out = o; if (kind === 'bass') { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(700, when); l.frequency.exponentialRampToValueAtTime(140, when + .18); o.connect(l); out = l; } out.connect(g); g.gain.setValueAtTime(kind === 'bass' ? .22 : .9, when); g.gain.exponentialRampToValueAtTime(.001, when + .24); o.start(when); o.stop(when + .26); return; }
  const n = ac.createBufferSource(), len = kind === 'hat' ? .05 : .16, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; const f = ac.createBiquadFilter(); f.type = kind === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'hat' ? 8000 : 1700; n.connect(f); f.connect(g); g.gain.setValueAtTime(kind === 'hat' ? .2 : .55, when); g.gain.exponentialRampToValueAtTime(.001, when + len); n.start(when);
}
function schedule() { while (t0 + step * BEAT / 2 < ac.currentTime + .15) { const w = t0 + step * BEAT / 2; if (w >= ac.currentTime - .01 && step * BEAT / 2 < total()) { if (step % 2 === 0) hit('kick', w); if (step % 4 === 2) hit('clap', w); if (step % 2) hit('hat', w); if (step % 8 !== 6) hit('bass', w); } step++; } }

/* ---------- Playback ---------- */
let on = -1, starting = false;
async function play(from = t) {
  if (!shots.length || playing || starting) return; starting = true; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); await ac.resume(); bus = ac.createGain(); bus.gain.value = $('#music').checked ? .5 : 0; bus.connect(ac.destination); tap = ac.createMediaStreamDestination(); bus.connect(tap);
  if (from > total() - .06) from = 0; seek(from); shots.forEach((s, i) => { if (startOf(i) > from) el(s).currentTime = s.from; }); $('#play').textContent = 'Loading'; await Promise.all(shots.map(s => ready(el(s)))); if (rec) rec.begin();
  playing = true; on = -1; t0 = ac.currentTime + .06 - from; step = Math.ceil(from / (BEAT / 2)); $('#play').textContent = 'Pause'; requestAnimationFrame(loop); } finally { starting = false; if (!playing) $('#play').textContent = 'Play'; }
}
function stop() { playing = false; on = -1; shots.forEach(s => pool.get(s.id)?.pause()); if (bus) bus.disconnect(); $('#play').textContent = 'Play'; }
function loop() {
  if (!playing) return; t = Math.max(0, ac.currentTime - t0); schedule();
  if (t >= total()) { const r = rec; stop(); t = total() - .001; clock(); paint(); if (r) r.end(); return; }
  const [i, x] = at(t); if (i !== on) { if (on >= 0 && shots[on]) el(shots[on]).pause(); on = i; const s = shots[i], v = el(s), want = s.from + x * s.speed; if (Math.abs(v.currentTime - want) > .12) v.currentTime = want; v.playbackRate = s.speed; v.play().catch(() => {}); } else if (el(shots[i]).paused && !el(shots[i]).ended) el(shots[i]).play().catch(() => {});
  clock(); paint(); requestAnimationFrame(loop);
}
$('#play').onclick = () => playing ? stop() : play();
$('#music').onchange = e => { if (bus) bus.gain.value = e.target.checked ? .5 : 0; };

/* ---------- Timeline ---------- */
const span = () => Math.max(10, Math.ceil(total()) + 1);
function draw() {
  const n = span(); $('#tl').style.setProperty('--n', n); $('#beats').innerHTML = Array.from({ length: n * 2 + 1 }, (_, i) => `<i class="${i % 2 ? '' : 's'}" style="left:${i / n * 50}%"></i>${i % 2 || i === n * 2 ? '' : `<b style="left:${i / n * 50}%">${i / 2}</b>`}`).join('');
  let a = 0; $('#strip').innerHTML = ''; $('#caps').innerHTML = '';
  shots.forEach((s, i) => {
    const b = document.createElement('div'); b.className = 'shot' + (i === sel ? ' sel' : ''); b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-label', `Shot ${i + 1}, ${BIN[s.src].name}, ${s.len.toFixed(2)} seconds`); b.style.cssText = `left:${a / n * 100}%;width:${s.len / n * 100}%;background-image:url(${BIN[s.src].thumb})`; b.innerHTML = `<span>${s.len.toFixed(1)}</span><s></s>`;
    b.onpointerdown = e => grab(e, i, b); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } if (e.key === 'Delete' || e.key === 'Backspace') remove(i); }; $('#strip').append(b);
    if (s.cap) { const c = document.createElement('span'); c.style.cssText = `left:${a / n * 100}%;width:${s.len / n * 100}%`; c.textContent = s.cap; $('#caps').append(c); } a += s.len;
  });
  clock(); check(); $('#undo').disabled = !past.length;
}
function change(f, k = true) { if (playing) stop(); if (k) keep(); f(); sel = Math.max(0, Math.min(sel, shots.length - 1)); sweep(); draw(); inspect(); seek(Math.min(t, total())); }
function pick(i) { sel = i; draw(); inspect(); if (!playing) seek(startOf(i) + .02); }
const remove = i => change(() => { shots.splice(i, 1); });
function grab(e, i, b) {
  if (e.button) return; const trim = e.target.tagName === 'S', x0 = e.clientX, px = $('#strip').clientWidth / span(), s = shots[i], len0 = s.len, before = JSON.stringify(shots); let moved = false; if (playing) stop();
  /* By touch, a swipe scrolls the timeline. Hold a shot for a moment to pick it up. */
  const touch = e.pointerType === 'touch' && !trim; let held = !touch; const still = m => { if (held) m.preventDefault(); }, timer = touch && setTimeout(() => { held = true; b.classList.add('drag'); navigator.vibrate?.(12); }, 320); if (touch) addEventListener('touchmove', still, { passive: false });
  const mv = m => { const dx = m.clientX - x0; if (!held) { if (Math.abs(dx) > 8) clearTimeout(timer); return; } if (!moved && Math.abs(dx) < 4) return; moved = true; if (trim) { s.len = Math.min(maxLen(s), snapTo(len0 + dx / px)); b.style.width = s.len / span() * 100 + '%'; b.querySelector('span').textContent = s.len.toFixed(1); } else { b.classList.add('drag'); b.style.transform = `translateX(${dx}px)`; } };
  const up = u => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); clearTimeout(timer); removeEventListener('touchmove', still); if (u.type === 'pointercancel') { if (moved) shots = JSON.parse(before); return draw(); } if (!moved) return pick(i); past.push(before);
    if (!trim) { const mid = startOf(i) + s.len / 2 + (u.clientX - x0) / px, rest = shots.filter((_, j) => j !== i); let k = 0, a = 0; for (const r of rest) { if (mid > a + r.len / 2) k++; a += r.len; } rest.splice(k, 0, s); shots = rest; sel = k; } else sel = i; change(() => {}, false); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
$('#beats').onpointerdown = e => { if (playing) stop(); const go = m => { const r = $('#beats').getBoundingClientRect(); seek((m.clientX - r.left) / r.width * span()); }; go(e); const end = () => { removeEventListener('pointermove', go); removeEventListener('pointerup', end); }; addEventListener('pointermove', go); addEventListener('pointerup', end); };

/* ---------- Inspector ---------- */
function inspect() {
  const s = shots[sel], box = $('#inspect'); if (!s) { box.innerHTML = '<h3>Empty timeline</h3><p>Add a shot from your footage below.</p>'; return; }
  const d = BIN[s.src].dur;
  box.innerHTML = `<h3>Shot ${sel + 1}: ${esc(BIN[s.src].name)}</h3><label class="l" for="i-cap" style="margin-top:0">Words on screen</label><input class="in" id="i-cap" maxlength="90" value="${esc(s.cap)}" placeholder="Leave empty for none">
  <div class="four"><div><label class="l" for="i-len">Length: ${s.len.toFixed(2)} s</label><input type="range" id="i-len" min="0.25" max="${maxLen(s).toFixed(2)}" step="0.05" value="${s.len}"></div>
  <div><label class="l" for="i-from">Start at: ${s.from.toFixed(1)} s</label><input type="range" id="i-from" min="0" max="${Math.max(0, d - .3).toFixed(2)}" step="0.05" value="${s.from}"></div>
  <div><label class="l" for="i-zoom">Zoom: ${Math.round(s.zoom * 100)}%</label><input type="range" id="i-zoom" min="1" max="2.5" step="0.05" value="${s.zoom}"></div>
  <div><label class="l" for="i-speed">Speed</label><select class="in" id="i-speed">${[.5, .75, 1, 1.5, 2].map(v => `<option value="${v}" ${v === s.speed ? 'selected' : ''}>${v === 1 ? 'Normal' : v + ' times'}</option>`).join('')}</select></div></div>
  <div class="row"><button class="btn line" id="i-l" ${sel ? '' : 'disabled'}>Move earlier</button><button class="btn line" id="i-r" ${sel < shots.length - 1 ? '' : 'disabled'}>Move later</button><button class="btn line" id="i-cut">Split here</button><button class="btn line" id="i-x">Remove</button></div>`;
  let saved = false; const live = (id, f) => { const e = $('#i-' + id); e.oninput = () => { if (playing) stop(); if (!saved) { keep(); saved = true; } f(e.value); draw(); if (id === 'from') seek(startOf(sel) + .01); else paint(); }; e.onchange = () => inspect(); };
  live('cap', v => s.cap = v); live('len', v => s.len = Math.min(maxLen(s), snapTo(+v))); live('from', v => { s.from = +v; s.len = Math.min(s.len, maxLen(s)); }); live('zoom', v => s.zoom = +v); live('speed', v => { s.speed = +v; s.len = Math.min(s.len, maxLen(s)); });
  $('#i-cap').onchange = null;
  const swap = k => change(() => { [shots[sel], shots[sel + k]] = [shots[sel + k], shots[sel]]; sel += k; }); $('#i-l').onclick = () => swap(-1); $('#i-r').onclick = () => swap(1); $('#i-x').onclick = () => remove(sel);
  $('#i-cut').onclick = () => { const [i, x] = at(t); if (x < .2 || shots[i].len - x < .2) return; change(() => { const a = shots[i]; shots.splice(i + 1, 0, { ...a, id: ++uid, from: a.from + x * a.speed, len: a.len - x, cap: '' }); a.len = x; sel = i + 1; }); };
}
function bin() {
  $('#bin').innerHTML = Object.entries(BIN).map(([k, b]) => `<button data-k="${k}" aria-label="Add ${esc(b.name)}"><img src="${b.thumb}" alt=""><em>${esc(b.name)}</em></button>`).join('') + '<label><span>Add your own clips</span><input type="file" id="own" accept="video/*" multiple></label>';
  $('#bin').querySelectorAll('button').forEach(b => b.onclick = () => change(() => { const s = { id: ++uid, src: b.dataset.k, from: 0, len: 1, cap: '', zoom: 1, speed: 1 }; s.len = Math.min(1, maxLen(s)); shots.splice(sel + 1, 0, s); sel = Math.min(sel + 1, shots.length - 1); }));
  $('#own').onchange = async e => { for (const f of e.target.files) { const url = URL.createObjectURL(f), v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = url; try { await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; }); if (!isFinite(v.duration)) throw 0; v.currentTime = Math.min(.5, v.duration / 2); await new Promise(r => v.onseeked = r); const c = document.createElement('canvas'); c.height = 240; c.width = Math.round(240 * v.videoWidth / v.videoHeight); c.getContext('2d').drawImage(v, 0, 0, c.width, 240); BIN['own' + ++uid] = { name: f.name.replace(/\.\w+$/, '').slice(0, 22), dur: v.duration, thumb: c.toDataURL('image/jpeg', .7), url }; } catch { note(`Your browser can’t play ${f.name}. Try an MP4.`); } } bin(); };
}

/* ---------- Lessons ---------- */
const words = s => s.trim() ? s.trim().split(/\s+/).length : 0;
const cuts = () => shots.slice(0, -1).map((_, i) => startOf(i + 1));
const LESSONS = [
  { k: 'hook', n: 'The first two seconds', c: () => { const f = shots[0], early = cuts().filter(c => c <= 2.01).length, cap = shots.find((s, i) => startOf(i) < 1 && words(s.cap)); return [
    [f && f.src !== 'still', 'It opens on movement.', 'It opens on a can doing nothing. Start with the shot you’d want to see twice.'],
    [early >= 1, `The picture changes ${early} ${early === 1 ? 'time' : 'times'} in the first two seconds.`, 'Nothing changes in the first two seconds. Trim the opening shot so the next one arrives sooner.'],
    [!!cap && words(cap.cap) <= 5, 'There are words on screen in the first second, and they’re short.', 'Most people watch on mute. Put five words or fewer on the first shot.'],
    [total() <= 10, `It runs ${total().toFixed(1)} seconds. No filler.`, `It runs ${total().toFixed(1)} seconds. Get it to 10 or less.`]]; } },
  { k: 'beat', n: 'Cut on the beat', c: () => { const cs = cuts(), off = cs.filter(c => Math.abs(c / BEAT - Math.round(c / BEAT)) > .11).length, long = shots.filter(s => s.len > 2.01).length; return [
    [shots.length >= 5, `${shots.length} shots. That has energy.`, `Only ${shots.length} shots. Add a few until you have at least 5.`],
    [cs.length > 0 && !off, 'Every cut lands on a beat.', cs.length ? `${off} of ${cs.length} cuts miss the beat. Turn on snapping and drag their edges to a mark.` : 'Add a second shot so there’s something to cut to.'],
    [!long, 'No shot outstays its welcome.', `${long} ${long === 1 ? 'shot is' : 'shots are'} longer than 2 seconds. Trim or split.`],
    [new Set(shots.map(s => s.len.toFixed(1))).size >= 2, 'The rhythm changes, so it isn’t a metronome.', 'Every shot is the same length. Hold one for longer so the fast ones feel fast.']]; } },
  { k: 'captions', n: 'Captions people read', c: () => { const c = shots.filter(s => words(s.cap)), big = c.filter(s => words(s.cap) > 5), fast = c.filter(s => s.len < words(s.cap) * .28), last = shots.at(-1); return [
    [c.length >= 3, `${c.length} captions carry the story with the sound off.`, 'Tell the story with the sound off. Put words on at least 3 shots.'],
    [c.length > 0 && !big.length, 'Each caption is five words or fewer.', big.length ? `One caption has ${words(big[0].cap)} words. Nobody reads a paragraph over a soda.` : 'Add a caption first.'],
    [c.length > 0 && !fast.length, 'Every caption stays up long enough to read.', fast.length ? `“${fast[0].cap.split(/\s+/).slice(0, 4).join(' ')}…” flashes past. Give it more time or fewer words.` : 'Add a caption first.'],
    [!!last && words(last.cap) > 0 && !['crowd', 'macro', 'crew'].includes(last.src), 'It ends on the can, with something to remember.', 'End on a clear shot of the can, with a last line on it.']]; } },
];
const YES = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" aria-label="Passed"><path d="M4 13l5 5L20 6"/></svg>', NO = '<svg viewBox="0 0 24 24" fill="none" stroke="#ffc400" stroke-width="3.4" aria-label="Not yet"><path d="M5 5l14 14M19 5L5 19"/></svg>';
let message = ''; const note = m => { message = m; check(); setTimeout(() => { if (message === m) { message = ''; check(); } }, 7000); };
function check() {
  const all = LESSONS.map(l => l.c()), c = all[lesson], ok = c.filter(x => x[0]).length, done = all.every(a => a.every(x => x[0]));
  $('#tabs').innerHTML = LESSONS.map((l, i) => `<button role="tab" aria-selected="${i === lesson}" class="${all[i].every(x => x[0]) ? 'ok' : ''}">${l.n}</button>`).join(''); [...$('#tabs').children].forEach((b, i) => b.onclick = () => { lesson = i; check(); });
  $('#jump').textContent = done ? 'Ship it' : `Lesson: ${ok} of 4`; $('#checks').className = 'checks' + (ok === 4 ? ' win' : ''); $('#checks').innerHTML = `<div class="big">${done ? 'Ship it.' : `${ok} of 4`}</div><ul>${c.map(x => `<li>${x[0] ? YES : NO}<span>${x[0] ? x[1] : x[2]}</span></li>`).join('')}</ul>${message ? `<p style="margin-top:10px;font-weight:700">${esc(message)}</p>` : done ? '<p style="margin-top:10px">All three lessons pass. Export it and post it.</p>' : ok === 4 ? '<p style="margin-top:10px">Lesson passed. Try the next one.</p>' : ''}`;
}

/* ---------- Export ---------- */
$('#export').onclick = async () => {
  if (!shots.length || rec) return; if (playing) stop();
  const type = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(m => window.MediaRecorder?.isTypeSupported(m)); if (!type) return note('This browser can’t export video. Try Chrome or Edge.');
  const b = $('#export'); b.textContent = 'Recording'; b.disabled = true; let mr; const bits = [];
  rec = { begin() { const st = cv.captureStream(30); tap.stream.getAudioTracks().forEach(a => st.addTrack(a)); mr = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 8e6 }); mr.ondataavailable = e => e.data.size && bits.push(e.data); mr.onstop = () => { const a = document.createElement('a'), ext = type.includes('mp4') ? 'mp4' : 'webm'; a.href = URL.createObjectURL(new Blob(bits, { type: type.split(';')[0] })); a.download = 'my-ad.' + ext; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); note('Your video is in your downloads.'); rec = null; b.textContent = 'Export video'; b.disabled = false; }; mr.start(200); }, end() { setTimeout(() => mr.stop(), 160); } };
  note('Recording in real time. Keep this tab open until it finishes.'); t = 0; try { await play(0); } catch { rec = null; b.textContent = 'Export video'; b.disabled = false; note('The export didn’t start. Reload the page and try again.'); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden && playing && !rec) stop(); });
$('#brief').onclick = async () => {
  const say = { still: 'locked-off can on a grey table', spin: 'can spinning slowly on amber', drop: 'can dropping into frame and bouncing on pink', fly: 'can tumbling toward the camera on blue', macro: 'extreme close-up of condensation on the label', juice: 'can with orange slices flying past on yellow', crowd: 'wall of identical cans sliding in rows', low: 'low hero angle looking up at the can', crew: 'two stylish friends, stop-motion cuts, flat colour backgrounds' };
  const text = `Make a ${total().toFixed(1)}-second vertical ad (9:16) from this shot list. Cut hard on the beat at 120 bpm, with no fades.\n\n` + shots.map((s, i) => `Shot ${i + 1}, ${startOf(i).toFixed(1)} to ${(startOf(i) + s.len).toFixed(1)} s: ${say[s.src] || BIN[s.src].name}${s.zoom > 1 ? `, punched in to ${Math.round(s.zoom * 100)}%` : ''}${s.speed !== 1 ? `, ${s.speed} times speed` : ''}.${s.cap ? ` Words on screen: “${s.cap}”` : ' No words.'}`).join('\n') + '\n\nKeep the product, light and colours identical from shot to shot. Leave the words off the footage so I can add them in the edit.';
  try { await navigator.clipboard.writeText(text); note('Copied. Paste it into an AI video tool and swap in your own product.'); } catch { note('Your browser blocked the copy. Click the page and try again.'); }
};
$('#undo').onclick = () => { if (past.length) change(() => { shots = JSON.parse(past.pop()); }, false); };
$('#reset').onclick = () => change(() => { shots = make(START); sel = 0; t = 0; });
addEventListener('keydown', e => { if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(e.target.tagName) && !e.target.closest?.('.shot')) { e.preventDefault(); playing ? stop() : play(); } });
const h = LESSONS.findIndex(l => '#' + l.k === location.hash); if (h > 0) lesson = h;
window.EDIT = { get shots() { return shots; }, set(a) { change(() => { shots = make(a); }); } };
bin(); draw(); inspect(); load().catch(() => $('#load').textContent = 'The footage didn’t load. Reload to try again.');
}
