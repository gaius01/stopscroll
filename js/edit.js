/* The editor. The address after # says what to open: poster/hush or brand/shout/post */
{
const $ = s => document.querySelector(s), esc = Poster.esc, page = $('#edit');
const PAL = [['#ffd400', '#0b0b0b', '#ff7ab6'], ['#ff5a1f', '#0b0b0b', '#ffc400'], ['#1f4fe0', '#ffffff', '#ffd400'], ['#0a7a43', '#ffffff', '#ff9fc0'], ['#c8102e', '#ffffff', '#ffc400'], ['#ff9fc0', '#8a0f2c', '#ff5a1f'], ['#e6ff2a', '#0b0b0b', '#ff3d2e'], ['#6a2cf5', '#ffffff', '#c8f53c'], ['#0b0b0b', '#ffffff', '#ff3d2e'], ['#f3f1ec', '#0b0b0b', '#1f4fe0'], ['#0fb5a6', '#0b0b0b', '#ffd400'], ['#173f35', '#f4b6c8', '#e4452b']];
let it, fmt = 'post', past = [], drawShelf, burst = '';
const val = () => ({ ...it.base, ...Catalog.edits[it.key] }), brand = () => it.group === 'Brand', note = t => $('#e-note').textContent = t || '';
const usesColour = k => { const had = Catalog.edits[it.key], a = Catalog.svg(it, fmt).replace(/\b[a-z]\d+\b/g, ''); Catalog.edits[it.key] = { ...had, [k]: '#12ab34' }; const b = Catalog.svg(it, fmt).replace(/\b[a-z]\d+\b/g, ''); had ? Catalog.edits[it.key] = had : delete Catalog.edits[it.key]; return a !== b; };
/* One undo step per burst of typing in the same field. */
function change(patch, tag = '') { if (!tag || tag !== burst) { past.push(JSON.stringify(Catalog.edits[it.key] || {})); if (past.length > 50) past.shift(); } burst = tag; Catalog.set(it, patch); paint(); }
function paint() {
  $('#canvas').innerHTML = Catalog.svg(it, fmt); const v = val(); $('#e-undo').disabled = !past.length; $('#e-reset').disabled = !Catalog.edits[it.key];
  if (!brand()) { const r = Poster.contrast(it.id === 'nerve' ? v.accent : v.ground, v.ink); note(r < 3 ? `The headline is hard to read on that background (${r.toFixed(1)} to 1). Aim for at least 3 to 1.` : ''); } else note();
  if (brand()) document.querySelectorAll('#sizes button').forEach(b => b.firstElementChild.innerHTML = Catalog.svg(it, b.dataset.f));
  const head = v.headline || v.head; $('#e-ai').href = 'studio.html#' + new URLSearchParams({ from: it.key, headline: head.replace('\n', ' '), brief: `${brand() ? `A poster for ${v.name} (${v.line}).` : `A poster${it.of ? ` for ${it.of}` : ''}.`} ${it.ask}` });
}
function fill() {
  const v = val();
  for (const [k] of it.text) { const e = $('#f-' + k); if (e && e !== document.activeElement) e.value = (v[k] || '').replace('\n', ' '); }
  if ($('#f-font')) $('#f-font').value = v.font; document.querySelectorAll('[data-c]').forEach(e => e.value = v[e.dataset.c]);
}
function load() {
  const [path, query] = location.hash.slice(1).split('?'), [a, b, f] = path.split('/'); it = Catalog.get(`${a}/${b}`) || Catalog.all[0]; fmt = brand() && it.formats.includes(f) ? f : 'post'; past = []; burst = '';
  if (query && brand()) { const q = Object.fromEntries(new URLSearchParams(query)); const patch = {}; for (const k of ['name', 'line', 'head', 'c']) if (q[k] && (k !== 'c' || /^#[0-9a-f]{6}$/i.test(q[k]))) patch[k] = q[k].slice(0, 60); try { if (q.photo) patch.photo = sessionStorage.getItem('ss-photo') || undefined; } catch {} Catalog.set(it, patch); history.replaceState(null, '', '#' + path); }
  document.title = `Edit ${it.title} | Stopscroll`;
  $('#panel').innerHTML = `<h1>${esc(it.title)}</h1><p>${esc(it.note)}</p>${it.text.map(([k, l, m]) => `<label class="l" for="f-${k}">${l}</label><input class="in" id="f-${k}" data-t="${k}" maxlength="${m}">`).join('')}
    ${brand() ? '' : `<label class="l" for="f-font">Typeface</label><select class="in" id="f-font">${Object.keys(Poster.FONTS).filter(f => f !== 'Arial').map(f => `<option>${f}</option>`).join('')}</select>`}
    <div class="cols">${it.colours.filter(([k]) => it.base[k] && !(it.locked && k === 'ground') && usesColour(k)).map(([k, l]) => `<label>${l}<input type="color" data-c="${k}"></label>`).join('')}</div>
    <span class="l" id="pl">Ready-made colours</span><div class="pals" role="group" aria-labelledby="pl">${PAL.map((p, i) => `<button data-p="${i}" aria-label="Colours ${i + 1}">${(brand() ? [p[0]] : p).map(c => `<i style="background:${c}"></i>`).join('')}</button>`).join('')}</div>
    ${it.swap ? `<label class="l" for="f-photo">Use your own picture</label><input type="file" id="f-photo" accept="image/*"><p class="hint">A cut-out PNG with no background looks best.${it.pack ? ' The pack here carries an invented name, so swap it before using this for a real product.' : ''}</p>` : ''}
    <p class="hint warn" id="e-note" role="status"></p>
    <p class="hint"><a id="e-ai">Start a fresh version with AI</a>${it.credit ? ` · ${it.credit[0]}: <a href="${it.credit[2]}" target="_blank" rel="noopener">${esc(it.credit[1])}</a>, ${it.credit[3]}, CC0.` : ''}</p>`;
  $('#sizes').hidden = !brand(); $('#sizes').innerHTML = brand() ? it.formats.map(f => `<button data-f="${f}" aria-pressed="${f === fmt}"><span></span>${FORMATS[f][0]}</button>`).join('') : '';
  fill(); paint(); drawShelf ? drawShelf() : drawShelf = Catalog.shelf($('#more'), { except: () => it.key });
}
$('#panel').oninput = e => { const x = e.target; if (x.dataset.t) change({ [x.dataset.t]: x.value || ' ' }, x.dataset.t); else if (x.dataset.c) change({ [x.dataset.c]: x.value }, 'c' + x.dataset.c); else if (x.id === 'f-font') change({ font: x.value }); };
$('#panel').onchange = async e => { burst = ''; if (e.target.id !== 'f-photo' || !e.target.files[0]) return; try { change({ photo: await Catalog.readPhoto(e.target.files[0]) }); } catch { note('That file didn’t open as an image. Try a JPG or PNG.'); } };
page.onclick = async e => {
  const p = e.target.closest('[data-p]'); if (p) { const [ground, ink, accent] = PAL[p.dataset.p]; change(Catalog.suit(it, { ground, ink, accent })); fill(); }
  if (e.target.id === 'e-undo' && past.length) { const b = JSON.parse(past.pop()), ph = Catalog.edits[it.key]?.photo; delete Catalog.edits[it.key]; Catalog.set(it, b); burst = ''; if (ph && !b.photo && $('#f-photo')) $('#f-photo').value = ''; document.activeElement?.blur?.(); fill(); paint(); }
  if (e.target.id === 'e-reset') { const gone = Object.fromEntries(Object.keys(Catalog.edits[it.key] || {}).map(k => [k, undefined])); change(gone); if ($('#f-photo')) $('#f-photo').value = ''; fill(); }
  if (e.target.id === 'e-dl') { const b = e.target; b.disabled = true; b.textContent = 'Preparing'; try { await Catalog.download(it, fmt); } catch { note('The download didn’t work. Reload the page and try again.'); } b.disabled = false; b.textContent = 'Download PNG'; }
};
$('#sizes').onclick = e => { const b = e.target.closest('button'); if (!b) return; fmt = b.dataset.f; history.replaceState(null, '', `#${it.key}/${fmt}`); for (const x of $('#sizes').children) x.setAttribute('aria-pressed', x === b); paint(); };
/* Click words on the design to edit them. */
$('#canvas').onclick = e => { const t = e.target.closest('text'); if (!t) return; const w = t.textContent.trim().toLowerCase(), v = val(), order = brand() ? ['head', 'line', 'name'] : ['headline', 'sub'], k = order.find(k => (v[k] || '').toLowerCase().includes(w)); const f = k && $('#f-' + k); if (f) { f.focus(); f.select(); } };
$('#all').onclick = () => {
  const v = val(), words = brand() ? v.head : v.headline, small = brand() ? v.line : v.sub, colour = brand() ? { ground: v.c, ink: Poster.contrast(v.c, '#0b0b0b') > Poster.contrast(v.c, '#ffffff') ? '#0b0b0b' : '#ffffff', accent: brandPalette(v.c).alt } : { ground: it.id === 'nerve' ? v.accent : v.ground, ink: v.ink, ...(v.accent && it.id !== 'nerve' && { accent: v.accent }) };
  before = JSON.stringify(Catalog.edits); photos = Object.fromEntries(Object.entries(Catalog.edits).map(([k, e]) => [k, e.photo]));
  for (const x of Catalog.all) if (x !== it) Catalog.set(x, x.group === 'Brand' ? { head: words, line: small, ...Catalog.suit(x, colour), ...(brand() && { name: v.name }) } : { headline: words, sub: brand() ? `${v.name}. ${small}` : small, ...Catalog.suit(x, colour) });
  drawShelf(); $('#unall').hidden = false;
};
let before, photos;
$('#unall').onclick = () => { const mine = Catalog.edits[it.key]; for (const k in Catalog.edits) delete Catalog.edits[k]; Object.assign(Catalog.edits, JSON.parse(before)); for (const k in photos) if (photos[k] && Catalog.edits[k]) Catalog.edits[k].photo = photos[k]; if (mine) Catalog.edits[it.key] = mine; Catalog.set(it, {}); drawShelf(); $('#unall').hidden = true; };
addEventListener('hashchange', () => { load(); scrollTo({ top: 0, behavior: 'instant' }); $('#panel h1').tabIndex = -1; $('#panel h1').focus({ preventScroll: true }); });
Poster.fontsReady().then(load);
}
