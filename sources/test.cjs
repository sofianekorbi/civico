const { chromium, webkit } = require('playwright'),
  assert = require('node:assert/strict'),
  path = require('path'),
  fs = require('fs'),
  http = require('http');
const folder = path.resolve(__dirname, '../Civico-web');
let disconnected = false;
const server = http.createServer((req, res) => {
  if (disconnected) {
    req.socket.destroy();
    return;
  }
  const name = path.basename(new URL(req.url, 'http://localhost').pathname) || 'index.html';
  if (!fs.readdirSync(folder).includes(name)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    'Content-Type',
    name.endsWith('js')
      ? 'application/javascript'
      : name.endsWith('png')
        ? 'image/png'
        : name.endsWith('manifest')
          ? 'application/manifest+json'
          : 'text/html',
  );
  res.end(fs.readFileSync(path.join(folder, name)));
});
const results = [];
async function checkEngine(engine, web = false) {
  disconnected = false;
  const browser = await engine.launch();
  try {
    const name = engine.name() + (web ? '-web' : '-file');
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
      acceptDownloads: true,
    });
    const p = await ctx.newPage(),
      errors = [],
      external = [];
    p.on('pageerror', (e) => {
      console.error(e);
      errors.push(e.message);
    });
    p.on('request', (r) => {
      if (!/^(file:|data:|http:\/\/127\.0\.0\.1:)/.test(r.url())) external.push(r.url());
    });
    p.setDefaultTimeout(3500);
    const go = (a) =>
      p
        .locator('[data-act="' + a + '"]:visible')
        .first()
        .click({ timeout: 3500 });
    const ev = (expr) => p.evaluate(expr),
      shot = async (s) => p.screenshot({ path: 'qa-' + name + '-' + s + '.png' });
    const route = web
      ? 'http://127.0.0.1:' + server.address().port + '/'
      : 'file://' + path.resolve(folder, '../Civico.html');
    await p.goto(route);
    assert.equal(await p.locator('h1').textContent(), 'Les valeurs de la République');
    await shot('home');
    await p.locator('[data-act=settings]').focus();
    await p.keyboard.press('Enter');
    await p.locator('dialog[open]').waitFor();
    await p.keyboard.press('Escape');
    await p.locator('dialog[open]').waitFor({ state: 'hidden' });
    assert(await ev('!modal.open'));
    if (web) {
      await p.waitForFunction('navigator.serviceWorker.controller !== null', {}, { timeout: 7000 });
      disconnected = true;
      if (engine === chromium) await ctx.setOffline(true);
      await p.reload({ waitUntil: 'domcontentloaded' });
      assert.equal(await ev('document.querySelectorAll(".lesson").length'), 4);
      console.log(name, 'service worker offline ✓');
    }
    console.log(name, 'persistent storage?', await ev('!saveError'));
    const sims = await ev(`(()=>{
 for(let i=0;i<500;i++){
  const full=i%2>0,ids=draw(full)
  if(new Set(ids).size!==(full?40:20)||ids.length!==new Set(ids).size)return 'length'
  let arr=ids.map(id=>bank[id])
  if(new Set(arr.map(q=>q.chapter)).size!==5||arr.filter(q=>['va','dr'].includes(q.type)).length!==(full?12:6))return 'topics'
  if(full&&Object.entries(quotas).some(([k,n])=>arr.filter(q=>q.type===k).length!==n))return 'quota'
 }
 return 'ok'
})()`);
    assert.equal(sims, 'ok');
    if (web || engine === chromium) {
      for (let w of [320, 360, 375, 390, 429, 540, 768, 870, 920, 1024, 1430]) {
        await p.setViewportSize({ width: w, height: 800 });
        const bad = await ev(`(()=>{
  const bad=[]
  function verify(s){if(document.documentElement.scrollWidth>innerWidth+1)bad.push(s)}
  for(let i=0;i<5;i++){
   handle('chapter:'+i);verify(i)
   let textBox=document.createRange();textBox.selectNodeContents(document.querySelector('.hero h1'));let bounds=textBox.getBoundingClientRect(),bird=document.querySelector('.hero .rooster').getBoundingClientRect()
   if(bounds.right>bird.left+20)bad.push(i+':hero')
  }
  handle('chapter:0')
  for(let i=0;i<4;i++){handle('tab'+i);verify('nav'+i)}
  for(let i=0;i<20;i++){handle('lesson:'+i);verify('lesson'+i)}
  go(0)
  return bad
 })()`);
        if (bad.length) console.log('Layout notes', w, bad);
      }
      await p.setViewportSize({ width: 375, height: 812 });
    }
    await go('chapters');
    await go('chapter:3');
    await shot('ch4');
    await go('chapters');
    await go('chapter:0');
    await go('goal');
    await go('setGoal:15');
    assert.equal(await ev('data.goal'), 15);
    await go('lesson:0');
    await go('practice:0');
    await go('pick:2');
    await go('check');
    assert.equal(await ev('mistakes().length'), 1);
    if (!(await ev('saveError'))) {
      await p.reload();
      assert(await ev('data.run.checked'));
      assert.equal(await ev('total().n'), 1);
    }
    await go('next');
    for (let i = 1; i < 6; i++) for (let a of ['pick:0', 'check', 'next']) await go(a);
    assert.equal(await ev('data.best[0]'), 5);
    assert.equal(await ev('xp()'), 35);
    await shot('result');
    await go('filter');
    assert.equal(await p.locator('details').count(), 1);
    await go('retry');
    for (let a of ['pick:0', 'check', 'next']) await go(a);
    assert.equal(await ev('mistakes().length'), 0);
    await go('back');
    await go('tab2');
    await go('quick');
    await go('start:quick');
    await go('pick:2');
    await go('next');
    await go('prev');
    await go('pick:0');
    await go('jump');
    await go('jumpTo:19');
    await go('submit');
    await go('jumpTo:1');
    await ev(`for(let i=1;i<20;i++){handle(i<16?'pick:0':'pick:2');if(i!==19)handle('next')}`);
    await go('submit');
    await go('confirm');
    await shot('express');
    assert.equal(await ev('score(result)'), 16);
    assert.equal(await ev('mistakes().length'), 4);
    await go('back');
    await go('old:0');
    assert.equal(await p.locator('details').count(), 20);
    await go('back');
    await go('full');
    await go('start:full');
    await go('pick:0');
    assert.equal(await ev('data.run.ids.length'), 40);
    assert.match(await p.locator('#timer').textContent(), /^4[45]:/);
    await ev('data.run.start-=2700001;save()');
    if (!(await ev('saveError'))) await p.reload();
    await p.locator('.result').waitFor();
    assert.equal(await ev('score(result)'), 1);
    assert.equal(await ev('result.timedOut'), true);
    assert.equal(await ev('data.history.length'), 2);
    await go('back');
    await go('tab3');
    await shot('progress');
    await go('settings');
    if (engine === chromium) {
      const d = p.waitForEvent('download');
      await go('export');
      let f = await d;
      await f.saveAs('copy.json');
      await go('reset');
      await go('wipe');
      assert.equal(await ev('total().n'), 0);
      await go('settings');
      await p.locator('#import').setInputFiles('copy.json');
      await go('restore');
      assert.equal(await ev('data.history.length'), 2);
      await go('settings');
      await p
        .locator('#import')
        .setInputFiles({
          name: 'invalid.json',
          mimeType: 'application/json',
          buffer: Buffer.from('{"no":1}'),
        });
      await p.getByText('Import impossible').waitFor();
      await go('close');
      assert.equal(await ev('data.history.length'), 2);
    } else await go('close');
    const coverage = await ev(`(()=>{
 let qs=new Set(),length=0
 for(let i=0;i<20;i++){
  handle('lesson:'+i);handle('practice:'+i)
  for(let j=0;j<6;j++){
   qs.add(data.run.ids[j]);handle('pick:0');handle('check')
   if(!document.querySelector('.feedback.correct')||document.documentElement.scrollWidth>innerWidth+1)throw Error('Problem question '+data.run.ids[j])
   handle('next')
  }
  if(score(result)!==6)throw Error('lesson fail')
  handle('back')
 }
 handle('tab1');handle('train:2');length=data.run.ids.length
 handle('exit');handle('quit')
 handle('tab2');handle('full');handle('start:full')
 for(let i=0;i<40;i++){handle(i<32?'pick:0':'pick:1');if(i<39)handle('next')}
 handle('submit');handle('confirm')
 return [qs.size,Object.keys(data.best).length,length,score(result),mistakes().length]
})()`);
    assert.deepEqual(coverage, [120, 20, 10, 32, 8]);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log(name, 'all functional tests ✓', coverage);
    results.push(name);
  } finally {
    await browser.close();
  }
}
(async () => {
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  for (let [b, mode] of process.argv[2]
    ? [[webkit, true]]
    : [
        [chromium, false],
        [webkit, false],
        [chromium, true],
        [webkit, true],
      ])
    try {
      await checkEngine(b, mode);
    } catch (e) {
      console.error(b.name(), mode ? 'web' : 'file', e);
      process.exitCode = 1;
    }
  console.log('Final', results);
})().finally(() => server.close());
