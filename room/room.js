/* La sala: la misma para los clientes (client/) y para el ejemplo (room/, con room/demo.js).
   Cliente: el link termina en #proyecto y solo completa el nombre; para entrar hace falta la contraseña. La sesión dura 30 días en ese navegador, y todo sale de la función "studio" de Supabase, que decide qué puede ver según lo que ya aprobó.
   Ejemplo: window.DEMO responde lo mismo que esa función, pero desde este navegador */
(() => {
const API = 'https://rzbsjlrdkwoqneimnqxp.supabase.co/functions/v1/studio', $ = id => document.getElementById(id), demo = window.DEMO, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const mm = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), NAMES = { brief: 'Brief', board: 'Storyboard', film: 'Film', review: 'Your review', files: 'Final files', live: 'Launch' }, ORDER = ['brief', 'board', 'film'];
const SAVED = 'aeronym-room', keys = () => { try { return JSON.parse(localStorage.getItem(SAVED)) || {}; } catch { return {}; } }, keep = k => { try { localStorage.setItem(SAVED, JSON.stringify(k)); } catch {} }, clean = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const named = () => { let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch {} return clean(h); };
let user = demo ? '' : named() || keys().last || '', token = demo ? 'demo' : keys()[user]?.token || '', d = null, tab = '', at = 0, busy = false, sure = '', got = 0, wrong = '', src = '';

async function call(body) {
  if (demo) return demo.call(body);
  let r; try { r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, ...body }), signal: AbortSignal.timeout(20000) }); } catch { throw Error('offline'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error || 'server'); return j;
}
const WHY = { offline: 'No connection. Nothing was lost: check your internet and try again.', changed: 'We just updated this step. This is the latest version.', busy: 'That is a lot of comments at once. Wait a few minutes and try again.' };
let hush; const tip = (...kids) => { $('oops').replaceChildren(...kids); clearTimeout(hush); hush = setTimeout(() => $('oops').textContent = '', 7000); }, oops = code => tip(tr(WHY[code] || 'Something failed on our side. Try again in a moment.'));
/* Los links privados cambian en cada respuesta: mientras el anterior sirva se sigue usando, así las imágenes no se cargan de nuevo */
const LINKS = new Map(), steady = o => { for (const k in o) { const u = o[k]; if (u && typeof u === 'object') steady(u); else if (typeof u === 'string' && /^https?:[^ ]*[?&]token=/.test(u)) { const id = u.replace(/([?&])token=[^&]*/, '$1'), was = LINKS.get(id); if (was && Date.now() - was.t < 4 * 36e5) o[k] = was.u; else LINKS.set(id, { u, t: Date.now() }); } } return o; };

/* Lo que este navegador ya vio: la bienvenida y el estreno de cada versión del film */
const SEEN = 'aeronym-seen', views = {}; try { Object.assign(views, JSON.parse(localStorage.getItem(SEEN))); } catch {}
const who = () => demo ? 'demo' : user, seen = k => !!views[who()]?.includes(k), saw = k => { if (seen(k)) return; (views[who()] ||= []).push(k); try { localStorage.setItem(SEEN, JSON.stringify(views)); } catch {} };

const hold = () => ['v', 'w'].forEach(i => $(i)?.pause());
/* Entrada */
async function open(quiet) {
  if (!token) return door();
  const t = token, n = turns; try { const x = await call({ do: 'open' }); if (t === token && (!quiet || n === turns)) take(x); } catch (e) { if (t !== token) return; if (e.message === 'signin') return leave('Your session ended. Sign in again.'); if (!quiet) shut(e.message); }
}
/* Entrada con proyecto y contraseña */
let hint = '', see = () => {}; const bad = (t, i) => { hint = t; $('err').textContent = tr(t); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } };
function door(why = '') {
  d = null; wrong = ''; hold(); $('v').removeAttribute('src'); src = ''; kept = ''; at = 0; sure = ''; here(); $('hello').hidden = $('room').hidden = $('wait').hidden = $('out').hidden = true; $('door').hidden = false; Opening.show({}); document.title = tr('Launch room: Aeronym');
  $('user').value = user; $('pass').value = ''; bad(why); if (matchMedia('(pointer:fine)').matches) (user ? $('pass') : $('user')).focus();
}
function leave(why) { const k = keys(); delete k[user]; keep(k); token = ''; door(why); }
if (!demo) {
for (const i of ['user', 'pass']) $(i).oninput = () => { $(i).removeAttribute('aria-invalid'); bad(''); };
see = on => { $('pass').type = on ? 'text' : 'password'; $('see').textContent = tr(on ? 'Hide' : 'Show'); $('see').setAttribute('aria-pressed', on); };
$('see').onclick = () => { see($('pass').type === 'password'); $('pass').focus(); };
$('in').onsubmit = async e => {
  e.preventDefault(); if (busy) return; const u = clean($('user').value), pass = $('pass').value.trim(); if (!u) return bad('Write the project name.', $('user')); if (!pass) return bad('Write the password.', $('pass'));
  busy = true; $('enter').disabled = true; $('enter').textContent = tr('Opening your room');
  try { const x = await call({ do: 'login', user: u, pass, token: undefined }); user = x.user; token = x.token; keep({ ...keys(), [user]: { token }, last: user }); see(false); history.replaceState(null, '', '#' + user); busy = false; await open(); }
  catch (e) { bad(e.message === 'wrong' ? 'That project and password do not match.' : e.message === 'busy' ? 'Too many tries. Wait 15 minutes and try again.' : WHY[e.message] || 'Something failed on our side. Try again in a moment.', e.message === 'wrong' ? $('pass') : null); }
  finally { busy = false; $('enter').disabled = false; $('enter').textContent = tr('Open the room'); }
};
$('out').onclick = () => { call({ do: 'logout' }).catch(() => {}); leave(''); };
}
function shut(code) {
  wrong = code; here(); $('hello').hidden = $('room').hidden = $('door').hidden = true; $('wait').hidden = false; hold(); Opening.drop();
  $('wt').textContent = tr('We could not open your room'); $('wp').textContent = tr(WHY[code] || 'Something failed on our side. Try again in a moment.'); $('again').hidden = false;
}
if (!demo) $('again').onclick = () => { $('again').hidden = true; $('wt').textContent = tr('Opening your room'); $('wp').textContent = ''; open(); };
function take(x) { const first = !d, new1 = !d?.film && !!x.film, other = !!d?.film && !!x.film && (d.film.key !== x.film.key || d.film.version !== x.film.version); if (sure && d?.[sure]?.version !== x[sure]?.version) sure = ''; d = steady(x); got = Date.now(); wrong = ''; if (first) { try { if (!localStorage.getItem('aeronym-lang') && d.lang !== lang()) document.querySelector('.lang').click(); } catch {} tab = turn(); } if (!can(tab)) tab = turn(); const hi = !!d.welcome && !seen('hello'); if ($('out')) $('out').hidden = false; if (!hi && (Opening.busy || Opening.on && !$('door')?.hidden)) { draw(); if (!Opening.busy) pass($('door'), true); return; } for (const i of ['wait', 'door']) if ($(i)) $(i).hidden = true; $('hello').hidden = !hi; here(); $('room').hidden = hi; draw(); if (hi) { Opening.show(scenes()); return ahead(); } if (first || new1 || other) premiere(new1 && !first); }
/* Qué se ve en la entrada: en el ejemplo, los planos del film; en la sala de un cliente, los films de Aeronym y una pantalla con su nombre y el color de su logo */
const scenes = () => demo ? { shots: d.board.shots } : { name: d.client, logo: d.logo };
/* La sala ya armada debajo de la bienvenida, sin que se vea ni se pueda tocar: así no hay que esperarla al llegar */
function ahead() { if (calm) return; setTimeout(() => { if (d && !$('hello').hidden && $('room').hidden) { $('room').hidden = false; $('room').inert = true; $('room').classList.add('ahead'); } }, 1400); }
function here() { $('room').classList.remove('ahead'); $('room').inert = false; }
/* Entrar: el texto se va mientras la cámara ya avanza, y la sala aparece al final del viaje */
async function pass(from, short) {
  const t = from.lastElementChild, gone = calm || Opening.own ? null : t.animate({ opacity: [1, 0], transform: ['none', 'scale(.96)'] }, { duration: 240, easing: 'ease-out', fill: 'forwards' }); document.activeElement?.blur(); from.inert = true;
  if (d.board) { const i = new Image(); i.src = d.board.shots[at].img; i.decode().catch(() => {}); }
  await Opening.enter(short); from.inert = false; gone?.cancel(); if (!d) return; from.hidden = true; here(); $('room').hidden = false; draw(); reveal();
}
/* Al llegar, el film aparece en su lugar y recién ahí dice que está listo */
async function reveal() {
  const root = document.documentElement, to = tab === 'board' ? $('img') : tab === 'brief' ? document.querySelector('#brief .player') : tab === 'film' ? d.film ? v : $('frames') : null;
  scrollTo(0, 0); await Opening.land(to, tab === 'board' ? d.board.shots[at].img : tab === 'film' && !d.film ? d.board.shots[0].img : tab === 'film' ? d.film.poster : null); root.classList.remove('landing');
  if (!d || $('room').hidden) return; premiere(); $('tabs').querySelector('[aria-current=page]')?.focus({ preventScroll: true });
}
$('hi-go').onclick = () => { if (seen('hello')) return; saw('hello'); pass($('hello')); };

/* En qué paso está el proyecto */
/* Film se abre apenas se aprueba el storyboard: mientras no está, muestra los planos aprobados y qué sigue */
const can = s => s === 'live' ? !!d.live : s === 'files' ? d.files.length > 0 || d.ok.film : !!d[s] || s === 'film' && d.ok.board;
const turn = () => { if (d.live) return 'live'; for (const s of ORDER) if (d[s] && !d.ok[s]) return s; if (d.ok.film) return 'files'; if (d.ok.board) return 'film'; return ORDER.filter(s => d[s]).pop() || 'brief'; };
const mine = s => d.notes.filter(n => n.step === s), pending = s => mine(s).filter(n => !n.done_in).length;
const day = (s, o = { day: 'numeric', month: 'short' }) => new Date(s + 'T12:00:00').toLocaleDateString(lang(), o);
const local = x => { const t = new Date(x); return new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };   // el día de acá de una fecha con hora
function status() {
  const date = k => { const p = d.plan.find(x => x.k === k); return p && day(p.to, { day: 'numeric', month: 'long' }); };
  const many = (s, one, more) => tr(pending(s) === 1 ? one : more, pending(s)), ready = (s, w) => pending(s) ? many(s, `{0} ${w} for us to work on.`, `{0} ${w}s for us to work on.`) : null;
  const more = tr('Add as many as you need. We answer here and upload the next version.');
  const over = ['live', tr('Your launch is out.'), tr(d.unpaid ? 'Your files open here as soon as the payment arrives.' : !d.files.length ? 'We are preparing your final files. They appear here on their own.' : 'Your files stay here for whenever you need them.')]; if (d.live && ORDER.every(s => !d[s] || d.ok[s])) return over;
  if (!d.brief) return ['brief', tr('We are writing your brief.'), date('brief') ? tr('You will see it here by {0}.', date('brief')) : ''];
  if (!d.ok.brief) return ['brief', ready('brief', 'comment') || tr('Your turn: read the brief.'), pending('brief') ? more : tr('It says what we are making and for whom. Approve it, or tell us what to change.')];
  if (!d.board) return ['board', tr('We are drawing your storyboard.'), date('board') ? tr('You will see it here by {0}.', date('board')) : ''];
  if (!d.ok.board) return ['board', ready('board', 'comment') || tr('Your turn: review the storyboard.'), pending('board') ? more : tr('Comment on any shot. We only start animating once you approve.')];
  if (!d.film) return ['film', tr('We are making your film.'), d.skip ? tr('A real one takes a few days. Here you can open it now.') : date('film') ? tr('You will see it here by {0}.', date('film')) : ''];
  if (!d.ok.film) return ['review', ready('film', 'note') || tr('Your turn: review the film.'), pending('film') ? more : tr('Play it, stop anywhere and leave a note at that second.')];
  if (d.unpaid) return ['files', tr('Film approved.'), tr('Your files open here as soon as the payment arrives.')];
  if (!d.files.length) return ['files', tr('Film approved.'), tr('We are preparing your final files. They appear here on their own.')];
  if (d.files.every(f => f.auto)) return ['files', tr('Your film is ready.'), tr('It is in your files, ready to download. If your project has other formats, they appear there too.')];
  return ['files', tr('Your files are ready.'), tr('Final versions, ready to post.')];
}

/* Barra de pasos: dice cómo va el proyecto y también lleva a cada parte. La revisión del film es parte del paso Film */
const STEPS = [...ORDER, 'files', 'live'], plan = k => d.plan.find(p => p.k === k), CHECK = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="m5 9.4 2.7 2.7L13 6.6"/></svg>';
const dates = s => { const a = plan(s), z = (s === 'film' && plan('review')) || a; return !a ? '' : a.from === z.to ? day(a.from) : tr('{0} to {1}', day(a.from), day(z.to)); };
const stand = (s, now) => s === 'live' ? d.live ? ['done', 'Out'] : ['', ''] : s === 'files' ? !d.ok.film ? ['', ''] : d.unpaid ? ['work', 'After payment'] : d.files.length ? ['done', 'Ready'] : ['work', 'We are on it'] : d.ok[s] ? ['done', 'Approved'] : d[s] ? pending(s) ? ['work', 'We are on it'] : ['yours', 'Your turn'] : s === 'film' && d.skip ? ['yours', 'See it now'] : now === s ? ['work', 'In progress'] : ['', ''];
/* Paso cerrado: un cartel explica por qué y lleva a donde se abre, al pasar el mouse, con el foco o al tocar */
const OURS = ['The version you approved', 'La versión que aprobaste'];   // el detalle que pone el servidor: se lee en el idioma elegido
const LOCK = { brief: ['Your brief is not here yet.', '', 'We are writing it now.'], board: ['The storyboard is not open yet.', 'Approve the brief and we start drawing it.', 'We are drawing it now.'], film: ['The film is not open yet.', 'Approve the storyboard and we start animating it.'], files: ['Your files are not here yet.', 'They open when you approve the film.'], live: ['Your launch is not out yet.', 'It opens the day your project goes out.'] };
let tipped = '', pinned = false;
function tell(s = '', b) {
  if (!s) pinned = false; tipped = s; const box = $('tip'); box.hidden = !s; if (!s) return; const [a, how, doing] = LOCK[s], prev = ORDER[ORDER.indexOf(s) - 1], own = s === 'brief' || s !== 'files' && d.ok[prev], by = dates(s) && plan(s) && tr('You will see it here by {0}.', day(plan(s).to, { day: 'numeric', month: 'long' })), can = ORDER.some(x => d[x] && !d.ok[x]);
  $('tip-t').textContent = tr(a); $('tip-p').textContent = own ? tr(doing) + (by ? ' ' + by : '') : tr(how); $('tip-go').hidden = own || !can || s === 'live';
  const w = $('tabs').clientWidth, tw = box.offsetWidth, mid = b.offsetLeft + b.offsetWidth / 2, x = Math.max(0, Math.min(w - tw, mid - tw / 2)); box.style.left = x + 'px'; box.style.setProperty('--x', mid - x + 'px');
}
$('tip-go').onclick = () => { tell(); visit(turn()); const k = document.querySelector('#' + tab + ' .ok'); if (!k) return; k.focus({ preventScroll: true }); k.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); k.classList.add('here'); k.onanimationend = () => k.classList.remove('here'); };
$('nav').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !pinned) tell(); }); $('nav').addEventListener('focusout', e => { if (!$('nav').contains(e.relatedTarget)) tell(); });
addEventListener('keydown', e => { if (e.key === 'Escape') tell(); }); addEventListener('pointerdown', e => { if (!$('nav').contains(e.target)) tell(); });

const GO = { brief: 'Go to the brief', board: 'Go to the storyboard', film: 'Go to the film', files: 'Go to your files', live: 'See your launch' };
function draw() {
  document.title = demo ? tr('Example launch room: Aeronym') : d.client + ': ' + tr('launch room'); $('client').textContent = d.client; $('title').textContent = d.title;
  const [now, say, fine] = status(), at0 = now === 'review' ? 'film' : now, live = plan('live'), next = turn(), had = document.activeElement?.closest?.('#tabs button')?.dataset.s; $('turn').textContent = say; $('fine').textContent = fine;
  $('day').hidden = !live; if (live) { $('day-t').textContent = tr(d.live ? 'Launched' : 'Launch'); $('day-d').textContent = day(d.live && d.story?.live ? local(d.story.live) : live.from, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, x => x.toUpperCase()); }
  for (const x of document.querySelectorAll('[data-as]')) x.textContent = $(x.dataset.as).textContent; if (document.querySelector('.slate .day')) document.querySelector('.slate .day').hidden = !live;
  for (const t of document.querySelectorAll('.tile')) { t.hidden = !d.logo; if (d.logo && t.firstChild.src !== d.logo) t.firstChild.src = d.logo; }
  if (d.welcome) { const t = d.welcome.title || tr('Welcome, {0}.', d.client), [a, ...b] = t.split(', ' + d.client); $('hi').textContent = a; if (b.length) $('hi').append(el('span', ', ' + d.client), b.join(', ' + d.client)); $('hi-t').textContent = d.welcome.text; }
  news(); tell(); $('tabs').replaceChildren(...STEPS.map(s => {
    const [cls, word] = stand(s, at0), li = el('li', '', cls), open = can(s), b = el('button'), m = el('i', '', 'mark'); if (cls === 'done') m.innerHTML = CHECK; if (at0 === s) li.setAttribute('aria-current', 'step');
    b.append(m, el('b', tr(s === 'files' ? 'Files' : NAMES[s])), el('small', word ? tr(word) : dates(s))); li.append(b);
    b.type = 'button'; b.dataset.s = s; if (s === tab) b.setAttribute('aria-current', 'page');
    if (open) { b.onclick = () => visit(s); b.onpointerenter = () => { if (!pinned) tell(); }; } else { b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-describedby', 'tip'); b.onclick = () => { tell(s, b); pinned = true; }; b.onfocus = () => tell(s, b); b.onpointerenter = e => { if (e.pointerType === 'mouse') tell(s, b); }; } return li; }));
  if (had) $('tabs').querySelector(`[data-s=${had}]:not([aria-disabled])`)?.focus({ preventScroll: true });
  const jump = d.skip ? 'skip' : next !== tab && can(next) ? next : ''; $('jump').hidden = !jump; if (jump) { $('jump').textContent = tr(jump === 'skip' ? 'Skip ahead: see the film' : GO[jump]); $('jump').onclick = () => visit(jump === 'skip' ? 'film' : jump); }
  for (const s of STEPS) $(s).hidden = s !== tab; $('tabs').classList.toggle('went', !!d.live);
  $('items').replaceChildren(...(d.brief?.items || []).map(i => { const g = el('div'); g.append(el('dt', i.h), el('dd', i.t)); return g; }));
  if (d.brief?.file?.url) { const g = el('div'), dd = el('dd'), a = el('a', tr('Open the document')); a.href = d.brief.file.url; a.target = '_blank'; a.rel = 'noopener'; dd.append(a); g.append(el('dt', d.brief.file.name), dd); $('items').append(g); }
  if (d.board) { shots(); go(Math.min(at, d.board.shots.length - 1)); } if (d.film) reel(); making();
  document.querySelectorAll('.notes').forEach(panel);
  $('fp').hidden = d.ok.film; $('fp').textContent = tr('Downloads open when you approve the film.');
  $('list').replaceChildren(...d.files.map(f => { const li = el('li'), p = el('div', '', 'pic' + (f.qr ? ' qr' : '')), a = f.tap ? el('button', tr(f.tap === 'film' ? 'Open film' : 'Download')) : el('a', f.url ? f.go || tr('Download') : tr(d.ok.film ? 'After payment' : 'After approval')); if (f.pic) { const i = el('img'); i.onload = () => p.classList.toggle('wide', !f.qr && i.naturalWidth / i.naturalHeight > 1.6); i.src = f.pic; i.alt = f.alt || ''; p.append(i); } if (f.tap) { a.type = 'button'; a.setAttribute('aria-live', 'polite'); a.onclick = () => { if (f.tap === 'film') { visit('film'); return scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } a.textContent = tr('In your own room, this downloads.'); clearTimeout(a.t); a.t = setTimeout(() => a.textContent = tr('Download'), 2600); }; } else if (f.url) { a.href = f.url; if (f.save) a.download = f.save; if (f.go) { a.target = '_blank'; a.rel = 'noopener'; } a.setAttribute('aria-label', a.textContent + ': ' + f.name); } else { a.setAttribute('role', 'link'); a.setAttribute('aria-disabled', 'true'); } li.append(p, el('h3', f.name), el('p', OURS.includes(f.detail) ? tr(OURS[0]) : f.detail), a); return li; }));
  kit(); launched(); demo?.drawn?.(d);
}
/* Lanzamiento: se abre cuando el equipo lo marca como publicado. El film terminado, el recorrido del proyecto y lo que queda para usar */
function launched() {
  const L = $('lv'); if (!d.live) { L.removeAttribute('src'); return; } const S = d.story || {}, iso = local, out = S.live ? iso(S.live) : plan('live')?.from, long = { weekday: 'long', day: 'numeric', month: 'long' }, many = (n, one, more) => tr(n === 1 ? one : more, n);
  L.parentElement.hidden = !d.film; if (d.film && L.dataset.k !== d.film.key) { L.dataset.k = d.film.key; L.poster = d.film.poster || ''; L.src = d.film.video; } else if (d.film && !L.getAttribute('src')) L.src = d.film.video;
  $('out-on').textContent = out ? tr('It went out on {0}.', lang() === 'es' ? day(out, long).replace(',', '') : day(out, long)) : tr('Your launch is out.'); $('to-kit').hidden = !d.kit; $('to-files').hidden = !d.files.length;
  const from = S.brief ? iso(S.brief) : plan('brief')?.from, n = from && out ? Math.round((new Date(out + 'T12:00:00') - new Date(from + 'T12:00:00')) / 864e5) : 0; $('trip').textContent = n > 0 ? many(n, 'One day from the brief to the launch.', '{0} days from the brief to the launch.') : '';
  const row = (s, on, text) => { const li = el('li'), b = el(s === 'live' ? 'div' : 'button'), m = el('i', '', 'mark'); m.innerHTML = CHECK; b.append(m, el('b', tr(s === 'files' ? 'Files' : NAMES[s])), el('time', on ? day(on) : ''), el('span', text)); if (s !== 'live') { b.type = 'button'; b.onclick = () => visit(s); } li.append(b); return li; };
  $('story').replaceChildren(...ORDER.filter(s => d[s] && d.ok[s]).map(s => row(s, S[s] && iso(S[s]), [many(d[s].version, 'Approved in the first version', 'Approved in version {0}'), mine(s).length ? many(mine(s).length, 'with 1 comment from you', 'with {0} comments from you') : ''].filter(Boolean).join(', '))), ...(d.files.length && !d.unpaid ? [row('files', S.files && iso(S.files), many(d.files.length, '1 file ready to use', '{0} files ready to use'))] : []), row('live', out, tr('Out')));
}
$('to-files').onclick = () => { visit('files'); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }; $('to-kit').onclick = () => { visit('files'); $('kit').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); };
/* Novedades del estudio: la última a la vista, las anteriores plegadas */
function news() {
  const N = [...(d.updates || [])].reverse().sort((a, b) => a.on < b.on ? 1 : a.on > b.on ? -1 : 0), box = $('news'), was = box.querySelector('details')?.open, line = (x, t = 'p') => { const p = el(t), w = el('time', day(x.on)); w.dateTime = x.on; p.append(w, el('span', x.t)); return p; }; box.hidden = !N.length;
  if (N.length < 2) return box.replaceChildren(...N.map(x => line(x))); const D = el('details'), s = line(N[0], 'summary'); s.append(el('b', tr('Earlier updates'))); D.append(s, ...N.slice(1).map(x => line(x))); D.open = !!was; box.replaceChildren(D);
}
/* Kit de lanzamiento: llega junto con los archivos */
async function copy(text, b) {
  let ok = true; try { await navigator.clipboard.writeText(text); } catch { const t = el('textarea', text); t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove(); b.focus(); }
  b.textContent = tr(ok ? 'Copied' : 'Select the text to copy it'); clearTimeout(b.t); b.t = setTimeout(() => b.textContent = tr('Copy'), 2200);
}
function kit() {
  const k = d.kit; $('kit').hidden = !k; if (!k) return;
  $('posts').replaceChildren(...k.posts.map(p => { const li = el('li'), top = el('div'), b = el('button', tr('Copy')), w = el('span', '', 'say'); w.setAttribute('aria-live', 'polite'); b.type = 'button'; b.setAttribute('aria-describedby', 'post-' + p.name.replace(/\W/g, '')); b.onclick = () => copy(p.t, b); w.append(b); const h = el('h3', p.name); h.id = 'post-' + p.name.replace(/\W/g, ''); top.append(h, w); li.append(top, el('p', p.t)); return li; }));
  $('days').replaceChildren(...k.days.map(x => { const li = el('li'), t = el('time', day(x.on, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase())); t.dateTime = x.on; li.append(t, el('p', x.t)); return li; }));
}
function visit(s) { if (s === 'film' && d.skip) return act({ do: 'skip' }, () => { tab = 'film'; }); if (s !== 'film') hold(); if (s !== 'live') $('lv').pause(); tab = s; sure = ''; draw(); $(s).classList.remove('swap'); void $(s).offsetWidth; $(s).classList.add('swap'); premiere(); }

/* Comentarios y aprobación, iguales en los tres pasos */
const spot = s => s === 'board' ? at : s === 'film' ? Math.round(lead().currentTime * 20) / 20 : 0;
const tag = n => n.step === 'board' ? tr('Shot {0}', n.at + 1) : mm(n.at), ask = s => s === 'board' ? tr('Comment on shot {0}', at + 1) : s === 'film' ? tr('Note at {0}', mm(lead().currentTime)) : tr('Comment on the brief');
const APPROVE = { brief: ['Approve the brief', 'We start the storyboard with this.'], board: ['Approve the storyboard', 'We start animating with these shots.'], film: ['Approve this film', 'We close this version and prepare your final files.'] };
let turns = 0, kept = '';   // kept: la nota a medio escribir mientras se mira una versión anterior
async function act(body, after) { if (busy) return; busy = true; turns++; document.querySelectorAll('.notes button').forEach(b => b.disabled = true); try { const x = await call(body); busy = false; turns++; after?.(); take(x); return true; } catch (e) { busy = false; sure = ''; if (e.message === 'changed') await open(true); else if (e.message === 'signin') return leave('Your session ended. Sign in again.'); if (!d) return; draw(); oops(e.message); } }
function panel(box) {
  const s = box.dataset.step; if (!d[s]) return; const done = d.ok[s], v = d[s].version, past = s === 'film' && old(), field = box.querySelector('textarea'), draft = field ? field.value : s === 'film' ? kept : '', typing = box.contains(document.activeElement) && document.activeElement.matches('textarea'); if (s === 'film') kept = past ? draft : '';
  const top = el('div', '', 'notes-top'), list = el('ul', '', 'list' + (s === 'board' ? ' by-shot' : '')); top.append(el('h2', tr(s === 'film' ? 'Notes' : 'Comments')), el('span', tr('Version {0}', past ? cut : v)));
  list.append(...mine(s).sort((a, b) => s === 'brief' ? 0 : a.at - b.at).map(n => {
    const li = el('li', '', n.done_in ? 'done' : ''), b = el('button', '', s === 'brief' ? 'plain' : ''); li.dataset.id = n.id; b.type = 'button'; if (s === 'brief') b.disabled = true; else b.append(el('time', tag(n)));
    b.append(el('span', n.body)); if (n.reply) { const r = el('em'); r.append(el('b', 'Aeronym'), n.reply); b.append(r); } b.append(el('small', n.done_in ? n.done_in > (n.version || 0) ? tr('Done in version {0}', n.done_in) : tr('Done') : tr('Sent to the team'))); b.onclick = () => { if (s === 'board') { go(n.at); $('img').scrollIntoView({ block: 'nearest' }); } else { hold(); lead().currentTime = n.at; } }; li.append(b);
    if (s === 'film' && n.done_in && older().some(p => p.version === n.version)) { const x = el('button', tr('Before and after'), 'del both'); x.type = 'button'; x.setAttribute('aria-label', tr('Before and after: {0}', n.body)); x.onclick = () => { show(n.version, true, n.at); $('cut').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }; li.classList.add('two'); li.append(x); }
    if (!n.done_in && !done) { const x = el('button', tr('Remove'), 'del'); x.type = 'button'; x.setAttribute('aria-label', tr('Remove comment: {0}', n.body)); x.onclick = () => act({ do: 'remove', id: n.id }); li.append(x); } return li;
  }));
  if (!list.children.length) { const li = el('li'); li.append(el('p', tr(done ? 'No comments.' : s === 'film' ? 'No notes yet. Play the film and stop where something should change.' : 'No comments yet.'), 'none')); list.append(li); }
  const out = [top, list], form = box.querySelector('.nf'), stays = typing && !done && !past && form?.dataset.v === String(v) ? form : null;
  if (done) out.push(el('p', tr('Approved. To change something, write to us.'), 'agreed'));
  else if (past) { const b = el('button', tr('Back to version {0}', v), 'ok'); b.type = 'button'; b.onclick = () => show(0, false); out.push(el('p', tr('This is version {0}. Notes and approval go on version {1}.', cut, v), 'sure'), b); }
  else {
    const f = el('form', '', 'nf'), l = el('label', ask(s)), row = el('div'), i = el('textarea'), b = el('button', tr('Add')); i.id = 'in-' + s; l.htmlFor = i.id; l.id = 'lb-' + s; i.maxLength = 500; i.rows = 1; i.enterKeyHint = 'send'; i.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); f.requestSubmit(); } }; i.placeholder = tr('What should change here?'); i.value = draft; b.type = 'submit'; row.append(i, b); f.append(l, row); f.dataset.v = v;
    if (s === 'film') i.onfocus = hold;
    f.onsubmit = e => { e.preventDefault(); const body = i.value.trim(); if (!body) return i.focus(); act({ do: 'note', step: s, version: v, at: spot(s), body }, () => { i.value = ''; }).then(ok => { if (ok) $('in-' + s)?.focus({ preventScroll: true }); }); }; out.push(stays || f);
    const [name, then] = APPROVE[s];
    if (sure === s) { const p = el('p', tr(then), 'sure'), g = el('div', '', 'pair'), no = el('button', tr('Not yet'), 'back'), yes = el('button', tr('Yes, approve'), 'ok'); no.type = yes.type = 'button'; if (pending(s)) p.textContent = tr('You left comments that we have not worked on yet. If you approve now, this version stays as it is.'); no.onclick = () => { sure = ''; panel(box); box.querySelector('.ok').focus(); }; yes.onclick = () => { act({ do: 'approve', step: s, version: v }, () => { sure = ''; if (s === 'film') tab = 'files'; }).then(ok => { if (ok) $('room').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); }); }; g.append(no, yes); out.push(p, g); }
    else { const a = el('button', tr(name), 'ok'); a.type = 'button'; a.onclick = () => { sure = s; panel(box); box.querySelector('.pair .ok').focus(); }; out.push(a); }
  }
  // si se está escribiendo, ese cuadro queda donde está: no se pierde el cursor ni se cierra el teclado del teléfono
  if (stays) { for (const x of [...box.children]) if (x !== stays) x.remove(); const i = out.indexOf(stays); stays.before(...out.slice(0, i)); stays.after(...out.slice(i + 1)); stays.querySelector('button').disabled = false; }
  else { box.replaceChildren(...out); if (typing) box.querySelector('textarea')?.focus({ preventScroll: true }); } if (busy) box.querySelectorAll('button').forEach(b => b.disabled = true);
}

/* Storyboard */
function shots() {
  $('shots').replaceChildren(...d.board.shots.map((x, i) => { const li = el('li', '', mine('board').some(n => n.at === i && !n.done_in) ? 'open' : ''), b = el('button'), im = el('img'); b.type = 'button'; im.src = x.thumb; im.alt = ''; im.width = 320; im.height = 180; b.setAttribute('aria-label', tr('Shot {0}: {1}', i + 1, x.title)); b.append(im, el('span', String(i + 1))); b.onclick = () => go(i); li.append(b); return li; }));
}
function go(i) {
  const S = d.board.shots; at = (i + S.length) % S.length; const x = S[at]; if ($('img').dataset.k !== x.img) { $('img').src = x.img; $('img').dataset.k = x.img; } $('img').alt = x.what; $('s-title').textContent = x.title; $('s-what').textContent = x.what; $('s-sound').textContent = x.sound ? tr('Sound: {0}', x.sound) : ''; $('s-count').textContent = tr('Shot {0} of {1}', at + 1, S.length);
  [...$('shots').children].forEach((li, k) => k === at ? li.firstChild.setAttribute('aria-current', 'true') : li.firstChild.removeAttribute('aria-current')); const l = $('lb-board'); if (l) l.textContent = ask('board'); { const T = $('shots').children[at], S0 = $('shots'); if (S0.scrollWidth > S0.clientWidth) S0.scrollTo({ left: T.offsetLeft - (S0.clientWidth - T.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); } new Image().src = S[(at + 1) % S.length].img;
}
$('prev').onclick = () => go(at - 1); $('next').onclick = () => go(at + 1);
addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k || !d || tab !== 'board' || e.target.matches('textarea, input') || e.altKey || e.metaKey || e.ctrlKey) return; e.preventDefault(); const f = e.target.closest?.('#shots'); go(at + k); if (f) $('shots').children[at].firstChild.focus({ preventScroll: true }); });
{ let p = null; $('img').addEventListener('touchstart', e => { const t = e.touches[0]; p = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, { passive: true }); $('img').addEventListener('touchend', e => { if (!p) return; const t = e.changedTouches[0], x = t.clientX - p[0], y = t.clientY - p[1]; p = null; if (Math.abs(x) > 44 && Math.abs(x) > 1.6 * Math.abs(y)) go(at + (x < 0 ? 1 : -1)); }, { passive: true }); }

/* Mientras se anima: los planos aprobados pasan de a uno */
let turnover = 0, frame = 0;
function making() {
  clearInterval(turnover); const on = !d.film && d.ok.board && !!d.board; $('making').hidden = !on; $('cut').hidden = !d.film; if (!on) return $('frames').replaceChildren();
  const S = d.board.shots, put = () => { frame %= S.length; const i = el('img'); i.alt = S[frame].what || S[frame].title; $('frame-n').textContent = tr('Shot {0} of {1}', frame + 1, S.length); i.onload = () => { const old = [...$('frames').children].filter(x => x !== i); setTimeout(() => old.forEach(x => x.remove()), 900); }; i.src = S[frame].img; $('frames').append(i); };
  $('mk-1').textContent = tr('We animate your {0} shots, with sound.', S.length); if (!$('frames').children.length) put(); if (tab === 'film' && !calm) turnover = setInterval(() => { if (!document.hidden) { frame++; put(); } }, 2800);
}

/* Film. El link del video vence a las 6 horas: se cambia solo si es otra versión o si ya venció */
const v = $('v'), bar = $('s'), len = () => lead().duration || 1; let born = 0;
/* Versiones del film. Las anteriores quedan: se cambia de una a otra en el mismo segundo, o se ven dos a la vez. v es siempre la última; w, una anterior, que se carga recién cuando se pide. cut = versión anterior elegida (0 = la última); side = las dos a la vez */
const screen = el('div', '', 'screen'), w = el('video'), picker = el('div', '', 'cuts'); v.before(screen); screen.append(w, v, el('p'), el('p')); w.id = 'w'; w.playsInline = true; w.preload = 'auto'; v.closest('.player').append(picker); picker.hidden = true;
let cut = 0, side = false, untie = null; const older = () => d?.film?.past || [], old = () => !!cut && !side, lead = () => old() ? w : v;
function show(n, both, t) {
  const from = lead(), run = !from.paused && t === undefined, sec = t ?? from.currentTime, was = old(); from.pause(); untie?.(); untie = null; side = both; cut = n; const P = older().find(p => p.version === n); if (!P) cut = side = 0;
  if (P && w.dataset.k !== P.key) { w.dataset.k = P.key; w.dataset.at = Date.now(); w.poster = P.poster || ''; w.src = P.video; } w.muted = !!side; const to = lead(), seek = () => { if (Math.abs(to.currentTime - sec) > .03) to.currentTime = Math.min(sec, to.duration || sec); };
  if (side) uncover(); if (to.readyState) seek(); else if (sec) to.addEventListener('loadedmetadata', seek, { once: true }); if (side) untie = twin(v, w); if (run) to.play().catch(() => {});
  versions(); pins(); tick(); if (was !== old() || t === undefined) panel(document.querySelector('.notes[data-step=film]'));
}
/* El selector: está solo si hay más de una versión */
function versions() {
  const L = older(), V = d.film.version, S = v.closest('.player'); S.dataset.view = side ? 'side' : cut ? 'old' : 'new'; picker.hidden = !L.length; if (!L.length) return; const on = picker.contains(document.activeElement) ? document.activeElement.dataset.n : '';
  const one = n => { const b = el('button', tr('Version {0}', n)); b.type = 'button'; b.dataset.n = n; b.setAttribute('aria-pressed', n === V ? !cut : cut === n); b.onclick = () => show(n === V ? 0 : n, side && n !== V); return b; }, g = el('div'), c = el('button', tr('Compare'), 'both'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', tr('Versions of the film')); g.append(...[...L].reverse().map(p => one(p.version)), one(V));
  c.type = 'button'; c.dataset.n = 'both'; c.setAttribute('aria-pressed', !!side); c.onclick = () => side ? show(0, false) : show(cut || L[0].version, true); picker.replaceChildren(g, c); const p = g.querySelector('[aria-pressed=true]').getBoundingClientRect(), z = g.getBoundingClientRect(); if (p.right > z.right || p.left < z.left) g.scrollLeft += p.right - z.right; if (on) picker.querySelector(`[data-n="${on}"]`)?.focus({ preventScroll: true });
  const [a, b] = screen.querySelectorAll('p'); a.textContent = side ? tr('Version {0}', cut) : ''; b.textContent = side ? tr('Version {0}, the latest', V) : ''; v.setAttribute('aria-label', tr('Version {0}', V)); w.setAttribute('aria-label', tr('Version {0}', cut)); $('fs').hidden = !!side && !document.fullscreenEnabled;
}
function reel() { const k = d.film.key + d.film.version; if (src !== k || Date.now() - born > 5 * 36e5) { if (src !== k) { w.pause(); untie?.(); untie = null; cut = 0; side = false; delete w.dataset.k; w.removeAttribute('src'); } const t = src === k ? v.currentTime : 0; src = k; born = Date.now(); v.src = d.film.video; v.poster = d.film.poster || ''; if (t) v.currentTime = t; } versions(); pins(); tick(); }
const pins = () => $('pins').replaceChildren(...mine('film').filter(n => !old() || n.version === cut).map(n => { const i = el('i', '', n.done_in ? 'done' : ''); i.style.left = Math.min(1, n.at / len()) * 100 + '%'; return i; }));
function tick() { const v = lead(), t = v.currentTime; bar.max = len(); bar.value = t; bar.style.setProperty('--p', t / len()); const T = v.duration || 0; bar.setAttribute('aria-valuetext', tr('{0} of {1}', mm(t), mm(T))); $('t').textContent = mm(t) + ' / ' + mm(T); const l = $('lb-film'); if (l) l.textContent = ask('film'); }
$('fs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : lead().requestFullscreen ? (side ? screen : lead()).requestFullscreen().catch(() => {}) : lead().webkitEnterFullscreen?.();
$('pp').onclick = v.onclick = w.onclick = () => lead().paused ? lead().play().catch(() => {}) : lead().pause();
v.onplay = v.onpause = w.onplay = w.onpause = () => { const on = !lead().paused; $('pp').parentElement.classList.toggle('playing', on); $('pp').setAttribute('aria-label', tr(on ? 'Pause' : 'Play')); (function f() { tick(); if (!lead().paused) requestAnimationFrame(f); })(); };
if (demo) v.oncontextmenu = e => e.preventDefault(); v.ontimeupdate = v.onseeked = w.ontimeupdate = w.onseeked = tick; v.onloadedmetadata = w.onloadedmetadata = () => { tick(); pins(); }; bar.oninput = () => { lead().currentTime = +bar.value; };
v.onerror = () => { if (v.getAttribute('src') && Date.now() - born > 6e4) { born = 0; LINKS.clear(); open(true); } };
w.onerror = () => { if (w.getAttribute('src') && Date.now() - w.dataset.at > 6e4) { show(0, false); delete w.dataset.k; LINKS.clear(); open(true); } };

/* La llegada del film: la primera vez que se abre cada versión, la tapa dice que está y un botón la arranca con sonido, ahí mismo. Al terminar invita a dejar las notas. En el ejemplo va solo el botón */
const print = () => 'film:' + d.film.key + ':' + d.film.version, came = $('came'); let end = false;
function cover(again) {
  end = again; $('came-go').lastChild.textContent = tr(again ? 'Watch again' : 'Play with sound'); came.hidden = false; if (!$('came-t')) return;
  const V = d.film.version, n = V > 1 ? mine('film').filter(x => x.done_in === V).length : 0, asks = again && !d.ok.film; came.classList.toggle('over', again); $('came-no').hidden = !asks;
  $('came-t').textContent = again ? asks ? tr('What do you think?') : '' : V > 1 ? tr('Version {0} is ready.', V) : tr('Your film is ready.'); $('came-p').textContent = again || !n ? '' : tr(n === 1 ? 'We worked on your note.' : 'We worked on {0} of your notes.', n);
}
function premiere(arrives) { if (!d?.film || tab !== 'film' || $('room').hidden) return; if (!d.ok.film && !seen(print())) { cover(false); if (arrives) came.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); } else if (!end) came.hidden = true; }
const uncover = () => { if (came.hidden || !d?.film) return; saw(print()); came.hidden = true; };
came.onclick = () => { if (end) v.currentTime = 0; v.play().catch(() => {}); if (document.activeElement === document.body) $('pp').focus({ preventScroll: true }); };
if ($('came-no')) $('came-no').onclick = e => { e.stopPropagation(); uncover(); const i = $('in-film'); i?.focus({ preventScroll: true }); i?.closest('.nf').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); };
v.addEventListener('play', uncover); v.addEventListener('seeking', uncover); v.addEventListener('ended', () => { if (!cut) cover(true); }); addEventListener('lang', () => { if (d?.film && !came.hidden) cover(end); });

/* La sala se pone al día sola: con la página a la vista pregunta cada pocos segundos si hay algo nuevo (cada minuto si nadie la está usando) y solo entonces trae todo */
let looked = 0, used = Date.now(), looking = false;
async function look() {
  if (demo || !d || busy || looking || wrong || document.hidden || $('room').hidden || $('room').inert || Opening.busy || !lead().paused) return; looking = true; looked = Date.now(); const t = token;
  try { const x = await call({ do: 'check' }); if (t !== token || !d || busy || x.stamp === d.stamp && Date.now() - got < 3 * 36e5) return; const was = d; await open(true); if (d && d !== was && t === token) arrived(was); }
  catch (e) { if (e.message === 'signin' && t === token && d) leave('Your session ended. Sign in again.'); } finally { looking = false; }
}
/* Qué cambió: una respuesta o una versión nueva, con un botón que lleva ahí */
function arrived(was) {
  const old = new Map(was.notes.map(n => [n.id, n.reply])), R = d.notes.filter(n => n.reply && old.has(n.id) && old.get(n.id) !== n.reply), s = ORDER.find(k => d[k] && d[k].version !== was[k]?.version), see = go => { const b = el('button', tr('See it')); b.type = 'button'; b.onclick = () => { $('oops').textContent = ''; go(); }; return b; };
  if (d.live && !was.live) return tip(tr('Your launch is out.'), see(() => { visit('live'); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }));
  if (d.files.some(f => f.url) && !was.files.some(f => f.url)) { if (tab !== 'files') tip(tr(d.files.every(f => f.auto) ? 'Your film is ready.' : 'Your files are ready.'), see(() => { visit('files'); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); })); return; }
  if (!s && !R.length && d.files.some(f => f.url) && d.files.length > was.files.length) return tip(tr('There are new files.'), ...(tab === 'files' ? [] : [see(() => { visit('files'); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); })]));
  if (s === 'film' && tab === 'film') { const r = v.getBoundingClientRect(); if (r.bottom > 120 && r.top < innerHeight - 120) return; }
  if (s) return tip(tr({ brief: 'The new brief is here.', board: 'The new storyboard is here.', film: 'The new film is here.' }[s]), see(() => { visit(s); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); })); if (!R.length) return;
  for (const n of R) if (!calm) document.querySelector(`.list [data-id="${n.id}"] em`)?.animate({ opacity: [0, 1], transform: ['translateY(8px)', 'none'] }, { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  const n = R[R.length - 1]; tip(tr(R.length > 1 ? 'We answered your comments.' : 'We answered your comment.'), see(() => { if (tab !== n.step) visit(n.step); if (n.step === 'board') go(n.at); document.querySelector(`.list [data-id="${n.id}"]`)?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }));
}
if (!demo) { for (const e of ['pointermove', 'pointerdown', 'keydown', 'scroll']) addEventListener(e, () => used = Date.now(), { passive: true }); setInterval(() => { if (Date.now() - looked > (Date.now() - used < 3e5 ? 6500 : 6e4)) look(); }, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { used = Date.now(); look(); } }); }
if (!demo) addEventListener('hashchange', () => { const u = named(); if (!u || u === user) return; user = u; token = keys()[u]?.token || ''; d = null; src = ''; at = 0; sure = ''; here(); $('hello').hidden = $('room').hidden = $('door').hidden = $('out').hidden = true; $('wait').hidden = false; $('wt').textContent = tr('Opening your room'); $('wp').textContent = ''; open(); });
addEventListener('lang', () => { if (demo) return open(true); see($('pass').type === 'text'); $('err').textContent = tr(hint); if (wrong) shut(wrong); else if (d) draw(); else $('wt').textContent = tr('Opening your room'); });
open();
})();
