/* Ejemplo de sala. Todo se guarda solo en este navegador: para clientes reales hace falta guardarlo en un servidor */
const $ = id => document.getElementById(id), KEY = 'aeronym-room';
const START = [{ t: 2.8, text: 'Hold on the newspaper a little longer.', done: true }, { t: 12, text: 'Let the ending fade more slowly.', done: true }];
const PLAN = [['Brief', 'Days 1 to 2'], ['Storyboard', 'Days 3 to 4'], ['Film', 'Days 5 to 9'], ['Your review', 'Days 10 to 11'], ['Final files', 'Days 12 to 13'], ['Launch', 'Day 14']];
let s = { notes: START, ok: false };
try { const k = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(k?.notes)) s = k; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const v = $('v'), seek = $('s'), len = () => v.duration || 13.2, mm = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

function tick() {
  const t = v.currentTime; seek.max = len(); seek.value = t; seek.style.setProperty('--p', t / len());
  seek.setAttribute('aria-valuetext', mm(t) + ' of ' + mm(len())); $('t').textContent = mm(t) + ' / ' + mm(len()); $('nl').textContent = 'Note at ' + mm(t);
}
const jump = t => { v.pause(); v.currentTime = t; };

const schedule = (ol, at) => ol.replaceChildren(...PLAN.map(([a, b], i) => { const li = el('li', '', i < at ? 'done' : i === at ? 'now' : ''); if (i === at) li.setAttribute('aria-current', 'step'); li.append(el('b', a), el('span', b)); return li; }));

function draw() {
  const open = s.notes.filter(n => !n.done).length, at = s.ok ? 4 : 3;
  $('film').classList.toggle('approved', s.ok);
  $('turn').textContent = s.ok ? 'Film approved. Your files are ready.' : open ? `${open} ${open > 1 ? 'notes' : 'note'} for us to work on.` : 'Your turn: review the film.';
  schedule($('plan'), at);
  $('fine').textContent = s.ok ? 'On schedule. Launch is on day 14.' : 'Two days are set aside for your feedback. Each extra day moves the launch by one day.';
  const list = [...s.notes].sort((a, b) => a.t - b.t);
  $('list').replaceChildren(...list.map(n => {
    const li = el('li', '', n.done ? 'done' : ''), b = el('button'); b.type = 'button'; b.append(el('time', mm(n.t)), el('span', n.text), el('small', n.done ? 'Done in version 2' : 'Sent to the team')); b.onclick = () => jump(n.t); li.append(b);
    if (!n.done && !s.ok) { const d = el('button', 'Remove', 'del'); d.type = 'button'; d.setAttribute('aria-label', 'Remove note: ' + n.text); d.onclick = () => { s.notes = s.notes.filter(x => x !== n); save(); draw(); $('n').focus(); }; li.append(d); }
    return li;
  }));
  $('pins').replaceChildren(...list.map(n => { const i = el('i', '', n.done ? 'done' : ''); i.style.left = n.t / len() * 100 + '%'; return i; }));
  $('ok').textContent = s.ok ? 'Undo approval' : 'Approve this film';
  $('fp').textContent = s.ok ? 'Final versions, ready to post.' : 'Downloads open when you approve the film.';
  for (const a of document.querySelectorAll('[data-get]')) { a.dataset.href ||= a.getAttribute('href'); if (s.ok) { a.href = a.dataset.href; a.removeAttribute('aria-disabled'); a.removeAttribute('role'); a.textContent = 'Download'; } else { a.removeAttribute('href'); a.setAttribute('role', 'link'); a.setAttribute('aria-disabled', 'true'); a.textContent = 'After approval'; } }
}

$('pp').onclick = v.onclick = () => v.paused ? v.play().catch(() => {}) : v.pause();
v.onplay = v.onpause = () => { $('pp').parentElement.classList.toggle('playing', !v.paused); $('pp').setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); (function f() { tick(); if (!v.paused) requestAnimationFrame(f); })(); };
v.ontimeupdate = v.onseeked = tick; v.onloadedmetadata = () => { tick(); draw(); };
seek.oninput = () => { v.currentTime = +seek.value; };
$('n').onfocus = () => v.pause();
$('nf').onsubmit = e => { e.preventDefault(); const text = $('n').value.trim(); if (!text) return $('n').focus(); s.notes = [...s.notes, { t: v.currentTime, text, done: false }]; $('n').value = ''; save(); draw(); };
$('ok').onclick = () => { s.ok = !s.ok; v.pause(); save(); draw(); };
draw(); tick();
