{
const $ = s => document.querySelector(s);
const OPT = {
  headline: ['Unlock Seamless Delivery Solutions For Your Modern Lifestyle', 'We fixed the snail.', 'Slow is over.'],
  sub: ['In today’s fast-paced world, Dash & Shell empowers you with world-class, cutting-edge courier experiences.', 'Dash & Shell. Across town in an hour.'],
  ground: [['#e6dcf7', 'Lilac'], ['#ff7ab6', 'Pink'], ['#ffc400', 'Yellow'], ['#1f4fe0', 'Blue'], ['#0a7a43', 'Green'], ['#0b0b0b', 'Black'], ['#ffffff', 'White']],
  ink: [['#b9a9d6', 'Pale violet'], ['#0b0b0b', 'Black'], ['#ffffff', 'White'], ['#c8102e', 'Red'], ['#ffe14a', 'Lemon']],
  font: ['Arial', 'Radio Canada Big', 'Gasoek One', 'Caprasimo', 'Bowlby One', 'Londrina Solid'],
};
const BAD = { headline: 0, sub: 0, ground: '#e6dcf7', ink: '#b9a9d6', font: 'Arial', size: 66, artSize: 380, margin: 24 };
let s = { ...BAD };
for (const box of document.querySelectorAll('[data-k]')) {
  const k = box.dataset.k;
  box.innerHTML = OPT[k].map((o, i) => k === 'ground' || k === 'ink'
    ? `<label title="${o[1]}"><input type="radio" name="${k}" value="${o[0]}" aria-label="${o[1]}"><span class="c" style="background:${o[0]}"></span></label>`
    : `<label><input type="radio" name="${k}" value="${k === 'font' ? o : i}"><span class="f" ${k === 'font' ? `style="font-family:'${o}'"` : ''}>${Poster.esc(o)}</span></label>`).join('');
}
const data = v => ({ ...v, headline: OPT.headline[v.headline], sub: OPT.sub[v.sub], subSize: v.sub ? 42 : 30, art: 'snail', handle: 'dashandshell.example', bodyFont: v.font === 'Arial' ? 'Arial' : 'Radio Canada Big' });
const words = t => t.split(/\s+/).length;
const YES = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" aria-label="Passed"><path d="M4 13l5 5L20 6"/></svg>', NO = '<svg viewBox="0 0 24 24" fill="none" stroke="#ffc400" stroke-width="3.4" aria-label="Not yet"><path d="M5 5l14 14M19 5L5 19"/></svg>';
let before = 0;
function draw() {
  const d = data(s), r = Poster.poster(d), c = Poster.contrast(s.ground, s.ink), pic = s.artSize ** 2 / (1080 * 1350), n = words(d.headline) + words(d.sub), ratio = s.size / d.subSize;
  $('#paper').innerHTML = r.svg;
  const checks = [
    [s.headline > 0, 'The headline could only be about this courier.', 'That headline could sell anything. Say something only a courier would say.'],
    [n <= 16, `${n} words. People will read them all.`, `${n} words is a leaflet. Get it to 16 or fewer.`],
    [c >= 4.5, `Text contrast is ${c.toFixed(1)}:1. Easy to read.`, `Text contrast is ${c.toFixed(1)}:1. It needs 4.5:1, so move the two colours further apart.`],
    [pic >= .4, 'The snail is doing the talking.', `The snail gets ${Math.round(pic * 100)}% of the space. Give it at least 40%.`],
    [ratio >= 3, `The headline is ${ratio.toFixed(1)} times the small line. No doubt what to read first.`, `The headline is only ${ratio.toFixed(1)} times the small line. Make it at least 3 times.`],
    [s.margin >= 60, 'The words have room to breathe.', 'The words are squashed against the edge. Give them more space.'],
    [r.headWidth <= r.max && r.textBottom <= r.artTop + s.artSize * .25, 'Nothing bumps into anything else.', r.headWidth > r.max ? 'A word is falling off the edge. Make the headline smaller.' : 'The words have hit the snail. Shrink one of them.'],
    [s.font !== 'Arial', 'The typeface has a voice.', 'Arial is what you get when nobody chooses. Pick a face that suits a rocket snail.'],
  ];
  const ok = checks.filter(x => x[0]).length, box = $('#checks');
  box.className = 'checks' + (ok === 8 ? ' win' : '');
  $('#score').textContent = `${ok} of 8`;
  box.innerHTML = `<div class="big">${ok} of 8</div><ul>${checks.map(x => `<li>${x[0] ? YES : NO}<span>${x[0] ? x[1] : x[2]}</span></li>`).join('')}</ul>`;
  $('#done').hidden = ok < 8;
  if (ok === 8) {
    const name = k => OPT[k].find(o => o[0] === s[k])[1].toLowerCase();
    $('#ask').value = `Design a 1080 x 1350 poster for Dash & Shell, a courier that crosses town in an hour.\n\nPicture: a snail with a rocket strapped to its shell. It fills about ${Math.round(pic * 100)}% of the poster, low in the frame, in flat colour with thick black outlines.\nHeadline: “${d.headline}” in ${s.font}, about ${s.size}px, top left.\nSmall line: “${d.sub}” at ${d.subSize}px.\nColour: ${name('ground')} background (${s.ground}), ${name('ink')} text (${s.ink}). Keep text contrast above 4.5:1.\nSpace: keep all text ${s.margin}px from the edges. Nothing overlaps.\nNo other words, no gradients, no badges.`;
    if (before < 8 && !matchMedia('(prefers-reduced-motion: reduce)').matches) $('#paper svg').animate([{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.05) rotate(-2.5deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: 520, easing: 'ease-out' });
  }
  before = ok; return r.svg;
}
function sync() { for (const k of ['size', 'artSize', 'margin']) $('#' + k).value = s[k]; for (const k in OPT) for (const i of document.getElementsByName(k)) i.checked = i.value === String(s[k]); }
$('#f').oninput = e => { const t = e.target, k = t.name || t.id; s[k] = k in OPT && !['headline', 'sub'].includes(k) ? t.value : +t.value; draw(); };
$('#f').onsubmit = e => e.preventDefault();
$('#reset').onclick = () => { s = { ...BAD }; before = 0; sync(); draw(); };
const peek = $('#peek'), on = () => $('#paper').innerHTML = Poster.poster(data(BAD)).svg;
peek.onpointerdown = on; peek.onpointerup = peek.onpointerleave = peek.onpointercancel = peek.onblur = draw; peek.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') on(); }; peek.onkeyup = draw;
$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('#ask').value); b.textContent = 'Copied'; } catch { $('#ask').select(); b.textContent = 'Press Cmd or Ctrl + C'; } setTimeout(() => b.textContent = 'Copy the prompt', 1800); };
$('#png').onclick = async () => Poster.save(await Poster.toPNG(draw(), 1080, 1350), 'dash-and-shell.png');
Poster.fontsReady().then(() => { sync(); draw(); });
}
