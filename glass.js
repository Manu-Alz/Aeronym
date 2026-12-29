/* Vidrio acanalado para los videos de la página.
   Cada .glass tiene un <video>. Mientras no está despejado, un lienzo encima lo muestra a través del vidrio; al despejarse queda el video solo.
   Un único contexto WebGL dibuja todos. */
window.Glass = (() => {
  const texture = gl => { gl.activeTexture(gl.TEXTURE0); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([12, 16, 26, 255])); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; };
  const put = (gl, s) => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); gl.generateMipmap(gl.TEXTURE_2D); };
  const feed = (gl, v, at) => { if (v.readyState < 2 || v.currentTime === at) return at; put(gl, v); return v.currentTime; };   // sube un cuadro solo si cambió
  const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uR; uniform float uW,uK,uA; uniform sampler2D uV;   // uW: ancho del canal, uK: cuánto se despejó, uA: proporción del video
vec3 film(vec2 q,float lod){ vec2 p=q/uR-.5; float a=uR.x/uR.y; p*=a>uA?vec2(1.,uA/a):vec2(a/uA,1.); return textureLod(uV,p+.5,lod).rgb; }
void main(){ vec2 q=gl_FragCoord.xy; float x=(q.x-.5*uR.x)/uW, f=fract(x)*2.-1., far=abs(floor(x)+.5)/(.5*uR.x/uW), k=smoothstep(0.,1.,uK*1.9-far*.9), fl=1.-k, aa=2./uW, b=f*(1.-.35*f*f)*uW*2.6*fl;
  vec3 c; for(int i=0;i<3;i++) c[i]=film(q+vec2(b*(1.+float(i-1)*.05),0.),3.8*fl)[i];
  c=mix(c,c*c*.55+c*.52,fl); c*=mix(1.,mix(.58,1.,sqrt(max(0.,1.-f*f*.96))),fl); c+=film(q-vec2(sign(f)*uW*3.,0.),5.)*smoothstep(.88-aa,.97,f)*.32*fl; c*=1.-smoothstep(1.-aa*2.5,1.,abs(f))*.5*fl; o=vec4(c,1.); }`;
  const start = ({ flat }) => {
    const L = [...document.querySelectorAll('.glass')].map(el => ({ el, v: el.querySelector('video'), door: el.closest('.door'), k: 0, want: 0, at: -1, near: false, on: false }));
    if (flat) { L.forEach(t => t.el.classList.add('clear')); return; }
    const G = document.createElement('canvas'), gl = G.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) return;
    const P = gl.createProgram(), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(P, x); };
    sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['uR', 'uW', 'uK', 'uA'].map(n => [n, gl.getUniformLocation(P, n)]));
    for (const t of L) { t.c = document.createElement('canvas'); t.v.after(t.c); t.x = t.c.getContext('2d'); t.t = texture(gl); const m = new Image(); m.onload = () => { if (t.at < 0) { gl.bindTexture(gl.TEXTURE_2D, t.t); put(gl, m); t.dirty = true; } }; m.src = t.v.poster; }
    const size = () => { for (const t of L) { const d = Math.min(devicePixelRatio || 1, 1.5); t.c.width = Math.round(t.el.offsetWidth * d); t.c.height = Math.round(t.el.offsetHeight * d); t.w = Math.max(16, Math.min(46, innerWidth / 9)) * d * (t.door ? .8 : .72); t.dirty = true; } }; size(); addEventListener('resize', size);
    const eye = new IntersectionObserver(E => E.forEach(e => { L.find(t => t.el === e.target).near = e.isIntersecting; }), { rootMargin: '10% 0px' }); L.forEach(t => eye.observe(t.el));
    const touch = matchMedia('(hover:none)').matches, doors = L.filter(t => t.door); doors.forEach(t => { const f = on => () => { if (!touch) t.want = on; }; t.door.addEventListener('pointerenter', f(1)); t.door.addEventListener('pointerleave', f(0)); t.door.addEventListener('focus', () => { if (t.door.matches(':focus-visible')) t.want = 1; }); t.door.addEventListener('blur', () => t.want = 0); });
    let last = 0;
    requestAnimationFrame(function loop(now) {
      requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now; if (document.hidden) return; const open = !!document.querySelector('dialog[open]'), vh = innerHeight;
      for (const t of L) {
        const run = t.near && !open; if (run && t.v.paused) { t.v.src ||= t.v.dataset.src; t.v.play().catch(() => {}); } else if (!run && !t.v.paused) t.v.pause(); if (!t.near) continue;
        if (!t.door || touch) { const r = t.el.getBoundingClientRect(), m = (r.top + r.bottom) / 2 / vh; if (t.door) t.want = m > .28 && m < .68 ? 1 : 0; else if (m < .80) t.want = 1; }   // en el celular la hoja del medio se despeja sola
        const was = t.k; t.k = Math.max(0, Math.min(1, t.k + (t.want ? dt / 1.3 : -dt / .9))); const done = t.k >= 1 && t.v.readyState >= 2; t.el.classList.toggle('clear', done); if (done) continue;
        gl.bindTexture(gl.TEXTURE_2D, t.t); const at = feed(gl, t.v, t.at); if (at === t.at && was === t.k && !t.dirty) continue; t.at = at; t.dirty = false;
        const w = t.c.width, h = t.c.height; if (!w || !h) continue; if (G.width < w || G.height < h) { G.width = Math.max(G.width, w); G.height = Math.max(G.height, h); } gl.viewport(0, 0, w, h); gl.uniform2f(u.uR, w, h); gl.uniform1f(u.uW, t.w); gl.uniform1f(u.uK, t.k); gl.uniform1f(u.uA, 16 / 9); gl.drawArrays(gl.TRIANGLES, 0, 3); t.x.drawImage(G, 0, G.height - h, w, h, 0, 0, w, h);
      }
    });
  };
  return { texture, feed, start };
})();
