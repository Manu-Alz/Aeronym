/* Ejemplo del paso de storyboard: 16 planos del film de Aeronym, con comentarios y aprobación. Igual que el resto de la sala, se guarda solo en este navegador */
(() => {
const KEY = 'aeronym-board', SHOTS = [
  ['You built it.', 'Typed on white. The last word spins: an app, a tool, a shop, "it".', 'Keys, and a ratchet on every spin.'],
  ['You built it, measured', 'The same line, bent and measured letter by letter. Then it breaks into pixels.', 'The first rough hit.'],
  ['Every screen, every detail.', 'The words stay still while the screen changes underneath.', 'Drums come in, one hit per screen.'],
  ['So did everyone else.', 'Windows drop on top of each other until they cover the line.', 'The guitar climbs with each window.'],
  ['NOW', 'Huge letters pass by in pieces, then the whole word drawn in symbols.', 'The loudest moment of the film.'],
  ['make them look.', 'An eye made of symbols turns real, with the product reflected in it. It blinks to black.', 'The voice rises, then everything cuts.'],
  ['look', 'The word in dots, measured. A white flash flips it.', 'Back at once, with a hum.'],
  ['Launch with', 'A swirl of letters that forms pictures.', 'The full song starts.'],
  ['a film,', 'A projector beam, drawn with symbols.', 'The song carries on.'],
  ['a website,', 'Product pages seen from the side, one after another.', 'One hit per page.'],
  ['and ads,', 'One frame changes shape: story, square, landscape.', 'One hit per format.'],
  ['all on the same day.', 'Films seen as a heat map, in strips of light.', 'The guitar gets dirtier.'],
  ['The logo', 'It grows in silence, then opens into a cloud of points.', 'Almost nothing, then a rise.'],
  ['One studio', 'Morning light, first in symbols and then real.', 'Everything comes back.'],
  ['for your whole launch.', 'The fire of a lift-off.', 'The last push before the end.'],
  ['Aeronym. Book a call.', 'The logo lands and the invitation types itself.', 'A final hit, held.']];
const START = [{ n: 2, text: 'Show more screens, and change them faster.', done: true }, { n: 5, text: 'Go closer. The eye should fill the frame.', done: true }];
const tabs = [...document.querySelectorAll('.stages a')], film = tabs[1], gate = $('gate'), tip = $('tip'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let pinned = false;
let b = { notes: START, ok: false }, at = 0;
try { const k = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(k?.notes)) b = k; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {} };
const file = (i, s = '') => `../img/board/${String(i + 1).padStart(2, '0')}${s}.webp`, big = $('b-img');

const thumbs = SHOTS.map(([h], i) => { const li = el('li'), t = el('button'), im = el('img'); t.type = 'button'; im.src = file(i, '-s'); im.alt = ''; im.width = 320; im.height = 180; t.append(im, el('span', String(i + 1))); t.onclick = () => go(i); li.append(t); return li; });
$('b-shots').append(...thumbs);

function go(i) {
  at = (i + SHOTS.length) % SHOTS.length; const [h, d, m] = SHOTS[at].map(x => tr(x));
  big.src = file(at); big.alt = tr('Shot {0}: {1}', at + 1, d);
  $('b-title').textContent = h; $('b-count').textContent = tr('Shot {0} of {1}', at + 1, SHOTS.length); $('b-what').textContent = d; $('b-sound').textContent = tr('Sound: {0}', m); $('b-nl').textContent = tr('Comment on shot {0}', at + 1);
  thumbs.forEach((li, k) => k === at ? li.firstChild.setAttribute('aria-current', 'true') : li.firstChild.removeAttribute('aria-current'));
  new Image().src = file((at + 1) % SHOTS.length);
}
function paint() {
  const open = b.notes.filter(n => !n.done).length; $('storyboard').classList.toggle('approved', b.ok);
  board = { ok: b.ok, seen: !!b.seen, open }; head();
  film.setAttribute('aria-disabled', !b.ok); $('lock').hidden = b.ok; if (b.ok) tell(false); b.ok ? film.removeAttribute('aria-describedby') : film.setAttribute('aria-describedby', 'tip-text');
  const list = [...b.notes].sort((x, y) => x.n - y.n);
  $('b-list').replaceChildren(...list.map(n => {
    const li = el('li', '', n.done ? 'done' : ''), t = el('button'); t.type = 'button'; t.append(el('time', tr('Shot {0}', n.n + 1)), el('span', n.done ? tr(n.text) : n.text), el('small', tr(n.done ? 'Done in version 2' : 'Sent to the team'))); t.onclick = () => { go(n.n); big.scrollIntoView({ block: 'nearest' }); }; li.append(t);
    if (!n.done && !b.ok) { const d = el('button', tr('Remove'), 'del'); d.type = 'button'; d.setAttribute('aria-label', tr('Remove comment: {0}', n.text)); d.onclick = () => { b.notes = b.notes.filter(x => x !== n); keep(); paint(); $('b-n').focus({ preventScroll: true }); }; li.append(d); }
    return li;
  }));
  thumbs.forEach((li, i) => { const mine = b.notes.filter(n => n.n === i); li.className = mine.some(n => !n.done) ? 'open' : ''; const t = li.firstChild; t.setAttribute('aria-label', tr('Shot {0}: {1}', i + 1, tr(SHOTS[i][0])) + (mine.length ? tr(mine.length > 1 ? ', {0} comments' : ', {0} comment', mine.length) : '')); });
  $('b-watch').hidden = !b.ok; $('b-watch').textContent = tr(b.seen ? 'Go to the film' : 'Skip to day 10: see the film'); $('b-ok').textContent = tr(b.ok ? 'Undo approval' : 'Approve the storyboard');
}
$('b-prev').onclick = () => go(at - 1); $('b-next').onclick = () => go(at + 1);
$('b-player').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const f = e.target.closest('#b-shots'); go(at + d); if (f) thumbs[at].firstChild.focus(); });
$('b-nf').onsubmit = e => { e.preventDefault(); const text = $('b-n').value.trim(); if (!text) return $('b-n').focus(); b.notes = [...b.notes, { n: at, text, done: false }]; $('b-n').value = ''; keep(); paint(); };
$('b-ok').onclick = () => { b.ok = !b.ok; if (!b.ok) { b.seen = false; s.ok = false; save(); draw(); } keep(); paint(); };
$('b-watch').onclick = () => { visit('film'); $('v').scrollIntoView({ block: 'center' }); $('pp').focus({ preventScroll: true }); };

/* Film bloqueado: un cartel explica por qué, al pasar el mouse, con el foco o al tocar */
function tell(on) { tip.hidden = !on || b.ok; if (!tip.hidden) tip.style.setProperty('--x', film.offsetLeft + film.offsetWidth / 2 + 'px'); if (tip.hidden) pinned = false; }
gate.onpointerenter = e => { if (e.pointerType === 'mouse') tell(true); }; gate.onpointerleave = e => { if (e.pointerType === 'mouse' && !pinned && !gate.matches(':focus-within')) tell(false); };
gate.addEventListener('focusin', () => tell(true)); gate.addEventListener('focusout', e => { if (!gate.contains(e.relatedTarget)) tell(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') tell(false); }); addEventListener('pointerdown', e => { if (!gate.contains(e.target)) tell(false); });
$('tip-go').onclick = () => { const k = $('b-ok'); k.focus({ preventScroll: true }); tell(false); k.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); k.classList.remove('here'); void k.offsetWidth; k.classList.add('here'); };
$('b-ok').addEventListener('animationend', () => $('b-ok').classList.remove('here'));

/* Los dos pasos del mismo proyecto: el film se abre al aprobar el storyboard */
const show = id => { if (id === 'film' && !b.ok) id = 'storyboard'; for (const a of tabs) { const on = a.hash === '#' + id; $(a.hash.slice(1)).hidden = !on; on ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); } if (id === 'film') { if (!b.seen) { b.seen = true; keep(); paint(); } draw(); } else v.pause(); return id; };
const visit = id => { const was = $('film').hidden, now = show(id); history.replaceState(null, '', '#' + now); if (was !== $('film').hidden) { const g = $(now); g.classList.remove('swap'); void g.offsetWidth; g.classList.add('swap'); g.onanimationend = e => { if (e.target === g) g.classList.remove('swap'); }; } };
tabs.forEach(a => a.onclick = e => { e.preventDefault(); if (a === film && !b.ok) { pinned = true; return tell(true); } visit(a.hash.slice(1)); });
paint(); go(0); addEventListener('lang', () => { paint(); go(at); }); const pick = () => show(location.hash === '#film' || (!location.hash && b.seen) ? 'film' : 'storyboard'); addEventListener('hashchange', pick); pick();
})();
