(() => {
const root = document.documentElement, $ = i => document.getElementById(i), all = q => [...document.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = $('hero'), page = $('page');
$('year').textContent = '© ' + new Date().getFullYear() + ' Aeronym';

/* La tarjeta del hero crece con el scroll hasta ser el cuadro del film; la luz baja y se apaga antes de que llegue lo que sigue */
const film = $('film'), scr = $('screen'), inn = $('screen-in'), form = $('f'), words = hero.querySelector('.words'), parts = [...form.children], flat = root.classList.contains('flat');
/* Un solo botón Book a call en pantalla: el del menú aparece cuando no hay otro a la vista */
const asks = new Set(), one = () => root.classList.toggle('one', asks.size > 0), watch = new IntersectionObserver(E => { E.forEach(e => e.isIntersecting ? asks.add(e.target) : asks.delete(e.target)); one(); }); [document.querySelector('.brand .cta'), ...(flat ? [form] : [])].forEach(b => watch.observe(b));
const cl = v => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t, ramp = (v, a, b) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }; let V = 1, W = 1, S = 1, F = [0, 0, 1, 1], off = 1, hold = null, drawn = 0;
// off: scroll en el que asoma la sección siguiente
/* En el teléfono, el teclado corre la página para mostrar el campo y eso escondía la tarjeta. Al tocarla, primero sube a un lugar que el teclado no tapa y recién ahí toma el foco: así el teléfono no tiene que correr nada y el cursor nace en su sitio. Mientras se escribe, el hero queda quieto */
if (matchMedia('(pointer: coarse)').matches) {
  const field = $('q'), mid = hero.querySelector('.mid'), vv = window.visualViewport; let back = 0, calm = 0, tap = null, lift = 0, kb = 0, wrote = false;
  // kb: lo que ocupa el teclado; la primera vez se estima, después se usa lo medido
  const seat = guess => {
    const base = hero.getBoundingClientRect().top + mid.offsetTop, top = base + form.offsetTop, from = guess ? 0 : vv?.offsetTop || 0, end = guess ? innerHeight - (kb || 350) : from + (vv?.height || innerHeight), lo = Math.max(from + 12, 72) - top, hi = end - 14 - top - form.offsetHeight;
    if (!guess && lift <= Math.max(hi, lo) && lift >= lo) return false;   // ya se ve entera: no se mueve
    const d = Math.round(hi < 0 ? Math.max(hi, lo) : Math.max(0, lo)); if (d === lift) return false;
    lift = d; mid.style.transform = d ? `translateY(${d}px)` : ''; root.classList.toggle('tight', base + words.offsetTop + d < Math.max(from + 8, 68)); return true; };
  // el cursor del teléfono se dibuja aparte: se muestra cuando todo está quieto, y se le recuerda dónde va
  const settle = () => { clearTimeout(calm); calm = setTimeout(() => { if (hold === null) return; if (document.activeElement !== field) return free(); if (vv && innerHeight - vv.height > 120) kb = innerHeight - vv.height; if (seat()) return settle(); if (!wrote) { const v = field.value, n = v.length; field.value = v + ' '; field.setSelectionRange(n + 1, n + 1); field.value = v; field.setSelectionRange(n, n); } root.classList.remove('moving'); }, 320); };
  const start = () => { clearTimeout(back); if (hold !== null) return; hold = scrollY; wrote = false; root.classList.add('typing', 'moving'); seat(true); settle(); };
  const free = drag => { if (hold === null) return; clearTimeout(back); clearTimeout(calm); if (!drag && Math.abs(scrollY - hold) > 1) scrollTo({ top: hold, behavior: 'instant' }); hold = null; lift = 0; root.classList.remove('typing', 'moving', 'tight'); mid.style.transform = ''; if (!flat) morph(); };
  field.addEventListener('focus', start); field.addEventListener('input', () => { wrote = true; root.classList.remove('moving'); });
  field.addEventListener('blur', () => { clearTimeout(back); back = setTimeout(free, 140); });
  for (const t of ['resize', 'scroll']) vv?.addEventListener(t, () => { if (hold !== null) settle(); });
  form.addEventListener('touchstart', e => { const t = e.touches[0]; tap = e.touches.length === 1 && !e.target.closest('button') ? [t.clientX, t.clientY] : null; }, { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; if (tap && Math.hypot(t.clientX - tap[0], t.clientY - tap[1]) > 10) tap = null; }, { passive: true });
  form.addEventListener('touchend', e => { if (!tap || document.activeElement === field) { tap = null; return; } tap = null; e.preventDefault(); start(); field.focus({ preventScroll: true }); if (document.activeElement !== field) return free(); const n = field.value.length; field.setSelectionRange(n, n); });
  form.addEventListener('click', e => { if (!e.target.closest('button, textarea')) field.focus({ preventScroll: true }); });
  addEventListener('touchcancel', () => { tap = null; }, { passive: true });
  let idle = 0; setInterval(() => { idle = hold !== null && document.activeElement !== field ? idle + 1 : 0; if (idle > 1) free(); }, 250);   // por si el teléfono no avisa que el campo perdió el foco
  let y0 = 0; addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', e => { if (hold !== null && Math.abs(e.touches[0].clientY - y0) > 14) { field.blur(); free(true); } }, { passive: true });
}
/* Red de seguridad: si el teléfono se saltea un aviso de scroll, el hero se pone al día solo */
if (!flat) { const sync = () => { if (!document.hidden && hold === null && !root.classList.contains('door') && !document.querySelector('.loader') && Math.abs(drawn - Math.max(0, scrollY)) > .5) morph(); }; setInterval(sync, 300); addEventListener('scrollend', sync); addEventListener('pageshow', e => { if (e.persisted) { size(); one(); } }); document.addEventListener('visibilitychange', sync); }
/* El film propio: corre solo y sin sonido mientras está a la vista (los navegadores no permiten otra cosa). Al tocarlo vuelve a empezar con sonido y controles; al terminar o al irse, sigue mudo. Con movimiento reducido o ahorro de datos, espera el toque */
const own = $('own'), watchIt = $('watch'), auto = !still && !navigator.connection?.saveData; let near = false, shown = flat, loud = false;
const full = () => document.fullscreenElement === own || own.webkitDisplayingFullscreen, setLoud = on => { loud = on; own.muted = !on; own.loop = !on; own.controls = on; own.tabIndex = on ? 0 : -1; scr.classList.toggle('playing', on); };
const roll = () => { if (full()) return; const on = near && shown; if (!on) { own.pause(); if (loud) setLoud(false); } else if (!loud && auto && own.paused) own.play().catch(() => {}); };
watchIt.onclick = () => { setLoud(true); own.currentTime = 0; own.play().catch(() => { setLoud(false); roll(); }); own.focus({ preventScroll: true }); };
/* Si el navegador lo pausa por su cuenta estando a la vista, sigue */
own.addEventListener('pause', () => { if (!loud) setTimeout(roll, 250); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) roll(); });
own.onended = () => { const f = document.activeElement === own; setLoud(false); if (auto) { own.currentTime = 0; roll(); } else own.load(); if (f) watchIt.focus({ preventScroll: true }); };
new IntersectionObserver(E => { near = E.at(-1).isIntersecting; roll(); }, { threshold: .25 }).observe(flat ? scr : film.firstElementChild);
const size = () => { if (flat) return; W = root.clientWidth; V = film.firstElementChild.offsetHeight; S = Math.round(V * (W < 760 ? .6 : .75)); const w = Math.min(1320, W - 2 * Math.max(20, Math.min(56, W * .04)), (V - 76 - 44) * 16 / 9), h = w * 9 / 16, top = 76 + (V - 76 - h) / 2, tail = V - top - h, gap = Math.max(72, Math.min(110, V * .12));
  F = [(W - w) / 2, top, w, h]; film.style.setProperty('--run', S + 'px'); off = Math.max(S + gap - tail, S * .8); film.style.marginBottom = off - S + 'px'; morph(); };
function morph(e_, at_) {
  const y = drawn = Math.max(0, at_ ?? hold ?? scrollY), p = cl(y / S), e = ramp(p, .1, 1), grown = p > .1, text = 1 - ramp(p, 0, .3), box = 1 - ramp(p, 0, .1);
  words.style.opacity = p ? text : ''; words.style.transform = p ? `translateY(${-(1 - text) * 48}px)` : ''; words.style.visibility = text ? '' : 'hidden'; parts.forEach(c => c.style.opacity = p ? box : ''); form.style.visibility = grown ? 'hidden' : '';
  scr.style.visibility = grown ? 'visible' : ''; scr.style.pointerEvents = p > .9 ? 'auto' : 'none';
  if (grown) { const f = form.getBoundingClientRect(), o = p < 1 ? 0 : film.firstElementChild.getBoundingClientRect().top, A = [f.left, f.top - o, f.width, f.height], [x, t, w, h] = p < 1 ? A.map((v, k) => mix(v, F[k], e)) : F; scr.style.transform = `translate(${x}px,${t}px)`; scr.style.width = w + 'px'; scr.style.height = h + 'px'; }
  if (at_ === undefined) { if (auto && p > .02 && own.preload === 'none') own.preload = 'auto'; if (shown !== p > .3) { shown = p > .3; roll(); } }
  const seen = ramp(p, .3, .7); inn.style.opacity = seen; scr.style.backdropFilter = scr.style.webkitBackdropFilter = seen === 1 ? 'none' : '';
  const lit = 1 - ramp(y, off - V * .3, off); window.heroSink = ramp(y, S * .4, off) * .6; window.heroCovered = !lit; root.style.setProperty('--lit', lit); root.classList.toggle('past', y > S + 8); if (asks.has(form) === grown) { grown ? asks.delete(form) : asks.add(form); one(); }
}
if (flat) { const over = () => root.classList.toggle('past', scrollY > 40); addEventListener('scroll', over, { passive: true }); over(); }
else { addEventListener('scroll', morph, { passive: true }); addEventListener('resize', size); document.fonts.ready.then(size); size(); }

/* Corre solo el video principal de cada sección, y solo a la vista; los demás, al pasar el mouse o con el foco */
const run = new IntersectionObserver(E => E.forEach(({ target: v, isIntersecting: on }) => { v.on = on && !still; v.on ? v.play().catch(() => {}) : v.pause(); }), { threshold: .35 }); all('.films li:first-child video, #ev').forEach(v => run.observe(v));
if (!still) all('.films li:nth-child(n+2) button').forEach(b => { const v = b.querySelector('video'), go = () => v.play().catch(() => {}), stop = () => v.pause(); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') go(); }); b.addEventListener('pointerleave', stop); b.addEventListener('focus', go); b.addEventListener('blur', stop); });

/* La tira: recorrer el film con el puntero o las flechas */
const ev = $('ev'), strip = $('strip'), head = $('head'); let held = false; const dur = () => ev.duration || 17.57;
const seek = t => { ev.preload = 'auto'; ev.currentTime = Math.max(0, Math.min(dur() - .05, t)); mark(); }, mark = () => { const t = ev.currentTime; head.style.left = t / dur() * 100 + '%'; strip.setAttribute('aria-valuenow', Math.round(t)); };
strip.addEventListener('pointermove', e => { cutOff(); const r = strip.getBoundingClientRect(); if (!held) { held = true; ev.pause(); } seek((e.clientX - r.left) / r.width * dur()); });
strip.addEventListener('pointerleave', () => { held = false; if (ev.on) ev.play().catch(() => {}); });
strip.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); seek(ev.currentTime + d * .5); } });
if (ev.requestVideoFrameCallback) ev.requestVideoFrameCallback(function f() { mark(); ev.requestVideoFrameCallback(f); }); else ev.addEventListener('timeupdate', mark);

/* Los ads: al elegir uno, el film salta a ese tramo y muestra el recorte real */
const edit = $('edit-film'), cuts = all('.cut'); let cutNow = null;
const cutOff = () => { if (!cutNow) return; cutNow.classList.remove('on'); cutNow.querySelector('video').pause(); edit.classList.remove('cutting'); cutNow = null; };
const cutOn = b => { if (cutNow === b) return; cutOff(); cutNow = b; const { from, to } = b.dataset, v = b.querySelector('video'); b.classList.add('on'); edit.classList.add('cutting');
  $('crop').style.setProperty('--r', b.style.getPropertyValue('--r')); $('part').style.setProperty('--l', from / dur() * 100 + '%'); $('part').style.setProperty('--w', (to - from) / dur() * 100 + '%'); seek(+from); if (!still) { v.currentTime = 0; v.play().catch(() => {}); if (ev.on) ev.play().catch(() => {}); } };
cuts.forEach(b => { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') cutOn(b); }); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') cutOff(); }); b.addEventListener('focus', () => cutOn(b)); b.addEventListener('blur', cutOff); b.addEventListener('click', () => cutOn(b)); });
ev.addEventListener('timeupdate', () => { if (!cutNow) return; if (ev.currentTime >= +cutNow.dataset.to - .12) ev.currentTime = +cutNow.dataset.from; const v = cutNow.querySelector('video'), t = ev.currentTime - cutNow.dataset.from; if (ev.on && t >= 0 && Math.abs(v.currentTime - t) > .3) v.currentTime = t; });

/* La web del cliente se recorre sola; con el mouse, según la altura. Y se ve en computadora o en celular */
const site = $('site'), shot = site.querySelector('.shot'), sizes = [...site.querySelectorAll('.seg button')]; let seen = false, over = -1, at = 0, clock = 0, prev = 0;
sizes.forEach((b, i) => b.onclick = () => { site.classList.toggle('phone', i === 1); sizes.forEach(x => x.setAttribute('aria-pressed', x === b)); at = clock = 0; });
shot.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = shot.getBoundingClientRect(); over = cl(((e.clientY - r.top) / r.height - .1) / .8); }); shot.addEventListener('pointerleave', () => { if (over >= 0) clock = Math.acos(1 - 2 * at) / Math.PI * 14; over = -1; });
new IntersectionObserver(([x]) => { const was = seen; seen = x.isIntersecting; if (seen && !was && !still) requestAnimationFrame(pan); }).observe(site);
function pan(n) { if (!seen) { prev = 0; return; } const dt = prev ? Math.min(.05, (n - prev) / 1000) : 0; prev = n; if (over < 0) clock += dt; const to = over < 0 ? (1 - Math.cos(clock / 14 * Math.PI)) / 2 : over; at += (to - at) * (1 - Math.exp(-dt * 7)); [...shot.children].forEach(m => m.style.transform = `translateY(${-at * Math.max(0, m.offsetHeight - shot.offsetHeight)}px)`); requestAnimationFrame(pan); }

/* El plan: refleja lo elegido en cualquier parte de la página y se recorre con el mouse, el dedo o las flechas */
const plan = $('plan'), tracks = all('[data-track]'), board = $('board'), heads = [...$('cols').children].slice(1), bars = [...board.querySelectorAll('[data-s]')], play = $('play'), NAMES = ['Call', 'Story', 'Production', 'Launch day', 'After'];
let picked = ['Launch film', 'Website', 'Ads'], T = 0, aim = 0, moving = false, touched = false, edges = [0, 1, 2, 3, 4, 5];
const list = L => L.length < 3 ? L.join(tr(' and ')) : L.slice(0, -1).join(', ') + tr(', and ') + L.at(-1), of = o => picked.map(k => tr(o[k])), cap = s => s[0].toUpperCase() + s.slice(1);
const TELL = [
  () => tr('You tell us about the product, who it is for and the date. We plan back from there.'),
  () => tr('We write ') + list(of({ 'Launch film': 'the script and storyboard', Website: 'the copy and structure of the page', Ads: 'the angle of each ad' })) + '.',
  () => cap(tr('We ') + list(of({ 'Launch film': 'animate and score the film', Website: 'design and build the page', Ads: 'cut the ads' }))) + '.',
  () => { const s = list(of({ 'Launch film': 'the film premieres', Website: 'the page goes live', Ads: 'the ads start' })); return cap(s) + (picked.length === 1 ? '.' : tr(', all on the same day.')); },
  () => tr(picked.includes('Ads') ? 'The ads keep running after launch day.' : 'Your launch is out. Add ads to keep it running.')];
const X = t => { const i = Math.min(4, Math.floor(t)); return edges[i] + (edges[i + 1] - edges[i]) * (t - i); }, back = x => { for (let i = 0; i < 5; i++) if (x < edges[i + 1]) return i + Math.max(0, x - edges[i]) / (edges[i + 1] - edges[i]); return 5; };
const grid = () => { const b = board.getBoundingClientRect().left; edges = heads.map(h => h.getBoundingClientRect().left - b); edges.push(heads[4].getBoundingClientRect().right - b); paint(); };
let stage = -1; const words2 = () => { $('st').textContent = tr(NAMES[stage]); $('st-txt').textContent = TELL[stage](); };
function paint() { const x = X(T); play.style.transform = `translateX(${x}px)`; bars.forEach(b => { const s = X(+b.dataset.s), f = cl((x - s) / (X(+b.dataset.e) - s)); b.style.setProperty('--f', f.toFixed(4)); });
  const i = Math.min(4, Math.floor(T)); if (i !== stage) { stage = i; heads.forEach((h, k) => h.classList.toggle('at', k === i)); play.setAttribute('aria-valuenow', i); play.setAttribute('aria-valuetext', tr(NAMES[i])); words2(); } }
const step = () => { T += (aim - T) * .22; if (Math.abs(aim - T) < .002) { T = aim; moving = false; } paint(); if (moving) requestAnimationFrame(step); }, move = t => { touched = true; aim = Math.max(0, Math.min(4.999, t)); if (still) { T = aim; paint(); } else if (!moving) { moving = true; requestAnimationFrame(step); } };
const follow = e => { const x = e.clientX - board.getBoundingClientRect().left; if (x >= edges[0] - 6) move(back(x)); };
board.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') follow(e); }); $('cols').addEventListener('pointerdown', follow); $('cols').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') follow(e); });
play.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); move(Math.max(0, Math.min(4, Math.floor(aim) + d)) + .98); } });

/* La oferta: un film o una campaña. La campaña lleva dos films, web y ads, y se le puede sacar o sumar cada parte; con el film solo, vuelve a ser Film */
/* PRECIOS: se cambian acá y en los dos <em> de .offer en index.html */
const PRICE = { film: 'from $1,500', campaign: 'from $3,500' };
const PARTS = ['Launch film', 'Website', 'Ads'], SHORT = { 'Launch film': 'film', Website: 'website', Ads: 'ads' }, kit = $('kit'), chips = [...$('need').children], pressed = b => b.getAttribute('aria-pressed') === 'true';
let inc = new Set(PARTS), kind = 'campaign';
const names = () => picked.map(k => tr(SHORT[k])).join(', ').replace(/, ([^,]*)$/, tr(' and ') + '$1'), push = () => chips.forEach(b => { if (pressed(b) !== inc.has(b.dataset.need)) b.click(); });   // lo elegido pasa al pedido
const render = () => { kit.classList.toggle('solo', kind === 'film'); all('.offer button').forEach(b => b.setAttribute('aria-pressed', b.dataset.offer === kind)); };
const show = () => {
  picked = PARTS.filter(k => inc.has(k)); const next = picked.length === 1 && inc.has('Launch film') ? 'film' : 'campaign', turn = next !== kind; kind = next;
  all('[data-part]').forEach(b => { const on = inc.has(b.dataset.part); b.setAttribute('aria-pressed', on); if (b.className === 'add') { b.lastElementChild.textContent = tr(on ? 'In the campaign' : 'Add to campaign'); b.closest('.card').classList.toggle('out', !on); } });
  plan.classList.add('picked'); tracks.forEach(t => t.classList.toggle('on', inc.has(t.dataset.track))); const all3 = tr('Two films, website and ads'), s = picked.length === 3 ? all3[0].toLowerCase() + all3.slice(1) : names(); const cost = tr(kind === 'film' ? PRICE.film : picked.length === 3 ? PRICE.campaign : 'quoted on the call'); $('offer-cost').textContent = kind === 'film' || picked.length === 3 ? tr(PRICE.campaign) : cost; $('sum-plan').textContent = (kind === 'film' ? tr('Film') : tr('Campaign: ') + s) + ', ' + cost; $('offer-sub').textContent = kind === 'film' ? all3 : cap(s); if (stage >= 0) words2();
  if (!turn) return; render(); if (!still) [...kit.children].filter(c => c.offsetWidth).sort((a, b) => b.matches('.film') - a.matches('.film')).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
};
const offer = k => { inc = new Set(k === 'film' ? ['Launch film'] : PARTS); push(); show(); };
all('[data-offer]').forEach(b => b.addEventListener('click', () => offer(b.dataset.offer)));
all('[data-part]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.part; if (inc.has(k)) { if (inc.size === 1) { $('sum-plan').textContent = tr('Keep at least one piece'); return; } inc.delete(k); } else inc.add(k); push(); show(); }));
new MutationObserver(() => { const k = PARTS.filter(x => chips.some(b => b.dataset.need === x && pressed(b))); if (k.length && k.join() !== picked.join()) { inc = new Set(k); show(); } }).observe($('need'), { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
grid(); addEventListener('resize', grid); document.fonts.ready.then(grid); show();
/* Al cambiar de idioma: lo que escribe el código, y el lugar que deja libre el botón Book a call cuando se esconde */
const acts = document.querySelector('.acts'), room = () => acts.style.setProperty('--go', acts.lastElementChild.offsetWidth + 6 + 12 + 'px'); room(); addEventListener('resize', room); document.fonts.ready.then(room);
addEventListener('lang', () => { stage = -1; grid(); show(); size(); room(); });
if (still) { T = aim = 3.98; paint(); } else { const io = new IntersectionObserver(X => { const x = X.at(-1); if (!x.isIntersecting || root.classList.contains('warming')) return; io.disconnect(); let t0 = 0; requestAnimationFrame(function f(n) { if (touched) return; t0 ||= n; const k = Math.min(1, (n - t0) / 3400); T = aim = 3.98 * (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); paint(); if (k < 1) requestAnimationFrame(f); }); }, { threshold: .6 }); io.observe(board); }
/* Un link directo a una sección (…/#services) va derecho a ella: la preparación de abajo encoge la página un momento y cancelaba ese salto. Al recargar o volver atrás, el navegador ya recuerda el lugar */
const aimed = !flat && performance.getEntriesByType('navigation')[0]?.type === 'navigate' && location.hash.length > 1 && document.getElementById(location.hash.slice(1)), land = () => aimed?.matches?.('section, footer') && aimed.scrollIntoView({ behavior: 'instant' });
if (aimed) { land(); document.fonts.ready.then(land); addEventListener('load', land, { once: true }); }
/* Detrás del loader se muestra un instante cada sección, así la placa de video ya tiene todo preparado y la primera bajada no se traba */
(async () => {
  const page = $('page'), frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), load = document.querySelector('.loader'), t0 = performance.now(); if (flat || !load || scrollY > 0) return window.warmDone?.();
  const bg = load.querySelector('.loader-bg'); bg.style.opacity = .998;   // si tapa del todo, el navegador no dibuja lo de atrás
  const A = load.getAnimations({ subtree: true }); A.forEach(a => a.pause()); const h = page.scrollHeight; for (const p of [.05, .2, .35, .6, .85, 1, 1.1]) { morph(0, S * p); await frame(); }
  root.classList.add('warming', 'past');
  for (let y = 0; y < h && performance.now() - t0 < 2500; y += innerHeight * .8) { page.style.transform = `translateY(${-y}px)`; await frame(); }
  await frame(); page.style.transform = ''; root.classList.remove('warming', 'past'); bg.style.opacity = ''; morph(); A.forEach(a => a.play()); setTimeout(() => window.warmDone?.(), performance.now() - t0 > 250 ? 850 : 0);
})();

/* Reproductor con sonido */
const player = $('player'), pv = $('pv'); const open = (src, poster) => { pv.src = src; pv.poster = poster; player.showModal(); quiet(true); pv.play().catch(() => {}); };
all('[data-film]').forEach(b => b.onclick = () => open(`films/${b.dataset.film}.mp4`, `films/${b.dataset.film}.webp`));
/* Con el film abierto, la página de atrás se queda quieta */
const rest = e => { if (e.target !== pv || e.type === 'wheel') e.preventDefault(); }, quiet = on => ['wheel', 'touchmove'].forEach(t => window[on ? 'addEventListener' : 'removeEventListener'](t, rest, { passive: false })); player.addEventListener('keydown', e => { if (/^(Page|Home|End|Arrow(Up|Down))/.test(e.key) && e.target !== pv) e.preventDefault(); });
$('px').onclick = () => player.close(); player.addEventListener('click', e => { if (e.target === player) player.close(); }); player.addEventListener('close', () => { quiet(false); pv.pause(); pv.removeAttribute('src'); pv.load(); });
})();
