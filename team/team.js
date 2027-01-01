/* Panel del equipo: salas, comentarios y pedidos. Habla con la función "team" de Supabase, que pide la contraseña del equipo. Esta página es pública, pero no tiene ningún dato adentro.
   Todo lo que escribe un cliente se muestra como texto (textContent), nunca como código */
(() => {
if (top !== self) { document.body.replaceChildren(); return; }
const API = 'https://rzbsjlrdkwoqneimnqxp.supabase.co/functions/v1/team', $ = i => document.getElementById(i), KEY = 'aeronym-team', STEPS = ['brief', 'board', 'film'], NAMES = { brief: 'Brief', board: 'Storyboard', film: 'Film' };
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }, btn = (text, cls, go) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = go; return b; };
const store = v => { try { v === undefined ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v); } catch {} }; let token = ''; try { token = localStorage.getItem(KEY) || ''; } catch {}
let d = null, busy = false, last = '', editing = '', hush; const drafts = new Map();
const mm = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), day = s => new Date(s.length > 10 ? s : s + 'T12:00:00').toLocaleDateString(lang(), { day: 'numeric', month: 'short' });
const when = s => { const t = new Date(s), h = t.toLocaleTimeString(lang(), { hour: 'numeric', minute: '2-digit' }), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(s).setHours(0, 0, 0, 0)) / 864e5); return n === 0 ? tr('today, {0}', h) : n === 1 ? tr('yesterday, {0}', h) : `${day(s)}, ${h}`; };

async function call(body) {
  let r; try { r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, ...body }), signal: AbortSignal.timeout(20000) }); } catch { throw Error('offline'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error || 'server'); return j;
}
const WHY = { offline: 'No connection. Check your internet and try again.', changed: 'The client removed that comment.', busy: 'Too many tries. Wait 15 minutes and try again.', wrong: 'That password is not right.', short: 'Use 12 characters or more.' }, why = c => tr(WHY[c] || 'Something failed on our side. Try again in a moment.');
function say(text, undo) { const s = $('say'); s.replaceChildren(text); if (undo) s.append(btn(tr('Undo'), '', () => { s.replaceChildren(); undo(); })); clearTimeout(hush); hush = setTimeout(() => s.replaceChildren(), undo ? 9000 : 5000); }

/* Entrada */
const only = id => { for (const i of ['wait', 'door', 'desk']) $(i).hidden = i !== id; $('out').hidden = id !== 'desk'; };
function door(text = '') { token = ''; store(); d = null; last = ''; drafts.clear(); if ($('ask').open) $('ask').close(); $('body').replaceChildren(); only('door'); document.title = tr('Team: Aeronym'); $('pass').value = ''; $('err').textContent = text; if (matchMedia('(pointer:fine)').matches) $('pass').focus(); }
async function load(quiet) {
  if (!token) return door(); const t = token;
  try { const x = await call({ do: 'open' }); if (t === token) take(x); } catch (e) { if (t !== token) return; if (e.message === 'signin') return door(tr('Your session ended. Sign in again.')); if (quiet || d) return; only('wait'); $('wt').textContent = tr('We could not open the panel'); $('wp').textContent = why(e.message); $('again').hidden = false; }
}
$('again').onclick = () => { $('again').hidden = true; $('wt').textContent = tr('Opening the panel'); $('wp').textContent = ''; load(); };
$('see').onclick = () => { const on = $('pass').type === 'password'; $('pass').type = on ? 'text' : 'password'; $('see').textContent = tr(on ? 'Hide' : 'Show'); $('see').setAttribute('aria-pressed', on); $('pass').focus(); };
$('pass').oninput = () => { $('err').textContent = ''; $('pass').removeAttribute('aria-invalid'); };
$('in').onsubmit = async e => {
  e.preventDefault(); if (busy) return; const pass = $('pass').value.trim(); if (!pass) { $('err').textContent = tr('Write the password.'); return $('pass').focus(); } busy = true; $('enter').disabled = true;
  try { token = (await call({ do: 'login', pass, token: undefined })).token; store(token); if ($('pass').type === 'text') $('see').click(); $('pass').value = ''; await load(); $('h').focus({ preventScroll: true }); } catch (x) { $('err').textContent = why(x.message); if (x.message === 'wrong') { $('pass').setAttribute('aria-invalid', 'true'); $('pass').select(); } } finally { busy = false; $('enter').disabled = false; }
};
$('out').onclick = () => { call({ do: 'logout' }).catch(() => {}); door(); };

/* Cambiar la contraseña */
$('key').onclick = () => { $('new').reset(); $('nerr').textContent = ''; $('ask').showModal(); $('old').focus(); }; $('no').onclick = () => $('ask').close();
$('new').onsubmit = async e => {
  e.preventDefault(); if (busy) return; const pass = $('old').value.trim(), next = $('nxt').value.trim(); if (!pass) { $('nerr').textContent = tr('Write the password.'); return $('old').focus(); } if (next.length < 12) { $('nerr').textContent = why('short'); return $('nxt').focus(); } busy = true; $('yes').disabled = true;
  try { token = (await call({ do: 'password', pass, next })).token; store(token); $('ask').close(); $('new').reset(); say(tr('Password changed.')); } catch (x) { if (x.message === 'signin') return door(tr('Your session ended. Sign in again.')); $('nerr').textContent = why(x.message); } finally { busy = false; $('yes').disabled = false; }
};

/* Qué falta en cada sala */
const notes = r => d.notes.filter(n => n.room === r.login), fresh = n => !n.reply && !n.done, waiting = r => notes(r).filter(fresh).length, asks = () => d.asks.filter(a => !a.handled), room = n => d.rooms.find(r => r.login === n.room), dated = (r, k) => r.plan.find(p => p.k === k);
const brief = r => { const s = STEPS.find(k => !r.ok[k]); if (r.live || !s) return stage(r).replace(/\.$/, ''); const n = notes(r).filter(x => x.step === s && !x.done).length; return n ? count(n, '1 comment to work on', '{0} comments to work on') : tr(r.version[s] ? '{0}: waiting for the client' : '{0}: our turn', tr(NAMES[s])); };
function stage(r) {
  if (r.live) return tr('Launched.'); const s = STEPS.find(k => !r.ok[k]); if (!s) return tr(r.unpaid ? 'Film approved, payment pending.' : 'Files delivered.');
  const n = notes(r).filter(x => x.step === s && !x.done).length; if (n) return n === 1 ? tr('We have to work on 1 comment.') : tr('We have to work on {0} comments.', n); if (r.version[s]) return tr(`The client has to approve the ${NAMES[s].toLowerCase()}.`); return tr({ brief: 'We have to write the brief.', board: 'We have to draw the storyboard.', film: 'We have to make the film.' }[s]);
}
function track(r) {
  const now = STEPS.find(k => !r.ok[k]), span = (a, z = a) => { const p = dated(r, a), q = dated(r, z) || p; return !p ? '' : p.from === q.to ? day(p.from) : tr('{0} to {1}', day(p.from), day(q.to)); }, ol = el('ol', '', 'steps');
  const row = (name, cls, text, on) => { const li = el('li', '', cls), b = el('div'), m = el('i', '', 'mark'); if (cls === 'done') m.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="m5 9.4 2.7 2.7L13 6.6"/></svg>'; if (on) li.setAttribute('aria-current', 'step'); b.append(m, el('b', tr(name)), el('small', text)); li.append(b); ol.append(li); };
  for (const s of STEPS) { const open = notes(r).some(n => n.step === s && !n.done); r.ok[s] ? row(NAMES[s], 'done', tr('Approved {0}', day(r.ok[s]))) : s !== now ? row(NAMES[s], '', span(s, s === 'film' ? 'review' : s)) : row(NAMES[s], open || !r.version[s] ? 'yours' : 'work', tr(open ? 'We have comments' : r.version[s] ? 'Waiting for the client' : 'Not uploaded'), true); }
  now ? row('Files', '', span('files')) : row('Files', r.unpaid ? 'work' : 'done', tr(r.unpaid ? 'After payment' : 'Ready')); r.live ? row('Launch', 'done', tr('Out')) : row('Launch', '', span('live')); return ol;
}

/* Un comentario: lo que escribió el cliente, la respuesta y si ya está hecho */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, shut = e => { e.style.overflow = 'hidden'; return e.animate([{ height: e.offsetHeight + 'px', opacity: 1 }, { opacity: 0, offset: .45 }, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, marginBottom: '-12px' }], { duration: 300, easing: 'cubic-bezier(.4,0,.1,1)', fill: 'forwards' }).finished.catch(() => {}); };
async function act(body, done, undo) {
  if (busy) return; busy = true; $('body').querySelectorAll('button').forEach(b => b.disabled = true);
  const gone = $('body').querySelector(`[data-id="${body.id}"]`), stays = body.do === 'reply' && editing === body.id;
  try { const x = await call(body); if (gone?.isConnected && !stays && !calm) await shut(gone); busy = false; if (body.do === 'reply') { drafts.delete(body.id); editing = ''; } const at = [...$('body').querySelectorAll('.card')].findIndex(c => c.dataset.id === body.id); take(x, true); const C = [...$('body').querySelectorAll('.card')]; (C.find(c => c.dataset.id === body.id) || C[Math.min(at, C.length - 1)] || $('h')).focus({ preventScroll: true }); say(done, undo); }
  catch (e) { busy = false; if (e.message === 'signin') return door(tr('Your session ended. Sign in again.')); draw(); say(why(e.message)); if (e.message === 'changed') load(true); }
}
function card(n, named) {
  const r = room(n), li = el('li', '', 'card' + (n.thumb ? ' plane' : '')), box = el('div', '', 'in'), top = el('p', '', 'from'), t = el('time', when(n.created)); li.dataset.id = n.id; li.tabIndex = -1; t.dateTime = n.created;
  if (n.thumb) { const i = el('img'); i.src = n.thumb; i.alt = ''; i.width = 320; i.height = 180; li.append(i); }
  const place = n.step === 'board' ? tr('Shot {0}: {1}', n.at + 1, n.shot || '').replace(/: $/, '') : n.step === 'film' ? `${tr('Film')} ${tr('at {0}', mm(n.at))}` : tr('Brief'); if (named) { const a = el('a', r.client); a.href = '#' + r.login; top.append(a); } top.append(el('span', `${place}, ${tr('version {0}', n.version)}`), t); box.append(top, el('p', n.body, 'said')); li.append(box);
  const write = fresh(n) || editing === n.id; if (n.reply && !write) { const q = el('div', '', 'reply'); q.append(el('b', 'Aeronym'), el('p', n.reply)); box.append(q); }
  if (write) { const f = el('form'), i = el('textarea'), b = el('button', tr(n.reply ? 'Save' : 'Send')); i.rows = 1; i.maxLength = 1000; i.value = drafts.get(n.id) ?? n.reply ?? ''; i.placeholder = tr('Write an answer'); i.setAttribute('aria-label', tr('Answer to: {0}', n.body)); const lit = () => b.classList.toggle('on', !!i.value.trim()); lit(); i.oninput = () => { drafts.set(n.id, i.value); lit(); }; i.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); f.requestSubmit(); } };
    f.onsubmit = e => { e.preventDefault(); const text = i.value.trim(); if (!text && !n.reply) return i.focus(); act({ do: 'reply', id: n.id, text }, text ? tr('{0} can read your answer in the room.', r.client) : tr('Answer removed.')); }; f.append(i, b); box.append(f); }
  const row = el('p', '', 'row'); if (n.done) row.append(el('span', n.done > n.version ? tr('Done in version {0}', n.done) : tr('Done')), btn(tr('Open again'), '', () => act({ do: 'done', id: n.id, on: false }, tr('Opened again.'))));
  else { const ok = btn(tr('Mark as done'), '', () => act({ do: 'done', id: n.id, on: true }, tr('Marked as done.'), () => act({ do: 'done', id: n.id, on: false }, tr('Opened again.')))); row.append(ok); if (n.reply) row.append(editing === n.id ? btn(tr('Cancel'), '', () => { editing = ''; drafts.delete(n.id); draw(); }) : btn(tr('Edit answer'), '', () => { editing = n.id; draw(); $('body').querySelector(`[data-id="${n.id}"] textarea`)?.focus(); })); }
  box.append(row); return li;
}
async function copy(text, b) { let ok = true; try { await navigator.clipboard.writeText(text); } catch { ok = false; } if (!ok) return say(text); b.textContent = tr('Copied'); setTimeout(() => b.textContent = tr('Copy email'), 2000); }
function request(a) {
  const li = el('li', '', 'card'), box = el('div', '', 'in'), top = el('p', '', 'from'), t = el('time', when(a.created)), dl = el('dl'); li.dataset.id = a.id; li.tabIndex = -1; t.dateTime = a.created; top.append(el('b', a.name), el('span', a.email), t);
  for (const [k, v] of [['Needs', a.needs.map(x => tr(x)).join(', ')], ['Wants to launch', a.launch], ['Writes in', tr(a.lang === 'es' ? 'Spanish' : 'English')]]) { const g = el('div'); g.append(el('dt', tr(k)), el('dd', v)); dl.append(g); } box.append(top, el('p', a.launching, 'said'), dl); li.append(box);
  const row = el('p', '', 'row'); if (a.handled) row.append(el('span', tr('Answered on {0}', day(a.handled))), btn(tr('Open again'), '', () => act({ do: 'handled', id: a.id, on: false }, tr('Request waiting again.'))));
  else { const m = el('a', tr('Write an email')), es = a.lang === 'es'; m.href = `mailto:${encodeURIComponent(a.email)}?subject=${encodeURIComponent((es ? 'Aeronym: tu lanzamiento' : 'Aeronym: your launch'))}&body=${encodeURIComponent((es ? 'Hola ' : 'Hi ') + a.name + ',\n\n')}`; const c = btn(tr('Copy email'), '', () => copy(a.email, c)); row.append(m, c, btn(tr('Mark as answered'), '', () => act({ do: 'handled', id: a.id, on: true }, tr('Request marked as answered.'), () => act({ do: 'handled', id: a.id, on: false }, tr('Request waiting again.'))))); }
  box.append(row); return li;
}
const count = (n, one, more) => !n ? '' : n === 1 ? tr(one) : tr(more, n);
const group = (title, items, folded) => { if (!items.length) return []; const s = el(folded ? 'details' : 'section', '', 'group'), ul = el('ul'), h = el('h2', title); ul.append(...items); if (folded) { const m = el('summary'); h.append(' ', el('span', String(items.length))); m.append(h); s.append(m); s.dataset.k = title; } else s.append(h); s.append(ul); return [s]; };

/* Dibujar: a la izquierda qué hay, a la derecha lo elegido. El # del link dice qué se está viendo, así funciona el botón Atrás */
function draw() {
  let at = ''; try { at = decodeURIComponent(location.hash.slice(1)); } catch {} const r = d.rooms.find(x => x.login === at); if (!r && !['answer', 'calls'].includes(at)) at = ''; $('desk').classList.toggle('home', !at); const see = at || 'answer', A = asks(), N = d.notes.filter(fresh), total = A.length + N.length;
  const old = document.activeElement, was = old?.matches?.('#body textarea') && [old.closest('.card').dataset.id, old.selectionStart, old.selectionEnd], open = [...$('body').querySelectorAll('details[open]')].map(x => x.dataset.k), held = old?.closest?.('#side a')?.hash;
  const link = (id, name, small, n, tile) => { const li = el('li'), a = el('a'), t = el('span'); a.href = '#' + id; if (id === see) a.setAttribute('aria-current', 'page'); if (tile) a.append(tile); t.append(el('b', name)); if (small) t.append(el('small', small)); a.append(t); if (n) { const c = el('em', String(n)); c.setAttribute('aria-label', tr('{0} waiting', n)); a.append(c); } li.append(a); return li; };
  const face = x => { const t = el('i', x.logo ? '' : x.client[0].toUpperCase(), 'face'); t.setAttribute('aria-hidden', 'true'); if (x.logo) { const i = el('img'); i.src = x.logo; i.alt = ''; t.append(i); } return t; };
  $('top').replaceChildren(link('answer', tr('To answer'), '', total), link('calls', tr('Call requests'), '', A.length)); $('rooms').replaceChildren(...d.rooms.map(x => link(x.login, x.client, brief(x), waiting(x), face(x)))); if (!d.rooms.length) $('rooms').append(el('li', tr('No rooms yet.'), 'none'));
  document.title = (total ? `(${total}) ` : '') + tr('Team: Aeronym'); $('tile').hidden = !r?.logo; if (r?.logo) $('tile').firstChild.src = r.logo; $('facts').replaceChildren(); let out = [];
  if (r) {
    $('h').textContent = r.client; $('sub').textContent = r.title; const a = el('a', tr('Open the room')); a.href = '../client/#' + r.login; a.target = '_blank'; a.rel = 'noopener'; $('facts').append(el('span', r.seen ? tr('Last visit: {0}', when(r.seen)) : tr('Has not opened it yet')), a);
    const s = STEPS.find(k => !r.ok[k]), due = s && !r.version[s] && dated(r, s), M = notes(r), now = el('p', stage(r).replace(/\.$/, '') + (due ? ', ' + tr('due {0}', day(due.to)) : '') + '.', 'stage-now'); out = [track(r), now, ...group(tr('Waiting'), M.filter(fresh).map(n => card(n))), ...group(tr('Answered, still to do'), M.filter(n => n.reply && !n.done).map(n => card(n))), ...group(tr('Done'), M.filter(n => n.done).map(n => card(n)), true)]; if (!M.length) out.push(el('p', tr('No comments in this room.'), 'none'));
  } else if (see === 'calls') { $('h').textContent = tr('Call requests'); $('sub').textContent = tr('People who filled in Book a call on the site.'); out = [...group(tr('Waiting'), A.map(request)), ...(A.length ? [] : [el('p', tr(d.asks.length ? 'No requests waiting.' : 'No requests yet.'), 'none')]), ...group(tr('Answered'), d.asks.filter(a => a.handled).map(request), true)]; }
  else { $('h').textContent = total ? tr('{0} to answer.', [count(N.length, '1 comment', '{0} comments'), count(A.length, '1 request', '{0} requests')].filter(Boolean).join(tr(' and '))) : tr('Everything is answered.'); $('sub').textContent = total ? '' : tr('New comments and requests appear here on their own.'); out = [...group(tr('Comments'), N.map(n => card(n, true))), ...group(tr('Call requests'), A.map(request)), ...group(tr('Answered, still to do'), d.notes.filter(n => n.reply && !n.done).map(n => card(n, true)))]; }
  $('body').replaceChildren(...out); for (const x of $('body').querySelectorAll('details')) x.open = open.includes(x.dataset.k); if (held) $('side').querySelector(`a[href="${CSS.escape(held).replace(/^\\#/, '#')}"]`)?.focus({ preventScroll: true });
  if (was) { const t = $('body').querySelector(`[data-id="${was[0]}"] textarea`); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(was[1], was[2]); } }
}
function take(x, force) { d = x; const k = JSON.stringify(x, (n, v) => n === 'logo' || n === 'thumb' ? !!v : v); if ($('desk').hidden) only('desk'); else if (k === last && !force) return; last = k; draw(); }
addEventListener('hashchange', () => { if (!d) return; editing = ''; draw(); scrollTo(0, 0); $('h').focus({ preventScroll: true }); for (const e of $('desk').classList.contains('home') ? [$('side')] : [$('main')]) { e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap'); } }); $('up').onclick = () => { location.hash = ''; };
addEventListener('lang', () => { if (d) draw(); else if (!$('door').hidden) { $('err').textContent = ''; document.title = tr('Team: Aeronym'); } });
/* Se pone al día solo: cada minuto con la página a la vista, y al volver a ella */
setInterval(() => { if (d && !busy && !document.hidden) load(true); }, 60000); document.addEventListener('visibilitychange', () => { if (d && !busy && !document.hidden) load(true); });
load();
})();
