/* Ejemplo de sala. Todo se guarda solo en este navegador: para clientes reales hace falta guardarlo en un servidor */
const $ = id => document.getElementById(id), KEY = 'aeronym-room-film';
const START = [{ t: 7.2, text: 'Let the eye look around before it blinks.', done: true }, { t: 17.4, text: 'Hold the logo a little longer at the end.', done: true }];
const PLAN = [['Brief', 'Days 1 to 2'], ['Storyboard', 'Days 3 to 4'], ['Film', 'Days 5 to 9'], ['Your review', 'Days 10 to 11'], ['Final files', 'Days 12 to 13'], ['Launch', 'Day 14']];
let s = { notes: START, ok: false };
try { const k = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(k?.notes)) s = k; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const v = $('v'), seek = $('s'), len = () => v.duration || 19.2, mm = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

function tick() {
  const t = v.currentTime; seek.max = len(); seek.value = t; seek.style.setProperty('--p', t / len());
  seek.setAttribute('aria-valuetext', tr('{0} of {1}', mm(t), mm(len()))); $('t').textContent = mm(t) + ' / ' + mm(len()); $('nl').textContent = tr('Note at {0}', mm(t));
}
const jump = t => { v.pause(); v.currentTime = t; };

/* Un solo proyecto: el estado de arriba sale del storyboard y del film juntos */
let board = { ok: false, seen: false, open: 0 };
function head() {
  const open = s.notes.filter(n => !n.done).length, many = (n, w) => tr(`{0} ${w}${n > 1 ? 's' : ''} for us to work on.`, n);
  const [at, turn, fine] = !board.ok ? [1, board.open ? many(board.open, 'comment') : 'Your turn: review the storyboard.', 'Comment on any shot. We only start animating once you approve.']
    : !board.seen ? [2, 'Storyboard approved. We start animating.', 'You will review the film on days 10 to 11.']
    : !s.ok ? [3, open ? many(open, 'note') : 'Your turn: review the film.', 'Two days are set aside for your feedback. Each extra day moves the launch by one day.']
    : [4, 'Film approved. Your files are ready.', 'On schedule. Launch is on day 14.'];
  $('turn').textContent = tr(turn); $('fine').textContent = tr(fine); schedule($('plan'), at);
}
const schedule = (ol, at) => ol.replaceChildren(...PLAN.map(([a, b], i) => { const li = el('li', '', i < at ? 'done' : i === at ? 'now' : ''); li.style.setProperty('--k', i); if (i === at) li.setAttribute('aria-current', 'step'); li.append(el('b', tr(a)), el('span', tr(b))); return li; }));

function draw() {
  const open = s.notes.filter(n => !n.done).length;
  $('film').classList.toggle('approved', s.ok);


  head();
  const list = [...s.notes].sort((a, b) => a.t - b.t);
  $('list').replaceChildren(...list.map(n => {
    const li = el('li', '', n.done ? 'done' : ''), b = el('button'); b.type = 'button'; b.append(el('time', mm(n.t)), el('span', n.done ? tr(n.text) : n.text), el('small', tr(n.done ? 'Done in version 2' : 'Sent to the team'))); b.onclick = () => jump(n.t); li.append(b);
    if (!n.done && !s.ok) { const d = el('button', tr('Remove'), 'del'); d.type = 'button'; d.setAttribute('aria-label', tr('Remove note: {0}', n.text)); d.onclick = () => { s.notes = s.notes.filter(x => x !== n); save(); draw(); $('n').focus(); }; li.append(d); }
    return li;
  }));
  $('pins').replaceChildren(...list.map(n => { const i = el('i', '', n.done ? 'done' : ''); i.style.left = n.t / len() * 100 + '%'; return i; }));
  $('ok').textContent = tr(s.ok ? 'Undo approval' : 'Approve this film');
  $('fp').textContent = tr(s.ok ? 'Final versions, ready to post.' : 'Downloads open when you approve the film.');
  for (const a of document.querySelectorAll('[data-get]')) { a.dataset.href ||= a.getAttribute('href'); if (s.ok) { a.href = a.dataset.href; a.removeAttribute('aria-disabled'); a.removeAttribute('role'); a.textContent = tr('Download'); } else { a.removeAttribute('href'); a.setAttribute('role', 'link'); a.setAttribute('aria-disabled', 'true'); a.textContent = tr('After approval'); } }
}

$('pp').onclick = v.onclick = () => v.paused ? v.play().catch(() => {}) : v.pause();
v.onplay = v.onpause = () => { $('pp').parentElement.classList.toggle('playing', !v.paused); $('pp').setAttribute('aria-label', tr(v.paused ? 'Play' : 'Pause')); (function f() { tick(); if (!v.paused) requestAnimationFrame(f); })(); };
v.ontimeupdate = v.onseeked = tick; v.onloadedmetadata = () => { tick(); draw(); };
seek.oninput = () => { v.currentTime = +seek.value; };
$('n').onfocus = () => v.pause();
$('nf').onsubmit = e => { e.preventDefault(); const text = $('n').value.trim(); if (!text) return $('n').focus(); s.notes = [...s.notes, { t: v.currentTime, text, done: false }]; $('n').value = ''; save(); draw(); };
$('ok').onclick = () => { s.ok = !s.ok; v.pause(); save(); draw(); };
draw(); tick(); addEventListener('lang', () => { draw(); tick(); $('pp').setAttribute('aria-label', tr(v.paused ? 'Play' : 'Pause')); });
