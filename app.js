import * as L from './logic.js';

// Small helpers: build elements without innerHTML, and keep data on this device only.
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && !k.includes('-') ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids.flat().filter((x) => x != null && x !== false)); return e; };
const app = document.getElementById('app');
// Leave out empty parts, which the browser would otherwise print as the word "null".
{ const put = Element.prototype.replaceChildren; Element.prototype.replaceChildren = function (...k) { put.call(this, ...k.filter((x) => x != null && x !== false)); }; }
const load = (key, fallback) => { try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { return fallback; } };
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ } };
const field = (label, input) => el('label', {}, label, input);
const KEY = 'kitaab-express', day = () => L.dayOf(); let s = load(KEY, L.fresh()), shown = L.journey(s).share, showing = null;
const put = (n) => { s = n; save(KEY, s); draw(); };
const view = el('canvas', { id: 'view', role: 'img' }), head = el('header'), recall = el('section'), log = el('ul', { id: 'log' }), err = el('p', { className: 'err', role: 'alert' });
const book = el('input', { required: true, maxLength: 80, placeholder: 'Malgudi Days' }), pages = el('input', { type: 'number', min: 1, max: 1000, required: true, inputMode: 'numeric', placeholder: '12' }), note = el('textarea', { rows: 2, maxLength: 240, placeholder: 'Swami would rather do anything than arithmetic' });
const form = el('form', { onsubmit: (e) => { e.preventDefault(); try { put(L.read(s, { book: book.value, pages: pages.value, note: note.value, day: day() })); pages.value = note.value = err.textContent = ''; scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { err.textContent = x.message; } } },
  el('h2', {}, 'I just read'), el('div', { className: 'two' }, field('Book', book), field('Pages', pages)), field('One line you want to remember', note), err, el('button', {}, 'Stamp my ticket'));
app.append(head, view, recall, form, el('h2', {}, 'Your tickets'), log);
function draw() {
  const j = L.journey(s), n = L.pages(s), k = L.streak(s, day());
  head.replaceChildren(el('h1', {}, 'Kitaab Express'), el('p', {}, n ? `You are ${j.km === L.STOPS.find(([x]) => x === j.at)[1] ? 'at' : 'past'} ${j.at}. ${j.next} is ${j.pagesLeft} pages away.` : 'Every page is 2 km of track. Read from New Delhi to Kanyakumari.'), n ? el('p', {}, `${n} pages read${k > 1 ? `, ${k} days in a row` : ''}${j.trips ? `, ${j.trips} full journey${j.trips > 1 ? 's' : ''} done` : ''}.`) : null);
  view.setAttribute('aria-label', `A train near ${j.at}`); if (!book.value && s.notes.length) book.value = s.notes.at(-1).book;
  const d = L.due(s, day())[0]; recall.hidden = !d;
  if (d) recall.replaceChildren(el('div', { className: 'ticket' }, el('h2', {}, 'Ticket check!'), el('p', {}, `You read ${d.pages} pages of ${d.book}. What did you want to remember?`), ...(showing === d.id ? [el('q', {}, d.text), el('div', { className: 'row' }, el('button', { onclick: () => { showing = null; put(L.review(s, d.id, true, day())); } }, 'I remembered'), el('button', { className: 'plain', onclick: () => { showing = null; put(L.review(s, d.id, false, day())); } }, 'I had forgotten'))] : [el('button', { onclick: () => { showing = d.id; draw(); } }, 'Show my line')])));
  log.replaceChildren(...(s.notes.length ? s.notes.slice(-30).reverse().map((x) => el('li', {}, el('b', {}, x.book), `, ${x.pages} pages`, x.text ? el('div', {}, x.text) : null)) : [el('li', {}, 'No tickets yet. Even two pages count.')]));
}
const g = view.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function paint(t) {
  const w = view.width = view.clientWidth, h = view.height = 210, j = L.journey(s); shown += (j.share - shown) * (still ? 1 : 0.05); const km = shown * L.TOTAL, R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
  R(0, 0, w, h, '#f6c98b'); g.fillStyle = '#e8593c'; g.beginPath(); g.arc(w * 0.76, 74, 34, 0, 7); g.fill();
  for (const [sp, y, c, a] of [[0.4, 120, '#c99a6b', 26], [1, 146, '#7f9468', 16]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin((x + km * sp * 3) / 70) * a + Math.sin((x + km * sp * 3) / 31) * a * 0.3); g.lineTo(w, h); g.fill(); }
  R(0, 178, w, 32, '#a9794f'); for (let x = -(km * 9) % 22; x < w; x += 22) R(x, 184, 11, 6, '#5a3a2a'); R(0, 181, w, 3, '#3d3a3a');
  const tx = Math.max(150, w * 0.52), b = still ? 0 : Math.sin(t / 160) * 0.8;
  for (const [name, k] of L.STOPS) { const x = tx + (k - km) * 6; if (x > -120 && x < w + 120) { R(x - 2, 118, 4, 62, '#3d3a3a'); g.font = '600 15px Mukta'; const m = g.measureText(name).width + 18; R(x - m / 2, 98, m, 25, '#ffd23f'); g.fillStyle = '#2b2320'; g.textAlign = 'center'; g.fillText(name, x, 116); } }
  for (let c = 0; c < 3; c++) { const x = tx - 44 - c * 50; R(x, 144 + b, 46, 30, c ? '#1f5f7a' : '#8f2d22'); if (c) for (let i = 0; i < 3; i++) R(x + 6 + i * 13, 150 + b, 8, 9, '#ffe9b0'); else { R(x + 24, 132 + b, 8, 12, '#2b2320'); R(x + 2, 136 + b, 16, 8, '#8f2d22'); R(x + 40, 162 + b, 8, 12, '#ffd23f'); } for (const q of [10, 34]) { g.fillStyle = '#2b2320'; g.beginPath(); g.arc(x + q, 176, 6, 0, 7); g.fill(); } }
  if (!still) for (let i = 0; i < 4; i++) { const p = ((t / 900 + i / 4) % 1); g.fillStyle = `rgba(255,255,255,${0.7 - p * 0.7})`; g.beginPath(); g.arc(tx - 16 - p * 60, 126 - p * 34, 5 + p * 9, 0, 7); g.fill(); }
  if (!still || Math.abs(j.share - shown) > 1e-4) requestAnimationFrame(paint);
}
draw(); requestAnimationFrame(paint); if (still) addEventListener('resize', () => requestAnimationFrame(paint)); if (still) form.addEventListener('submit', () => requestAnimationFrame(paint));
