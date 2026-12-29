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
precision highp float; out vec4 o; uniform vec2 uR,uP; uniform float uT,uRise,uPulse,uW,uL,uD,uS,uI,uM,uA; uniform sampler2D uV;   // uW: ancho de cada canal, uL: retirada de la luz, uD: de dónde viene, uS: horizonte más plano, uI: intensidad de la luz, uM: la película entra debajo de la luz, uA: ancho visible del video
float a,al,eN,clr=0.; vec2 tv,nv;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
const vec3 C0=vec3(.05,.22,.95),C1=vec3(.62,.83,1.),C2=vec3(1.,.97,.93),C3=vec3(1.,.50,.20),C4=vec3(.80,.20,.10);
vec3 film(vec2 pp,float lod){ vec2 s=a>uA?vec2(1./a,uA/a):vec2(1./uA,1.); return textureLod(uV,pp*s*.5+.5,lod).rgb; }
float edge(vec2 pp){ float w=max(al,.9),R=1.55*w; return length(vec2(pp.x,pp.y+1.03-.42*smoothstep(1.,.5,al)-R+uL))-R; }   // distancia por debajo del borde de la luz
vec3 scene(vec2 pp){                                          // luz detrás del vidrio: un arco cóncavo que deja libre el centro
  vec2 p=vec2(dot(pp,tv),dot(pp,nv))/eN; float w=max(al,.9),R=1.55*w*(1.+uS); vec2 c=vec2(uP.x*.16*w+sin(uT*.23)*.05,-1.03+.42*smoothstep(1.,.5,al)+R+uP.y*.05-(1.-uRise)*.75-uL);
  float d=length(p-c)-R+sin(p.x*2.1+uT*.35)*.035+sin(p.x*4.7-uT*.27)*.018, up=exp(min(d,0.)*(5.4-uPulse*1.6)), dn=exp(-max(d,0.)*3.1);
  vec3 col=C0*up*.55+C1*exp(min(d,0.)*15.)*.55*step(d,0.), low=mix(C2,mix(C3,C4,smoothstep(.18,.62,d)),smoothstep(.02,.30,d));
  col=mix(col,low*dn*1.75+C0*.10,smoothstep(-.02,.05,d)); float mv=uM>0.?uM*smoothstep(.03,.42,d):0.; float side=smoothstep(.1,1.,abs(p.x-c.x)/w); col*=.62+.55*side+uPulse*.22; if(mv>0.){ vec3 v=film(pp,4.6*(1.-clr)); col=mix(col,v*v*1.35,mv); } return col*uRise*uI;
}
void main(){
  vec2 D=gl_FragCoord.xy-.5*uR, p=D/(.5*uR.y); a=uR.x/uR.y; tv=vec2(cos(uD),sin(uD)); nv=vec2(-tv.y,tv.x); eN=abs(nv.x)*a+abs(nv.y); al=(abs(tv.x)*a+abs(tv.y))/eN;
  float x=D.x/uW, f=fract(x)*2.-1., id=floor(x), aa=2./uW, bend=f*(1.-.35*f*f);
  if(uM>0.) clr=uM*smoothstep(.40,1.05,edge(vec2((id+.5)*uW/(.5*uR.y),p.y))); float fl=1.-clr;   // cada canal se alisa cuando la luz ya pasó
  vec3 col=vec3(0.); for(int i=0;i<3;i++){ float k=float(i-1); col[i]=scene(p+vec2(bend*(.23+k*.012),-.05*f*f)*fl)[i]; }
  float sh=sqrt(max(0.,1.-f*f*.96)); col*=mix(1.,mix(.62,1.,sh),fl); if(fl>0.) col+=scene(p+vec2(-.35*sign(f),0.))*smoothstep(.90-aa,.97,f)*.35*fl; col*=1.-smoothstep(1.-aa*2.5,1.,abs(f))*.55*fl;
  col+=vec3(.011,.012,.015); col=1.-exp(-col*1.25); col=pow(col,vec3(.86)); if(clr>0.) col=mix(col,film(p,0.),smoothstep(.5,1.,clr));
  col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.022*fl; o=vec4(col,1.);
}`;
const gl = cv.getContext('webgl2', { antialias: false, alpha: false }), loc = {}; let P; const set = (n, ...v) => gl['uniform' + v.length + 'f'](loc[n] ??= gl.getUniformLocation(P, n), ...v);
if (gl) { P = gl.createProgram(); const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  gl.attachShader(P, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); Glass.texture(gl); } else cv.style.background = 'linear-gradient(#08090b 45%,#1c3f8f 80%,#dfe9ff)';
cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload());   // si el sistema apaga el lienzo, la página se rearma
const flat = still || !gl; root.classList.toggle('flat', flat); if (!flat) root.classList.add('trip'); Glass.start({ flat });

/* ---------- La tarjeta y la frase viajan desde lo que se tocó hasta su lugar final ---------- */
const at = el => { let x = 0, y = 0, n = el; while (n && n !== dlg) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y, el.offsetWidth, el.offsetHeight]; };
let Z = [0, 0, 1, 1], T = [0, 0], fs = 80, W = 1, H = 1, goal = null;
function measure() { if (!dlg.open || flat) return; goal = at($('b')); if (Z[2] === 1) Z = [...goal]; T = at(h2); fs = parseFloat(getComputedStyle(h2).fontSize); }
const mix4 = (A, B, t) => A.map((v, i) => mix(v, B[i], t)), ease = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
function shell() { // la tarjeta y, si hay una frase escrita, la frase
  const e = ease(a), R = mix4(O, Z, e), S = $('shell').style, z = Math.exp(Math.log(16 / fs) * (1 - e)); S.transform = `translate(${R[0]}px,${R[1]}px)`; S.width = R[2] + 'px'; S.height = R[3] + 'px'; S.opacity = from === $('f') ? 1 : Math.min(1, a * 5);
  h2.style.transform = e >= 1 ? '' : fly ? `translate(${(O[0] + 20 - T[0]) * (1 - e)}px,${(O[1] + 22 - T[1]) * (1 - e)}px) scale(${z})` : `translateY(${(1 - e) * 40}px)`; h2.style.opacity = fly ? 1 : Math.max(0, a * 2.5 - 1.5);
}
/* Un solo lienzo para el hero, el final y el pedido: se muda a donde haga falta */
const host = el => { if (cv.parentNode === el) return; el.prepend(cv); place(); }, stage = $('stage'), end = $('contact'), bar = $('top'), v = $('v'); let rise = 0, y0 = 0, vat = -1;
const place = () => { W = cv.clientWidth; H = cv.clientHeight; const d = Math.min(devicePixelRatio || 1, 1.75); cv.width = Math.round(W * d); cv.height = Math.round(H * d); gl?.viewport(0, 0, cv.width, cv.height); Z = [0, 0, 1, 1]; measure(); if (still) draw(1e4); };
let px = 0, py = 0, sx = 0, sy = 0, born = 0, last = 0; addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = 1 - e.clientY / innerHeight * 2; }, { passive: true });
function draw(now) {
  const dt = Math.min(.1, Math.max(0, now - last) / 1000), k = 1 - Math.exp(-dt * 2.6), k2 = 1 - Math.exp(-dt * 9); last = now; sx += (px - sx) * k; sy += (py - sy) * k; pulse *= Math.exp(-dt * 1.7);
  let film = 0, home = true;
  if (!flat) {
    const vh = innerHeight, y = scrollY, len = stage.offsetHeight - 2 * vh, goal2 = cl(y / len), was = trip.p; trip.p += (goal2 - trip.p) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal2 - trip.p) < .0004) trip.p = goal2; const p = trip.p;
    if (p !== was) { const o = cl(1 - p / .16); $('words').style.opacity = o; $('hold').style.opacity = o; $('hold').style.visibility = o ? '' : 'hidden'; root.classList.toggle('shown', p > .72); }
    film = cl((p - .05) / .72); home = y < stage.offsetHeight - 1; const near = end.getBoundingClientRect().top < vh;
    if (!dlg.open) host(near ? end : $('hero')); rise += ((near && end.getBoundingClientRect().top < vh * .55 ? 1 : 0) - rise) * (1 - Math.exp(-dt * 1.7));
    const inside = y > stage.offsetHeight - vh * 1.06 && !near; bar.classList.toggle('solid', inside); if (Math.abs(y - y0) > 6) { bar.classList.toggle('away', inside && y > y0); y0 = y; }
    bar.style.setProperty('--over', home ? cl(film * 2.5 - .8) : 0); bar.classList.toggle('over', home && film > .4);
    const run = home && y > 0 && !dlg.open && !$('player').open; if (run && v.paused) { v.src ||= v.dataset.src; v.play().catch(() => {}); } else if (!run && !v.paused) v.pause();
    if (film > 0) vat = Glass.feed(gl, v, vat);
    if (dlg.open) { a = cl(a + dt / (want ? 1.15 : -.8)); if (goal) Z = mix4(Z, goal, k2); shell(); if (cv.parentNode === dlg) cv.style.opacity = cl(a * 3); if (want && a > .62) dlg.classList.add('on'); root.classList.toggle('asking', want || a > .45); if (!want && a <= 0) dlg.close(); }
    else if (!home && !near) return;
  }
  if (!gl) return; const A = flat ? 0 : ease(a), tall = W < 760, inHero = cv.parentNode === $('hero'), up = film * film * (3 - 2 * film), low = cv.parentNode === end && !still ? rise : 1;
  set('uR', cv.width, cv.height); set('uP', sx, sy); set('uT', still ? 4 : now / 1000); set('uRise', still ? 1 : born ? 1 - (1 - Math.min(1, (now - born) / 2600)) ** 4 : 0); set('uPulse', pulse); set('uW', Math.min(46, W / 9) * cv.width / W);
  set('uL', mix(inHero ? -3.05 * (film * .35 + up * .65) : 0, tall ? .34 : .22, A)); set('uD', mix(0, tall ? 0 : Math.PI / 2, A)); set('uS', 0); set('uI', low); set('uM', inHero ? cl(film * 14) : 0); set('uA', (v.videoWidth || 16) / (v.videoHeight || 9)); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
place(); addEventListener('resize', place); document.fonts.ready.then(place);
if (!still) requestAnimationFrame(function loop(n) { requestAnimationFrame(loop); if (!document.hidden) draw(n); });
Loader({ onReveal() { born = performance.now(); place(); } });

/* ---------- Página ---------- */
$('year').textContent = '© ' + new Date().getFullYear() + ' Aeronym';
const player = $('player'), film = $('film'); all('[data-play]').forEach(b => b.onclick = () => { film.src = 'films/' + b.dataset.play + '.mp4'; player.showModal(); film.play().catch(() => {}); });
$('shut').onclick = () => player.close(); player.addEventListener('close', () => { film.pause(); film.removeAttribute('src'); film.load(); });
if (still && gl) new IntersectionObserver(([e]) => host(e.isIntersecting ? end : $('hero')), { threshold: .2 }).observe(end);
if (!flat) {
  const eye = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); eye.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); all('.up').forEach(e => eye.observe(e));
  all('.lit').forEach(p => { const w = p.textContent.trim().split(/\s+/); p.replaceChildren(...w.flatMap((t, i) => { const s = document.createElement('span'); s.textContent = t; return i ? [' ', s] : [s]; })); });
  const light = () => { const h = innerHeight; for (const p of all('.lit')) { const r = p.getBoundingClientRect(), n = p.children.length, k = (h * .86 - r.top) / (r.height + h * .30); if (r.bottom < -200 || r.top > h + 200) continue; [...p.children].forEach((s, i) => s.style.opacity = .16 + .84 * cl(k * (n + 4) - i)); } };
  addEventListener('scroll', light, { passive: true }); addEventListener('resize', light); light();
}
})();
