/* Every editable thing on the site, posters and brand templates, behind one interface. Used by the editor, the shelf, Designs and Brands. */
{
const esc = Poster.esc;
const KEYS = { poppa: ['can', 'slice'], hush: ['octavia', 'band'], loop: ['braids'], lull: ['tins'], pocket: ['aphrodite', 'shades'], tempo: ['sprint'], nerve: ['scent'], both: ['duo'], dew: ['jars'], form: ['jacket'], stem: ['flowers'], bluehour: ['adeline'], elder: ['elder'], tiger: ['tiger'], north: ['beanie'] };
const CREDIT = { hush: ['Bust of Empress Claudia Octavia, 50–70 CE', 'https://clevelandart.org/art/1925.943'], pocket: ['Head of Aphrodite, about 100–200 CE', 'https://clevelandart.org/art/1926.53'], stem: ['Ambrosius Bosschaert, Flowers in a Glass, 1606', 'https://clevelandart.org/art/1960.108'], bluehour: ['Vincent van Gogh, Adeline Ravoux, 1890', 'https://clevelandart.org/art/1958.31'], tiger: ['Tiger Family, Korea, late 1800s', 'https://clevelandart.org/art/1997.148'] };
const PHOTO = {"loop": ["Matt Moloney", "https://stocksnap.io/photo/urban-fashion-3SSVDFKER2"], "tempo": ["William Stitt", "https://stocksnap.io/photo/people-man-EG7KI8FXPR"], "both": ["EVG Photos", "https://stocksnap.io/photo/retro-woman-RPNR8Z1UW0"], "form": ["Kris Kemp", "https://stocksnap.io/photo/fashion-model-ZI3P3U28P8"], "elder": ["George Desipris", "https://stocksnap.io/photo/oldman-portrait-TTOM5R7SFF"], "north": ["Christopher Burns", "https://stocksnap.io/photo/bonnet-people-2KNGOEV8OU"]};
const toon = c => ({ id: 'toon-' + c.art, kind: 'Cartoon', brand: c.sub.split('.')[0], ...c, accent: null, why: c.idea, toon: true });
const LEAD = ['both', 'hush', 'tempo', 'pocket', 'loop', 'form', 'bluehour', 'elder', 'stem', 'nerve', 'tiger', 'north', 'dew', 'poppa', 'lull'];
const posters = [...LEAD.map(id => ADS.find(a => a.id === id)), ...CARTOONS.map(toon)].map(d => ({
  key: 'poster/' + d.id, id: d.id, group: d.kind, title: d.brand, note: d.why, d, formats: ['post'],
  base: { headline: d.headline, sub: d.sub, font: d.font, ground: d.ground, ink: d.ink, ...(d.accent && { accent: d.accent }) },
  text: [['headline', 'Headline', 60], ['sub', 'Small line', 90]], colours: [['ground', 'Background'], ['ink', 'Headline'], ['accent', 'Accent']],
  images: KEYS[d.id] || [], swap: (KEYS[d.id] || [])[0], ask: d.ask || d.why, of: d.of,
  locked: !!d.lock, pack: ['poppa', 'lull', 'nerve', 'dew'].includes(d.id),
  credit: CREDIT[d.id] ? ['Artwork', CREDIT[d.id][0], CREDIT[d.id][1], 'Cleveland Museum of Art'] : PHOTO[d.id] ? ['Photo', PHOTO[d.id][0], PHOTO[d.id][1], 'StockSnap'] : null,
}));
const brands = SYSTEMS.map(s => ({
  key: 'brand/' + s.id, id: s.id, group: 'Brand', title: s.name, from: s.from, note: s.idea, rules: s.rules, formats: Object.keys(FORMATS), base: { ...s.sample },
  text: [['name', 'Brand name', 24], ['line', 'What you do', 44], ['head', 'Headline', 60]], colours: [['c', 'Main colour']], images: [...(s.need || []), ...(s.img ? [s.img] : [])], swap: s.img, of: s.of, ask: s.rules.join(' '),
}));
const all = [...posters, ...brands], edits = {};
try { Object.assign(edits, JSON.parse(localStorage.getItem('ss-edits') || '{}')); } catch {}
const file = k => `assets/${k}.webp`;
/* Cartoon posters: shrink the words so a longer headline never runs into the drawing. */
function cartoon(d, o) { const room = Poster.poster(d), limit = Math.max(room.textBottom, room.artTop + 10); let size = d.size, r; do { r = Poster.poster({ ...d, ...o, size }); size -= 4; } while (size > 40 && (r.textBottom > limit + 2 || r.headWidth > r.max)); return r.svg; }
function svg(it, fmt = 'post', src = file) {
  const { photo, ...o } = { ...it.base, ...edits[it.key] };
  if (it.group === 'Brand') return brandSVG(it.id, fmt, { ...o, ...(photo && it.swap ? { img: photo } : {}) }, src);
  if (it.d.toon) return cartoon(it.d, o);
  const out = adSVG(it.d, o, k => photo && k === it.swap ? photo : src(k));
  return photo && !photo.startsWith('data:image/png') ? out.replace(/<image href="data:image\/jpeg[^>]*>/g, t => t.includes('preserveAspectRatio') ? t : t.replace('<image', '<image preserveAspectRatio="xMidYMid slice"')) : out;
}
const size = (it, fmt = 'post') => FORMATS[it.group === 'Brand' ? fmt : 'post'].slice(1);
async function download(it, fmt = 'post') {
  await loadData(it.images); const [w, h] = size(it, fmt), v = { ...it.base, ...edits[it.key] }, n = (v.name || it.id).trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'design';
  Poster.save(await Poster.toPNG(svg(it, fmt, k => IMG[k]), w, h), `${n}${it.group === 'Brand' ? '-' + it.id + '-' + fmt : ''}.png`);
}
function set(it, patch) {
  const e = { ...edits[it.key], ...patch }; for (const k in e) if (e[k] === undefined || e[k] === it.base[k]) delete e[k];
  Object.keys(e).length ? edits[it.key] = e : delete edits[it.key]; keep();
}
/* Colours that stay readable on this design. Two posters have a photo with a fixed background. */
function suit(it, { ground, ink, accent }) {
  const ok = (a, b) => Poster.contrast(a, b) >= 3 ? a : Poster.contrast(b, '#0b0b0b') > Poster.contrast(b, '#ffffff') ? '#0b0b0b' : '#ffffff';
  if (it.group === 'Brand') return { c: ground };
  if (it.id === 'nerve') return { accent: ground, ink: ok(ink, ground) };
  if (it.id === 'elder') return { ink: ok(accent && accent !== '#0b0b0b' ? accent : ink, '#000000'), accent: Poster.contrast(ground, '#000000') >= 4.5 ? ground : '#ffffff' };
  return { ground, ink: ok(ink, ground), ...(it.base.accent && accent && { accent }) };
}
function keep() { try { localStorage.setItem('ss-edits', JSON.stringify(Object.fromEntries(Object.entries(edits).map(([k, { photo, ...r }]) => [k, r])))); } catch {} }
async function readPhoto(f) { const u = URL.createObjectURL(f); try { const im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL(f.type === 'image/png' || f.type === 'image/webp' ? 'image/png' : 'image/jpeg', .88); } finally { URL.revokeObjectURL(u); } }

/* The shelf: every other design, each with Edit and Download. */
const FILTERS = ['All', 'People', 'Art', 'Product', 'Cartoon', 'Brand'];
function shelf(root, { except = () => null } = {}) {
  let kind = 'All';
  root.innerHTML = `<div class="sw" role="group" aria-label="Show">${FILTERS.map(k => `<button aria-pressed="${k === 'All'}" data-f="${k}">${k === 'Brand' ? 'Brand templates' : k}</button>`).join('')}</div><p class="hint" role="status"></p><div class="shelf"></div><button class="btn more8" hidden></button>`;
  const [bar, note, grid, more] = root.children, phone = matchMedia('(max-width:600px)'); let open = false;
  const draw = () => { const list = all.filter(i => i.key !== except() && (kind === 'All' || i.group === kind)), cut = phone.matches && !open && list.length > 10; more.hidden = !cut; more.textContent = `Show all ${list.length}`; grid.innerHTML = (cut ? list.slice(0, 8) : list).map(i => `<article><a class="pic" href="edit.html#${i.key}" aria-hidden="true" tabindex="-1">${svg(i)}</a><div><b>${esc(i.title)}</b><span class="row"><a href="edit.html#${i.key}" aria-label="Edit ${esc(i.title)}">Edit</a><button data-d="${i.key}" aria-label="Download ${esc(i.title)}">Download</button></span></div></article>`).join(''); };
  phone.addEventListener('change', () => draw()); more.onclick = () => { open = true; draw(); grid.children[8]?.querySelector('.row a').focus({ preventScroll: true }); };
  bar.onclick = e => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.f; open = false; for (const x of bar.children) x.setAttribute('aria-pressed', x === b); draw(); };
  grid.onclick = async e => { const b = e.target.closest('[data-d]'); if (!b) return; b.disabled = true; b.textContent = 'Preparing'; note.textContent = ''; try { await download(all.find(i => i.key === b.dataset.d)); } catch { note.textContent = 'The download didn’t work. Reload the page and try again.'; } b.disabled = false; b.textContent = 'Download'; };
  draw(); return draw;
}
window.Catalog = { all, edits, get: k => all.find(i => i.key === k), svg, size, set, download, readPhoto, shelf, suit };
}
