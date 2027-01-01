/* Datos del ejemplo: el proyecto real del film de Aeronym. Responde lo mismo que la función "studio", pero guarda todo solo en este navegador */
(() => {
const KEY = 'aeronym-demo', SHOTS = [
  ['You built it.', 'Typed on white. The last word spins: an app, a tool, a shop, "it".', 'Keys, and a ratchet on every spin.'],
  ['You built it, measured', 'The same line, bent and measured letter by letter. Then it breaks into pixels.', 'The first rough hit.'],
  ['Every screen, every detail.', 'The words stay still while the screen changes underneath.', 'Drums come in, one hit per screen.'],
  ['So did everyone else.', 'Windows drop on top of each other until they cover the line.', 'The guitar climbs with each window.'],
  ['NOW', 'Huge letters pass by in pieces, then the whole word drawn in symbols.', 'The loudest moment of the film.'],
  ['make them look.', 'An eye made of symbols turns real, with the product reflected in it. It blinks to black.', 'The voice rises, then everything cuts.'],
  ['look', 'The word in dots, measured. A white flash flips it.', 'Back at once, with a hum.'],
  ['Launch with', 'A swirl of letters that forms pictures.', 'The full song starts.'],
  ['a film,', 'A projector beam, drawn with symbols.', 'The song carries on.'],
  ['a website,', 'Product pages seen from the side, one after another.', 'One hit per page.'],
  ['and ads,', 'One frame changes shape: story, square, landscape.', 'One hit per format.'],
  ['all on the same day.', 'Films seen as a heat map, in strips of light.', 'The guitar gets dirtier.'],
  ['The logo', 'It grows in silence, then opens into a cloud of points.', 'Almost nothing, then a rise.'],
  ['One studio', 'Morning light, first in symbols and then real.', 'Everything comes back.'],
  ['for your whole launch.', 'The fire of a lift-off.', 'The last push before the end.'],
  ['Aeronym. Book a call.', 'The logo lands and the invitation types itself.', 'A final hit, held.']];
const NOTES = [
  { id: 'a', step: 'board', version: 1, at: 2, body: 'Show more screens, and change them faster.', reply: 'Done. Now there are three, one on each drum hit.', done_in: 2 }, { id: 'b', step: 'board', version: 1, at: 5, body: 'Go closer. The eye should fill the frame.', done_in: 2 }];
const BRIEF = [['What we are launching', 'Aeronym, a studio that makes launch films, websites and ads.'], ['Who it is for', 'Startups about to show something new.'], ['The idea', 'You built something good. Now make people look at it.'], ['What people should do', 'Book a call.'], ['Format', '19 seconds, 16:9, with sound.']];
const POSTS = [['X', 'You built it. Now make them look.\n\n19 seconds. Sound on.'], ['LinkedIn', 'You spent months building it. Don\'t launch it with a screenshot.\n\nThis is Aeronym: a film, a website and ads, ready on the same day.'], ['Instagram', 'You built it. Now make them look.\n\nSound on.']];
const DAYS = [[9, 'Post one still from the film with the date. Explain nothing.'], [11, 'Post the film on X and LinkedIn in the morning. Stay for the first two hours and answer every comment.'], [12, 'Post it on Instagram, and thank the people who shared it.'], [18, 'Share one message from someone who tried it.']];
const LOGO_TILE = document.querySelector('link[rel=icon]').href;
const fresh = () => ({ ok: { brief: true, board: false, film: false }, seen: false, mine: [] }); let s = fresh();
try { const k = JSON.parse(localStorage.getItem(KEY)); if (k?.ok && Array.isArray(k.mine)) s = k; } catch {}
/* El QR abre esta sala en el teléfono, directo en el film */
if (location.hash === '#film') { history.replaceState(null, '', location.pathname + location.search); if (!s.seen) { s.ok.board = s.seen = true; try { localStorage.setItem(KEY, JSON.stringify(s)); const k = JSON.parse(localStorage.getItem('aeronym-seen')) || {}; k.demo = [...new Set([...(k.demo || []), 'hello'])]; localStorage.setItem('aeronym-seen', JSON.stringify(k)); } catch {} } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
/* El calendario del ejemplo siempre cae alrededor de hoy: dos semanas, con el storyboard en curso */
const on = n => { const t = new Date(); t.setDate(t.getDate() + n); return [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
const PLAN = [['brief', -2, -1], ['board', 0, 1], ['film', 2, 6], ['review', 7, 8], ['files', 9, 10], ['live', 11, 11]], pic = (i, x = '') => `../img/board/${String(i + 1).padStart(2, '0')}${x}.webp`;
const view = () => ({ client: 'Aeronym', title: tr('Launch film, 19 seconds'), lang: lang(), logo: LOGO_TILE, welcome: { title: tr('This is a launch room.'), text: tr('Every client gets one. Comment on the storyboard, approve it, and watch the film arrive. This one is an example, so try everything.') },
  updates: [[-1, 'You approved the brief. We are drawing.'], [0, 'Version 2 of the storyboard is up, with both of your changes.'], s.ok.board && [0, 'The first six shots are moving.'], s.seen && [0, 'The film is up, made from the shots you approved.']].filter(Boolean).map(([n, t]) => ({ on: on(n), t: tr(t) })),
  kit: s.ok.film ? { posts: POSTS.map(([name, t]) => ({ name, t: tr(t) })), days: DAYS.map(([n, t]) => ({ on: on(n), t: tr(t) })) } : null, ok: { ...s.ok }, unpaid: false, live: null, skip: s.ok.board && !s.seen, plan: PLAN.map(([k, a, z]) => ({ k, from: on(a), to: on(z) })),
  brief: { version: 1, items: BRIEF.map(([h, t]) => ({ h: tr(h), t: tr(t) })) }, board: { version: 2, shots: SHOTS.map(([t, w, m], i) => ({ title: tr(t), what: tr(w), sound: tr(m), img: pic(i), thumb: pic(i, '-s') })) },
  film: s.seen ? { version: 1, video: '../films/aeronym.mp4', poster: '../films/aeronym.webp', key: 'aeronym' } : null,
  files: !s.ok.board ? [] : [['Film', '16:9, 1080p, with sound', pic(15)], ['Cover image', 'For the video thumbnail', '../img/aeronym-cover.jpg'], ['On your phone', 'Scan to play the film', '../img/aeronym-film-qr.svg', true]].map(([n, t, p, qr]) => ({ name: tr(n), detail: tr(t), pic: p, url: null, qr, tap: s.ok.film && (qr ? 'film' : 'show'), alt: qr ? tr('QR code that opens the film') : '' })),   // los archivos son de Aeronym: el botón se ve, pero no entrega nada
  notes: [...NOTES.map(n => ({ ...n, body: tr(n.body), reply: n.reply && tr(n.reply) })), ...s.mine] });
window.DEMO = {
  async call(b) {
    if (b.do === 'note') s.mine.push({ id: crypto.randomUUID(), step: b.step, version: b.version, at: b.at, body: b.body, done_in: null });
    if (b.do === 'remove') s.mine = s.mine.filter(n => n.id !== b.id); if (b.do === 'approve') s.ok[b.step] = true; if (b.do === 'skip') s.seen = true; if (b.do !== 'open') save(); return view(); },
  drawn() { document.getElementById('reset').hidden = !s.ok.board && !s.mine.length; } };
document.getElementById('reset').onclick = () => { s = fresh(); try { localStorage.removeItem(KEY); const k = JSON.parse(localStorage.getItem('aeronym-seen')) || {}; delete k.demo; localStorage.setItem('aeronym-seen', JSON.stringify(k)); } catch {} location.reload(); };
})();
