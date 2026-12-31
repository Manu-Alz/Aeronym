/* Sala privada de un cliente. El link termina en #proyecto y solo completa el nombre: para entrar hace falta la contraseña. La sesión dura 30 días en ese navegador.
   Todo sale de la función "studio" de Supabase, que decide qué puede ver el cliente según lo que ya aprobó */
(() => {
const API = 'https://rzbsjlrdkwoqneimnqxp.supabase.co/functions/v1/studio', $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const mm = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), NAMES = { brief: 'Brief', board: 'Storyboard', film: 'Film', review: 'Your review', files: 'Final files', live: 'Launch' }, ORDER = ['brief', 'board', 'film'];
const SAVED = 'aeronym-room', keys = () => { try { return JSON.parse(localStorage.getItem(SAVED)) || {}; } catch { return {}; } }, keep = k => { try { localStorage.setItem(SAVED, JSON.stringify(k)); } catch {} }, clean = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const named = () => { let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch {} return clean(h); };
let user = named() || keys().last || '', token = keys()[user]?.token || '', d = null, tab = '', at = 0, busy = false, sure = '', got = 0, wrong = '', src = '';

async function call(body) {
  let r; try { r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, ...body }), signal: AbortSignal.timeout(20000) }); } catch { throw Error('offline'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error || 'server'); return j;
}
const WHY = { offline: 'No connection. Nothing was lost: check your internet and try again.', changed: 'We just updated this step. This is the latest version.', busy: 'That is a lot of comments at once. Wait a few minutes and try again.' };
let hush; const oops = code => { $('oops').textContent = tr(WHY[code] || 'Something failed on our side. Try again in a moment.'); clearTimeout(hush); hush = setTimeout(() => $('oops').textContent = '', 7000); };

/* Entrada */
async function open(quiet) {
  if (!token) return door();
  const t = token; try { const x = await call({ do: 'open' }); if (t === token) take(x); } catch (e) { if (t !== token) return; if (e.message === 'signin') return leave('Your session ended. Sign in again.'); if (!quiet) shut(e.message); }
}
/* Entrada con proyecto y contraseña */
let hint = ''; const bad = (t, i) => { hint = t; $('err').textContent = tr(t); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } };
function door(why = '') {
  d = null; wrong = ''; $('v').pause(); $('v').removeAttribute('src'); src = ''; at = 0; sure = ''; $('room').hidden = $('wait').hidden = $('out').hidden = true; $('door').hidden = false; document.title = tr('Launch room: Aeronym');
  $('user').value = user; $('pass').value = ''; bad(why); if (matchMedia('(pointer:fine)').matches) (user ? $('pass') : $('user')).focus();
}
function leave(why) { const k = keys(); delete k[user]; keep(k); token = ''; door(why); }
for (const i of ['user', 'pass']) $(i).oninput = () => { $(i).removeAttribute('aria-invalid'); bad(''); };
const see = on => { $('pass').type = on ? 'text' : 'password'; $('see').textContent = tr(on ? 'Hide' : 'Show'); $('see').setAttribute('aria-pressed', on); };
$('see').onclick = () => { see($('pass').type === 'password'); $('pass').focus(); };
$('in').onsubmit = async e => {
  e.preventDefault(); if (busy) return; const u = clean($('user').value), pass = $('pass').value.trim(); if (!u) return bad('Write the project name.', $('user')); if (!pass) return bad('Write the password.', $('pass'));
  busy = true; $('enter').disabled = true; $('enter').textContent = tr('Opening your room');
  try { const x = await call({ do: 'login', user: u, pass, token: undefined }); user = x.user; token = x.token; keep({ ...keys(), [user]: { token }, last: user }); see(false); history.replaceState(null, '', '#' + user); await open(); }
  catch (e) { bad(e.message === 'wrong' ? 'That project and password do not match.' : e.message === 'busy' ? 'Too many tries. Wait 15 minutes and try again.' : WHY[e.message] || 'Something failed on our side. Try again in a moment.', e.message === 'wrong' ? $('pass') : null); }
  finally { busy = false; $('enter').disabled = false; $('enter').textContent = tr('Open the room'); }
};
$('out').onclick = () => { call({ do: 'logout' }).catch(() => {}); leave(''); };
function shut(code) {
  wrong = code; $('room').hidden = $('door').hidden = true; $('wait').hidden = false; $('v').pause();
  $('wt').textContent = tr('We could not open your room'); $('wp').textContent = tr(WHY[code] || 'Something failed on our side. Try again in a moment.'); $('again').hidden = false;
}
$('again').onclick = () => { $('again').hidden = true; $('wt').textContent = tr('Opening your room'); $('wp').textContent = ''; open(); };
function take(x) { const first = !d; d = x; got = Date.now(); wrong = ''; if (first) { try { if (!localStorage.getItem('aeronym-lang') && d.lang !== lang()) document.querySelector('.lang').click(); } catch {} tab = turn(); } if (!can(tab)) tab = turn(); $('wait').hidden = $('door').hidden = true; $('room').hidden = $('out').hidden = false; draw(); }

/* En qué paso está el proyecto */
const can = s => s === 'files' ? d.files.length > 0 : !!d[s];
const turn = () => { for (const s of ORDER) if (d[s] && !d.ok[s]) return s; if (d.ok.film) return 'files'; return ORDER.filter(s => d[s]).pop() || 'brief'; };
const mine = s => d.notes.filter(n => n.step === s), pending = s => mine(s).filter(n => !n.done_in).length;
const day = (s, o = { day: 'numeric', month: 'short' }) => new Date(s + 'T12:00:00').toLocaleDateString(lang(), o);
function status() {
  const step = d.plan.find(p => p.k === 'live'), date = k => { const p = d.plan.find(x => x.k === k); return p && day(p.to, { day: 'numeric', month: 'long' }); };
  const many = (s, one, more) => tr(pending(s) === 1 ? one : more, pending(s)), ready = (s, w) => pending(s) ? many(s, `{0} ${w} for us to work on.`, `{0} ${w}s for us to work on.`) : null;
  const more = tr('Add as many as you need. We answer here and upload the next version.');
  if (!d.brief) return ['brief', tr('We are writing your brief.'), date('brief') ? tr('You will see it here by {0}.', date('brief')) : ''];
  if (!d.ok.brief) return ['brief', ready('brief', 'comment') || tr('Your turn: read the brief.'), pending('brief') ? more : tr('It says what we are making and for whom. Approve it, or tell us what to change.')];
  if (!d.board) return ['board', tr('We are drawing your storyboard.'), date('board') ? tr('You will see it here by {0}.', date('board')) : ''];
  if (!d.ok.board) return ['board', ready('board', 'comment') || tr('Your turn: review the storyboard.'), pending('board') ? more : tr('Comment on any shot. We only start animating once you approve.')];
  if (!d.film) return ['film', tr('We are making your film.'), date('film') ? tr('You will see it here by {0}.', date('film')) : ''];
  if (!d.ok.film) return ['review', ready('film', 'note') || tr('Your turn: review the film.'), pending('film') ? more : tr('Play it, stop anywhere and leave a note at that second.')];
  if (d.unpaid) return ['files', tr('Film approved.'), tr('Your files open here as soon as the payment arrives.')];
  if (!d.live) return ['files', tr('Your files are ready.'), step ? tr('Launch day: {0}.', day(step.from, { weekday: 'long', day: 'numeric', month: 'long' })) : ''];
  return ['live', tr('Your launch is out.'), tr('Your files stay here for whenever you need them.')];
}

function draw() {
  document.title = d.client + ': ' + tr('launch room'); $('client').textContent = d.client; $('title').textContent = d.title;
  const [now, say, fine] = status(), k = d.plan.findIndex(p => p.k === now); $('turn').textContent = say; $('fine').textContent = fine;
  $('plan').replaceChildren(...d.plan.map((p, i) => { const li = el('li', '', i < k ? 'done' : i === k ? 'now' : ''); if (i === k) li.setAttribute('aria-current', 'step'); li.append(el('b', tr(NAMES[p.k])), el('span', p.from === p.to ? day(p.from) : day(p.from) + ' – ' + day(p.to))); return li; })); $('plan').style.gridTemplateColumns = '';
  $('tabs').replaceChildren(...[...ORDER, 'files'].map(s => { const b = el('button', tr(s === 'files' ? 'Files' : NAMES[s]), d[s] && s !== 'files' && !d.ok[s] && !pending(s) ? 'yours' : ''); b.type = 'button'; b.disabled = !can(s); if (s === tab) b.setAttribute('aria-current', 'page'); b.onclick = () => visit(s); return b; }));
  for (const s of [...ORDER, 'files']) $(s).hidden = s !== tab;
  $('items').replaceChildren(...(d.brief?.items || []).map(i => { const g = el('div'); g.append(el('dt', i.h), el('dd', i.t)); return g; }));
  if (d.board) { shots(); go(Math.min(at, d.board.shots.length - 1)); } if (d.film) reel();
  document.querySelectorAll('.notes').forEach(panel);
  $('fp').textContent = tr(!d.ok.film ? 'Downloads open when you approve the film.' : d.unpaid ? 'Your files open here as soon as the payment arrives.' : 'Final versions, ready to post.');
  $('list').replaceChildren(...d.files.map(f => { const li = el('li'), p = el('div', '', 'pic'), a = el('a', tr(f.url ? 'Download' : d.ok.film ? 'After payment' : 'After approval')); if (f.pic) { const i = el('img'); i.src = f.pic; i.alt = ''; p.append(i); } if (f.url) a.href = f.url; else { a.setAttribute('role', 'link'); a.setAttribute('aria-disabled', 'true'); } if (f.url) a.setAttribute('aria-label', tr('Download') + ': ' + f.name); li.append(p, el('h3', f.name), el('p', f.detail), a); return li; }));
}
function visit(s) { if (s !== 'film') $('v').pause(); tab = s; sure = ''; draw(); $(s).classList.remove('swap'); void $(s).offsetWidth; $(s).classList.add('swap'); $('tabs').querySelector('[aria-current]')?.focus({ preventScroll: true }); }

/* Comentarios y aprobación, iguales en los tres pasos */
const spot = s => s === 'board' ? at : s === 'film' ? Math.round($('v').currentTime * 20) / 20 : 0;
const tag = n => n.step === 'board' ? tr('Shot {0}', n.at + 1) : mm(n.at), ask = s => s === 'board' ? tr('Comment on shot {0}', at + 1) : s === 'film' ? tr('Note at {0}', mm($('v').currentTime)) : tr('Comment on the brief');
const APPROVE = { brief: ['Approve the brief', 'We start the storyboard with this.'], board: ['Approve the storyboard', 'We start animating with these shots.'], film: ['Approve this film', 'We close this version and prepare your final files.'] };
async function act(body, after) { if (busy) return; busy = true; document.querySelectorAll('.notes button').forEach(b => b.disabled = true); try { const x = await call(body); busy = false; after?.(); take(x); return true; } catch (e) { busy = false; sure = ''; if (e.message === 'changed') await open(true); else if (e.message === 'signin') return leave('Your session ended. Sign in again.'); if (!d) return; draw(); oops(e.message); } }
function panel(box) {
  const s = box.dataset.step; if (!d[s]) return; const done = d.ok[s], v = d[s].version, draft = box.querySelector('input')?.value || '', typing = box.contains(document.activeElement) && document.activeElement.matches('input');
  const top = el('div', '', 'notes-top'), list = el('ul', '', 'list' + (s === 'board' ? ' by-shot' : '')); top.append(el('h2', tr(s === 'film' ? 'Notes' : 'Comments')), el('span', tr('Version {0}', v)));
  list.append(...mine(s).sort((a, b) => s === 'brief' ? 0 : a.at - b.at).map(n => {
    const li = el('li', '', n.done_in ? 'done' : ''), b = el('button', '', s === 'brief' ? 'plain' : ''); b.type = 'button'; if (s === 'brief') b.disabled = true; else b.append(el('time', tag(n)));
    b.append(el('span', n.body)); if (n.reply) b.append(el('em', n.reply)); b.append(el('small', n.done_in ? tr('Done in version {0}', n.done_in) : tr('Sent to the team'))); b.onclick = () => { if (s === 'board') { go(n.at); $('img').scrollIntoView({ block: 'nearest' }); } else { $('v').pause(); $('v').currentTime = n.at; } }; li.append(b);
    if (!n.done_in && !done) { const x = el('button', tr('Remove'), 'del'); x.type = 'button'; x.setAttribute('aria-label', tr('Remove comment: {0}', n.body)); x.onclick = () => act({ do: 'remove', id: n.id }); li.append(x); } return li;
  }));
  if (!list.children.length) { const li = el('li'); li.append(el('p', tr(done ? 'No comments.' : s === 'film' ? 'No notes yet. Play the film and stop where something should change.' : 'No comments yet.'), 'none')); list.append(li); }
  const out = [top, list];
  if (done) out.push(el('p', tr('Approved. To change something, write to us.'), 'agreed'));
  else {
    const f = el('form', '', 'nf'), l = el('label', ask(s)), row = el('div'), i = el('input'), b = el('button', tr('Add')); i.id = 'in-' + s; l.htmlFor = i.id; l.id = 'lb-' + s; i.maxLength = 500; i.autocomplete = 'off'; i.placeholder = tr('What should change here?'); i.value = draft; b.type = 'submit'; row.append(i, b); f.append(l, row);
    if (s === 'film') i.onfocus = () => $('v').pause();
    f.onsubmit = e => { e.preventDefault(); const body = i.value.trim(); if (!body) return i.focus(); act({ do: 'note', step: s, version: v, at: spot(s), body }, () => { i.value = ''; }).then(ok => { if (ok) $('in-' + s)?.focus({ preventScroll: true }); }); }; out.push(f);
    const [name, then] = APPROVE[s];
    if (sure === s) { const p = el('p', tr(then), 'sure'), g = el('div', '', 'pair'), no = el('button', tr('Not yet'), 'back'), yes = el('button', tr('Yes, approve'), 'ok'); no.type = yes.type = 'button'; if (pending(s)) p.textContent = tr('You left comments that we have not worked on yet. If you approve now, this version stays as it is.'); no.onclick = () => { sure = ''; panel(box); box.querySelector('.ok').focus(); }; yes.onclick = () => { act({ do: 'approve', step: s, version: v }, () => { sure = ''; }).then(ok => { if (ok) { $('turn').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); } }); }; g.append(no, yes); out.push(p, g); }
    else { const a = el('button', tr(name), 'ok'); a.type = 'button'; a.onclick = () => { sure = s; panel(box); box.querySelector('.pair .ok').focus(); }; out.push(a); }
  }
  box.replaceChildren(...out); if (typing) box.querySelector('input')?.focus({ preventScroll: true }); if (busy) box.querySelectorAll('button').forEach(b => b.disabled = true);
}

/* Storyboard */
function shots() {
  $('shots').replaceChildren(...d.board.shots.map((x, i) => { const li = el('li', '', mine('board').some(n => n.at === i && !n.done_in) ? 'open' : ''), b = el('button'), im = el('img'); b.type = 'button'; im.src = x.thumb; im.alt = ''; im.width = 320; im.height = 180; b.setAttribute('aria-label', tr('Shot {0}: {1}', i + 1, x.title)); b.append(im, el('span', String(i + 1))); b.onclick = () => go(i); li.append(b); return li; }));
}
function go(i) {
  const S = d.board.shots; at = (i + S.length) % S.length; const x = S[at]; if ($('img').dataset.k !== x.img) { $('img').src = x.img; $('img').dataset.k = x.img; } $('img').alt = x.what; $('s-title').textContent = x.title; $('s-what').textContent = x.what; $('s-sound').textContent = x.sound ? tr('Sound: {0}', x.sound) : ''; $('s-count').textContent = tr('Shot {0} of {1}', at + 1, S.length);
  [...$('shots').children].forEach((li, k) => k === at ? li.firstChild.setAttribute('aria-current', 'true') : li.firstChild.removeAttribute('aria-current')); const l = $('lb-board'); if (l) l.textContent = ask('board'); new Image().src = S[(at + 1) % S.length].img;
}
$('prev').onclick = () => go(at - 1); $('next').onclick = () => go(at + 1);
$('frame').addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); const f = e.target.closest('#shots'); go(at + k); if (f) $('shots').children[at].firstChild.focus(); });

/* Film. El link del video vence a las 6 horas: se cambia solo si es otra versión o si ya venció */
const v = $('v'), bar = $('s'), len = () => v.duration || 1; let born = 0;
function reel() { const k = d.film.key + d.film.version; if (src !== k || Date.now() - born > 5 * 36e5) { const t = src === k ? v.currentTime : 0; src = k; born = Date.now(); v.src = d.film.video; v.poster = d.film.poster || ''; if (t) v.currentTime = t; } pins(); tick(); }
const pins = () => $('pins').replaceChildren(...mine('film').map(n => { const i = el('i', '', n.done_in ? 'done' : ''); i.style.left = Math.min(1, n.at / len()) * 100 + '%'; return i; }));
function tick() { const t = v.currentTime; bar.max = len(); bar.value = t; bar.style.setProperty('--p', t / len()); const T = v.duration || 0; bar.setAttribute('aria-valuetext', tr('{0} of {1}', mm(t), mm(T))); $('t').textContent = mm(t) + ' / ' + mm(T); const l = $('lb-film'); if (l) l.textContent = ask('film'); }
$('pp').onclick = v.onclick = () => v.paused ? v.play().catch(() => {}) : v.pause();
v.onplay = v.onpause = () => { $('pp').parentElement.classList.toggle('playing', !v.paused); $('pp').setAttribute('aria-label', tr(v.paused ? 'Play' : 'Pause')); (function f() { tick(); if (!v.paused) requestAnimationFrame(f); })(); };
v.ontimeupdate = v.onseeked = tick; v.onloadedmetadata = () => { tick(); pins(); }; bar.oninput = () => { v.currentTime = +bar.value; };
v.onerror = () => { if (v.getAttribute('src') && Date.now() - born > 6e4) { born = 0; open(true); } };

/* Al volver a la pestaña se trae lo nuevo, sin pisar lo que se está escribiendo */
document.addEventListener('visibilitychange', () => { if (!document.hidden && d && !busy && !wrong && Date.now() - got > 6e4) open(true); });
addEventListener('hashchange', () => { const u = named(); if (!u || u === user) return; user = u; token = keys()[u]?.token || ''; d = null; src = ''; at = 0; sure = ''; $('room').hidden = $('door').hidden = $('out').hidden = true; $('wait').hidden = false; $('wt').textContent = tr('Opening your room'); $('wp').textContent = ''; open(); });
addEventListener('lang', () => { see($('pass').type === 'text'); $('err').textContent = tr(hint); if (wrong) shut(wrong); else if (d) draw(); else $('wt').textContent = tr('Opening your room'); });
open();
})();
