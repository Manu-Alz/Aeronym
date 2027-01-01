/* Dos versiones del film a la par: b sigue a a en todo (reproducir, pausa, segundo, velocidad) y va sin sonido. Devuelve cómo soltarlas.
   La usan la sala del cliente y el panel del equipo */
window.twin = (a, b) => {
  const put = () => { if (!b.duration) return; const t = Math.min(a.currentTime, b.duration - .04); if (Math.abs(b.currentTime - t) > (a.paused ? .03 : .15)) b.currentTime = t; }, over = () => a.currentTime >= (b.duration || 1 / 0) - .05;
  const on = { play: () => { put(); if (!over()) b.play().catch(() => {}); }, playing: () => { if (!over()) b.play().catch(() => {}); }, pause: () => { b.pause(); put(); }, waiting: () => b.pause(), seeking: put, seeked: () => { put(); if (!a.paused && b.paused && !over()) b.play().catch(() => {}); }, timeupdate: put, ratechange: () => { b.playbackRate = a.playbackRate; } };
  for (const k in on) a.addEventListener(k, on[k]); b.addEventListener('loadedmetadata', put); b.muted = true; b.playbackRate = a.playbackRate; put(); if (!a.paused) on.play();
  return () => { for (const k in on) a.removeEventListener(k, on[k]); b.removeEventListener('loadedmetadata', put); b.pause(); b.muted = false; };
};
