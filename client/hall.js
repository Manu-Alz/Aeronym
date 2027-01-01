/* La entrada de un cliente: un pasillo con paredes de film en movimiento y, al fondo, una pantalla que es la suya. Al entrar se avanza por el pasillo, esa pantalla crece y su encabezado pasa a ser el de la sala.
   Mismo trato que el anillo del ejemplo (room/ring.js): show(escena) lo arma y toma el color del logo; enter() hace el viaje; land() descubre la sala; drop() lo saca.
   wall.mp4 son 9 pantallas en una sola pista: 27 tomas de los films publicados. La pantalla del cliente es .slate, en la página */
window.Opening = (() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, small = () => innerWidth < 760, here = document.currentScript.src;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t), nap = ms => new Promise(r => setTimeout(r, ms));
const VS = '#version 300 es\nin vec2 a;out vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS = `#version 300 es
precision highp float; in vec2 q; out vec4 o;
uniform sampler2D uT; uniform vec2 uR,uS,uAim; uniform vec3 uEye,uC; uniform float uK,uZ,uB,uOn,uTm,uRow,uRoll,uPx,uBar;
float h1(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
/* Qué pared toca el rayo y qué se ve ahí. Cada tramo es un 16:9 entero; las paredes laterales se leen hacia adelante */
vec3 wall(vec3 p,vec3 d,float shift,float blur,out float t,out vec3 n){
  vec2 s=sign(d.xy), k=(s*uS-p.xy)/(d.xy+s*1e-5); bool side=k.x<k.y; t=side?k.x:k.y; n=side?vec3(-s.x,0.,0.):vec3(0.,-s.y,0.); vec3 h=p+d*t; float z=h.z+uZ+shift;
  vec2 u; float id; if(side){float H=uS.y*2./uRow, L=H*16./9.; u=vec2(s.x<0.?z/L:-z/L,(uS.y-h.y)/H); id=(s.x<0.?floor(u.x)*2.:-floor(u.x)*2.+3.)+floor(u.y)*4.;}
  else{float L=uS.x*2.*9./16.; u=vec2((h.x+uS.x)/(uS.x*2.),s.y<0.?-z/L:z/L); id=s.y<0.?-floor(u.y)*4.+1.:floor(u.y)*4.+6.;}
  vec2 f=fract(u), w=side?vec2(uS.y*2./uRow*16./9.,uS.y*2./uRow):vec2(uS.x*2.,uS.x*2.*9./16.); vec2 e=(.5-abs(f-.5))*w; float px=uPx*t*1.2/max(.12,abs(dot(d,n))); float m=smoothstep(.012-px*.2,.012+px,min(e.x,e.y)+.0);
  id=mod(id,9.); vec2 c=vec2(mod(id,3.),floor(id/3.)), g=(c+clamp(f,.006,.994))/3.;
  float lod=log2(max(1.,px/ (side?w.x:w.x)*640.*.55))+blur; vec3 x=textureLod(uT,g,lod).rgb; x*=x; return x*m;
}
void main(){
  vec2 v=(q-.5)*uR*uK-uAim; float a=uRoll; v=mat2(cos(a),-sin(a),sin(a),cos(a))*v; vec3 d=normalize(vec3(v,1.)), c=vec3(0.); float t,t2; vec3 n,n2;
  int K=uB>.02?10:1; float j=K>1?h1(gl_FragCoord.xy+fract(uTm)*61.):.5;
  for(int i=0;i<K;i++)c+=wall(uEye,d,K>1?(float(i)+j)/float(K)*uB:0.,0.,t,n); c/=float(K);
  // paredes pulidas: cada una refleja a la de enfrente
  vec3 p=uEye+d*t, r=reflect(d,n); float fr=pow(1.-abs(dot(d,n)),3.5); vec3 b=wall(p+n*1e-3,r,uB*.5,3.2,t2,n2)*exp(-t2*.22); c=c*1.5+b*(.03+.42*fr);
  float z=p.z-uEye.z; vec2 e=uS-abs(p.xy);   // rincones apenas más oscuros
  c*=exp(-z*.20)*smoothstep(15.,5.,z)*mix(.55,1.,smoothstep(0.,.5,abs(n.x)>.5?e.y:e.x));
  float g=length(v*vec2(.85,1.25)); c*=mix(.10,1.,smoothstep(.10,.80,g)); c+=uC*exp(-g*g*16.)*.30+uC*exp(-g*g*4.)*.010;
  c*=uOn; c=c/(1.+max(max(c.r,c.g),c.b)*.30); c=sqrt(max(c,0.)); c=mix(c,c*c*(3.-2.*min(c,vec3(1.))),.45); vec2 y=q-.5; c*=1.-dot(y,y)*.55; c*=mix(.05,1.,smoothstep(uBar*.75,uBar*2.1,1.-q.y)); c+=(h1(gl_FragCoord.xy+fract(uTm)*91.)-.5)*.013; o=vec4(c,1.);
}`;

let cv, gl, P, U = {}, tex, vid, pic, fed = -1, on = 0, go = null, S = null, job = 0, key = '', last = 0, born = 0, z = 0, mx = 0, my = 0, px = 0, py = 0, C = [.15, .31, 1], Ct = C, q = 1, seen = 0, slow = 0, box = null, over = false, aim = null;
const loc = n => U[n] ??= gl.getUniformLocation(P, n), slate = () => [...document.querySelectorAll('.slate')].find(e => e.offsetWidth);
function build() {
  cv = document.createElement('canvas'); cv.className = 'ring'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv); U = {}; fed = -1; on = 0; born = performance.now(); over = false; aim = null;
  try {
    gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw 0; P = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(P, x); } gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getAttachedShaders(P).map(x => gl.getShaderInfoLog(x)).join(' ')); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const me = cv; cv.addEventListener('webglcontextlost', () => { if (cv === me) { gl = null; cv.classList.add('plain'); } }); size();
  } catch (e) { if (e) console.error(e); gl = null; cv.classList.add('plain'); return; }
  // primero una imagen quieta, después el video: si el teléfono no deja reproducirlo, queda la imagen
  pic = new Image(); pic.src = new URL('wall.webp', here).href; pic.decode().then(() => { if (gl && fed < 0) { fed = 0; feed(pic); } }, () => {});
  if (!still) { vid = document.createElement('video'); vid.muted = vid.loop = vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.preload = 'auto'; vid.src = new URL(small() ? 'wall-s.mp4' : 'wall.mp4', here).href; vid.play().catch(() => {}); }
}
function feed(src) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); if (still) { on = 1; frame(performance.now()); } }
function size() { if (!cv || !gl) return; const d = Math.min(devicePixelRatio || 1, 1.5) * q, w = Math.max(2, Math.round(cv.clientWidth * d)), h = Math.max(2, Math.round(cv.clientHeight * d)); if (cv.width === w && cv.height === h) return; cv.width = w; cv.height = h; if (still && fed >= 0) frame(performance.now()); }
/* El color del cliente: el tono que más pesa en su logo. Con un logo negro, blanco o gris queda el azul de Aeronym */
async function tone(src) {
  const blue = [.15, .31, 1]; if (!src) return blue; try { const im = await new Promise((ok, no) => { const i = new Image(); if (/^https?:/.test(src) && !src.startsWith(location.origin)) { i.crossOrigin = 'anonymous'; src += (src.includes('?') ? '&' : '?') + 'tone=1'; } i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 32, 32); const D = x.getImageData(0, 0, 32, 32).data, S = [0, 0, 0]; let w = 0;
    for (let i = 0; i < D.length; i += 4) { const p = [D[i], D[i + 1], D[i + 2]], k = D[i + 3] / 255 * ((Math.max(...p) - Math.min(...p)) / 255) ** 2; w += k; p.forEach((v, j) => S[j] += v * k); } if (w / 1024 < .012) return blue; const m = S.map(v => v / w), lo = Math.min(...m), hi = Math.max(...m); return m.map(v => (.03 + .97 * (v - lo) / (hi - lo)) ** 1.9); } catch { return blue; }
}
function frame(t) {
  if (!gl) return; const dt = Math.min(.05, Math.max(.001, (t - last) / 1000)); last = t; if (vid && vid.readyState >= 2 && vid.currentTime !== fed) { feed(vid); fed = vid.currentTime; } if (fed < 0) return;
  on = still ? 1 : Math.min(1, on + dt / 1.1); px += (mx - px) * (1 - Math.exp(-dt * 3)); py += (my - py) * (1 - Math.exp(-dt * 3)); C = C.map((v, i) => v + (Ct[i] - v) * (still ? 1 : 1 - Math.exp(-dt * 4)));
  let p = 0, speed = still ? 0 : .16 + (1 - on) ** 2 * 2.2; if (go) { go.p = p = Math.min(1, go.p + dt * go.rate / go.T); speed += 17 * clamp(p / .5) ** 1.6; } z = (z + speed * dt) % 4096;
  // el punto de fuga queda en el centro de la pantalla del cliente
  const e = slate(), b = !go && e ? e.getBoundingClientRect() : null, to = b ? [b.left + b.width / 2 - innerWidth / 2, innerHeight / 2 - b.top - b.height / 2] : [0, 0]; aim = !aim || still ? to : aim.map((v, i) => v + (to[i] - v) * (1 - Math.exp(-dt * 5)));
  const tall = innerWidth < innerHeight, H = tall ? [.95, 1.69] : [1.6, .9], fit = tall ? 1.5 / innerWidth : 1.62 / innerWidth, k = fit * mix(1, 1.45, soft(p)), d = cv.width / innerWidth, f = (n, ...v) => gl['uniform' + v.length + 'f'](loc(n), ...v), sway = 1 - soft(p);
  gl.viewport(0, 0, cv.width, cv.height); f('uR', cv.width, cv.height); f('uK', k / d); f('uPx', k / d); f('uS', ...H); f('uRow', tall ? 2 : 1); f('uAim', aim[0] * k, aim[1] * k); f('uEye', px * .30 * H[0] * sway, py * -.16 * sway, 0); f('uRoll', (px * .018 + Math.sin(t / 5200) * .008) * sway); f('uZ', z); f('uB', Math.min(1.5, speed * .030 * (speed > 1 ? 1 : 0))); f('uC', ...C); f('uOn', soft(on) * (1 + 1.5 * soft(clamp(p / .5)))); f('uTm', t / 1000 % 60); f('uBar', 72 / innerHeight); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (e && !go && !still) { e.style.transform = `perspective(1400px) translate(${(-px * 9).toFixed(2)}px,${(-py * 7).toFixed(2)}px) rotateY(${(px * 2.2).toFixed(3)}deg) rotateX(${(-py * 1.7).toFixed(3)}deg)`; }
  if (!still && !go && t - born > 2200) { seen++; if (dt > .024) slow++; if (seen >= 50) { if (slow > 25 && q > .5) { q *= .78; size(); } seen = slow = 0; } }   // si la computadora no llega, baja la resolución y no la fluidez
}
const loop = t => { if (!cv || !gl) return; requestAnimationFrame(loop); if (!document.hidden && !over) frame(t); };
function cut() { const c = cv, g = gl, v = vid; cv = gl = tex = vid = pic = null; key = ''; job++; root.classList.remove('entering'); c?.remove(); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } g?.getExtension('WEBGL_lose_context')?.loseContext(); }
/* De una pantalla a la otra (de la contraseña a la bienvenida): el marco cambia de tamaño y el contenido aparece */
function morph(e, again) {
  if (still || !e) return; const b = e.getBoundingClientRect(), bg = e.querySelector('.bg'), ease = 'cubic-bezier(.16,1,.3,1)';
  if (again && box) bg.animate([{ transform: `translate(${box.left + box.width / 2 - b.left - b.width / 2}px,${box.top + box.height / 2 - b.top - b.height / 2}px) scale(${box.width / b.width},${box.height / b.height})` }, { transform: 'none' }], { duration: 760, easing: ease });
  [...e.children].filter(c => c !== bg).forEach((c, i) => c.animate({ opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 620, delay: 260 + i * 70, easing: ease, fill: 'backwards' }));
}
/* La pantalla crece hasta taparlo todo y el encabezado viaja a su lugar en la sala */
function grow(e, ms) {
  const A = [], ease = 'cubic-bezier(.86,0,.28,1)', now = e.style.transform; e.style.transform = 'none'; const b = e.getBoundingClientRect(), bg = e.querySelector('.bg'), play = (n, k, o) => { const a = n.animate(k, { fill: 'forwards', ...o }); A.push(a); return a; };
  const cover = `translate(${innerWidth / 2 - b.left - b.width / 2}px,${innerHeight / 2 - b.top - b.height / 2}px) scale(${innerWidth / b.width * 1.04},${innerHeight / b.height * 1.06})`; play(bg, { transform: ['none', cover] }, { duration: ms, easing: 'cubic-bezier(.9,0,.32,1)' }); play(bg, { boxShadow: [getComputedStyle(bg).boxShadow, 'none'] }, { duration: ms * .25, delay: ms * .6 }); play(bg, { backgroundColor: ['#060709', '#000'] }, { duration: ms });
  document.getElementById('room').classList.remove('kept'); const head = document.querySelector('#room.ahead .head'), pairs = head ? [['.who', '0 0'], ['.day', '100% 0']].map(([s, at]) => [e.querySelector(s), head.querySelector(s), at]).filter(([x, y]) => x?.offsetWidth && y?.offsetWidth) : []; let moved = false;
  for (const c of e.children) { if (c === bg || c.classList.contains('top') && pairs.length) continue; play(c, { opacity: [1, 0], transform: ['none', 'translateY(10px)'] }, { duration: 260, easing: 'ease-out' }); }
  for (const [x, y, at] of pairs) { const s = x.getBoundingClientRect(), t = y.getBoundingClientRect(), k = parseFloat(getComputedStyle(y.querySelector('h1,b')).fontSize) / parseFloat(getComputedStyle(x.querySelector('b')).fontSize), r = at[0] === '1'; x.style.transformOrigin = at; play(x, { transform: ['none', `translate(${r ? t.right - s.right : t.left - s.left}px,${t.top - s.top}px) scale(${k})`] }, { duration: ms, easing: ease }); moved = true; }
  return () => { A.forEach(a => a.cancel()); if (moved) document.getElementById('room').classList.add('kept'); };
}
const rush = e => { if (go && performance.now() - go.at > 250 && (e.type !== 'keydown' || ['Escape', 'Enter', ' '].includes(e.key))) { go.rate = 2.4; document.getAnimations().forEach(a => { if (a.effect?.target?.closest?.('.slate')) a.playbackRate = 2.4; }); } };
addEventListener('pointerdown', rush); addEventListener('keydown', rush); addEventListener('resize', size);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
document.addEventListener('visibilitychange', () => { if (vid) document.hidden ? vid.pause() : vid.play().catch(() => {}); });

return {
  own: true, get on() { return !!cv; }, get busy() { return !!go; },
  show(scene) {
    const k = JSON.stringify([scene.name || '', (scene.logo || '').split('?')[0]]); if (go || cv && k === key) return; const first = !cv; if (first) { build(); if (gl && !still) { last = performance.now(); requestAnimationFrame(loop); } } key = k; const id = ++job, e = slate(); morph(e, !first); if (e) box = e.getBoundingClientRect();
    tone(scene.logo).then(c => { if (id !== job) return; Ct = c; e?.style.setProperty('--tone', c.map(v => Math.round(v ** .5 * 255)).join(' ')); if (still && gl && fed >= 0) frame(performance.now()); });
  },
  async enter() {
    if (go) return go.done; if (!cv || still) { if (cv) cut(); return; } const e = slate(), T = 1.3; go = { p: 0, T, rate: 1, at: performance.now() }; root.classList.add('entering'); if (gl) { q *= .75; size(); } const undo = e && grow(e, T * 1000);
    go.done = (async () => { const bg = e?.querySelector('.bg').getAnimations()[0]; await Promise.race([bg ? bg.finished.catch(() => {}) : nap(T * 1000), nap(T * 1000 + 900)]); over = true; go = null; this.undo = undo; })(); return go.done;
  },
  /* La sala ya está armada detrás: cuando la pantalla la tapa entera, se cambia una por otra */
  async land() { const room = document.getElementById('room'); this.undo?.(); this.undo = null; root.classList.add('landing'); room.classList.add('enters'); if (cv) cut(); await nap(500); },
  drop() { go = null; this.undo?.(); this.undo = null; if (cv) cut(); }
};
})();
