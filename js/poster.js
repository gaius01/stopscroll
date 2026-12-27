/* One poster renderer, used by the gallery, the lab and the studio. Returns a standalone SVG string. */
(() => {
const FONTS = {
  'Radio Canada Big': { weight: 700, lh: 1.02, track: -.03 },
  'Gasoek One':       { weight: 400, lh: 1.0,  track: -.01 },
  'Caprasimo':        { weight: 400, lh: 1.0,  track: -.015 },
  'Londrina Solid':   { weight: 900, lh: .96,  track: 0 },
  'Bowlby One':       { weight: 400, lh: 1.04, track: -.02 },
  'Courier Prime':    { weight: 700, lh: 1.05, track: -.03 },
  'Arial':            { weight: 400, lh: 1.1,  track: 0 },
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ctx = document.createElement('canvas').getContext('2d');
function wrap(text, font, size, max) {
  const f = FONTS[font] || FONTS.Arial;
  ctx.font = `${f.weight} ${size}px "${font}"`;
  const width = s => ctx.measureText(s).width + s.length * size * f.track;
  const lines = [];
  for (const part of String(text).split('\n')) {
    let line = '';
    for (const word of part.split(/\s+/)) {
      const next = line ? line + ' ' + word : word;
      if (line && width(next) > max) { lines.push(line); line = word; } else line = next;
    }
    lines.push(line);
  }
  return { lines, width: Math.max(...lines.map(width)) };
}
function textBlock({ text, font, size, x, y, max, fill }) {
  const f = FONTS[font] || FONTS.Arial, w = wrap(text, font, size, max), step = size * f.lh;
  const svg = w.lines.map((l, i) => `<text x="${x}" y="${y + size * .82 + i * step}" font-family="'${font}',sans-serif" font-weight="${f.weight}" font-size="${size}" letter-spacing="${size * f.track}" fill="${fill}">${esc(l)}</text>`).join('');
  return { svg, bottom: y + size * .82 + (w.lines.length - 1) * step + size * .2, width: w.width, lines: w.lines.length };
}
/* o: w,h,ground,ink,font,size,headline,sub,subSize,margin,art,artSize,artX,handle,image,textY */
function poster(o) {
  const w = o.w || 1080, h = o.h || 1350, m = o.margin ?? 80, max = w - m * 2;
  const body = o.bodyFont || 'Radio Canada Big';
  const head = textBlock({ text: o.headline, font: o.font, size: o.size, x: m, y: o.textY ?? m, max, fill: o.ink });
  const sub = o.sub ? textBlock({ text: o.sub, font: body, size: o.subSize || 40, x: m, y: head.bottom + (o.subGap ?? 26), max: Math.min(max, o.subMax || 760), fill: o.subInk || o.ink }) : null;
  const a = o.artSize || 860, ax = o.artX ?? (w - a) / 2, ay = o.artY ?? h - a - 76;
  const art = o.image ? `<image href="${o.image}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`
    : o.art ? `<svg x="${ax}" y="${ay}" width="${a}" height="${a}" viewBox="0 0 600 600" overflow="visible">${ART[o.art]()}</svg>` : '';
  const foot = o.handle ? textBlock({ text: o.handle, font: body, size: o.handleSize || 28, x: m, y: h - m - 24, max, fill: o.ink }).svg : '';
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(o.alt || o.headline)}"><rect width="${w}" height="${h}" fill="${o.ground}"/>${o.behind || ''}${art}${head.svg}${sub ? sub.svg : ''}${foot}</svg>`,
    textBottom: (sub || head).bottom, artTop: ay, artSize: a, headWidth: head.width, max,
  };
}
const lum = hex => {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const fontsReady = () => Promise.all(Object.entries(FONTS).filter(([n]) => n !== 'Arial').map(([n, f]) => document.fonts.load(`${f.weight} 40px "${n}"`).catch(() => {})));

/* Puts the fonts a design uses inside the SVG, so it looks the same as an image or a download. */
function embedFonts(svg) {
  const css = Object.entries(window.FONT_DATA || {}).filter(([n]) => svg.includes(n))
    .map(([n, d]) => `@font-face{font-family:'${n}';src:url(data:font/woff2;base64,${d}) format('woff2');font-weight:${n === 'Radio Canada Big' ? '400 700' : '100 900'}}`).join('');
  return svg.replace(/<svg[^>]*>/, m => `${m}<style>${css}</style>`);
}
async function toPNG(svg, w, h) {
  const url = URL.createObjectURL(new Blob([embedFonts(svg)], { type: 'image/svg+xml' }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0, w, h); await new Promise(r => setTimeout(r, 120)); x.drawImage(img, 0, 0, w, h);
    return await new Promise(r => c.toBlob(r, 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}
function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
window.Poster = { wrap, textBlock, poster, contrast, fontsReady, embedFonts, toPNG, save, esc, FONTS };
})();
