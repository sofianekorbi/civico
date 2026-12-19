const { chromium } = require('playwright'),
  path = require('node:path'),
  fs = require('node:fs'),
  { pathToFileURL } = require('node:url');
const root = path.resolve(process.argv[2] || '..'),
  out = path.resolve(process.argv[3] || 'limites.json');
let results = [];
function test(name, ok, details) {
  results.push({ name, ok: !!ok, details });
  if (!ok) console.log(name, details);
}
const url = pathToFileURL(path.join(root, 'Civico.html')).href;
(async () => {
  const b = await chromium.launch();
  try {
    const ctx = await b.newContext({
      timezoneId: 'Europe/Paris',
      locale: 'fr-FR',
      viewport: { width: 375, height: 760 },
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(3500);
    const ev = (e) => p.evaluate(e);
    const go = (a) =>
      p
        .locator('[data-act="' + a + '"]:visible')
        .first()
        .click();
    await p.clock.setFixedTime(new Date('2026-11-10T12:00:00+01:00'));
    await p.goto(url);
    const checks = await ev(`(()=>{
 let ret=[]
 for(let [k,v] of Object.entries({
   version:{version:2},negative:{best:{0:-1}},date:{days:{'2026-02-31':7}},identity:{answers:{120:{n:1,ok:0,time:1,row:0}}},position:{answers:{0:{n:2,ok:2,time:1,row:3}}},goals:{goal:1},count:{exams:-1},wrongShape:{best:[],answers:{},days:[]},empty:{answers:{0:{n:0,ok:0,time:1,row:0}}},dup:{run:{...makeRun('quick'),ids:Array(20).fill(0)}},options:{run:{...makeRun('lesson',0),orders:Array(6).fill([0,0,0,0])}},marked:{run:{...makeRun('quick'),checked:true}},missing:{run:{...makeRun('lesson',0),at:1}},overflow:{history:[{...makeRun('quick'),end:0}]},
   future:{run:{...makeRun('full'),start:Date.now()+10*DAY}},fraction:{chapter:1.5},negativeHistory:{history:[{...makeRun('quick'),end:-1}]}
 })){let fails=false;try{sanitize({...fresh(),...v})}catch{fails=true}ret.push([k,fails])}
 return ret
})()`);
    for (let [name, ok] of checks) test('Sauvegarde incohérente rejetée · ' + name, ok);
    await ev('data=fresh();data.chapter=3;save();go(0)');
    await go('settings');
    for (let [label, payload] of [
      ['illisible', '{x'],
      ['vide', ''],
      ['trop grand', 'x'.repeat(2000001)],
      ['mauvaise version', '{"version":2}'],
    ]) {
      await p
        .locator('#import')
        .setInputFiles({ name: 'test.json', mimeType: 'application/json', buffer: Buffer.from(payload) });
      await p.getByText('Import impossible').waitFor();
      test(
        'Import refusé sans perte · ' + label,
        await ev('data.chapter===3&&JSON.parse(localStorage.getItem(DBKEY)).chapter===3'),
      );
    }
    await go('close');
    await ev("data=fresh();save();go(0);begin('full');handle('pick:0');handle('next');handle('pick:1')");
    const snapshot = await ev('JSON.stringify(data.run)');
    await p.clock.setFixedTime(new Date('2026-11-10T12:44:59+01:00'));
    await p.reload();
    test(
      '44 min 59, ordre et réponses inchangés',
      require('node:util').isDeepStrictEqual(await ev('data.run'), JSON.parse(snapshot)) &&
        (await ev('document.querySelector("#timer").textContent==="00:01"')),
    );
    await p.clock.setFixedTime(new Date('2026-11-10T12:45:00+01:00'));
    await ev("handle('pick:0');tick()");
    test(
      '45 min pile, réponse tardive rejetée',
      await ev('!data.run&&data.history[0].ans[1]===1&&score(data.history[0])===1&&data.exams===1'),
    );
    await p.reload();
    test('Pas de double comptage après rechargement', await ev('data.exams===1&&xp()===5&&total().n===40'));
    await ev("data=fresh();save();begin('full');handle('pick:0');handle('next');handle('pick:0');save()");
    await p.clock.setFixedTime(new Date('2026-11-13T18:00:00+01:00'));
    await p.reload();
    const days = await ev('data.days');
    test(
      'Expiration pendant fermeture, attribution au jour de fin du test',
      days['2026-11-10'] === 2 && !days['2026-11-13'],
      days,
    );
    await ev('data=fresh();record(0,0);save();go(0)');
    await p.clock.setFixedTime(new Date('2026-11-14T00:00:03+01:00'));
    await ev("document.dispatchEvent(new Event('visibilitychange'));tick()");
    test(
      'Objectif actualisé au changement de jour',
      await ev('document.querySelector(".mobile .goal").textContent.includes("0 / 10")'),
    );
    await ev("data=fresh();save();go(0);handle('lesson:0');handle('practice:0')");
    await p.goBack();
    test('Retour navigateur demande confirmation', await ev('modal.open&&data.run!==null'));
    await p.keyboard.press('Escape');
    test('Échap conserve la séance', await ev('!modal.open&&!!data.run'));
    await go('exit');
    await go('quit');
    await ev(
      `data=fresh();for(let i=0;i<20;i++){let r=data.run=makeRun('lesson',i);r.ans.fill(2);r.ids.forEach(x=>record(x,2));finish(r)};go(3)`,
    );
    test(
      '20 leçons sans réussite, aucun faux positif au taux',
      await ev(
        'total().ok===0&&mistakes().length===120&&document.querySelector(".accuracy").innerText.includes("0 %")',
      ),
    );
    test(
      'Distinction entre parcours suivi et maîtrise',
      await ev(
        'document.querySelector(".ring")?.parentElement.textContent.includes("réussite")||!!document.querySelector(".summary .mastery")',
      ),
    );
    await ev('data=fresh();save();go(0)');
    const other = await ctx.newPage();
    await other.goto(url);
    await ev("begin('lesson',0);handle('pick:0');handle('check')");
    await other.waitForFunction('data.run?.checked===true');
    test('Second onglet reprend la séance', await other.evaluate('total().n===1&&xp()===5'));
    await other.evaluate('handle("quit")');
    await p.waitForFunction('data.run===null');
    test('Fermeture inter-onglets conserve les points', await ev('total().n===1&&xp()===5'));
    await other.close();
    await ev('localStorage.setItem(DBKEY,"illisible")');
    await p.reload();
    test(
      'Stockage corrompu préservé et avertissement',
      await ev('!document.getElementById("save-error").hidden&&localStorage.getItem(DBKEY)==="illisible"'),
    );
    await ev("handle('wipe')");
    test('Récupération après remise à zéro', await ev('!saveError&&!storageBlocked&&data.exams===0'));
    await ctx.close();
    for (const blocked of [true, false]) {
      const c = await b.newContext(),
        page = await c.newPage();
      await page.addInitScript(
        blocked
          ? () =>
              Object.defineProperty(window, 'localStorage', {
                get() {
                  throw new DOMException('blocked', 'SecurityError');
                },
              })
          : () => {
              Storage.prototype.setItem = () => {
                throw new DOMException('quota', 'QuotaExceededError');
              };
            },
      );
      await page.goto(url);
      test(
        blocked ? 'Navigation avec stockage désactivé' : 'Quota saturé, conservation en mémoire',
        await page.evaluate(
          "begin('mix');handle('pick:0');handle('check');xp()===5&&saveError&&!document.getElementById('save-error').hidden",
        ),
      );
      await c.close();
    }
  } finally {
    await b.close();
  }
  const passed = results.filter((r) => r.ok).length;
  fs.writeFileSync(out, JSON.stringify({ passed, total: results.length, results }, null, 2));
  console.log(passed + '/' + results.length);
  if (passed < results.length) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exitCode = 2;
});
