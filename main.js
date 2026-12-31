(() => {
/* ---------- Cada pedido se guarda en la base privada de Aeronym (función studio de Supabase). El horario se elige en un calendario de Cal.com abierto dentro de la página, con su propio diseño ---------- */
const CALENDAR = 'manualzugaray/30min', API = 'https://rzbsjlrdkwoqneimnqxp.supabase.co/functions/v1/studio';

const root = document.documentElement, $ = i => document.getElementById(i), all = q => [...document.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = $('c'), q = $('q'), q2 = $('q2'), h2 = $('t3'), dlg = $('ask'), say = $('say');
const cl = v => Math.max(0, Math.min(1, v)), ASK = () => tr('What are you launching?'), mix = (a, b, t) => a + (b - a) * t; let pulse = 0;

/* ---------- El pedido: lo que se escribe o elige en el hero ya queda cargado abajo ---------- */
const need = new Set(); let when = '', month, brief = null;
const line = () => q2.value.trim().replace(/\s+/g, ' '), title = () => { const t = line() || ASK(); if (h2.textContent !== t) { h2.textContent = t; h2.style.setProperty('--fit', t.length > 60 ? .66 : t.length > 36 ? .82 : 1); measure(); } };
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
  dlg.showModal(); dlg.scrollTop = 0; Z = [0, 0, 1, 1]; measure(); want = true; pulse = 1;
  if (flat) { a = 1; dlg.classList.add('on'); } else { root.classList.add('held', 'asking'); shell(); }
  (line() || matchMedia('(pointer:coarse)').matches ? h2 : q2).focus({ preventScroll: true });
};
const hide = () => { want = false; if (from === $('f')) { const r = from.getBoundingClientRect(); O = [r.left, r.top, r.width, r.height]; } dlg.classList.remove('on'); if (flat) dlg.close(); };
dlg.addEventListener('cancel', e => { e.preventDefault(); hide(); }); $('x').onclick = hide;
dlg.addEventListener('close', () => { want = false; a = 0; dlg.classList.remove('on'); root.classList.remove('held', 'asking'); const b = from === $('f') ? (touch ? $('f').querySelector('.send') : q) : from;   // en el teléfono, un foco sin toque deja el campo activo pero sin teclado
  b?.focus({ preventScroll: true }); });
{ const fits = () => dlg.scrollHeight <= dlg.clientHeight + 1 && !(window.visualViewport?.height < innerHeight - 120), stop = e => { if (fits()) e.preventDefault(); }; dlg.addEventListener('wheel', stop, { passive: false }); dlg.addEventListener('touchmove', stop, { passive: false }); // la página de atrás no se mueve
  dlg.addEventListener('keydown', e => { if (/^(Page|Arrow(Up|Down)|Home|End)/.test(e.key) && !e.target.matches('input') && fits()) e.preventDefault(); }); }
q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('f').requestSubmit(); } });
$('f').addEventListener('submit', e => { e.preventDefault(); show($('f')); });
document.addEventListener('click', e => { const l = e.target.closest('a'); if (l?.hash === '#contact') { e.preventDefault(); show(l); } });

const text = B => B.map(([k, v]) => k + ': ' + v).join('\n');
const ID = crypto.randomUUID(); let sending = false, booked = null, guest = {};
/* ---------- Calendario: se carga recién cuando el pedido ya está guardado ---------- */
const box = $('cal'); let made = '', late, cur, ready = false;
const calsay = (t, link) => { $('calsay').textContent = t; if (link) { const l = document.createElement('a'); l.href = 'https://cal.com/' + CALENDAR; l.target = '_blank'; l.rel = 'noopener'; l.textContent = tr('Open it in a new tab'); $('calsay').append(l); } }, slow = () => calsay(tr('The calendar is taking longer than usual.'), true);
const calApi = () => window.Cal ??= (() => { const C = function () { const a = arguments; if (a[0] === 'init' && typeof a[1] === 'string') { const f = C.ns[a[1]] = C.ns[a[1]] || function () { f.q.push(arguments); }; f.q = f.q || []; f.q.push(a); C.q.push(['initNamespace', a[1]]); } else C.q.push(a); }; C.loaded = true; C.ns = {}; C.q = []; const s = document.createElement('script'); s.src = 'https://app.cal.com/embed/embed.js'; s.onerror = () => { s.remove(); delete window.Cal; made = ''; if (box.open) slow(); }; document.head.append(s); return C; })();
/* El marco del calendario nunca se oculta mientras carga (ver style.css): Chrome casi no ejecuta un marco oculto, y Cal.com lo oculta hasta que avisa que está listo. Si tarda, se ofrece abrirlo en otra pestaña y se sigue intentando */
const calendar = (again = 0) => {
  const key = JSON.stringify(guest) + lang(); if (made === key && ready) return; clearTimeout(late); late = setTimeout(() => { slow(); if (again < 3) { made = ''; calendar(again + 1); } }, 9000 + again * 5000); // si Cal.com se queda colgado, se vuelve a pedir solo
  if (made === key) return; made = key; ready = false; if (!again) calsay(tr('Loading the calendar')); $('calbox').replaceChildren(); const C = calApi(), n = cur = 'call' + Date.now(); C('init', n, { origin: 'https://cal.com' }); const N = C.ns[n];
  N('inline', { elementOrSelector: '#calbox', calLink: CALENDAR, config: { ...guest, theme: 'dark', layout: 'month_view' } }); N('ui', { theme: 'dark', hideEventTypeDetails: false, layout: 'month_view' });
  N('on', { action: 'linkReady', callback: () => { if (made !== key || cur !== n) return; ready = true; clearTimeout(late); calsay(''); } }); N('on', { action: 'linkFailed', callback: () => { if (made === key && cur === n) slow(); } });
  N('on', { action: 'bookingSuccessfulV2', callback: e => { booked = { at: e.detail?.data?.startTime }; brief(); if (box.open) box.close(); measure(); $('dh').focus({ preventScroll: true }); } });
};
box.addEventListener('close', () => clearTimeout(late)); $('time').onclick = () => { box.showModal(); if (!ready && $('calsay').textContent) calsay(tr('Loading the calendar')); calendar(); }; $('cx').onclick = () => box.close(); box.addEventListener('click', e => { if (e.target === box) box.close(); });
$('b').addEventListener('submit', async e => {
  e.preventDefault(); if (sending) return; const name = $('n').value.trim(), mail = $('m').value.trim(), miss = (t, el, mark) => { tell(tr(t), true); if (mark) el.setAttribute('aria-invalid', 'true'); el.focus(); };
  if (!line()) return miss('Tell us what you are launching.', q2, true); if (!need.size) return miss('Choose what you need.', $('need').firstElementChild); if (!when) return miss('Choose when you launch.', $('when').firstElementChild);
  if (!name) return miss('Add your name.', $('n'), true); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return miss('Add an email we can reply to.', $('m'), true);
  brief = () => { const B = [['Launching', line()], ['Needs', [...need].map(k => tr(k)).join(', ')], ['Launch', month(when, true)], ['Name', name], ['Email', mail]].map(([k, v]) => [tr(k), v]);
    $('sum').replaceChildren(...B.flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return [a, b]; }));
    $('next').textContent = !CALENDAR ? tr('We will write to {0} to set up the call.', mail) : !booked ? tr('One step left: pick a time for the call.') : booked.at ? tr('{0}. The details are on their way to {1}.', new Date(booked.at).toLocaleString(lang(), { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).replace(/^./, c => c.toUpperCase()), mail) : tr('The details are on their way to {0}.', mail);
    $('dh').textContent = tr(booked ? 'Your call is booked' : 'We have your request'); if (CALENDAR) { $('copy').hidden = true; $('time').hidden = $('edit').hidden = !!booked; } guest = { name, email: mail, notes: text(B.slice(0, 3)) }; };
  brief();
  sending = true; $('go').disabled = true; tell(tr('Sending'));
  try { const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ do: 'ask', id: ID, launching: line(), needs: [...need], launch: month(when, true), name, email: mail, lang: lang() }), signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error(); }
  catch { return tell(tr('We could not send it. Nothing you wrote was lost: try again in a moment.'), true); } finally { sending = false; $('go').disabled = false; }
  tell(); if (!dlg.open) return; $('steps').hidden = true; $('done').hidden = false; $('steps').style.display = 'none'; $('dh').focus({ preventScroll: true }); pulse = 1; measure(); if (CALENDAR) calApi();
});
$('edit').onclick = () => { $('done').hidden = true; $('steps').hidden = false; $('steps').style.display = ''; tell(); q2.focus({ preventScroll: true }); measure(); };
$('copy').onclick = async () => { const L = [...$('sum').children], B = []; for (let i = 0; i < L.length; i += 2) B.push([L[i].textContent, L[i + 1].textContent]); try { await navigator.clipboard.writeText(text(B)); $('copy').textContent = tr('Copied'); } catch { $('copy').textContent = tr('Could not copy'); } setTimeout(() => $('copy').textContent = tr('Copy request'), 1800); };
const lead = () => { if (CALENDAR) $('lead').firstChild.data = tr('Answer this and pick a time for the call. We only use your details for that.') + ' '; }; lead();
addEventListener('lang', () => { lead(); q.placeholder = ASK(); tell(); title(); brief?.(); $('copy').textContent = tr('Copy request'); });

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
