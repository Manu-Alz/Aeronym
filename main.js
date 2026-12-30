(() => {
/* ---------- CONECTAR AQUÍ: link del calendario (Cal.com, Calendly o similar). Mientras esté vacío, el pedido no se envía a nadie ---------- */
const CALENDAR = '';

const root = document.documentElement, $ = i => document.getElementById(i), all = q => [...document.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = $('c'), q = $('q'), q2 = $('q2'), h2 = $('t3'), dlg = $('ask'), say = $('say');
const cl = v => Math.max(0, Math.min(1, v)), trip = { p: 0, cl }, ASK = 'What are you launching?', mix = (a, b, t) => a + (b - a) * t; let pulse = 0;

/* ---------- El pedido: lo que se escribe o elige en el hero ya queda cargado abajo ---------- */
const need = new Set(); let when = '';
const line = () => q2.value.trim().replace(/\s+/g, ' '), title = () => { const t = line() || ASK; if (h2.textContent !== t) { h2.textContent = t; h2.style.setProperty('--fit', t.length > 60 ? .66 : t.length > 36 ? .82 : 1); measure(); } };
const tell = (t = '', err = false) => { say.textContent = t; say.className = err ? 'err' : ''; };
const typed = from => { const to = from === q ? q2 : q; to.value = from.value; pulse = Math.min(1, pulse + .22); q2.removeAttribute('aria-invalid'); tell(); title(); };
q.addEventListener('input', () => { if (/\n/.test(q.value)) q.value = q.value.replace(/\n/g, ' '); typed(q); }); q2.addEventListener('input', () => typed(q2));
all('[data-need]').forEach(b => b.onclick = () => { const k = b.dataset.need, on = !need.has(k); if (on && k === 'Not sure yet') need.clear(); if (on) { need.delete(k === 'Not sure yet' ? '' : 'Not sure yet'); need.add(k); } else need.delete(k); all('[data-need]').forEach(x => x.setAttribute('aria-pressed', need.has(x.dataset.need))); pulse = Math.min(1, pulse + .5); tell(); });
{ const d = new Date(), M = [0, 1, 2, 3].map(i => { const x = new Date(d.getFullYear(), d.getMonth() + i, 1); return x.toLocaleString('en', { month: 'long' }) + (x.getFullYear() !== d.getFullYear() ? ' ' + x.getFullYear() : ''); }); if (d.getDate() > 20) M.shift(); else M.pop(); // a fin de mes ya no se ofrece el mes en curso
  [...M, 'Later', 'No date yet'].forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = t.replace(/ \d{4}$/, ''); b.setAttribute('aria-pressed', 'false'); b.onclick = () => { when = t; [...$('when').children].forEach(x => x.setAttribute('aria-pressed', x === b)); tell(); }; $('when').append(b); }); }
['n', 'm'].forEach(i => $(i).addEventListener('input', () => { $(i).removeAttribute('aria-invalid'); tell(); }));

/* ---------- El pedido se abre desde el elemento que se tocó y al cerrar vuelve a él ---------- */
let glow = 0, want = false, a = 0, from = null, fly = false, O = [0, 0, 1, 1];
const show = el => {
  if (dlg.open) return; from = el; const b = el.getBoundingClientRect(); O = [b.left, b.top, b.width, b.height]; fly = el === $('f') && !!line();
  dlg.showModal(); dlg.scrollTop = 0; if (!flat) host(scrollY < 8 ? $('hero') : dlg); Z = [0, 0, 1, 1]; measure(); want = true; pulse = 1;
  if (flat) { a = 1; dlg.classList.add('on'); } else { root.classList.add('held', 'asking'); shell(); }
  (line() || matchMedia('(pointer:coarse)').matches ? h2 : q2).focus({ preventScroll: true });
};
const hide = () => { want = false; dlg.classList.remove('on'); if (flat) dlg.close(); };
dlg.addEventListener('cancel', e => { e.preventDefault(); hide(); }); $('x').onclick = hide;
dlg.addEventListener('close', () => { want = false; a = 0; cv.style.opacity = ''; dlg.classList.remove('on'); root.classList.remove('held', 'asking'); const b = from === $('f') ? q : from; b?.focus({ preventScroll: true }); });
{ const fits = () => dlg.scrollHeight <= dlg.clientHeight + 1, stop = e => { if (fits()) e.preventDefault(); }; dlg.addEventListener('wheel', stop, { passive: false }); dlg.addEventListener('touchmove', stop, { passive: false }); // la página de atrás no se mueve
  dlg.addEventListener('keydown', e => { if (/^(Page|Arrow(Up|Down)|Home|End)/.test(e.key) && !e.target.matches('input') && fits()) e.preventDefault(); }); }
all('[data-job]').forEach(b => b.onclick = () => { if (!need.has(b.dataset.job)) document.querySelector('#need [data-need="' + b.dataset.job + '"]').click(); show(b); });
q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('f').requestSubmit(); } });
$('f').addEventListener('submit', e => { e.preventDefault(); show($('f')); });
document.addEventListener('click', e => { const l = e.target.closest('a'); if (l?.hash === '#contact') { e.preventDefault(); show(l); } });

const text = B => B.map(([k, v]) => k + ': ' + v).join('\n');
$('b').addEventListener('submit', e => {
  e.preventDefault(); const name = $('n').value.trim(), mail = $('m').value.trim(), miss = (t, el, mark) => { tell(t, true); if (mark) el.setAttribute('aria-invalid', 'true'); el.focus(); };
  if (!line()) return miss('Tell us what you are launching.', q2, true); if (!need.size) return miss('Choose what you need.', $('need').firstElementChild); if (!when) return miss('Choose when you launch.', $('when').firstElementChild);
  if (!name) return miss('Add your name.', $('n'), true); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return miss('Add an email we can reply to.', $('m'), true);
  const B = [['Launching', line()], ['Needs', [...need].join(', ')], ['Launch', when], ['Name', name], ['Email', mail]];
  $('sum').replaceChildren(...B.flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return [a, b]; }));
  if (CALENDAR) { const u = new URL(CALENDAR), n = text(B.slice(0, 3)); u.searchParams.set('name', name); u.searchParams.set('email', mail); u.searchParams.set(/calendly/.test(u.host) ? 'a1' : 'notes', n); window.open(u, '_blank', 'noopener'); }
  $('next').textContent = CALENDAR ? 'The calendar is open in a new tab, with this already filled in.' : 'Our calendar is not connected yet, so nothing has been sent.';
  $('steps').hidden = true; $('done').hidden = false; $('steps').style.display = 'none'; $('dh').focus({ preventScroll: true }); pulse = 1; measure();
});
$('edit').onclick = () => { $('done').hidden = true; $('steps').hidden = false; $('steps').style.display = ''; tell(); q2.focus({ preventScroll: true }); measure(); };
$('copy').onclick = async () => { const L = [...$('sum').children], B = []; for (let i = 0; i < L.length; i += 2) B.push([L[i].textContent, L[i + 1].textContent]); try { await navigator.clipboard.writeText(text(B)); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Could not copy'; } setTimeout(() => $('copy').textContent = 'Copy brief', 1800); };

const EX = ['A payroll app for restaurants', 'An AI notetaker for doctors', 'A bank account for freelancers', 'Series A news, out in three weeks'];
if (!still) { let e = 0, n = 0, d = 1; setTimeout(function tick() { if (trip.p > .003 || dlg.open) { n = 0; d = 1; q.placeholder = ASK; } else if (document.activeElement !== q && !q.value) { const s = EX[e]; n += d; q.placeholder = n > 0 ? s.slice(0, n) : ASK; if (d > 0 && n >= s.length) { d = -2; return setTimeout(tick, 2200); } if (n <= 0) { d = 1; n = 0; e = (e + 1) % EX.length; return setTimeout(tick, 500); } } else q.placeholder = ASK; setTimeout(tick, d > 0 ? 46 : 18); }, 5200); }

/* ---------- Vidrio ---------- */
const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uR,uP; uniform float uT,uRise,uPulse,uW,uL,uD,uS,uI;    // uW: ancho de cada canal, uL: retirada de la luz, uD: de dónde viene, uS: horizonte más plano, uI: intensidad de la luz
float a,al,eN; vec2 tv,nv;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
const vec3 C0=vec3(.05,.22,.95),C1=vec3(.62,.83,1.),C2=vec3(1.,.97,.93),C3=vec3(1.,.50,.20),C4=vec3(.80,.20,.10);
vec3 scene(vec2 pp){                                          // luz detrás del vidrio: un arco cóncavo que deja libre el centro
  vec2 p=vec2(dot(pp,tv),dot(pp,nv))/eN; float w=max(al,.9),R=1.55*w*(1.+uS); vec2 c=vec2(uP.x*.16*w+sin(uT*.23)*.05,-1.03+.42*smoothstep(1.,.5,al)+R+uP.y*.05-(1.-uRise)*.75-uL);
  float d=length(p-c)-R+sin(p.x*2.1+uT*.35)*.035+sin(p.x*4.7-uT*.27)*.018, up=exp(min(d,0.)*(5.4-uPulse*1.6)), dn=exp(-max(d,0.)*3.1);
  vec3 col=C0*up*.55+C1*exp(min(d,0.)*15.)*.55*step(d,0.), low=mix(C2,mix(C3,C4,smoothstep(.18,.62,d)),smoothstep(.02,.30,d));
  col=mix(col,low*dn*1.75+C0*.10,smoothstep(-.02,.05,d)); float side=smoothstep(.1,1.,abs(p.x-c.x)/w); col*=.62+.55*side+uPulse*.22; return col*uRise*uI;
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
const flat = still || !gl; root.classList.toggle('flat', flat); if (!flat) root.classList.add('trip');

/* ---------- La pieza: tres láminas que se abren, se cierran y se vuelven pantalla ---------- */
const stage = $('stage'), bar = $('top'), v = $('v');
const seg = (v, a, b) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, k = $('k'), view = $('view'), view2 = $('view2'), beats = all('.beat'), reel = $('reel'), M = Mark(k, { lights: [[.20, .44, 1], [1, .985, .96], [1, .54, .24]] });
const OPEN = 1.65, LEN = .8, SHUT = OPEN + LEN * 3, IN = SHUT + .55, FULL = IN + 1.05; let beat = -2, kin = false, L3 = [1, 1, 1], U3 = [0, 0, 0], g2 = .006, turn = 0, spun = 0, drag = null, kick = 0;
const hostK = el => { if (k.parentNode !== el) { el.append(k); M.size(); } };
function piece(p, dt, now) {
  if (!M) return; const vh = innerHeight, wide = innerWidth > 860, ar = innerWidth / vh, i = p < .85 ? -1 : p < OPEN - .1 ? 0 : p < SHUT - .1 ? 1 + Math.min(2, Math.floor((p - OPEN) / LEN + .06)) : p < FULL - .02 ? 5 : 4;
  if (i !== beat) { beat = i; beats.forEach((b, n) => { const was = b.classList.contains('on'); b.classList.toggle('on', n === i); b.classList.toggle('wait', !was && n !== i && (i === 5 ? n === 4 : n > i)); }); reel.classList.toggle('dim', i === 4); }
  const inStage = p < stage.offsetHeight / vh, r2 = view2.getBoundingClientRect(), low = r2.top < vh && r2.bottom > 0, run = p > OPEN - .6 && inStage && !dlg.open && !player.open;
  if (run && v.paused) v.play().catch(() => {}); else if (!run && !v.paused) v.pause();
  const full = p >= FULL; reel.classList.toggle('on', full); view.style.visibility = full || p < .2 ? 'hidden' : '';
  if (full) { const c = seg(p, FULL + .35, FULL + .95), x = parseFloat(getComputedStyle(bar).paddingLeft); reel.style.clipPath = c ? `inset(${c * (60 + x * .6)}px ${c * x}px ${c * x}px round ${c * 28}px)` : 'none'; }
  if (low) return build(dt, now); hostK(view); if (p < .2 || full || !inStage || dlg.open) return; M.pace(dt);
  const born2 = seg(p, .3, 1.35), open = seg(p, OPEN - .35, OPEN + .2) * (1 - seg(p, SHUT - .1, IN)), ch = (p - OPEN) / LEN, front = seg(p, SHUT - .1, IN), z = cl((p - IN + .1) / (FULL - IN + .1)), ze = z * z * (3 - 2 * z), sway = now / 1000;
  const on = n => seg(ch, n - .18, n + .10) * (1 - (n < 2 ? seg(ch, n + .82, n + 1.10) : 0)), lit = [0, 1, 2].map(n => mix(1, mix(.12, 1.1, on(n)), open)), up = [0, 1, 2].map(n => on(n) * open * (n ? .40 : .10));
  const D = 6.4, face0 = D - .35, need = Math.min(.44, .80 / ar), z0 = wide ? 2.12 * Math.min(1, (vh + 340) / 1100) : Math.min(2.2, 2.75 * ar), z1 = face0 / need * 1.12, zoom = Math.exp(mix(Math.log(z0 * mix(1, wide ? .98 : .76, open)), Math.log(z1), ze)), t = Math.min(1, ze * 1.8);
  M.film(v); M.draw({ dist: D, zoom, yaw: mix(mix(-1.62, -.56, born2) - open * (.10 + cl(ch / 3) * .16) + (Math.sin(sway * .35) * .03 + sx * .07) * (1 - front), 0, front), pitch: mix(mix(.06, .24, born2) - sy * .05, 0, front), x: (wide ? .34 * Math.min(1, ar / 1.6) : 0) * open, y: mix(wide ? .10 : .10, wide ? -.035 - .03 * seg(ch, .8, 1.1) : .11, open) * (1 - front), tx: -.089 * t, ty: .325 * t, gap: .006 + open * .30, lit, up, key: born2 * 1.25, sweep: mix(.12, .44, born2) + open * .06 + front * .1, face: [Math.max(on(0) * open, seg(p, SHUT + .1, IN)), on(1) * open, on(2) * open], flat: front, aa: ze > .5 ? 2 : 4 });
}
/* La misma pieza al final: se arma con lo que la persona elige y se puede girar */
function build(dt, now) {
  hostK(view2); M.pace(dt); const e = 1 - Math.exp(-dt * 6), J = ['Launch film', 'Website', 'Ads'].map(n => need.has(n)), some = J.some(Boolean), whole = J.every(Boolean); kick *= Math.exp(-dt * 2.4);
  J.forEach((on, n) => { L3[n] += ((!some || on ? 1.05 : .07) - L3[n]) * e; U3[n] += ((some && !whole && on ? .12 : 0) - U3[n]) * e; }); U3 = U3.map(n => n < .0005 ? 0 : n); g2 += ((some && !whole ? .26 : .006) - g2) * e; if (!drag) spun *= Math.exp(-dt * .9); turn += ((drag ? drag.to : spun) - turn) * (1 - Math.exp(-dt * 10));
  M.draw({ dist: 6.4, zoom: Math.min(2.35, 2.3 * view2.clientWidth / view2.clientHeight), yaw: -.58 + turn + Math.sin(now / 2900) * .05 + sx * .06, pitch: .24 - sy * .05, y: -.03 * g2 / .26, gap: g2, lit: L3, up: U3, key: 1.25, sweep: .44 + kick * .5 });
}
view2.addEventListener('pointerdown', e => { drag = { x: e.clientX, at: turn, to: turn }; view2.setPointerCapture(e.pointerId); }); view2.addEventListener('pointermove', e => { if (drag) drag.to = Math.max(-2.4, Math.min(2.4, drag.at + (e.clientX - drag.x) * .008)); });
for (const n of ['pointerup', 'pointercancel']) view2.addEventListener(n, () => { if (drag) { spun = drag.to; drag = null; } });
const total = () => { const N = { 'Launch film': 'film', Website: 'website', Ads: 'ads' }, L = Object.keys(N).filter(n => need.has(n)).map(n => N[n]), s = L.length > 2 ? 'The whole launch' : L.length ? 'The ' + L.join(' and the ') : 'Nothing chosen yet'; $('total').textContent = s; kick = 1; };
all('[data-need]').forEach(b => b.addEventListener('click', total)); if (M) { M.size(); const im = new Image(); im.onload = () => { if (v.readyState < 2) M.still(im); }; im.src = v.poster; } else all('.view').forEach(e => e.remove());

/* ---------- La tarjeta y la frase viajan desde lo que se tocó hasta su lugar final ---------- */
const at = el => { let x = 0, y = 0, n = el; while (n && n !== dlg) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y, el.offsetWidth, el.offsetHeight]; };
let Z = [0, 0, 1, 1], T = [0, 0], fs = 80, W = 1, H = 1, goal = null;
function measure() { if (!dlg.open || flat) return; goal = at($('b')); if (Z[2] === 1) Z = [...goal]; T = at(h2); fs = parseFloat(getComputedStyle(h2).fontSize); }
const mix4 = (A, B, t) => A.map((v, i) => mix(v, B[i], t)), ease = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
function shell() { // la tarjeta y, si hay una frase escrita, la frase
  const e = ease(a), R = mix4(O, Z, e), S = $('shell').style, z = Math.exp(Math.log(16 / fs) * (1 - e)); S.transform = `translate(${R[0]}px,${R[1]}px)`; S.width = R[2] + 'px'; S.height = R[3] + 'px'; S.opacity = from === $('f') ? 1 : Math.min(1, a * 5);
  h2.style.transform = e >= 1 ? '' : fly ? `translate(${(O[0] + 20 - T[0]) * (1 - e)}px,${(O[1] + 22 - T[1]) * (1 - e)}px) scale(${z})` : `translateY(${(1 - e) * 40}px)`; h2.style.opacity = fly ? 1 : Math.max(0, a * 2.5 - 1.5);
}
/* El lienzo de la luz vive en el hero y se muda al pedido cuando se abre */
const host = el => { if (cv.parentNode === el) return; el.prepend(cv); place(); };
const place = () => { W = cv.clientWidth; H = cv.clientHeight; const d = Math.min(devicePixelRatio || 1, 1.75); cv.width = Math.round(W * d); cv.height = Math.round(H * d); gl?.viewport(0, 0, cv.width, cv.height); Z = [0, 0, 1, 1]; measure(); if (still) draw(1e4); };
let px = 0, py = 0, sx = 0, sy = 0, born = 0, last = 0; addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = 1 - e.clientY / innerHeight * 2; }, { passive: true });
function draw(now) {
  const dt = Math.min(.1, Math.max(0, now - last) / 1000), k = 1 - Math.exp(-dt * 2.6), k2 = 1 - Math.exp(-dt * 9); last = now; sx += (px - sx) * k; sy += (py - sy) * k; pulse *= Math.exp(-dt * 1.7);
  let sink = 0;
  if (!flat) {
    const vh = innerHeight, goal2 = scrollY / vh, was = trip.p; trip.p += (goal2 - trip.p) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal2 - trip.p) < .0006) trip.p = goal2; const p = trip.p;
    if (p !== was) { const o = cl(1 - p / .42); $('words').style.opacity = o; $('hold').style.opacity = o; $('hold').style.visibility = o ? '' : 'hidden'; }
    sink = seg(p, .05, 1.35); bar.classList.toggle('solid', p > .42); if (!dlg.open) host($('hero')); $('hero').style.visibility = p > 1.5 && !dlg.open ? 'hidden' : '';
    if (dlg.open) { a = cl(a + dt / (want ? 1.15 : -.8)); if (goal) Z = mix4(Z, goal, k2); shell(); if (cv.parentNode === dlg) cv.style.opacity = cl(a * 3); if (want && a > .62) dlg.classList.add('on'); root.classList.toggle('asking', want || a > .45); if (!want && a <= 0) dlg.close(); }
    piece(p, dt, now); if (!dlg.open && p > 1.5) return;
  }
  if (!gl) return; const A = flat ? 0 : ease(a), tall = W < 760; if (cv.parentNode === dlg) sink = 0;
  set('uR', cv.width, cv.height); set('uP', sx, sy); set('uT', still ? 4 : now / 1000); set('uRise', still ? 1 : born ? 1 - (1 - Math.min(1, (now - born) / 2600)) ** 4 : 0); set('uPulse', pulse); set('uW', Math.min(46, W / 9) * cv.width / W);
  set('uL', mix(sink * .62, tall ? .34 : .22, A)); set('uD', mix(0, tall ? 0 : Math.PI / 2, A)); set('uS', 0); set('uI', 1 - sink); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
place(); addEventListener('resize', () => { place(); M?.size(); }); document.fonts.ready.then(place);
if (!still) requestAnimationFrame(function loop(n) { requestAnimationFrame(loop); if (!document.hidden) draw(n); });
Loader({ onReveal() { born = performance.now(); place(); } });

/* ---------- Página ---------- */
$('year').textContent = '© ' + new Date().getFullYear() + ' Aeronym';
const player = $('player'), film = $('film'); $('shut').onclick = () => player.close(); all('[data-play]').forEach(b => b.onclick = () => { if (b.classList.contains('card') && b.parentNode !== cards[act]) return goTo(cards.indexOf(b.parentNode)); film.src = 'films/' + b.dataset.play + '.mp4'; player.showModal(); sync(); film.play().catch(() => {}); });
player.addEventListener('close', () => { film.pause(); film.removeAttribute('src'); film.load(); sync(); });
/* Galería: corre la del centro, pasa sola a la siguiente y se puede pausar */
const gal = $('gal'), cards = [...gal.children], vid = i => cards[i].querySelector('video'), smooth = still ? 'auto' : 'smooth'; let act = -1, seen = false, off = still;
const goTo = i => { const s = cards[(i + cards.length) % cards.length]; gal.scrollTo({ left: s.offsetLeft - (gal.clientWidth - s.offsetWidth) / 2, behavior: smooth }); };
const sync = () => { cards.forEach((s, i) => { const w = vid(i); if (i === act && seen && !off && !player.open) w.play().catch(() => {}); else if (!w.paused) w.pause(); }); $('stop').classList.toggle('off', off); $('stop').setAttribute('aria-label', off ? 'Play' : 'Pause'); };
cards.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', s.querySelector('b').textContent); b.innerHTML = '<i><b></b></i>'; b.onclick = () => goTo(i); $('dots').append(b); const w = vid(i); w.addEventListener('timeupdate', () => b.style.setProperty('--p', w.duration ? w.currentTime / w.duration : 0)); w.addEventListener('ended', () => { if (i === act) goTo(i + 1); }); });
const choose = i => { if (i === act) return; act = i; cards.forEach((s, n) => { s.classList.toggle('on', n === i); $('dots').children[n].classList.toggle('on', n === i); if (n !== i && vid(n).currentTime) { vid(n).pause(); vid(n).currentTime = 0; } }); sync(); };
const near = () => { const m = gal.scrollLeft + gal.clientWidth / 2; let b = 0, d = 1e9; cards.forEach((s, i) => { const e = Math.abs(s.offsetLeft + s.offsetWidth / 2 - m); if (e < d) { d = e; b = i; } }); choose(b); };
gal.addEventListener('scroll', near, { passive: true }); near(); gal.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); goTo(Math.max(0, Math.min(cards.length - 1, act + d))); } }); $('stop').onclick = () => { off = !off; sync(); };
new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: .4 }).observe(gal);
if (!flat) { const eye = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); eye.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }); all('.up').forEach(e => eye.observe(e)); }
else if (M) { const one = () => { M.size(); M.draw({ dist: 6.4, zoom: Math.min(2.6, 2.6 * view.clientWidth / view.clientHeight), yaw: -.6, pitch: .24, key: 1.25, sweep: .44 }); }; one(); addEventListener('resize', one); view2.remove(); }
})();
