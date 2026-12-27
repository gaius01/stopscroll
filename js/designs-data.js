/* Every design on the site. Each ad is a function, so its words, colours and typeface can be changed and exported. */
{
const W = 1080, H = 1350, P = () => Poster;
let SRC = k => `assets/${k}.webp`;
const img = (k, x, y, w, h, extra = '') => `<image href="${SRC(k)}" x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;
/* Text that shrinks until it fits its box. */
const fit = (text, font, x, y, max, size, lines, fill, anchor = 'start') => {
  let s = size, w; do { w = P().wrap(text, font, s, max); s -= 3; } while ((w.lines.length > lines || w.width > max) && s > 24); s += 3;
  const f = P().FONTS[font], step = s * f.lh;
  return { size: s, bottom: y + s * .82 + (w.lines.length - 1) * step + s * .16, svg: w.lines.map((l, i) => `<text x="${x}" y="${y + s * .82 + i * step}" font-family="'${font}',sans-serif" font-weight="${f.weight}" font-size="${s}" letter-spacing="${s * f.track}" text-anchor="${anchor}" fill="${fill}">${P().esc(l)}</text>`).join('') };
};
const read = c => P().contrast(c, '#0b0b0b') >= P().contrast(c, '#ffffff') ? '#0b0b0b' : '#ffffff';
const small = (t, x, y, fill, max = 700, size = 36, anchor) => t ? fit(t, 'Radio Canada Big', x, y, max, size, 3, fill, anchor).svg : '';
const dots = (id, c, r = 9, gap = 34) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="${gap / 2}" cy="${gap / 2}" r="${r}" fill="${c}"/></pattern>`;
const hushHead = (x, y, w) => img('octavia', x, y, w, w * 1.6095) + img('band', x - w * .17, y - w * .17, w * 1.3, w * .94, 'preserveAspectRatio="none"');

const ADS = [
  { id: 'poppa', kind: 'Product', brand: 'POPPA', headline: 'Drink loud', sub: 'Blood orange soda. 330 ml of noise.', font: 'Gasoek One', ground: '#ffd400', ink: '#0b0b0b', accent: '#ff7ab6', of: 'a blood orange soda',
    why: 'The can is tilted, oversized and sits between the two words, so your eye reads word, product, word. The fruit tells you the flavour without a sentence.',
    draw: o => { const [a, ...b] = o.headline.split(' '); return `<circle cx="540" cy="700" r="470" fill="${o.accent}"/>` + fit(a, o.font, 540, 56, 980, 380, 1, o.ink, 'middle').svg + fit(b.join(' '), o.font, 540, 934, 980, 380, 1, o.ink, 'middle').svg + img('slice', 40, 520, 250, 253, 'transform="rotate(-24 165 646)"') + img('can', 283, 268, 514, 784) + img('slice', 770, 690, 280, 283, 'transform="rotate(38 910 830)"') + img('slice', 772, 330, 150, 152, 'transform="rotate(70 847 406)"') + small(o.sub, 540, 1272, o.ink, 960, 36, 'middle'); } },
  { id: 'hush', kind: 'Art', brand: 'Hush', headline: 'Two thousand years of peace and quiet.', sub: 'Hush One. Noise-cancelling headphones.', font: 'Radio Canada Big', ground: '#ff5a1f', ink: '#0b0b0b', accent: '#ffc400', of: 'noise-cancelling headphones',
    why: 'A Roman empress in blue headphones is odd enough to stop you, and it proves the claim: she hasn’t been disturbed in 2,000 years.',
    draw: o => fit(o.headline, o.font, 70, 66, 940, 124, 3, o.ink).svg + `<circle cx="540" cy="930" r="410" fill="${o.accent}"/>` + hushHead(210, 556, 660) + small(o.sub, 70, 1262, read(o.ground), 900, 34).replace(/^/, `<path d="M0 1232H1080V1350H0Z" fill="${o.ground}"/>`) },
  { id: 'loop', kind: 'People', brand: 'Loop', headline: 'Wear the whole circle.', sub: 'Loop. Hoops in recycled silver.', font: 'Gasoek One', ground: '#6a2cf5', ink: '#ffffff', accent: '#ffc400', of: 'silver hoop earrings',
    why: 'The product is tiny, so the design makes it huge: two giant rings echo her earrings and frame her face.',
    draw: o => `<circle cx="330" cy="830" r="290" fill="none" stroke="${o.accent}" stroke-width="54"/><circle cx="800" cy="800" r="350" fill="none" stroke="${o.accent}" stroke-width="54"/>` + img('braids', 184, 372, 900, 1199) + fit(o.headline, o.font, 64, 60, 950, 150, 2, o.ink).svg + `<path d="M0 1240H1080V1350H0Z" fill="${o.ground}"/>` + small(o.sub, 64, 1272, o.ink, 900, 36) },
  { id: 'lull', kind: 'Product', brand: 'lull', headline: 'Do less, on purpose.', sub: 'Iced tea with nothing to prove. Rose, hibiscus, lemon.', font: 'Caprasimo', ground: '#ffd9e2', ink: '#173f35', accent: '#ff6b3d', of: 'a calm iced tea',
    why: 'Three flavours, three colours, one shape. Repeating the same can says “range” faster than any list.',
    draw: o => `<circle cx="540" cy="860" r="440" fill="${o.accent}"/>` + fit(o.headline, o.font, 70, 66, 940, 186, 2, o.ink).svg + `<ellipse cx="540" cy="1158" rx="490" ry="34" fill="#0b0b0b" opacity=".2"/>` + img('tins', 40, 526, 1000, 641) + small(o.sub, 70, 1240, o.ink, 940, 36) },
  { id: 'pocket', kind: 'Art', brand: 'Pocket', headline: 'Old money. New app.', sub: 'Pocket. Banking without the marble lobby.', font: 'Radio Canada Big', ground: '#0a4dff', ink: '#ffffff', accent: '#c8f53c', of: 'a banking app',
    why: 'Old and new collide in one picture. The sunglasses do the joke, so the headline can stay short and dry.',
    draw: o => `<path d="M0 760L1080 520V1350H0Z" fill="${o.accent}"/>` + fit(o.headline, o.font, 66, 60, 950, 190, 2, o.ink).svg + img('aphrodite', 236, 440, 610, 805) + img('shades', 339, 861, 440, 137, 'transform="rotate(3 559 930)"') + `<path d="M0 1244H1080V1350H0Z" fill="#0b0b0b"/>` + small(o.sub, 66, 1274, '#ffffff', 950, 35) },
  { id: 'tempo', kind: 'People', brand: 'Tempo', headline: 'Start before you’re ready.', sub: 'Tempo Run Club. Every Tuesday, any pace.', font: 'Bowlby One', ground: '#e6ff2a', ink: '#0b0b0b', accent: '#ff3d2e', of: 'a running club',
    why: 'He’s caught in the second before the start. The slope and the lean both push your eye to the right, where he’s about to go.',
    draw: o => `<defs>${dots('d-tempo', o.ink, 7, 30)}</defs><path d="M0 830L1080 610V1350H0Z" fill="${o.accent}"/><path d="M0 830L1080 610V690L0 910Z" fill="url(#d-tempo)"/>` + fit(o.headline, o.font, 62, 60, 960, 146, 3, o.ink).svg + `<ellipse cx="540" cy="1222" rx="430" ry="22" fill="#0b0b0b" opacity=".3"/>` + img('sprint', 112, 420, 860, 805) + small(o.sub, 62, 1272, read(o.accent), 950, 36) },
  { id: 'nerve', kind: 'Product', brand: 'Nerve', headline: 'Smells like yes.', sub: 'Nerve, eau de parfum. Pink pepper and bad ideas.', font: 'Caprasimo', ground: '#ffc2d1', ink: '#4d0510', accent: '#ff6b48', lock: true, of: 'a perfume',
    why: 'Glass, one light and one colour family. When the object is beautiful, get out of its way.',
    draw: o => img('scent', 0, -110, 1080, 1350) + `<path d="M0 1010H1080V1350H0Z" fill="${o.accent}"/>` + fit(o.headline, o.font, 66, 1052, 950, 146, 1, o.ink).svg + small(o.sub, 66, 1240, read(o.accent), 950, 36) },
  { id: 'both', kind: 'People', brand: 'Both', headline: 'Matching is cheating.', sub: 'Both. Printed jackets, no two alike.', font: 'Londrina Solid', ground: '#12b5a0', ink: '#0b0b0b', accent: '#ff4f9e', of: 'printed jackets',
    why: 'Two people, two prints, one attitude. The torn colour blocks behind them are as mismatched as the jackets.',
    draw: o => `<path d="M0 620L90 600L170 640L280 596L400 630L548 590V1350H0Z" fill="${o.accent}"/><path d="M540 520L640 556L760 510L880 548L980 505L1080 540V1350H540Z" fill="#ffd400"/>` + fit(o.headline, o.font, 62, 56, 960, 226, 2, o.ink).svg + img('duo', 190, 512, 700, 915) + `<path d="M0 1244H1080V1350H0Z" fill="#0b0b0b"/>` + small(o.sub, 62, 1274, '#ffffff', 950, 35) },
  { id: 'dew', kind: 'Product', brand: 'dew', headline: 'Drink up, face.', sub: 'A water cream for thirsty skin. 50 ml.', font: 'Bowlby One', ground: '#bfa8ff', ink: '#14213d', accent: '#ffffff', of: 'a water cream',
    why: 'A wobbly stack makes a calm product feel alive. Lime on lilac is unusual for skincare, so people remember it.',
    draw: o => `<circle cx="760" cy="720" r="440" fill="${o.accent}" opacity=".55"/>` + img('jars', 512, 92, 520, 1178) + fit(o.headline.replace(/ /g, '\n'), o.font, 62, 90, 440, 160, 4, o.ink).svg + small(o.sub, 66, 1130, o.ink, 400, 38) },
  { id: 'form', kind: 'People', brand: 'FORM', headline: 'FORM', sub: 'Autumn coats, cut to stand up straight.', font: 'Radio Canada Big', ground: '#ff9fc0', ink: '#c8102e', accent: '#ff5a1f', of: 'a tailored coat label',
    why: 'The oldest trick on the newsstand: run the title edge to edge, then let her head cover part of it. It adds depth and still reads.',
    draw: o => `<path d="M0 690H1080V1350H0Z" fill="${o.accent}"/>` + fit(o.headline, o.font, 540, 40, 1030, 430, 1, o.ink, 'middle').svg + img('jacket', 62, 238, 886, 1262) + `<path d="M0 1244H1080V1350H0Z" fill="#0b0b0b"/>` + small(o.sub, 62, 1274, '#ffffff', 950, 35) },
  { id: 'stem', kind: 'Art', brand: 'Stem', headline: 'Say sorry properly.', sub: 'Stem. Flowers by six, forgiven by seven.', font: 'Caprasimo', ground: '#ff8fb8', ink: '#4a0719', accent: '#4a0719', of: 'a florist',
    why: 'A Dutch still life from 1606 has more drama than any stock bouquet. The flat pink makes it feel like today.',
    draw: o => `<svg x="50" y="50" width="980" height="880" viewBox="60 60 960 862" preserveAspectRatio="xMidYMid slice">${img('flowers', 0, 0, 1080, 1291)}</svg>` + fit(o.headline, o.font, 54, 972, 972, 136, 2, o.ink).svg + small(o.sub, 54, 1256, o.ink, 960, 36) },
  { id: 'bluehour', kind: 'Art', brand: 'Blue Hour', headline: 'Blue Hour', sub: 'Late jazz in the gallery. First Fridays.', font: 'Gasoek One', ground: '#062b2e', ink: '#ffe14a', accent: '#ff4f5e', of: 'a jazz night at a gallery',
    why: 'Van Gogh already chose the palette. The type sits on slabs, so it stays readable over all that brushwork.',
    draw: o => img('adeline', -40, 0, 1355, 1350) + (() => { const t = fit(o.headline.replace(' ', '\n'), o.font, 66, 880, 900, 190, 2, o.ink); return `<path d="M0 ${842}L1080 800V1350H0Z" fill="${o.ground}"/>` + t.svg; })() + small(o.sub, 66, 1268, read(o.ground), 950, 36) },
  { id: 'elder', kind: 'People', brand: 'Good Beard', headline: 'Growing old, brilliantly.', sub: 'Good Beard oil. For the long game.', font: 'Radio Canada Big', ground: '#000000', ink: '#ffffff', accent: '#ffd400', lock: true, of: 'a beard oil',
    why: 'Black, white and a stare. No props and no colour, so every line on his face becomes the design.',
    draw: o => img('elder', 175, 330, 816, 1021) + fit(o.headline, o.font, 62, 58, 960, 150, 2, o.ink).svg + small(o.sub, 62, 1272, o.accent, 950, 36) },
  { id: 'tiger', kind: 'Art', brand: 'Paper Tiger', headline: 'Bites back.', sub: 'Paper Tiger chilli oil. Handle with rice.', font: 'Bowlby One', ground: '#e4002b', ink: '#ffffff', accent: '#ffd400', of: 'a chilli oil',
    why: 'A Korean tiger from the 1800s already looks like a label. One yellow sun behind the print pulls it into the present.',
    draw: o => `<circle cx="720" cy="640" r="520" fill="${o.accent}"/><g transform="rotate(4 620 640)"><rect x="344" y="66" width="556" height="1030" fill="#0b0b0b" opacity=".3"/>${img('tiger', 330, 50, 556, 1038)}</g>` + `<path d="M0 960H1080V1350H0Z" fill="${o.ground}"/>` + fit(o.headline, o.font, 58, 1000, 964, 190, 1, o.ink).svg + small(o.sub, 62, 1262, o.ink, 950, 36) },
  { id: 'north', kind: 'People', brand: 'North of Fine', headline: 'Cold is a compliment.', sub: 'North of Fine. Coats for proper weather.', font: 'Radio Canada Big', ground: '#c9dbe8', ink: '#0f1f2b', accent: '#c8372b', of: 'an outdoor coat brand',
    why: 'His hat is the only warm colour, so the accent bar repeats it. Everything else feels like the temperature.',
    draw: o => `<path d="M0 0H250V790H0Z" fill="${o.accent}"/>` + img('beanie', 300, 0, 780, 790) + fit(o.headline, o.font, 62, 850, 960, 180, 2, o.ink).svg + small(o.sub, 66, 1262, o.ink, 950, 36) },
];
window.ADS = ADS;
window.adSVG = (ad, over = {}, src) => {
  const keep = SRC; if (src) SRC = src;
  try { const o = { ...ad, ...over }; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${P().esc(`${o.brand} poster: ${o.headline}`)}"><rect width="${W}" height="${H}" fill="${o.ground}"/>${ad.draw(o)}</svg>`; }
  finally { SRC = keep; }
};
window.hushHead = hushHead;
/* Loads a picture as data, so the export works even when the site is opened straight from a folder. */
window.loadData = keys => Promise.all(keys.map(k => (window.IMG || {})[k] ? 0 : new Promise((ok, no) => { const s = document.createElement('script'); s.src = `assets/data/${k}.js`; s.onload = ok; s.onerror = no; document.head.append(s); })));
}
window.CARTOONS = [
  { art: 'snail', ground: '#ff7ab6', ink: '#0b0b0b', font: 'Gasoek One', size: 158, artSize: 960, headline: 'We fixed the snail.', sub: 'Dash & Shell. Across town in an hour.', handle: 'dashandshell.example', idea: 'A courier’s worst insult, with a rocket tied to it. The joke admits what everyone thinks about deliveries.', type: 'One very heavy, very wide face. It feels like a parcel stamp, and it holds its own beside the rocket.', colour: 'Pink ground, red shell. Couriers are usually yellow or brown, so this one can’t be mistaken for them.', ask: 'A snail with a rocket strapped to its shell, for a one-hour courier. Pink background.' },
  { art: 'ghost', ground: '#3b2bd9', ink: '#ffffff', font: 'Caprasimo', size: 124, headline: 'Whites, back\nfrom the dead.', sub: 'Stain removal at Canal Street Wash.', handle: 'canalstreetwash.example', artSize: 800, idea: 'A sheet on a washing line is already half a ghost. Two pegs do the rest.', type: 'A soft, bouncy serif. Spooky lettering would tell the joke twice.', colour: 'The deep violet makes the white sheet the brightest thing on the poster, which is the whole promise.', ask: 'A friendly ghost pegged to a washing line, for a laundrette’s stain removal. Deep violet background.' },
  { art: 'cactus', ground: '#ffe14a', ink: '#0b0b0b', font: 'Bowlby One', size: 112, headline: 'What could possibly go wrong?', sub: 'Hold Insurance. For the hugs you regret.', handle: 'hold.example', artSize: 770, idea: 'You see the disaster a second before it happens. That tension keeps people looking.', type: 'Chunky and cheerful, so the balloon’s face can do the worrying.', colour: 'Three loud colours, each with one job: ground, danger, victim.', ask: 'A cactus reaching out to hug a nervous balloon, for an insurance company. Bright yellow background.' },
  { art: 'egg', ground: '#0fb5a6', ink: '#0b0b0b', font: 'Londrina Solid', size: 156, headline: 'Up at the\ncrack of noon.', sub: 'All-day breakfast, Hotel Sunny Side.', handle: 'sunnyside.example', artSize: 800, idea: 'Breakfast on holiday from breakfast. The product is the character, so nobody wonders what’s for sale.', type: 'Hand-cut capitals and curves, like the sign on a beach hut.', colour: 'Pool green makes a small yolk feel like the sun.', ask: 'A fried egg in sunglasses on a sun lounger, for a hotel’s all-day breakfast. Pool-green background.' },
  { art: 'cow', ground: '#ffc400', ink: '#0b0b0b', font: 'Radio Canada Big', size: 168, headline: 'Never\nboring.', sub: 'Mauve Dairy. Milk with ideas.', artSize: 900, artY: 470, idea: 'One wrong colour on a familiar animal. The gum gives it an attitude in a single shape.', type: 'A calm sans, because the cow is already shouting.', colour: 'Purple and yellow sit opposite each other, so the edge between them almost hums.', ask: 'A purple cow blowing pink bubble gum, staring at the viewer, for a dairy. Yellow background.' },
  { art: 'patient', ground: '#c8102e', ink: '#ffffff', font: 'Gasoek One', size: 128, headline: 'Get well soon, poster.', sub: 'A clinic for tired designs. Saturdays.', handle: 'posterclinic.example', artSize: 860, idea: 'A poster about bad posters. Putting it in a hospital bed makes the critique kind.', type: 'Wide and blunt, like a ward sign.', colour: 'Hospital red, with the patient in jaundiced yellow.', ask: 'A sick poster in a hospital bed with a thermometer, for a design workshop. Red background.' },
  { art: 'washer', ground: '#a9d6f5', ink: '#0b0b0b', font: 'Bowlby One', size: 124, headline: 'In by nine. Dry by six.', sub: 'Leave a bag on your way to work.', handle: 'canalstreetwash.example', artSize: 750, idea: 'Not every poster needs a joke. Show the thing, very large, and give people two times to remember.', type: 'Heavy and round, like the machine.', colour: 'Clean blue, with one pink shirt to find.', ask: 'A big friendly washing machine with one pink shirt inside, for a same-day laundry. Pale blue background.' },
];
