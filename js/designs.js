{
const $ = s => document.querySelector(s), wall = $('#wall'), list = Catalog.all.filter(i => i.group !== 'Brand'), BIG = ['both', 'form', 'bluehour', 'pocket', 'tempo', 'nerve'];
let kind = 'All';
/* Older links opened a design on this page. Send them to the editor. */
const old = location.hash.slice(1); if (Catalog.get('poster/' + old)) location.replace('edit.html#poster/' + old);
$('#filter').innerHTML = ['All', 'People', 'Art', 'Product', 'Cartoon'].map(k => `<button aria-pressed="${k === 'All'}">${k}</button>`).join('');
const draw = () => { wall.innerHTML = list.filter(d => kind === 'All' || d.group === kind).map((d, i) => `<div class="tile ${kind === 'All' && BIG.includes(d.id) ? 'big' : ''}" style="animation-delay:${Math.min(i, 10) * 45}ms"><a class="pic" href="edit.html#${d.key}" aria-label="Edit the ${Poster.esc(d.title)} design">${Catalog.svg(d)}</a><span class="acts"><a href="edit.html#${d.key}" tabindex="-1" aria-hidden="true">Edit</a><button data-d="${d.key}" aria-label="Download the ${Poster.esc(d.title)} design">Download</button></span></div>`).join(''); };
$('#filter').onclick = e => { const b = e.target.closest('button'); if (!b) return; kind = b.textContent; for (const x of $('#filter').children) x.setAttribute('aria-pressed', x === b); draw(); };
wall.onclick = async e => { const b = e.target.closest('[data-d]'); if (!b) return; b.disabled = true; b.textContent = 'Preparing'; let ok = true; try { await Catalog.download(Catalog.get(b.dataset.d)); } catch { ok = false; } b.disabled = false; b.textContent = ok ? 'Download' : 'Try again'; };
Poster.fontsReady().then(draw);
}
