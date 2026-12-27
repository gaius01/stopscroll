{
const $ = s => document.querySelector(s), esc = Poster.esc, o = {}; let cur = SYSTEMS[0], touched = {}, photo = null;
const val = () => ({ ...cur.sample, ...o, ...(photo && cur.img ? { img: photo } : {}) });
const board = $('#board'), say = m => $('#b-note').textContent = m;
$('#pick').innerHTML = SYSTEMS.map(s => `<button data-id="${s.id}" role="tab"><span class="th"></span><strong>${s.name}</strong><em>from ${s.from}</em></button>`).join('');
$('#pick').onclick = e => { const b = e.target.closest('button'); if (b) { choose(b.dataset.id); } };
function sync() { const v = val(); for (const k of ['name', 'line', 'head']) if (document.activeElement !== $('#b-' + k)) $('#b-' + k).value = v[k].replace('\n', ' '); $('#b-c').value = v.c; $('#b-photo').closest('.up').hidden = !cur.img; }
function paint() {
  const v = val(), p = brandPalette(v.c), link = esc(new URLSearchParams({ ...o, ...(photo && cur.img && { photo: 1 }) }).toString());
  board.innerHTML = Object.entries(FORMATS).map(([k, f]) => `<figure class="f-${k}"><div>${brandSVG(cur, k, v)}</div><figcaption><b>${f[0]}</b><span class="row"><a href="edit.html#brand/${cur.id}/${k}?${link}" aria-label="Edit the ${f[0].toLowerCase()}">Edit</a><button data-dl="${k}" aria-label="Download the ${f[0].toLowerCase()}">Download</button></span></figcaption></figure>`).join('') + `<figure class="f-pal"><div>${[p.c, p.alt, cur.id === 'dots' ? p.alt2 : p.deep, cur.id === 'dots' ? p.alt3 : p.pale].map(c => `<span style="background:${c};color:${Poster.contrast(c, '#0b0b0b') > Poster.contrast(c, '#ffffff') ? '#0b0b0b' : '#fff'}">${c}</span>`).join('')}</div><figcaption><b>Colours</b></figcaption></figure>`;
  $('#b-st').href = 'studio.html#' + new URLSearchParams({ from: 'brand/' + cur.id, headline: v.head.replace('\n', ' '), brief: brief(v) });
}
let q; const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(paint); };
const brief = v => `A poster for ${v.name} (${v.line}). Headline: “${v.head}” Follow this system: ${cur.idea.split('. ').slice(-1)[0]} Rules: ${cur.rules.join(' ')} Main colour ${v.c}. Keep it original: don’t use any real brand’s logo, name or typeface.`;
function choose(id, jump = true) {
  cur = SYSTEMS.find(s => s.id === id) || SYSTEMS[0]; for (const b of $('#pick').children) b.setAttribute('aria-selected', b.dataset.id === cur.id);
  $('#how').innerHTML = `<h2>${cur.name}</h2><div><p class="lead">${cur.idea}</p><p class="small"><a href="${cur.src[1]}" target="_blank" rel="noopener">${cur.src[0]}</a></p></div><ol>${cur.rules.map(r => `<li>${r}</li>`).join('')}</ol>`;
  sync(); paint(); history.replaceState(null, '', '#' + cur.id); if (jump) $('#work').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}
for (const k of ['name', 'line', 'head', 'c']) $('#b-' + k).oninput = e => { o[k] = e.target.value || (k === 'c' ? '#000000' : ' '); later(); thumbs(); };
let tq; const thumbs = () => { clearTimeout(tq); tq = setTimeout(() => { for (const b of $('#pick').children) { const s = SYSTEMS.find(x => x.id === b.dataset.id); b.querySelector('.th').innerHTML = brandSVG(s, 'post', { ...(o.name && { name: o.name }), ...(o.line && { line: o.line }), ...(o.head && { head: o.head }), ...(o.c && { c: o.c }) }); } }, 160); };
$('#b-reset').onclick = () => { for (const k in o) delete o[k]; photo = null; $('#b-photo').value = ''; sync(); paint(); thumbs(); };
$('#b-photo').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); photo = c.toDataURL(f.type === 'image/png' ? 'image/png' : 'image/jpeg', .88); URL.revokeObjectURL(u); try { sessionStorage.setItem('ss-photo', photo); } catch {} paint(); say(''); } catch { say('That file didn’t open as an image. Try a JPG or PNG.'); } };
async function save(k) { const v = val(), img = v.img || cur.img; await loadData([...(cur.need || []), ...(img && !img.startsWith('data:') ? [img] : [])]); const [, w, h] = FORMATS[k]; Poster.save(await Poster.toPNG(brandSVG(cur, k, v, x => IMG[x]), w, h), `${v.name.trim().toLowerCase().replace(/\W+/g, '-') || 'brand'}-${k}.png`); }
board.onclick = async e => { const b = e.target.closest('[data-dl]'); if (!b) return; b.disabled = true; try { await save(b.dataset.dl); } catch { say('The download didn’t work. Reload the page and try again.'); } b.disabled = false; };
$('#b-all').onclick = async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Preparing'; try { for (const k in FORMATS) { await save(k); await new Promise(r => setTimeout(r, 350)); } say('All six files are in your downloads. If you only got one, allow multiple downloads for this page.'); } catch { say('The download didn’t work. Reload the page and try again.'); } b.disabled = false; b.textContent = 'Download all six'; };
Poster.fontsReady().then(() => { const [id, n] = decodeURIComponent(location.hash.slice(1)).split('/'); if (n) o.name = n.slice(0, 24); choose(id, !!id); thumbs(); });
}
