(() => {
/* ---------- Cada pedido se guarda en la base privada de Aeronym (función studio de Supabase). El horario se elige en un calendario de Cal.com dibujado acá mismo; CALENDAR es usuario/evento de Cal.com ---------- */
const CALENDAR = 'manualzugaray/30min', API = 'https://rzbsjlrdkwoqneimnqxp.supabase.co/functions/v1/studio';

const root = document.documentElement, $ = i => document.getElementById(i), all = q => [...document.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = $('c'), q = $('q'), q2 = $('q2'), h2 = $('t3'), dlg = $('ask'), say = $('say');
const cl = v => Math.max(0, Math.min(1, v)), ASK = () => tr('What are you launching?'), mix = (a, b, t) => a + (b - a) * t; let pulse = 0;

/* ---------- El pedido: lo que se escribe o elige en el hero ya queda cargado abajo ---------- */
const need = new Set(); let when = '', month, brief = null;
const line = () => q2.value.trim().replace(/\s+/g, ' '), title = () => { const t = line() || ASK(); if (h2.textContent !== t) { h2.textContent = t; h2.style.setProperty('--fit', t.length > 60 ? .66 : t.length > 36 ? .82 : 1); measure(); } };
const clean = () => { for (const i of ['q2', 'n', 'm']) $(i).removeAttribute('aria-invalid'); tell(); };
const tell = (t = '', err = false) => { say.textContent = t; say.className = err ? 'err' : ''; measure(); };
const typed = from => { const to = from === q ? q2 : q; to.value = from.value; pulse = Math.min(1, pulse + .22); q2.removeAttribute('aria-invalid'); tell(); title(); };
q.addEventListener('input', () => { if (/\n/.test(q.value)) q.value = q.value.replace(/\n/g, ' '); typed(q); }); q2.addEventListener('input', () => typed(q2));
all('[data-need]').forEach(b => b.onclick = () => { const k = b.dataset.need, on = !need.has(k); if (on && k === 'Not sure yet') need.clear(); if (on) { need.delete(k === 'Not sure yet' ? '' : 'Not sure yet'); need.add(k); } else need.delete(k); all('[data-need]').forEach(x => x.setAttribute('aria-pressed', need.has(x.dataset.need))); pulse = Math.min(1, pulse + .5); tell(); });
{ const d = new Date(), M = [0, 1, 2, 3].map(i => { const x = new Date(d.getFullYear(), d.getMonth() + i, 1); return x; }), label = (t, year) => { if (typeof t === 'string') return tr(t); const m = t.toLocaleString(lang(), { month: 'long' }); return m[0].toUpperCase() + m.slice(1) + (year && t.getFullYear() !== d.getFullYear() ? ' ' + t.getFullYear() : ''); }; month = label; if (d.getDate() > 20) M.shift(); else M.pop(); // a fin de mes ya no se ofrece el mes en curso
  [...M, 'Later', 'No date yet'].forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = label(t); addEventListener('lang', () => { b.textContent = label(t); }); b.setAttribute('aria-pressed', 'false'); b.onclick = () => { when = t; [...$('when').children].forEach(x => x.setAttribute('aria-pressed', x === b)); tell(); }; $('when').append(b); }); }
['n', 'm'].forEach(i => $(i).addEventListener('input', () => { $(i).removeAttribute('aria-invalid'); tell(); }));

/* ---------- El pedido se abre desde el elemento que se tocó y al cerrar vuelve a él ---------- */
const touch = matchMedia('(pointer: coarse)').matches; let want = false, a = 0, from = null, fly = false, O = [0, 0, 1, 1];
const show = el => {
  if (dlg.open) return; from = el; const b = el.getBoundingClientRect(); O = [b.left, b.top, b.width, b.height]; fly = el === $('f') && !!line();
  dlg.showModal(); dlg.scrollTop = 0; if (!sending) clean(); if (!$('pick').hidden) fail ? go(0, true) : fresh(); Z = [0, 0, 1, 1]; measure(); want = true; pulse = 1;
  if (flat) { a = 1; dlg.classList.add('on'); } else { root.classList.add('held', 'asking'); shell(); }
  ($('steps').hidden || line() || matchMedia('(pointer:coarse)').matches ? h2 : q2).focus({ preventScroll: true });
};
const hide = () => { want = false; if (from === $('f')) { const r = from.getBoundingClientRect(); O = [r.left, r.top, r.width, r.height]; } dlg.classList.remove('on'); if (flat) dlg.close(); };
dlg.addEventListener('cancel', e => { e.preventDefault(); hide(); }); $('x').onclick = hide;
dlg.addEventListener('close', () => { want = false; a = 0; dlg.classList.remove('on'); root.classList.remove('held', 'asking'); const b = from === $('f') ? (touch ? $('f').querySelector('.send') : q) : from;   // en el teléfono, un foco sin toque deja el campo activo pero sin teclado
  b?.focus({ preventScroll: true }); });
{ const fits = () => dlg.scrollHeight <= dlg.clientHeight + 1 && !(window.visualViewport?.height < innerHeight - 120), stop = e => { if (fits() && !e.target.closest('.hours')) e.preventDefault(); }; dlg.addEventListener('wheel', stop, { passive: false }); dlg.addEventListener('touchmove', stop, { passive: false }); // la página de atrás no se mueve
  dlg.addEventListener('keydown', e => { if (/^(Page|Arrow(Up|Down)|Home|End)/.test(e.key) && !e.target.closest('input, .hours') && fits()) e.preventDefault(); }); }
q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('f').requestSubmit(); } });
$('f').addEventListener('submit', e => { e.preventDefault(); show($('f')); });
document.addEventListener('click', e => { const l = e.target.closest('a'); if (l?.hash === '#contact') { e.preventDefault(); show(l); } });

const ID = crypto.randomUUID(); let sending = false, booked = null, guest = {};
/* ---------- Calendario propio: los horarios libres vienen de Cal.com y la reserva se hace ahí, pero todo se ve y se elige dentro de la tarjeta ---------- */
const ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', [USER, EVENT] = CALENDAR.split('/'), MAX = 5, today = new Date();
const months = [], iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'), first = (k, d = 1) => new Date(today.getFullYear(), today.getMonth() + k, d), cap = s => s.replace(/^./, c => c.toUpperCase());
let mo = 0, day = '', slot = '', fail = '', note = '', busy = false;
const calcom = async (path, version, opt = {}) => { const r = await fetch('https://api.cal.com/v2/' + path, { ...opt, headers: { 'cal-api-version': version, ...opt.headers }, signal: AbortSignal.timeout(opt.method ? 30000 : 9000) }), d = await r.json().catch(() => null); if (!r.ok || !d?.data) throw Object.assign(Error(d?.error?.message || 'HTTP ' + r.status), { status: r.status }); return d.data; };
/* Un mes de horarios; si la conexión falla se vuelve a pedir solo, y a los dos minutos se considera viejo */
const load = k => { const m = months[k]; if (m && Date.now() - m.at < 12e4) return m.ask; const n = months[k] = { at: Date.now(), days: m?.days }; return n.ask = (async () => { for (let i = 0; ; i++) try { const q = new URLSearchParams({ username: USER, eventTypeSlug: EVENT, start: iso(first(k, 0)), end: iso(first(k + 1, 2)), timeZone: ZONE }), d = await calcom('slots?' + q, '2024-09-04'), own = iso(first(k)).slice(0, 7); n.days = Object.fromEntries(Object.entries(d).filter(([x, s]) => x.startsWith(own) && s.length).map(([x, s]) => [x, s.map(y => y.start)])); return n.days; } catch (e) { if (i > 1) { if (months[k] === n) delete months[k]; throw e; } await new Promise(r => setTimeout(r, 700 * (i + 1))); } })(); };
const free = k => Object.keys(months[k]?.days || {}).sort(), hour = s => new Date(s).toLocaleTimeString(lang(), { hour: 'numeric', minute: '2-digit' }), long = s => cap(new Date(s).toLocaleDateString(lang(), { weekday: 'long', day: 'numeric', month: 'long' }));
const btn = (key, txt, on, go) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = key; b.textContent = txt; if (go) { b.setAttribute('aria-pressed', on); b.onclick = go; } else b.disabled = true; return b; };
const paint = () => {
  if ($('pick').hidden) return; const k = document.activeElement?.dataset?.k, D = months[mo]?.days, start = lang() === 'es' ? 1 : 0, at0 = first(mo), n = first(mo + 1, 0).getDate(), H = D?.[day] || [];
  $('fail').hidden = !fail; $('cal').hidden = $('fix').hidden = !!fail; $('failsay').textContent = fail && tr(fail, guest.email);
  $('mon').textContent = cap(at0.toLocaleDateString(lang(), { month: 'long' })) + ' ' + at0.getFullYear(); $('prev').disabled = mo <= 0 || busy; $('nxt').disabled = mo >= MAX || busy; $('cal').classList.toggle('wait', !D); $('cal').classList.toggle('busy', busy);
  $('wk').replaceChildren(...Array.from({ length: 7 }, (_, i) => { const s = document.createElement('span'); s.textContent = cap(new Date(2023, 0, 1 + start + i).toLocaleDateString(lang(), { weekday: 'short' })).slice(0, lang() === 'es' ? 2 : 3); return s; }));
  $('dd').replaceChildren(...Array.from({ length: n }, (_, i) => { const x = iso(first(mo, i + 1)), b = btn(x, i + 1, x === day, D?.[x] && !busy && (() => { day = x; slot = note = ''; paint(); $('hh').scrollTop = 0; })); b.setAttribute('aria-label', long(first(mo, i + 1))); if (!i) b.style.gridColumnStart = (at0.getDay() - start + 7) % 7 + 1; return b; }));
  if ($('hh').dataset.day !== day + lang()) { $('hh').dataset.day = day + lang(); $('hh').classList.remove('in'); void $('hh').offsetWidth; $('hh').classList.add('in'); }
  const top = $('hh').scrollTop; $('hh').replaceChildren(...(D ? H.map(s => btn(s, hour(s), s === slot, !busy && (() => { slot = s; note = ''; paint(); }))) : Array.from({ length: 6 }, () => btn('', '')))); $('hh').scrollTop = top;
  $('slot').textContent = slot ? long(slot) + ', ' + hour(slot) : day ? long(day + 'T12:00') : D ? tr('No free times this month') : tr('Loading the calendar');
  $('zone').textContent = note ? tr(note, guest.email) : tr('{0} time', ZONE.split('/').pop().replace(/_/g, ' ')); $('zone').className = note ? 'err' : ''; $('book').disabled = !slot || busy; $('book').textContent = tr(busy ? 'Booking' : 'Book this time');
  if (k) [...$('pick').querySelectorAll('[data-k]')].find(b => b.dataset.k === k && !b.disabled)?.focus({ preventScroll: true }); measure();
};
/* Abre en el primer día con lugar: a fin de mes, eso ya es el mes que viene */
const go = async (k, seek) => { mo = k; day = slot = fail = ''; paint(); try { await load(k); while (seek && !free(mo).length && mo < 3) { if (mo !== k) return; await load(++k); mo = k; } if (mo !== k) return; day = free(k)[0] || ''; if (seek && !day) fail = 'There are no free times right now. We have your request and will write to {0} to set up the call.'; else if (k < MAX) load(k + 1).catch(() => {}); } catch { if (mo === k) fail = 'The calendar did not load. We have your request and will write to {0} to set up the call.'; } paint(); };
/* Vuelve a pedir los horarios sin perder lo elegido, salvo que ya no esté libre */
const fresh = async () => { const k = mo; try { await load(k); } catch { return; } if (k !== mo) return; if (!months[k].days[day]) day = free(k)[0] || ''; if (!months[k].days[day]?.includes(slot)) slot = ''; paint(); };
$('prev').onclick = () => go(mo - 1); $('nxt').onclick = () => go(mo + 1); $('retry').onclick = () => go(0, true); $('other').href = 'https://cal.com/' + CALENDAR;
$('book').onclick = async () => {
  if (!slot || busy) return; const s = slot; busy = true; note = ''; paint();
  try { const d = await calcom('bookings', '2024-08-13', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ start: new Date(s).toISOString(), username: USER, eventTypeSlug: EVENT, attendee: { name: guest.name, email: guest.email, timeZone: ZONE, language: lang() }, bookingFieldsResponses: { notes: guest.notes } }) }); booked = { at: d.start || s }; busy = false; brief(); view('done'); $('dh').focus({ preventScroll: true }); pulse = 1; }
  catch (e) { delete months[mo]; await fresh(); const gone = !slot; note = gone ? e.status === 400 || e.status === 409 ? 'That time was just taken. Pick another one.' : 'We could not confirm it. Check {0}: if there is no invitation, pick another time.' : 'It was not booked. Try again in a moment.'; busy = false; paint(); }
};
const view = id => { for (const x of ['steps', 'pick', 'done']) $(x).hidden = x !== id; measure(); };
$('b').addEventListener('submit', async e => {
  e.preventDefault(); if (sending) return; const name = $('n').value.trim(), mail = $('m').value.trim(), miss = (t, el, mark) => { tell(tr(t), true); if (mark) el.setAttribute('aria-invalid', 'true'); el.focus(); };
  if (!line()) return miss('Tell us what you are launching.', q2, true); if (!need.size) return miss('Choose what you need.', $('need').firstElementChild); if (!when) return miss('Choose when you launch.', $('when').firstElementChild);
  if (!name) return miss('Add your name.', $('n'), true); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return miss('Add an email we can reply to.', $('m'), true);
  brief = () => { const N = [['Launching', line()], ['Needs', [...need].map(k => tr(k)).join(', ')], ['Launch', month(when, true)]].map(([k, v]) => [tr(k), v]), at = booked && new Date(booked.at);
    if (at) { $('sum').replaceChildren(...[[tr('Call'), long(at) + ', ' + hour(at)], ...N].flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return [a, b]; })); $('next').textContent = tr('The invitation is on its way to {0}.', mail); }
    guest = { name, email: mail, notes: N.map(([k, v]) => k + ': ' + v).join('\n') }; };
  brief();
  sending = true; $('go').disabled = true; tell(tr('Sending')); load(0).catch(() => {}); if (today.getDate() > 20) load(1).catch(() => {});   // los horarios se piden mientras se envía
  try { const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ do: 'ask', id: ID, launching: line(), needs: [...need], launch: month(when, true), name, email: mail, lang: lang() }), signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error(); }
  catch { return tell(tr('We could not send it. Nothing you wrote was lost: try again in a moment.'), true); } finally { sending = false; $('go').disabled = false; }
  tell(); if (!dlg.open) return; view('pick'); $('ph').focus({ preventScroll: true }); pulse = 1; go(0, true);
});
$('edit').onclick = () => { view('steps'); tell(); q2.focus({ preventScroll: true }); };
const lead = () => { $('lead').firstChild.data = tr('Answer this and pick a time for the call. We only use your details for that.') + ' '; }; lead();
addEventListener('lang', () => { lead(); q.placeholder = ASK(); if (!sending) clean(); title(); brief?.(); paint(); });

const EX = ['A payroll app for restaurants', 'An AI notetaker for doctors', 'A bank account for freelancers', 'Series A news, out in three weeks'];
if (!still) { let e = 0, n = 0, d = 1; setTimeout(function tick() { if (dlg.open) { n = 0; d = 1; q.placeholder = ASK(); } else if (document.activeElement !== q && !q.value) { const s = tr(EX[e]); n += d; q.placeholder = n > 0 ? s.slice(0, n) : ASK(); if (d > 0 && n >= s.length) { d = -2; return setTimeout(tick, 2200); } if (n <= 0) { d = 1; n = 0; e = (e + 1) % EX.length; return setTimeout(tick, 500); } } else q.placeholder = ASK(); setTimeout(tick, d > 0 ? 46 : 18); }, 5200); }

/* ---------- Vidrio ---------- */
const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uR,uP; uniform float uT,uRise,uPulse,uW,uL,uD;    // uW: ancho de cada canal, uL: retirada de la luz, uD: de dónde viene
float a,al,eN; vec2 tv,nv;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
const vec3 C0=vec3(.05,.22,.95),C1=vec3(.62,.83,1.),C2=vec3(1.,.97,.93),C3=vec3(1.,.50,.20),C4=vec3(.80,.20,.10);
vec3 scene(vec2 pp){                                          // luz detrás del vidrio: un arco cóncavo que deja libre el centro
  vec2 p=vec2(dot(pp,tv),dot(pp,nv))/eN; float w=max(al,.9),R=1.55*w; vec2 c=vec2(uP.x*.16*w+sin(uT*.23)*.05,-1.03+.42*smoothstep(1.,.5,al)+R+uP.y*.05-(1.-uRise)*.75-uL);
  float d=length(p-c)-R+sin(p.x*2.1+uT*.35)*.035+sin(p.x*4.7-uT*.27)*.018, up=exp(min(d,0.)*(5.4-uPulse*1.6)), dn=exp(-max(d,0.)*3.1);
  vec3 col=C0*up*.55+C1*exp(min(d,0.)*15.)*.55*step(d,0.), low=mix(C2,mix(C3,C4,smoothstep(.18,.62,d)),smoothstep(.02,.30,d));
  col=mix(col,low*dn*1.75+C0*.10,smoothstep(-.02,.05,d)); float side=smoothstep(.1,1.,abs(p.x-c.x)/w); col*=.62+.55*side+uPulse*.22; return col*uRise;
}
void main(){
  vec2 D=gl_FragCoord.xy-.5*uR, p=D/(.5*uR.y); a=uR.x/uR.y; tv=vec2(cos(uD),sin(uD)); nv=vec2(-tv.y,tv.x); eN=abs(nv.x)*a+abs(nv.y); al=(abs(tv.x)*a+abs(tv.y))/eN;
  float x=D.x/uW, f=fract(x)*2.-1., id=floor(x), aa=2./uW, bend=f*(1.-.35*f*f);
  vec3 col=vec3(0.); for(int i=0;i<3;i++){ float k=float(i-1); col[i]=scene(p+vec2(bend*(.23+k*.012),-.05*f*f))[i]; }
  float sh=sqrt(max(0.,1.-f*f*.96)); col*=mix(.62,1.,sh); col+=scene(p+vec2(-.35*sign(f),0.))*smoothstep(.90-aa,.97,f)*.35; col*=1.-smoothstep(1.-aa*2.5,1.,abs(f))*.55;
  col+=vec3(.011,.012,.015); col=1.-exp(-col*1.25); col=pow(col,vec3(.86));
  col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.022; o=vec4(col,1.);
}`;
const gl = cv.getContext('webgl2', { antialias: false, alpha: false }), loc = {}; let P; const set = (n, ...v) => gl['uniform' + v.length + 'f'](loc[n] ??= gl.getUniformLocation(P, n), ...v);
if (gl) { P = gl.createProgram(); const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  gl.attachShader(P, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } else cv.style.background = 'linear-gradient(#08090b 45%,#1c3f8f 80%,#dfe9ff)';
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', () => location.reload());   // si el sistema apaga el lienzo, la página se rearma
const flat = still || !gl; root.classList.toggle('flat', flat);

/* ---------- La tarjeta y la frase viajan desde lo que se tocó hasta su lugar final ---------- */
const at = el => { let x = 0, y = 0, n = el; while (n && n !== dlg) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y, el.offsetWidth, el.offsetHeight]; };
let Z = [0, 0, 1, 1], T = [0, 0], fs = 80, W = 1, H = 1, goal = null;
function measure() { if (!dlg.open || flat) return; goal = at($('b')); if (Z[2] === 1) Z = [...goal]; T = at(h2); fs = parseFloat(getComputedStyle(h2).fontSize); }
const mix4 = (A, B, t) => A.map((v, i) => mix(v, B[i], t)), ease = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
function shell() { // la tarjeta y, si hay una frase escrita, la frase
  const e = ease(a), R = mix4(O, Z, e), S = $('shell').style, z = Math.exp(Math.log(16 / fs) * (1 - e)); S.transform = `translate(${R[0]}px,${R[1]}px)`; S.width = R[2] + 'px'; S.height = R[3] + 'px'; S.opacity = from === $('f') ? 1 : Math.min(1, a * 5);
  h2.style.transform = e >= 1 ? '' : fly ? `translate(${(O[0] + 20 - T[0]) * (1 - e)}px,${(O[1] + 22 - T[1]) * (1 - e)}px) scale(${z})` : `translateY(${(1 - e) * 40}px)`; h2.style.opacity = fly ? 1 : Math.max(0, a * 2.5 - 1.5);
}
const place = () => { W = cv.clientWidth; H = cv.clientHeight; const d = Math.min(devicePixelRatio || 1, 1.75); cv.width = Math.round(W * d); cv.height = Math.round(H * d); gl?.viewport(0, 0, cv.width, cv.height); Z = [0, 0, 1, 1]; measure(); if (still) draw(1e4); };
let px = 0, py = 0, sx = 0, sy = 0, born = 0, last = 0; addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = 1 - e.clientY / innerHeight * 2; }, { passive: true });
function draw(now) {
  const dt = Math.min(.1, Math.max(0, now - last) / 1000), k = 1 - Math.exp(-dt * 2.6), k2 = 1 - Math.exp(-dt * 9); last = now; sx += (px - sx) * k; sy += (py - sy) * k; pulse *= Math.exp(-dt * 1.7);
  if (dlg.open && !flat) { a = cl(a + dt / (want ? 1.15 : -.8)); if (goal) Z = mix4(Z, goal, k2); shell(); if (want && a > .86) dlg.classList.add('on'); root.classList.toggle('asking', want || a > .45); if (!want && a <= 0) dlg.close(); }
  if (window.heroCovered && !dlg.open && !still) return;   // con la página encima, el vidrio no se dibuja
  if (!gl) return; const A = flat ? 0 : ease(a), tall = W < 760;
  set('uR', cv.width, cv.height); set('uP', sx, sy); set('uT', still ? 4 : now / 1000); set('uRise', still ? 1 : born ? 1 - (1 - Math.min(1, (now - born) / 2600)) ** 4 : 0); set('uPulse', pulse); set('uW', Math.min(46, W / 9) * cv.width / W);
  set('uL', mix(window.heroSink || 0, tall ? .34 : .22, A)); set('uD', mix(0, tall ? 0 : Math.PI / 2, A)); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
place(); addEventListener('resize', place); document.fonts.ready.then(place);
if (!still) requestAnimationFrame(function loop(n) { requestAnimationFrame(loop); if (!document.hidden) draw(n); });
Loader({ ready: new Promise(r => window.warmDone = r), onReveal() { born = performance.now(); place(); if (location.hash === '#contact') { history.replaceState(null, '', location.pathname); setTimeout(() => show($('f')), 700); } } });

})();
