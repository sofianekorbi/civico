const fs = require('fs'),
  vm = require('vm'),
  path = require('path'),
  sharp = require('sharp'),
  assert = require('assert'),
  crypto = require('crypto');
process.chdir(__dirname);
const read = (p) => fs.readFileSync(p, 'utf8'),
  src = (p) => read('src/' + p);
const references = JSON.parse(read('references.json'));
assert.equal(references.length, 120);
const lessons = [],
  bank = [];
for (let line of read('cours.txt').trim().split(/\r?\n/)) {
  let row = line.split('|'),
    l = lessons.at(-1);
  if (line.startsWith('#')) {
    assert.equal(row.length, 3);
    const id = lessons.length;
    lessons.push({
      id,
      title: row[0].slice(1),
      mark: row[1],
      pages: row[2],
      chapter: Math.floor(id / 4),
      parts: [],
      ids: [],
    });
  } else if (row.length === 2) l.parts.push(row);
  else {
    assert.equal(row.length, 7);
    let [type, text, ...options] = row,
      why = options.pop(),
      id = bank.length;
    assert.equal(new Set(options).size, 4);
    assert(!/[<>]/.test(line));
    bank.push({ id, type, text, options, why, ...references[id], lesson: l.id, chapter: l.chapter });
    l.ids.push(id);
  }
}
assert.equal(lessons.length, 20);
assert.equal(bank.length, 120);
assert.equal(new Set(bank.map((q) => q.text)).size, 120);
const art = src('art.js');
for (let l of lessons) {
  assert(l.parts.length === 3 && l.ids.length === 6 && art.includes(l.mark + ':'));
}
const out = '../',
  web = out + 'Civico-web/';
fs.mkdirSync(web, { recursive: true });
const code = [
  art,
  src('icons.js'),
  'const lessons=' + JSON.stringify(lessons) + ',bank=' + JSON.stringify(bank),
  src('ui.js'),
  src('model.js'),
  src('pages.js'),
  src('app.js'),
].join('\n');
new vm.Script(code);
const css = src('style.css').replace(
  'nunito.woff2',
  'data:font/woff2;base64,' + fs.readFileSync('src/nunito.woff2').toString('base64'),
);
const icon = vm.runInNewContext(
  art +
    ';vector("260 260",\'<rect width="260" height="260" rx="48" fill="#cbe7ff"/><g transform="translate(13 7) scale(1.05)">\'+rooster().split(\'>\').slice(1).join(\'>\').replace(\'</svg>\',\'\')+\'</g>\')',
);
const head = (hosted) =>
  '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#ffffff"><title>Civico · Examen civique</title><meta name="description" content="Prépare ton examen civique de naturalisation avec 20 leçons, des révisions ciblées et des examens blancs."><link rel="icon" href="data:image/svg+xml;base64,' +
  Buffer.from(icon).toString('base64') +
  '">' +
  (hosted
    ? '<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes">'
    : '') +
  '<style>' +
  css +
  '</style></head>';
const body =
  '<body><p id="save-error" role="alert" hidden>Stockage local indisponible ou illisible. Tes progrès risquent de disparaître. Tu peux les exporter dans Réglages.</p><p id="offline-error" hidden>Installation hors ligne indisponible. Tu peux continuer sur cette page.</p><div id="app"></div><noscript>Active JavaScript pour utiliser Civico.</noscript><dialog id="dialog" aria-labelledby="dialogTitle"></dialog><input type="file" accept=".json,application/json" hidden id="import"><script>\n"use strict";\n' +
  code +
  '\n</script>\n<!--\n' +
  src('OFL.txt') +
  '\n' +
  src('Lucide.txt') +
  '\n-->\n</body></html>';
const standalone =
  head(false) + body.replace("if ('serviceWorker' in navigator", "if(false && 'serviceWorker' in navigator");
fs.writeFileSync(out + 'Civico.html', standalone);
const site = head(true) + body;
fs.writeFileSync(web + 'index.html', site);
const icons = [180, 192, 512].map((size) => ({
  src: 'icon-' + size + '.png',
  sizes: size + 'x' + size,
  type: 'image/png',
  purpose: 'any',
}));
fs.writeFileSync(
  web + 'manifest.webmanifest',
  JSON.stringify(
    {
      name: 'Civico · Examen civique',
      short_name: 'Civico',
      id: './',
      start_url: './',
      scope: './',
      display: 'standalone',
      background_color: '#f7f9fe',
      theme_color: '#ffffff',
      lang: 'fr',
      icons,
    },
    null,
    2,
  ),
);
const hash = crypto.createHash('sha256').update(site).digest('hex').slice(0, 12);
fs.writeFileSync(
  web + 'sw.js',
  `const prefix='civico-'+self.registration.scope+'-',cacheName=prefix+'${hash}'
const files=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!files.some(file=>new URL(file,self.registration.scope).pathname===url.pathname)||url.origin!==location.origin)return
 e.respondWith(caches.open(cacheName).then(cache=>cache.match(e.request,{ignoreSearch:true})).then(found=>found||fetch(e.request)))
})`,
);
Promise.all(
  icons.map((ic, i) =>
    sharp(Buffer.from(icon))
      .resize([180, 192, 512][i])
      .png()
      .toFile(web + ic.src),
  ),
).then(() => console.log(bank.length + ' questions, ' + lessons.length + ' leçons · ' + hash));
