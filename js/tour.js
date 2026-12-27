/* The welcome tour. Opens on a first visit, and any time from "Show me around". */
{
const STEPS = [
  { t: 'Welcome in', p: 'This is a place to learn design and video by making things. Here’s a one-minute walk through it.', next: 'Show me' },
  { at: '#brands .split', t: 'Start with your brand', p: 'Type your name and see it in systems learned from 20 big brands, from Nike to LEGO. It can build you a logo, posts, a billboard and a business card.' },
  { at: '#mosaic', t: 'Take an ad apart', p: 'These are finished ads. Click any of them to change the words and colours, read why it works and download it.' },
  { at: '#game', t: 'Train your eye', p: 'Find eight signs that a page was made by AI on autopilot. It takes ten seconds and costs nothing.' },
  { at: '#video .wrap > div', t: 'Edit a real ad', p: 'The video editor has footage, music and three lessons. You can bring your own clips too.' },
  { at: '.lane:nth-child(2)', t: 'Practise, then make your own', p: 'In the Fix It Lab you rescue a bad poster with live feedback. In the Studio you direct a new one with your own AI key, or without a key.' },
  { t: 'Where do you want to start?', p: 'You can replay this any time with “Show me around”.', goals: [['I need a brand identity', 'brands.html', '#9fc0ff'], ['I want a design today', 'designs.html', '#ffd400'], ['Teach me from zero', 'lab.html', '#ff9fc0'], ['I’m here for video', 'video.html', '#ff5a1f'], ['I have an AI key', 'studio.html', '#e6ff2a']] },
];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let i = 0, els = null, back = null;
const main = [...document.querySelectorAll('header.top, main, footer')];
function close() { els?.forEach(e => e.remove()); els = null; window.TOURING = false; main.forEach(m => m.inert = false); removeEventListener('resize', place); removeEventListener('scroll', place); try { localStorage.setItem('ss-toured', '1'); } catch {} back?.focus?.({ preventScroll: true }); }
function place() {
  if (!els) return; const [, hole, card] = els, s = STEPS[i], t = s.at && document.querySelector(s.at), vw = innerWidth, vh = innerHeight, c = card.getBoundingClientRect();
  if (!t) { Object.assign(hole.style, { left: vw / 2 + 'px', top: vh / 2 + 'px', width: 0, height: 0, outlineWidth: 0 }); card.style.left = (vw - card.offsetWidth) / 2 + 'px'; card.style.top = Math.max(16, (vh - card.offsetHeight) / 2) + 'px'; return; }
  const r = t.getBoundingClientRect(), l = Math.max(6, r.left - 8), T = Math.max(6, r.top - 8), R = Math.min(vw - 6, r.right + 8), B = Math.min(vh - 6, r.bottom + 8);
  Object.assign(hole.style, { left: l + 'px', top: T + 'px', width: Math.max(0, R - l) + 'px', height: Math.max(0, B - T) + 'px', outlineWidth: '4px' });
  const side = vw - R > card.offsetWidth + 40; card.style.left = side ? R + 20 + 'px' : (vw < 700 ? 16 : Math.max(16, Math.min(vw - card.offsetWidth - 24, R - card.offsetWidth - 20))) + 'px'; card.style.top = Math.max(16, vh - card.offsetHeight - 20) + 'px';
}
function step(n) {
  i = n; const s = STEPS[i], card = els[2];
  card.innerHTML = `<div class="pips" role="img" aria-label="Step ${i + 1} of ${STEPS.length}">${STEPS.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><h2 id="ct">${s.t}</h2><p>${s.p}</p>${s.goals ? `<div class="goals">${s.goals.map(g => `<a href="${g[1]}" style="background:${g[2]}">${g[0]}</a>`).join('')}</div>` : ''}<div class="row"><button class="quit">${s.goals ? 'Just let me look around' : 'Skip the tour'}</button><span class="row">${i && !s.goals ? '<button class="btn line prev">Back</button>' : ''}${s.goals ? '' : `<button class="btn next">${s.next || 'Next'}</button>`}</span></div>`;
  card.querySelector('.quit').onclick = close; const nx = card.querySelector('.next'); if (nx) nx.onclick = () => step(i + 1); const pv = card.querySelector('.prev'); if (pv) pv.onclick = () => step(i - 1);
  if (s.at) { const t = document.querySelector(s.at), r = t.getBoundingClientRect(); scrollTo({ top: scrollY + r.top - (innerWidth < 700 || r.height > innerHeight * .7 ? 90 : (innerHeight - r.height) / 2.6), behavior: calm ? 'instant' : 'smooth' }); } else scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
  place(); (nx || card.querySelector('.goals a')).focus({ preventScroll: true });
}
function start() {
  if (els) return; back = document.activeElement; window.TOURING = true; main.forEach(m => m.inert = true);
  els = ['veil', 'hole', 'coach'].map(c => { const d = document.createElement('div'); d.className = c; document.body.append(d); return d; });
  els[2].setAttribute('role', 'dialog'); els[2].setAttribute('aria-modal', 'true'); els[2].setAttribute('aria-labelledby', 'ct');
  addEventListener('resize', place); addEventListener('scroll', place, { passive: true }); step(0);
}
addEventListener('keydown', e => { if (!els) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight' && i < STEPS.length - 1) step(i + 1); if (e.key === 'ArrowLeft' && i) step(i - 1); });
document.querySelectorAll('.tourlink').forEach(a => a.onclick = e => { e.preventDefault(); start(); });
let seen = false; try { seen = localStorage.getItem('ss-toured'); } catch {}
if (location.search.includes('tour')) { history.replaceState(null, '', location.pathname); start(); } else if (!seen && !location.hash) setTimeout(start, 1800);
}
