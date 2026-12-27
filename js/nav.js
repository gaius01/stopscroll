/* The phone menu. Loaded in the head, so the small header is right from the first paint. */
document.documentElement.classList.add('hasmenu');
addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('header.top nav'), root = document.documentElement, rest = [...document.querySelectorAll('main, footer')]; if (!nav) return;
  const b = document.createElement('button'); b.className = 'menu'; b.type = 'button'; b.textContent = 'Menu'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', nav.id = 'nav'); nav.before(b);
  const set = on => { if (on === root.classList.contains('menuon')) return; root.classList.toggle('menuon', on); b.textContent = on ? 'Close' : 'Menu'; b.setAttribute('aria-expanded', on); rest.forEach(m => m.inert = on); };
  b.onclick = () => set(!root.classList.contains('menuon'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menuon')) { set(false); b.focus(); } });
  matchMedia('(max-width:760px)').addEventListener('change', () => set(false)); addEventListener('pageshow', () => set(false));
});
