/* El telón: la luz del hero, detrás de la entrada a la sala. Al entrar se abre hacia los costados y deja ver el proyecto.
   Curtain.close() lo enciende detrás del contenido; Curtain.open() lo pasa adelante, lo abre y avisa cuando terminó */
window.Curtain = (() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, OPEN = 1500, FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uR,uP; uniform float uT,uRise,uPulse,uW,uOpen;
float a,al;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
const vec3 C0=vec3(.05,.22,.95),C1=vec3(.62,.83,1.),C2=vec3(1.,.97,.93),C3=vec3(1.,.50,.20),C4=vec3(.80,.20,.10);
vec3 scene(vec2 p){
  float w=max(al,.9),R=1.55*w; vec2 c=vec2(uP.x*.16*w+sin(uT*.23)*.05,-1.03+.42*smoothstep(1.,.5,al)+R+uP.y*.05-(1.-uRise)*.75);
  float d=length(p-c)-R+sin(p.x*2.1+uT*.35)*.035+sin(p.x*4.7-uT*.27)*.018, up=exp(min(d,0.)*(5.4-uPulse*1.6)), dn=exp(-max(d,0.)*3.1);
  vec3 col=C0*up*.55+C1*exp(min(d,0.)*15.)*.55*step(d,0.), low=mix(C2,mix(C3,C4,smoothstep(.18,.62,d)),smoothstep(.02,.30,d));
  col=mix(col,low*dn*1.75+C0*.10,smoothstep(-.02,.05,d)); float side=smoothstep(.1,1.,abs(p.x-c.x)/w); col*=.62+.55*side+uPulse*.22; return col*uRise;
}
void main(){
  vec2 D=gl_FragCoord.xy-.5*uR; float s=.5*uR.x, yn=gl_FragCoord.y/uR.y, lag=.22*(1.-yn)*(1.-yn), op=max(0.,uOpen*(1.+lag)-lag), fold=1.-.55*op, xn=abs(D.x)/s, gone=(xn-op)*s;   // la parte de abajo se abre un poco después, como una tela
  if(uOpen>0.&&gone<0.){o=vec4(0.);return;}
  D.x=sign(D.x)*(xn-op)/fold*s; vec2 p=D/(.5*uR.y); a=al=uR.x/uR.y;
  float x=D.x/uW, f=fract(x)*2.-1., aa=2./(uW*fold), bend=f*(1.-.35*f*f);
  vec3 col=vec3(0.); for(int i=0;i<3;i++){ float k=float(i-1); col[i]=scene(p+vec2(bend*(.23+k*.012),-.05*f*f))[i]; }
  float sh=sqrt(max(0.,1.-f*f*.96)); col*=mix(.62,1.,sh); col+=scene(p+vec2(-.35*sign(f),0.))*smoothstep(.90-aa,.97,f)*.35; col*=1.-smoothstep(1.-aa*2.5,1.,abs(f))*.55;
  col+=vec3(.011,.012,.015); col=1.-exp(-col*1.25); col=pow(col,vec3(.86));
  col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.022; float e=uOpen>0.?smoothstep(0.,1.5,gone):1.; o=vec4(max(col,0.)*e,e);
}`;
let cv, gl, P, loc, on = false, born = 0, going = 0, done, pulse = 0, px = 0, py = 0, sx = 0, sy = 0, last = 0;
addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = 1 - e.clientY / innerHeight * 2; }, { passive: true });
const set = (n, ...v) => gl['uniform' + v.length + 'f'](loc[n] ??= gl.getUniformLocation(P, n), ...v);
function build() {
  cv = document.createElement('canvas'); cv.className = 'curtain'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv); gl = cv.getContext('webgl2', { antialias: false }); loc = {};
  if (!gl) return cv.classList.add('plain');
  P = gl.createProgram(); [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(P, x); });
  gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  cv.addEventListener('webglcontextlost', () => { if (on) drop(); });
}
function place() { if (!on || !gl) return; const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); gl.viewport(0, 0, cv.width, cv.height); if (still) draw(1e4); }
function draw(n) {
  const dt = Math.min(.1, Math.max(0, n - last) / 1000), k = 1 - Math.exp(-dt * 2.6), t = going ? Math.min(1, (n - going) / OPEN) : 0; last = n; sx += (px - sx) * k; sy += (py - sy) * k; pulse *= Math.exp(-dt * 1.7);
  set('uR', cv.width, cv.height); set('uP', sx, sy); set('uT', n / 1000); set('uRise', still ? 1 : 1 - (1 - Math.min(1, Math.max(0, n - born) / 2200)) ** 4); set('uPulse', pulse); set('uW', Math.min(46, cv.clientWidth / 9) * cv.width / cv.clientWidth); set('uOpen', t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
  gl.drawArrays(gl.TRIANGLES, 0, 3); if (t >= 1) drop();
}
function loop(n) { if (!on) return; requestAnimationFrame(loop); if (!document.hidden) draw(n); }
function drop() { on = false; going = 0; cv.remove(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); cv = gl = null; document.documentElement.classList.remove('parting'); done?.(); done = null; }
addEventListener('resize', place);
return {
  get on() { return on; },
  close() { if (on) return; on = true; build(); born = performance.now(); place(); if (gl && !still) requestAnimationFrame(loop); },
  open() { if (!on) return Promise.resolve(); if (still || !gl) { drop(); return Promise.resolve(); } if (!going) { going = performance.now(); pulse = 1; document.documentElement.classList.add('parting'); setTimeout(() => { if (going) drop(); }, OPEN + 1500); } return new Promise(r => { done = r; }); }
};
})();
