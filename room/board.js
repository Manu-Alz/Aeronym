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
let b = { notes: START, ok: false }, at = 0;
try { const k = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(k?.notes)) b = k; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {} };
const file = (i, s = '') => `../img/board/${String(i + 1).padStart(2, '0')}${s}.webp`, big = $('b-img'), reel = $('b-film');

const thumbs = SHOTS.map(([h], i) => { const li = el('li'), t = el('button'), im = el('img'); t.type = 'button'; t.setAttribute('aria-label', `Shot ${i + 1}: ${h}`); im.src = file(i, '-s'); im.alt = ''; im.width = 320; im.height = 180; t.append(im, el('span', String(i + 1))); t.onclick = () => go(i); li.append(t); return li; });
$('b-shots').append(...thumbs);

function go(i) {
  at = (i + SHOTS.length) % SHOTS.length; const [h, d, m] = SHOTS[at];
  reel.pause(); reel.hidden = true; big.hidden = false; big.src = file(at); big.alt = `Shot ${at + 1}: ${d}`;
  $('b-title').textContent = h; $('b-count').textContent = `Shot ${at + 1} of ${SHOTS.length}`; $('b-what').textContent = d; $('b-sound').textContent = 'Sound: ' + m; $('b-nl').textContent = 'Comment on shot ' + (at + 1);
  thumbs.forEach((li, k) => k === at ? li.firstChild.setAttribute('aria-current', 'true') : li.firstChild.removeAttribute('aria-current'));
  new Image().src = file((at + 1) % SHOTS.length);
}
function paint() {
  const open = b.notes.filter(n => !n.done).length; $('storyboard').classList.toggle('approved', b.ok);
  $('b-turn').textContent = b.ok ? 'Storyboard approved. We start animating.' : open ? `${open} ${open > 1 ? 'comments' : 'comment'} for us to work on.` : 'Your turn: review the storyboard.';
  schedule($('b-plan'), b.ok ? 2 : 1); $('b-fine').textContent = b.ok ? 'The film is next. You will review it on days 10 to 11.' : 'Comment on any shot. We only start animating once you approve.';
  const list = [...b.notes].sort((x, y) => x.n - y.n);
  $('b-list').replaceChildren(...list.map(n => {
    const li = el('li', '', n.done ? 'done' : ''), t = el('button'); t.type = 'button'; t.append(el('time', 'Shot ' + (n.n + 1)), el('span', n.text), el('small', n.done ? 'Done in version 2' : 'Sent to the team')); t.onclick = () => { go(n.n); big.scrollIntoView({ block: 'nearest' }); }; li.append(t);
    if (!n.done && !b.ok) { const d = el('button', 'Remove', 'del'); d.type = 'button'; d.setAttribute('aria-label', 'Remove comment: ' + n.text); d.onclick = () => { b.notes = b.notes.filter(x => x !== n); keep(); paint(); $('b-n').focus({ preventScroll: true }); }; li.append(d); }
    return li;
  }));
  thumbs.forEach((li, i) => { const mine = b.notes.filter(n => n.n === i); li.className = mine.some(n => !n.done) ? 'open' : ''; const t = li.firstChild; t.setAttribute('aria-label', `Shot ${i + 1}: ${SHOTS[i][0]}` + (mine.length ? `, ${mine.length} ${mine.length > 1 ? 'comments' : 'comment'}` : '')); });
  $('b-watch').hidden = !b.ok; $('b-ok').textContent = b.ok ? 'Undo approval' : 'Approve the storyboard';
}
$('b-prev').onclick = () => go(at - 1); $('b-next').onclick = () => go(at + 1);
$('b-player').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || e.target === reel) return; e.preventDefault(); const f = e.target.closest('#b-shots'); go(at + d); if (f) thumbs[at].firstChild.focus(); });
$('b-nf').onsubmit = e => { e.preventDefault(); const text = $('b-n').value.trim(); if (!text) return $('b-n').focus(); b.notes = [...b.notes, { n: at, text, done: false }]; $('b-n').value = ''; keep(); paint(); };
$('b-ok').onclick = () => { b.ok = !b.ok; keep(); paint(); if (!b.ok) go(at); };
$('b-watch').onclick = () => { big.hidden = true; reel.hidden = false; $('b-title').textContent = 'The finished film'; $('b-count').textContent = '19 seconds'; $('b-what').textContent = 'The same 16 shots, animated.'; $('b-sound').textContent = 'Pick any shot to compare it with its frame.'; thumbs.forEach(li => li.firstChild.removeAttribute('aria-current')); reel.currentTime = 0; reel.play().catch(() => {}); reel.scrollIntoView({ block: 'nearest' }); reel.focus({ preventScroll: true }); };
paint(); go(0);

/* Dos ejemplos en la misma sala, cada uno en su etapa */
const tabs = [...document.querySelectorAll('.stages a')], show = id => { for (const a of tabs) { const on = a.hash === '#' + id; $(a.hash.slice(1)).hidden = !on; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); } if (id === 'film') { reel.pause(); draw(); } else v.pause(); };
tabs.forEach(a => a.onclick = e => { e.preventDefault(); history.replaceState(null, '', a.hash); show(a.hash.slice(1)); });
const pick = () => show(location.hash === '#film' ? 'film' : 'storyboard'); addEventListener('hashchange', pick); pick();
})();
