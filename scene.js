/* El pie: una noche en la costa. Al llegar, un lanzamiento sube y su luz recorre el paisaje.
   img/coast.webp guarda la luz del paisaje, no sus colores: R = lanzamiento bajo, G = lanzamiento alto, B = luna, alfa = tierra */
(() => {
const cv = document.getElementById('g'), foot = document.getElementById('foot'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = cv.getContext('webgl2', { antialias: false, alpha: false });
addEventListener('scroll', () => document.documentElement.classList.toggle('night', foot.getBoundingClientRect().top < innerHeight * .3), { passive: true });   // el menú se retira: el cielo queda libre
if (!gl) { cv.hidden = true; return; }
const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uR; uniform vec4 uB; uniform float uT,uUp,uTop,uPx; uniform vec4 uA,uC; uniform sampler2D uS;   // uB: x, y, ancho y alto del paisaje, en celdas; uUp: subida; uTop: hasta dónde llega el trazo
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
float bay(ivec2 p){int v=0;for(int i=0;i<3;i++){int x=(p.x>>i)&1,y=(p.y>>i)&1;v|=((x^y)<<(5-2*i))|(y<<(4-2*i));}return (float(v)+.5)/64.;}
const float HZ=.4015,LX=.566;                                  // línea del mar y lugar del lanzamiento, dentro del paisaje
vec3 cold(float v,float b){float k=floor(clamp(v,0.,1.)*4.+b);return k<1.?vec3(0.):k<2.?vec3(.035,.09,.30):k<3.?vec3(.12,.30,.80):k<4.?vec3(.56,.71,.98):vec3(1.,.97,.93);}
vec3 warm(float v,float b){float k=floor(clamp(v,0.,1.)*4.+b);return k<2.?vec3(.42,.13,.06):k<3.?vec3(.90,.42,.17):k<4.?vec3(1.,.76,.52):vec3(1.,.97,.93);}
void main(){
  vec2 c=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y); ivec2 ip=ivec2(c); float b=bay(ip); vec2 q=(c-uB.xy)/uB.zw; vec4 L=q.y>0.?texture(uS,q):vec4(0.); L.rgb*=L.rgb;
  float sea=uB.y+HZ*uB.w, x0=uB.x+LX*uB.z, H=sea-uTop, S=uB.z/960.;
  float yy=clamp((sea-c.y)/H,0.,1.), hy=uUp, cx=x0-H*.10*yy*yy, head=sea-hy*H; vec2 hp=vec2(x0-H*.10*hy*hy,head);
  float fire=smoothstep(0.,.03,hy), d=abs(c.x-cx), fl=.94+.06*sin(uT*17.)*sin(uT*11.3), cv=0., wv=0.;
  float tr=c.y>head&&c.y<sea+2.?1.:0., age=clamp((c.y-head)/H,0.,1.);
  float wd=(1.1+age*4.2)*S+1.; wv+=tr*fire*(exp(-d*d/(wd*wd))*(1.15-age*.55)+exp(-d/(15.*S*(1.+age)))*.20*(1.-age*.6));
  float r=length((c-hp)*vec2(1.,.82))/S; wv+=fire*fl*(exp(-r*r/34.)*1.5+exp(-r/20.)*.42); cv+=fire*exp(-r/62.)*.55;
  vec2 sm=(c-vec2(x0,sea))/(S*vec2(74.,30.)); float puff=fbm(sm*2.2+vec2(0.,uT*.05)); float base=smoothstep(1.,.1,length(sm*vec2(1.,1.+step(0.,sm.y)*3.))-(puff-.5)*.9)*fire; wv+=base*(.30+.55*puff)*(1.-.45*hy);
  float up=max(0.,sea-c.y)/S; cv+=exp(-up/46.)*(.12+.34*fire*(1.-hy*.45)*exp(-abs(c.x-x0)/(230.*S)));
  float st=h(vec2(ip)); vec2 ta=step(uA.xy,c)*step(c,uA.zw),tc=step(uC.xy,c)*step(c,uC.zw); if(st>.9986&&ta.x*ta.y+tc.x*tc.y<.5) cv+=(.35+.65*h(vec2(ip)+9.))*(.7+.3*sin(uT*(1.+3.*h(vec2(ip)+3.))+st*900.))*smoothstep(10.,60.,up);
  float veil=smoothstep(0.,uTop*1.1,c.y); cv*=veil; wv*=mix(veil,1.,.15);   // arriba vuelve al negro de la página, sin borde
  if(c.y>sea){                                                 // mar: reflejo roto por las olas
    float z=(c.y-sea)/(uB.w*.30), sc=mix(.9,4.6,z); float w=n(vec2((c.x-x0)/(S*sc*9.),(c.y-sea)/(S*max(.7,sc*.5))-uT*.5))*.65+n(vec2((c.x-x0)/(S*sc*3.2),(c.y-sea)/(S*max(.5,sc*.24))+uT*.8))*.35;
    float rx=abs(c.x-mix(x0,hp.x,clamp(z,0.,1.)*.6))/S, col=exp(-rx/(10.+z*34.)); cv=.05+.15*smoothstep(.52,.75,w)+.42*smoothstep(.55,.78,w)*exp(-rx/(130.+z*130.))*(.4+.6*fire); wv=fire*col*smoothstep(.40+.12*z,.74,w)*(1.15-.5*z)+base*.8*step(c.y,sea+3.*S);
  }
  float lo=fire*(1.-.72*hy)*fl, hi=fire*smoothstep(.15,.9,hy); float land=q.y<.43?pow(L.b,.85)*.30+L.r*lo*.62+L.g*hi*.34:pow(L.b,.8)*.34+L.r*lo*1.5+L.g*hi*.80, hot=pow(L.r,1.3)*lo*1.15*smoothstep(.62,.0,abs(q.x-LX));
  land*=1.-smoothstep(.58,.80,q.y)*.92;
  if(L.a>.5){cv=land;wv=hot*(1.-step(.44,q.y)*.55)+(q.y<HZ+.01?base*.9:0.);}
  vec3 k=cold(cv,b); if(wv*4.+b>=1.08) k=warm(wv,b); o=vec4(k,1.);
}`;
let P; const loc = {}, set = (n, ...v) => gl['uniform' + v.length + 'f'](loc[n] ??= gl.getUniformLocation(P, n), ...v);
P = gl.createProgram(); [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(P, x); });
gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.hidden = true; });

let ready = false, seen = false, last = 0, up = still ? 1 : 0, B = [0, 0, 1, 1], TA = B, TC = B, top = 0; const img = new Image();
const place = () => {
  const W = foot.clientWidth, H = foot.clientHeight, dpr = devicePixelRatio || 1, px = Math.max(1, Math.round((W < 760 ? 1.5 : 2) * dpr)) / dpr; cv.width = Math.ceil(W / px); cv.height = Math.ceil(H / px); cv.style.width = cv.width * px + 'px'; cv.style.height = cv.height * px + 'px'; gl.viewport(0, 0, cv.width, cv.height);
  const w = Math.max(W, W < 760 ? 1080 : 1300), h = w / 2.4, x = W < w ? Math.max(W - w, Math.min(0, W / 2 - w * .445)) : 0, y = H - h * .80; B = [x, y, w, h].map(v => v / px); const f = foot.getBoundingClientRect(), R = q => { const r = foot.querySelector(q).getBoundingClientRect(); return [r.left - f.left - 10, r.top - f.top - 10, r.right - f.left + 10, r.bottom - f.top + 10].map(v => v / px); }; TA = R('.brand'); TC = R('.maps'); top = (W < 760 ? y - h * .02 : 132) / px; if (ready && !seen) draw(performance.now());
};
function draw(n) {
  const dt = Math.min(.05, (n - last) / 1000); last = n; const r = foot.getBoundingClientRect(), go = Math.max(0, Math.min(1, (innerHeight - r.top - r.height * .45) / (r.height * .5)));
  if (!still) up += (go - up) * (1 - Math.exp(-dt * 1.5));
  set('uR', cv.width, cv.height); set('uB', ...B); set('uA', ...TA); set('uC', ...TC); set('uT', still ? 4 : n / 1000); set('uUp', up); set('uTop', top); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
img.onload = () => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); ready = true; place(); };
img.src = 'img/coast.webp'; addEventListener('resize', place); document.fonts.ready.then(place);
if (!still) new IntersectionObserver(([x]) => { const was = seen; seen = x.isIntersecting; if (!seen) up = 0; if (seen && !was) requestAnimationFrame(function f(n) { if (!seen) return; requestAnimationFrame(f); if (ready && !document.hidden && !document.documentElement.classList.contains('asking')) draw(n); }); }).observe(foot);
})();
