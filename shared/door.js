/* Paso entre la página y la sala: las columnas de luz del hero suben, tapan todo y siguen de largo. El logo no se mueve.
   Uso: enlaces con data-door="up" (entrar) o "down" (volver). La página que recibe lee la marca en su <head> y arranca tapada */
(() => {
const root = document.documentElement, KEY = 'aeronym-door', still = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const art = new Image(); art.src = new URL('slat.webp', document.currentScript.src); const inked = art.decode().catch(() => {});
const TAIL = 40, CORE = 112, COVER = -(TAIL + 6), LOW = 100, HIGH = -(2 * TAIL + CORE); let layer = null, busy = false;
const from = window.DOOR = root.classList.contains('door') ? root.dataset.door : ''; try { sessionStorage.removeItem(KEY); } catch {}

function build(covered) {
  layer?.remove(); layer = document.createElement('div'); layer.className = 'slats'; layer.setAttribute('aria-hidden', 'true');
  // cada columna empieza y termina en un píxel entero de la pantalla y pisa 4 de la siguiente: con fracciones se veía la página por las uniones
  const n = innerWidth < 760 ? 9 : 22, d = devicePixelRatio || 1, W = Math.ceil(innerWidth * d), x = i => Math.round(i / n * W) / d; for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.style.left = x(i) + 'px'; s.style.width = x(i + 1) - x(i) + 4 / d + 'px'; s.style.transform = `translateY(${covered ? COVER : LOW + 200}vh)`; layer.append(s); }
  const at = document.querySelector('header .logo svg').getBoundingClientRect(), l = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  l.setAttribute('viewBox', '0 0 2000 272'); l.innerHTML = `<path d="${LOGO.mark}"/><path fill-rule="evenodd" d="${LOGO.letters.join('')}"/>`; l.style.cssText = `left:${at.left}px;top:${at.top}px;width:${at.width}px`; layer.append(l); document.body.append(layer);
}
/* Los bordes van primero, como en la luz del hero */
function sweep(a, b, ms, ease) {
  const S = [...layer.querySelectorAll('i')], mid = (S.length - 1) / 2;
  return Promise.all(S.map((s, i) => s.animate([{ transform: `translateY(${a}vh)` }, { transform: `translateY(${b}vh)` }], { duration: ms, delay: (1 - (Math.abs(i - mid) / mid) ** 2) * 160, easing: ease, fill: 'both' }).finished));
}
async function leave(dir) {
  root.classList.remove('door'); root.classList.add('arrive');
  await sweep(COVER, dir === 'down' ? LOW : HIGH, 660, 'cubic-bezier(.5,0,.15,1)'); layer.remove(); layer = null; busy = false; await wait(900); root.classList.remove('arrive');
}

for (const a of document.querySelectorAll('a[data-door]')) {
  let ready = false; const warm = () => { if (ready) return; ready = true; const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.append(l); };
  a.addEventListener('pointerenter', warm); a.addEventListener('focus', warm);
  a.addEventListener('click', async e => {
    if (still || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); if (busy) return; busy = true; const dir = a.dataset.door; build();
    await sweep(dir === 'down' ? HIGH : LOW, COVER, 540, 'cubic-bezier(.6,0,.3,1)');
    try { sessionStorage.setItem(KEY, dir + Date.now()); } catch {} location.href = a.href;
    await wait(9000); if (layer && !document.hidden) leave(dir === 'down' ? 'up' : 'down');   // si la otra página no llegó, se destapa esta
  });
}
if (from) { busy = true; build(true); const pic = document.querySelector('[data-first]'); Promise.race([Promise.all([document.fonts.ready, inked, pic?.decode?.().catch(() => {}), wait(60)]), wait(1200)]).then(() => leave(from)); }
/* Con el botón Atrás el navegador puede devolver la página tal como quedó, tapada: se destapa */
addEventListener('pageshow', e => { if (e.persisted && layer) leave('down'); });
})();
