/* La entrada: un zoótropo. Los planos del proyecto cuelgan en un anillo de pantallas sobre un piso espejado; al entrar, la cámara baja al centro, el anillo toma velocidad y los cuadros quietos se vuelven película.
   show({ shots: [{ img, thumb }] }) lo arma; enter() hace la entrada y avisa cuando un cuadro llena la pantalla; land(destino, imagen) lleva ese cuadro a su lugar en la sala.
   Las salas de clientes tienen la suya, con el mismo trato: client/hall.js */
window.Opening = (() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, MAX = 18, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, io = (t, k = 3) => t < .5 ? 2 ** (k - 1) * t ** k : 1 - (2 - 2 * t) ** k / 2, out = t => 1 - (1 - t) ** 4;
const VS = '#version 300 es\nin vec2 a;out vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec2 q; out vec4 o;
uniform sampler2DArray uT; uniform vec3 uEye,uX,uY,uZ,uAvg[${MAX}]; uniform vec2 uR; uniform float uPix,uRot,uBlur,uWake,uDim,uN,uW,uH,uTime,uExp; uniform int uShift;
const float Y0=.045;
float h1(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float lit(float i){float k=clamp(uWake*(uN+5.)-mod(i*7.,uN),0.,1.);return k*k*(3.-2.*k)*(k<1.?.75+.25*sin(k*38.):1.);}   // las pantallas se van encendiendo salteadas
int layer(float i){return int(mod(i+float(uShift),uN));}
/* El anillo es un cilindro exacto: se busca dónde lo cruza el rayo y qué pantalla hay en ese ángulo */
vec4 face(vec3 p,vec3 rd,float t,float soft,float J,int K){
  vec2 n=normalize(p.xz); float nd=dot(rd.xz,n), in1=step(0.,nd), st=6.2831853/uN, px=t*uPix, g=px/max(.10,abs(nd)); float th=atan(p.x,p.z); vec4 s=vec4(0.);
  float ay=px*.8+soft, ax=g*.8+soft;
  for(int k=0;k<K;k++){
    float c=(th-uRot+((float(k)+J)/float(K)-.5)*uBlur)/st, i=floor(c), x=(fract(c)-.5)*st; vec2 d=vec2(abs(x),abs(p.y-Y0-uH*.5))-vec2(uW,uH)*.5+.016; float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.016, w=mix(ay,ax,step(d.y,d.x));
    float a=1.-smoothstep(-w,w,e); if(a<.002)continue; float u=x/uW+.5; u=mix(u,1.-u,in1); vec2 uv=clamp(vec2(u,1.-(p.y-Y0)/uH),0.,1.); i=mod(i,uN);
    vec3 col=textureGrad(uT,vec3(uv,float(layer(in1>.5?mod(uN-i,uN):i))),vec2((g+soft*2.)/uW,0.),vec2(0.,(px+soft*2.)/uH)).rgb; col=col*col*lit(i)*mix(1.,.80,smoothstep(.35,.95,dot(col,vec3(.33)))); col+=vec3(.030,.034,.044)*smoothstep(.0030+px,.0,abs(e+.0022))*(.35+.65*lit(i))*step(soft,.004)*(1.-min(1.,uBlur*30.));
    s+=vec4(col*a,a);
  }
  return s/float(K);
}
vec4 ring(vec3 ro,vec3 rd,float rough,float J,int K){
  float A=dot(rd.xz,rd.xz),B=dot(ro.xz,rd.xz),C=dot(ro.xz,ro.xz)-1.,D=B*B-A*C; if(D<0.)return vec4(0.); D=sqrt(D); vec4 r=vec4(0.);
  for(int k=0;k<2;k++){ float t=(k==0?-B-D:-B+D)/A; if(t<.02)continue; vec3 p=ro+rd*t; float s=rough*(p.y); if(p.y<Y0-s*2.||p.y>Y0+uH+s*2.)continue; vec4 f=face(p,rd,t,s,J,K); f.rgb*=k==0?1.:.92; r+=f*(1.-r.a); }
  return r;
}
void main(){
  vec2 v=(q-.5)*vec2(uR.x/uR.y,1.)*2.; vec3 rd=normalize(uZ+v.x*uX+v.y*uY); int K=uBlur>.004?12:1; float J=K>1?h1(gl_FragCoord.xy+fract(uTime)*61.):.5;
  vec3 c=vec3(0.);
  if(rd.y<-.0005){                                                    // piso: espejo apenas pulido, más la luz que cae de cada pantalla
    float t=-uEye.y/rd.y; vec3 p=uEye+rd*t; vec3 rr=vec3(rd.x,-rd.y,rd.z); float fr=mix(.16,.85,pow(1.-abs(rd.y),3.)); vec4 m=ring(p,rr,.16,J,uBlur>.004?6:1); c+=m.rgb*fr*.62*uExp;
    vec3 L=vec3(0.),M=vec3(0.); float w=0.; for(float i=0.;i<uN;i+=1.){ float a=uRot+(i+.5)*6.2831853/uN; vec3 d=vec3(sin(a),Y0+uH*.5,cos(a))-p; float f=1./(dot(d,d)*3.+.22); vec3 k=uAvg[layer(i)]*lit(i); L+=k*f; M+=k; w+=f; } M*=w/uN; L=mix(L,M,clamp(uBlur*4.,0.,1.));
    L*=min(1.,uExp); c+=L*L*.040+L*.0026; c*=exp(-max(0.,length(p.xz)-1.15)*.95);
  }
  vec4 r=ring(uEye,rd,0.,J,K); c=c*(1.-r.a)+r.rgb; o=vec4(c*uDim,1.);
}`;
const BS = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D uS; uniform vec2 uD; uniform float uCut;
void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float f=exp(-float(i*i)/14.);vec3 s=texture(uS,q+uD*float(i)).rgb;s*=mix(1.,smoothstep(.06,.75,max(s.r,max(s.g,s.b))),uCut);c+=s*f;w+=f;}o=vec4(c/w,1.);}`;
const CS = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D uS,uA,uB; uniform float uTime,uGlow; uniform vec2 uR;
float h(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
void main(){vec3 c=texture(uS,q).rgb+(texture(uA,q).rgb*.22+texture(uB,q).rgb*.30)*uGlow; c=sqrt(clamp(c,0.,1.)); c+=(h(gl_FragCoord.xy+fract(uTime)*97.)-.5)*.016; o=vec4(c,1.);}`;

let cv = null, gl, P = {}, tex, fb = [], S = null, N = 16, W = .36, H = .2, avg = new Float32Array(MAX * 3), end = null, key = '', born = 0, last = 0, rot = 0, spin = .1, push = 0, wake = 0, dim = 1, dimTo = 1, mx = 0, my = 0, px = 0, py = 0, go = null, job = 0, q = 1, slow = 0, seen = 0, fly = null, pre = null, U = {}, expo = 1;
const small = () => innerWidth < 760, loc = (p, n) => U[p + n] ??= gl.getUniformLocation(P[p], n);
function prog(fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('ring: ' + gl.getAttachedShaders(p).map(x => gl.getShaderInfoLog(x)).join(' ')); return p; }
function build() {
  cv = document.createElement('canvas'); cv.className = 'ring'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv); gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); U = {}; if (!gl) { cv.classList.add('plain'); return; }
  try { P = { s: prog(FS), b: prog(BS), c: prog(CS) }; } catch (e) { console.error(e); gl = null; cv.classList.add('plain'); return; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
  cv.addEventListener('webglcontextlost', e => { if (e.target !== cv) return; gl = null; cv?.classList.add('plain'); if (go) finish(); }); size();
}
function target(i, w, h) { const f = fb[i] ||= { t: gl.createTexture(), f: gl.createFramebuffer() }; gl.bindTexture(gl.TEXTURE_2D, f.t); const hi = !!gl.getExtension('EXT_color_buffer_float'); gl.texImage2D(gl.TEXTURE_2D, 0, hi ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hi ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f.t, 0); f.w = w; f.h = h; }
function size() { if (!cv || !gl) return; const d = Math.min(devicePixelRatio || 1, small() ? 2 : 1.5) * q, w = Math.max(2, Math.round(cv.clientWidth * d)), h = Math.max(2, Math.round(cv.clientHeight * d)); if (cv.width === w && cv.height === h && fb[0]) return; cv.width = w; cv.height = h; target(0, w, h); const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2); target(1, a, b); target(2, a, b); target(3, Math.max(2, a >> 2), Math.max(2, b >> 2)); target(4, Math.max(2, a >> 2), Math.max(2, b >> 2)); if (still) frame(performance.now()); }

/* Pantallas: los planos */
const TW = () => small() ? 640 : 1024, TH = () => TW() * 9 / 16;
const load = src => new Promise((ok, no) => { const i = new Image(); if (/^https?:/.test(src) && !src.startsWith(location.origin)) { i.crossOrigin = 'anonymous'; src += (src.includes('?') ? '&' : '?') + 'ring=1'; } i.onload = () => ok(i); i.onerror = no; i.src = src; });
const pad = document.createElement('canvas'); let ink;
function upload(i, src) { if (!gl) return; pad.width = TW(); pad.height = TH(); (ink = pad.getContext('2d', { willReadFrequently: false })).drawImage(src, 0, 0, pad.width, pad.height); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, pad.width, pad.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, pad); const t = document.createElement('canvas'); t.width = 8; t.height = 5; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, 8, 5); const D = x.getImageData(0, 0, 8, 5).data; for (let c = 0; c < 3; c++) { let s = 0; for (let k = c; k < 160; k += 4) s += (D[k] / 255) ** 2; avg[i * 3 + c] = s / 40; } }
const mips = () => { if (!gl) return; let m = 0; for (let i = 0; i < N; i++) m += avg[i * 3] * .3 + avg[i * 3 + 1] * .5 + avg[i * 3 + 2] * .2; expo = Math.min(1.5, .11 / Math.max(.02, m / N)); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); if (still) frame(performance.now()); };
function fresh() { if (tex) gl.deleteTexture(tex); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(TW())) + 1, gl.RGBA8, TW(), TH(), N); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D_ARRAY, a.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
async function fill(id) {
  let L = S.shots; while (L.length < 12) L = L.concat(S.shots); const list = L.slice(0, MAX - 2);
  if (!gl) { end = S.shots[0].img; return; }
  N = list.length; W = TAU / N * .915; H = W * 9 / 16; fresh(); end = S.shots[0].img;
  await Promise.all(list.map((s, i) => load(s.thumb || s.img).then(im => { if (id === job) upload(i, im); }, () => {}))); if (id !== job) return; mips();
    (async () => { let n = 0; for (let i = 0; i < list.length; i++) { try { const im = await load(list[i].img); if (id !== job || !cv) return; if (go) return; upload(i, im); n++; if (n % 4 === 0 || i === list.length - 1 || i === 0) mips(); await new Promise(r => setTimeout(r, 30)); } catch {} } })();
  born = performance.now(); setTimeout(() => { if (id === job && !go) prep(); }, 900); wake = still ? 1 : 0; dimTo = 1; if (still) { dim = 1; frame(born); }
}

/* Cámara: de lejos el anillo rodea el texto; adentro queda a la altura de las pantallas */
function camera(t) {
  const A = cv.width / cv.height, tall = clamp((1.25 - A) / .7), rise = still ? 1 : out(clamp((t - born) / 2600));
  const el = mix(.50, .80, tall) + (1 - rise) * .34 - py * .035, ds = mix(2.72, 3.15, tall) + (1 - rise) * .9, fv = mix(.62, .80, tall), az = px * .07;
  let e = [Math.sin(az) * Math.cos(el) * ds, Math.sin(el) * ds, Math.cos(az) * Math.cos(el) * ds], a = [0, mix(-.02, -.02, tall), mix(.10, .02, tall)], f = fv, roll = -px * .012;
  if (go) {
    const p = go.p, d = io(clamp(p / .60), 2.6), z = io(clamp((p - .50) / .50), 4), m = .045 + H / 2, fE = .62, D = Math.min(W / 2 / (Math.tan(fE / 2) * A), H / 2 / Math.tan(fE / 2)) * .955;
    e = [mix(e[0], 0, d), mix(e[1], m, io(clamp(p / .54), 2.4)), mix(e[2], -.12, d)]; a = [0, mix(a[1], m, io(clamp(p / .42), 2)), mix(a[2], -1, io(clamp(p / .42), 2))]; f = mix(mix(f, .86, d), fE, z); e[2] = mix(e[2], -(1 - D), z); roll = mix(roll, 0, d) + Math.sin(clamp(p / .7) * Math.PI) * -.10;
  }
  const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, X = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const Z = n(a.map((x, i) => x - e[i])), up = [Math.sin(roll), Math.cos(roll), 0], Rx = n(X(Z, up)), Ry = X(Rx, Z), k = Math.tan(f / 2);
  return { e, X: Rx.map(x => x * k), Y: Ry.map(x => x * k), Z, pix: 2 * k / cv.height };
}
function quad(p, to) { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : cv.width, to ? to.h : cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3); }
function frame(t) {
  if (!gl || !tex) return; const dt = Math.min(.05, Math.max(.001, (t - last) / 1000)); last = t; px += (mx - px) * (1 - Math.exp(-dt * 3)); py += (my - py) * (1 - Math.exp(-dt * 3)); dim += (dimTo - dim) * (1 - Math.exp(-dt * 7)); wake = still ? 1 : clamp((t - born) / 1700);
  let w = 0, shift = 0; if (go) { go.p = Math.min(1, go.p + dt * go.rate / go.T); const p = go.p, r = go.r0 + go.D * io(clamp(p / .84), 3.2) + go.w0 * go.T * p * (1 - p) ** 2; w = (r - rot) / dt; rot = r; if (p > .60 && p < .86) shift = Math.round((1 - (p - .60) / .26) ** 1.6 * 4); } else { push *= Math.exp(-dt * 1.6); w = still ? 0 : spin + push; rot += w * dt; }
  const c = camera(t), s = 's'; gl.useProgram(P.s); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); const f = (n, ...v) => gl['uniform' + v.length + 'f'](loc(s, n), ...v);
  f('uEye', ...c.e); f('uX', ...c.X); f('uY', ...c.Y); f('uZ', ...c.Z); f('uR', cv.width, cv.height); f('uPix', c.pix); f('uRot', rot % TAU); f('uBlur', Math.min(.9, Math.abs(w) * .021)); f('uWake', wake); f('uDim', dim); f('uN', N); f('uW', W); f('uH', H); f('uTime', t / 1000 % 60); f('uExp', expo); gl.uniform1i(loc(s, 'uShift'), shift); gl.uniform1i(loc(s, 'uT'), 0); gl.uniform3fv(loc(s, 'uAvg'), avg); quad(s, fb[0]);
  gl.useProgram(P.b); const blur = (from, to, x, y, cut) => { gl.bindTexture(gl.TEXTURE_2D, from.t); gl.uniform1i(loc('b', 'uS'), 0); gl.uniform2f(loc('b', 'uD'), x, y); gl.uniform1f(loc('b', 'uCut'), cut); quad('b', to); };
  blur(fb[0], fb[1], 1.3 / fb[1].w, 0, 1); blur(fb[1], fb[2], 0, 1.3 / fb[1].h, 0); blur(fb[2], fb[3], 1.5 / fb[3].w, 0, 0); blur(fb[3], fb[4], 0, 1.5 / fb[3].h, 0);
  gl.useProgram(P.c); [[0, 'uS', fb[0]], [1, 'uA', fb[2]], [2, 'uB', fb[4]]].forEach(([i, n, x]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1i(loc('c', n), i); }); gl.uniform1f(loc('c', 'uTime'), t / 1000 % 60); gl.uniform1f(loc('c', 'uGlow'), Math.min(1, expo) * (go ? 1 - clamp((go.p - .78) / .16) : 1)); quad('c', null); gl.activeTexture(gl.TEXTURE0);
  if (go && go.p > .955 && !fly) hand(); if (go && go.p >= 1) finish();
  if (!still && !go && t - born > 1500) { seen++; if (dt > .024) slow++; if (seen >= 50) { if (slow > 25 && q > .5) { q *= .78; size(); } seen = slow = 0; } }   // si la computadora no llega, baja la resolución y no la fluidez
}
function loop(t) { if (!cv || !gl) return; requestAnimationFrame(loop); if (!document.hidden) frame(t); }

/* El último cuadro pasa a ser un elemento de la página, para poder llevarlo a su lugar. Se prepara durante la bienvenida, casi transparente: cargarlo en el momento frenaba la llegada */
function prep() { if (still || pre) return; pre = document.createElement('div'); pre.className = 'fly'; pre.setAttribute('aria-hidden', 'true'); const i = new Image(); i.src = end; i.alt = ''; pre.append(i); pre.style.opacity = .004; document.body.append(pre); i.decode().catch(() => {}); }
function hand() { prep(); fly = pre; pre = null; if (!fly) return; fly.style.opacity = ''; fly.animate({ opacity: [0, 1] }, { duration: 90 }); fly.firstChild.animate({ transform: ['scale(1.062)', 'none'] }, { duration: 480, delay: 90, fill: 'backwards', easing: 'cubic-bezier(.4,0,.1,1)' }); }
function finish() { const g = go; go = null; cut(); g?.ok(); }
function cut() { const c = cv, g = gl; if (c) c.style.visibility = 'hidden'; setTimeout(() => { c?.remove(); g?.getExtension('WEBGL_lose_context')?.loseContext(); }, fly ? 1200 : 0); cv = gl = tex = null; fb = []; key = ''; job++; pre?.remove(); pre = null; root.classList.remove('entering'); }
const rush = e => { if (go && performance.now() - go.at > 300 && (e.type !== 'keydown' || ['Escape', 'Enter', ' '].includes(e.key))) go.rate = 3.2; };
addEventListener('pointerdown', rush); addEventListener('keydown', rush); addEventListener('resize', size);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } if (cv && !go && e.buttons && !e.target.closest?.('form,button,a')) push = clamp(push + e.movementX * .012, -5, 5); });
addEventListener('wheel', e => { if (cv && !go) push = clamp(push + (e.deltaY + e.deltaX) * .0016, -4, 4); }, { passive: true });

return {
  get on() { return !!cv; }, get busy() { return !!go; },
  show(scene) { const k = JSON.stringify(scene.shots.map(s => s.img.split('?')[0])); if (go || cv && k === key) return; const first = !cv; key = k; const id = ++job; if (first) { build(); if (!still && gl) { last = performance.now(); requestAnimationFrame(loop); } S = scene; fill(id); } else { dimTo = 0; setTimeout(() => { if (id !== job) return; S = scene; fill(id); }, still ? 0 : 320); } },
  enter() { if (!cv || !gl || still || !tex) { if (cv) cut(); return Promise.resolve(); } if (go) return go.done; root.classList.add('entering'); q *= .6; size();   // en la caída todo va movido: con menos puntos no se nota y la placa de video no se atrasa
    const st = TAU / N, want = Math.PI - .5 * st, T = 1.15; let D = (want - rot) % TAU; if (D < 0) D += TAU; if (D < Math.PI) D += TAU; go = { p: 0, T, rate: 1, r0: rot, D, w0: spin + push, at: performance.now() }; dimTo = 1; go.done = new Promise(r => { go.ok = r; }); setTimeout(() => { if (go) { if (!fly) hand(); finish(); } }, (go.T + 3) * 1000); return go.done; },
  async land(to, img) {
    const me = fly; fly = null; if (!me) return; const F = 480, nap = ms => new Promise(r => setTimeout(r, ms)), beat = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      // la sala ya está armada detrás del cuadro: se espera a que termine de dibujarse para que el viaje no se trabe
      if (to && img) to.style.visibility = 'hidden'; const pics = [...document.querySelectorAll('#room img')].filter(i => i.src && i.offsetWidth); await Promise.race([Promise.all(pics.map(i => i.decode().catch(() => {}))), nap(1200)]); await Promise.race([beat().then(() => nap(50)).then(beat), nap(700)]);
      root.classList.add('landing'); document.getElementById('room').classList.add('enters'); me.style.background = 'none';
      if (!to) await me.animate({ opacity: [1, 0] }, { duration: 320, easing: 'ease-in', fill: 'forwards' }).finished; else {
        const b = to.getBoundingClientRect(), h = b.width * 9 / 16, pic = me.firstElementChild, k = Math.max(innerWidth / b.width, innerHeight / h) * new DOMMatrix(getComputedStyle(pic).transform).a, ease = { duration: F, easing: 'cubic-bezier(.45,0,.1,1)', fill: 'both' }; pic.getAnimations().forEach(x => x.cancel());
        Object.assign(pic.style, { inset: 'auto', left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: h + 'px', transformOrigin: '0 0', borderRadius: img ? '18px 18px 0 0' : '18px' });
        if (img && img !== end) { const i = pic.cloneNode(); i.src = img; i.decode().then(() => { me.append(i); i.style.cssText = pic.style.cssText; const T = g.currentTime; i.animate(path, ease).currentTime = T; i.animate({ opacity: [0, 1] }, 220); }, () => {}); }
        const path = [{ transform: `translate(${innerWidth / 2 - b.width * k / 2 - b.left}px,${innerHeight / 2 - h * k / 2 - b.top}px) scale(${k})` }, { transform: 'none' }], g = pic.animate(path, ease);
        if (!img) me.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: .4 }, { opacity: 0, offset: .92 }, { opacity: 0, offset: 1 }], { duration: F, fill: 'forwards' }); await Promise.race([g.finished, nap(F + 600)]);
      } } catch {} finally { if (to) to.style.visibility = ''; me.remove(); }
  },
  drop() { if (go) go.ok(); go = null; fly?.remove(); fly = null; if (cv) cut(); }
};
})();
