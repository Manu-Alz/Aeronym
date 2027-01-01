/* Correr antes de cada commit: node stamp.js
   Le pone a cada .css y .js una marca según su contenido (page.css?v=1a2b3c4d), así el navegador nunca mezcla una página nueva con archivos viejos guardados.
   node stamp.js --check solo avisa si falta correrlo */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), check = process.argv.includes('--check'); let stale = 0;
for (const page of ['index.html', 'room/index.html', 'client/index.html', 'team/index.html', 'privacy/index.html', 'terms/index.html']) {
  const file = path.join(__dirname, page), html = fs.readFileSync(file, 'utf8');
  const next = html.replace(/((?:href|src)=")([^"#:?]+\.(?:css|js))(?:\?v=\w+)?"/g, (_, attr, ref) => {
    const body = fs.readFileSync(path.join(path.dirname(file), ref), 'utf8').replace(/\r\n/g, '\n');
    return `${attr}${ref}?v=${crypto.createHash('sha256').update(body).digest('hex').slice(0, 8)}"`;
  });
  if (next === html) continue; stale++; if (!check) fs.writeFileSync(file, next); console.log(page, check ? 'necesita node stamp.js' : 'actualizada');
}
if (check && stale) process.exit(1);
