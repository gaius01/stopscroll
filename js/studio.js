{
const $ = s => document.querySelector(s), esc = Poster.esc;
const SIZES = [['Instagram post', 1080, 1350, '3:4'], ['Square', 1080, 1080, '1:1'], ['Story', 1080, 1920, '9:16'], ['YouTube thumbnail', 1280, 720, '16:9']];
const STYLES = [
  ['Bold cartoon', 'thick black outlines, flat bright colour, one big character with attitude, one shadow shape per object', 'Gasoek One'],
  ['Cut paper', 'layered cut paper, no outlines, hard offset shadows, slightly uneven edges', 'Londrina Solid'],
  ['Screen print', 'three flat inks, chunky shapes, a halftone dot texture made from a small repeating pattern', 'Bowlby One'],
  ['Soft and warm', 'rounded shapes, a close-up subject, gentle neighbouring colours, one bright accent', 'Caprasimo'],
  ['Everyday object', 'the whole design is a real format from the subject’s world, such as a ticket, receipt, map or label', 'Courier Prime'],
  ['Surprise me', 'choose a look that belongs to this subject and that nobody would expect; avoid the first idea that comes to mind', 'Radio Canada Big'],
];
const WHO = [['claude', 'Claude'], ['gemini', 'Gemini'], ['none', 'No key']];
/* $ per million tokens, used only for the rough cost shown after each run. */
const MODELS = [['claude-opus-5-6', 'Claude Opus 5.6 (best results)', 4, 20], ['claude-sonnet-5-6', 'Claude Sonnet 5.6 (about half the price)', 2, 10]];
const radios = (id, list, txt) => $(id).innerHTML = list.map((o, i) => `<label><input type="radio" name="${id.slice(1)}" value="${i}" ${i ? '' : 'checked'}><span class="f">${txt(o)}</span></label>`).join('');
radios('#sizes', SIZES, o => o[0]); radios('#styles', STYLES, o => o[0]); radios('#who', WHO, o => o[1]);
$('#model').innerHTML = MODELS.map(m => `<option value="${m[0]}">${m[1]}</option>`).join('');
const pick = n => +document.querySelector(`input[name=${n}]:checked`).value;
const who = () => WHO[pick('who')][0];
const came = new URLSearchParams(location.hash.slice(1)), from = Catalog.get(came.get('from')); if (came.get('brief')) { $('#brief').value = came.get('brief'); $('#headline').value = came.get('headline') || ''; }

let versions = [], at = -1, run = null, geminiModel = '';
const status = (t, bad) => { $('#status').textContent = t; $('#status').classList.toggle('bad', !!bad); };

/* ---------- The brief ---------- */
function brief() {
  const z = SIZES[pick('sizes')], y = STYLES[pick('styles')];
  return { w: z[1], h: z[2], ratio: z[3], place: z[0], style: y, about: $('#brief').value.trim(), headline: $('#headline').value.trim(), line: $('#line').value.trim() };
}
const RULES = `You are a poster designer with a strong point of view. Follow the brief; where it is silent, use these principles.
- Start with the picture. One striking subject that belongs to the topic and shows something unexpected: a strange scale, a wrong material, an odd pairing, a moment about to go wrong. It fills about two thirds of the frame and would stop someone even with the words removed.
- Few words. Use the headline and small line exactly as given. If no headline is given, write one of six words or fewer in a human voice. Never invent prices, dates, addresses, awards or numbers.
- Text is at least 60px from every edge, at least 4.5:1 contrast with what is directly behind it, and never crosses the subject's face or other text.
- Colour comes from the subject. One dominant flat field, one support colour, one sharp accent.
- Avoid the look of default AI design: purple-to-blue gradients, glows, small capital labels above the headline, badges, pills, rows of icons, emoji, hype words.`;
const briefText = b => `Brief: ${b.about}\nFormat: ${b.place}, ${b.w} x ${b.h} px\nHeadline: ${b.headline || '(write one)'}\nSmall line: ${b.line || '(none, leave it out)'}\nLook: ${b.style[0]}. ${b.style[1]}.`;
const SVG_RULES = b => `Return one complete SVG and nothing else: no commentary, no code fence.
- Root element: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.w} ${b.h}" width="${b.w}" height="${b.h}">.
- Draw the background first, then the subject, then the text, so the picture builds up as it streams.
- Draw recognisable things with confident curves, proper proportions, one light direction and one shadow shape per form. Check that parts join up and nothing important is cut off.
- Only these fonts exist: ${Object.keys(FONT_DATA).join(', ')}. Use at most two; ${b.style[2]} suits this look. Set text with <text>, break lines yourself with separate <text> elements, and size it so the longest line fits inside the margins. Gasoek One and Bowlby One are very wide: allow about 0.8 of the font size per character. Allow about 0.55 for the others.
- No <script>, <foreignObject>, <image>, external links, filters or animation.`;

/* ---------- Showing versions ---------- */
const blob = svg => URL.createObjectURL(new Blob([Poster.embedFonts(svg)], { type: 'image/svg+xml' }));
let shown = '';
async function paint(svg, alt) {
  const url = blob(svg), img = new Image(); img.src = url; img.alt = alt || 'Your design';
  try { await img.decode(); } catch { URL.revokeObjectURL(url); return false; }
  $('#paper').replaceChildren(img); if (shown) URL.revokeObjectURL(shown); shown = url; return true;
}
/* Reads a finished or half-finished SVG safely. DOMParser never runs scripts, and it is only ever shown as an image. */
function clean(text) {
  const i = text.indexOf('<svg'); if (i < 0) return '';
  const end = text.lastIndexOf('</svg>'), doc = new DOMParser().parseFromString(end > i ? text.slice(i, end + 6) : text.slice(i).replace(/<[^>]*$/, ''), 'text/html'), el = doc.querySelector('svg');
  if (!el) return '';
  el.querySelectorAll('script,foreignObject,image,iframe').forEach(n => n.remove());
  const [, , w, h] = (el.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number); if (!w || !h) return '';
  el.setAttribute('width', w); el.setAttribute('height', h);
  return new XMLSerializer().serializeToString(el);
}
function add(v) { versions.push(v); open(versions.length - 1); }
async function open(i) {
  at = i; const v = versions[i]; await paint(v.svg); $('#after').hidden = false; $('#crit').textContent = ''; $('#apply').hidden = true; $('#critique').hidden = v.by !== 'claude';
  $('#strip').replaceChildren(...versions.map((x, j) => { const b = document.createElement('button'), m = new Image(); x.thumb ||= blob(x.svg); m.src = x.thumb; m.alt = `Version ${j + 1}`; b.append(m); b.setAttribute('aria-pressed', j === i); b.onclick = () => { if (!run) open(j); }; return b; }));
}

/* ---------- Claude ---------- */
async function claude(content, { onText, system }) {
  const key = $('#key').value.trim(), m = MODELS.find(x => x[0] === $('#model').value);
  const client = new Anthropic({ apiKey: key, baseURL: 'https://api.anthropic.com', dangerouslyAllowBrowser: true });
  const stream = client.beta.messages.stream({
    model: m[0], max_tokens: 64000, thinking: { type: 'adaptive' }, output_config: { effort: 'medium' },
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    system, messages: [{ role: 'user', content }],
  }, { signal: run.signal });
  let text = ''; stream.on('text', t => { text += t; onText?.(text); });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === 'refusal') throw new Error('Claude declined this brief. Try describing it another way.');
  if (msg.stop_reason === 'max_tokens') throw new Error('The design got too long and was cut off. Ask for something simpler.');
  const u = msg.usage, cost = ((u.input_tokens || 0) * m[2] + (u.output_tokens || 0) * m[3]) / 1e6;
  return { text: msg.content.filter(b => b.type === 'text').map(b => b.text).join(''), cost: `It cost about $${cost < .01 ? cost.toFixed(3) : cost.toFixed(2)} on your account.` };
}
async function claudeDesign(content, b) {
  let last = 0, busy = false;
  status('Claude is thinking about the picture. This can take a minute or two.');
  const r = await claude(content, { system: `${RULES}\n\n${SVG_RULES(b)}`, onText: t => {
    if (busy || performance.now() - last < 600) return; last = performance.now(); const s = clean(t); if (!s) return;
    busy = true; paint(s).finally(() => busy = false); status('Drawing. You’re watching it live.');
  } });
  const svg = clean(r.text); if (!svg) throw new Error('Claude didn’t send back a drawing. Try again.');
  add({ svg, b, by: 'claude' }); status(`Version ${versions.length} is ready. ${r.cost}`);
}

/* ---------- Gemini ---------- */
async function gapi(path, body) {
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/' + path, { method: body ? 'POST' : 'GET', signal: run.signal, headers: { 'x-goog-api-key': $('#key').value.trim(), ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error?.message || `Gemini returned an error (${r.status}).`); e.status = r.status; throw e; } return j;
}
async function geminiDesign(b, change, prev) {
  status('Checking which image models your key can use.');
  if (!geminiModel) {
    const names = ((await gapi('models?pageSize=1000')).models || []).map(m => m.name.replace('models/', ''));
    geminiModel = ['gemini-nano-banana-3', 'gemini-3-pro-image', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-image', 'gemini-2.5-flash-image'].find(n => names.includes(n)) || names.find(n => /gemini.*(image|banana)/.test(n));
    if (!geminiModel) throw new Error('This key can’t use any Gemini image model. Check that billing is on in Google AI Studio.');
  }
  status('Gemini is making the picture. This usually takes under a minute.');
  const scene = change ? `${prev.scene}\n\nChange requested: ${change}` : `Make the picture for a poster. ${b.about}\nLook: ${b.style[1]}.\nOne striking subject that shows something unexpected, large, in the ${b.w > b.h ? 'right two thirds' : 'lower two thirds'}. ${b.w > b.h ? 'The left third' : 'The top third'} is calm, empty, flat background for a headline to be added later. No words, letters, logos or borders anywhere.`;
  const j = await gapi('interactions', { model: geminiModel, input: [{ type: 'text', text: scene }], response_format: { type: 'image', aspect_ratio: b.ratio, image_size: '2K' } });
  const im = (j.steps || []).filter(s => s.type === 'model_output').flatMap(s => s.content || []).find(c => c.type === 'image' && c.data);
  if (!im) throw new Error('Gemini didn’t return a picture. Try describing the scene differently.');
  const mime = im.mime_type || (im.data.startsWith('iVBOR') ? 'image/png' : im.data.startsWith('UklG') ? 'image/webp' : 'image/jpeg'), src = `data:${mime};base64,${im.data}`;
  const ink = await inkFor(src, b);
  const svg = Poster.poster({ w: b.w, h: b.h, ground: '#ffffff', image: src, ink, font: b.style[2], size: Math.round(b.w * (b.w > b.h ? .1 : .125)), headline: wrapLeft(b), sub: b.line, subSize: Math.max(30, Math.round(b.w * .035)), subMax: b.w > b.h ? b.w * .4 : 760, margin: 72 }).svg;
  add({ svg, b, scene, by: 'gemini' }); status(`Version ${versions.length} is ready. The words were added on top, so they’re always spelled right.`);
}
/* Wide thumbnails keep their words in the left third, one or two to a line. */
const wrapLeft = b => { const h = b.headline || ' '; if (b.w < b.h) return h; const o = []; for (const w of h.split(/\s+/)) { if (o.length && (o.at(-1) + ' ' + w).length <= 9) o[o.length - 1] += ' ' + w; else o.push(w); } return o.join('\n'); };
/* Black or white words, whichever reads better on the part of the picture behind them. */
async function inkFor(src, b) {
  const img = new Image(); img.src = src; await img.decode(); const c = document.createElement('canvas'); c.width = 60; c.height = 60; const x = c.getContext('2d', { willReadFrequently: true });
  const wide = b.w > b.h; x.drawImage(img, 0, 0, img.width * (wide ? .4 : 1), img.height * (wide ? 1 : .33), 0, 0, 60, 60);
  const d = x.getImageData(0, 0, 60, 60).data; let l = 0; const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  for (let i = 0; i < d.length; i += 4) l += .2126 * f(d[i]) + .7152 * f(d[i + 1]) + .0722 * f(d[i + 2]);
  return l / 3600 > .18 ? '#0b0b0b' : '#ffffff';
}

/* ---------- Running things ---------- */
function explain(e) {
  if (run?.signal.aborted || e instanceof Anthropic.APIUserAbortError) return 'Stopped.';
  const s = e.status, name = who() === 'gemini' ? 'Gemini' : 'Claude';
  if (s === 401 || (s === 400 && /api key/i.test(e.message))) return `${name} didn’t accept that key. Check that you copied all of it.`;
  if (s === 403) return `That key isn’t allowed to do this. Check its permissions in your ${name} account.`;
  if (s === 429) return 'You’ve hit a limit on your account. Wait a minute, or check your credit.';
  if (s === 400 && /credit|billing/i.test(e.message)) return 'Your account is out of credit. Top it up, then try again.';
  if (s >= 500) return `${name} is busy right now. Try again in a minute.`;
  if (e instanceof Anthropic.APIConnectionError || e instanceof TypeError) return `Couldn’t reach ${name}. Check your connection, or any browser extension that blocks requests.`;
  return e.message;
}
async function go(job) {
  if (run) return;
  if (!$('#key').value.trim()) { status('Add your key first, or choose “No key” to get a prompt.', true); $('#key').focus(); return; }
  run = new AbortController(); const btns = ['#make', '#revise', '#critique', '#apply'].map($); btns.forEach(b => b.disabled = true); $('#stop').hidden = false; $('#paper').classList.add('busy');
  if (innerWidth < 901) $('#paper').scrollIntoView({ block: 'start' });
  try { await job(); } catch (e) { const t = explain(e); status(t, t !== 'Stopped.'); if (at >= 0) paint(versions[at].svg); else example(); }
  finally { run = null; btns.forEach(b => b.disabled = false); $('#stop').hidden = true; $('#paper').classList.remove('busy'); }
}
$('#stop').onclick = () => run?.abort();
$('#make').onclick = () => {
  const b = brief(); if (!b.about) { status('Tell it what you’re making first.', true); return $('#brief').focus(); }
  if (who() === 'none') { $('#prompt').value = `${RULES}\n\n${briefText(b)}\n\nBefore you design, name the first idea that came to mind and throw it away. Then offer me three looks that share no background, picture style or typeface, and wait for me to choose.`; $('#promptbox').hidden = false; $('#prompt').focus(); return; }
  go(() => who() === 'claude' ? claudeDesign(`${briefText(b)}\n\nDesign it.`, b) : geminiDesign(b));
};
const revise = text => {
  const v = versions[at]; if (!text) { status('Say what should change first.', true); return $('#change').focus(); }
  if (v.by !== who()) return status(`This version was made with ${v.by === 'claude' ? 'Claude' : 'Gemini'}. Switch back to it to make changes.`, true);
  go(async () => { v.by === 'claude' ? await claudeDesign(`${briefText(v.b)}\n\nHere is the current design:\n${v.svg}\n\nChange only this and leave everything else exactly as it is: ${text}\n\nReturn the full updated SVG.`, v.b) : await geminiDesign(v.b, text, v); $('#change').value = ''; });
};
$('#revise').onclick = () => revise($('#change').value.trim());
$('#critique').onclick = () => { const v = versions[at]; if (who() !== 'claude') return status('Switch to Claude to get a critique.', true); go(async () => {
  status('Taking a hard look at it.'); $('#crit').textContent = ''; $('#apply').hidden = true;
  const r = await claude(`${briefText(v.b)}\n\nThe design, as SVG:\n${v.svg}`, { system: 'You are a kind, blunt design teacher. Say in one sentence what already works. Then give the three changes that would improve this design most, each as one short instruction with the reason, so a beginner learns why. Consider the idea, hierarchy, contrast, spacing and drawing. Plain text, no markdown, under 130 words.', onText: t => $('#crit').textContent = t });
  $('#crit').textContent = r.text; $('#apply').hidden = false; status(r.cost);
}); };
$('#apply').onclick = () => revise(`Apply these notes:\n${$('#crit').textContent}`);
$('#png').onclick = async () => { const v = versions[at]; Poster.save(await Poster.toPNG(v.svg, v.b.w, v.b.h), `stopscroll-v${at + 1}.png`); };
$('#svg').onclick = () => Poster.save(new Blob([Poster.embedFonts(versions[at].svg)], { type: 'image/svg+xml' }), `stopscroll-v${at + 1}.svg`);
$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('#prompt').value); b.textContent = 'Copied'; } catch { $('#prompt').select(); b.textContent = 'Press Cmd or Ctrl + C'; } setTimeout(() => b.textContent = 'Copy the prompt', 1800); };

function whoChanged() {
  const w = who(), c = w === 'claude'; $('#keyrow').hidden = w === 'none'; $('#nokey').hidden = w !== 'none'; $('#modelrow').hidden = !c; $('#key').value = ''; $('#promptbox').hidden = true; geminiModel = '';
  $('#keylabel').textContent = `Your ${c ? 'Claude' : 'Gemini'} API key`; $('#keylink').href = c ? 'https://platform.claude.com/settings/keys' : 'https://aistudio.google.com/apikey';
  $('#make').textContent = w === 'none' ? 'Write my prompt' : 'Make the poster';
}
$('#who').onchange = whoChanged; whoChanged();
const example = () => { if (from) { $('#paper').innerHTML = Catalog.svg(from); status('This is the design you came from. Press the button and AI will make a new one in the same spirit.'); return; } $('#paper').innerHTML = Poster.poster({ ground: '#0a7a43', ink: '#ffffff', font: 'Gasoek One', size: 150, headline: 'Your idea goes here.', sub: 'Write a brief, then press the button.', art: 'blender', artSize: 760 }).svg; };
Poster.fontsReady().then(() => { example(); Catalog.shelf($('#more')); });
}
