const { chromium, webkit, firefox } = require('playwright'),
  fs = require('node:fs'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url'),
  http = require('node:http');
const root = path.resolve(process.argv[2] || '..'),
  out = path.resolve(process.argv[3] || 'resultats.json');
const expected = fs
  .readFileSync(path.join(__dirname, 'verites.txt'), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((row) => row.split('|')[1]);
const results = [],
  stats = {},
  errors = [],
  external = [],
  scans = [];
function test(name, ok, details = '') {
  results.push({ name, ok: !!ok, details });
  if (!ok) console.log('ÉCART', name, details);
}
const ws = fs.readFileSync(path.join(root, 'Civico.html'), 'utf8');
const pack = fs.readFileSync(path.join(root, 'Civico-web/index.html'), 'utf8');
function course(s) {
  const m = s.match(/const lessons=(\[.*?\]),bank=(\[.*?\])\n/);
  return [JSON.parse(m[1]), JSON.parse(m[2])];
}
const [lessons, bank] = course(ws);
test('Parité des deux distributions', JSON.stringify(course(ws)) === JSON.stringify(course(pack)));
test(
  'Structure et unicité',
  expected.length === 120 &&
    lessons.length === 20 &&
    bank.length === 120 &&
    new Set(bank.map((q) => q.text)).size === 120 &&
    bank.every(
      (q, i) =>
        q.id === i &&
        q.options.length === 4 &&
        q.options.every((a) => a.trim()) &&
        new Set(q.options.map((a) => a.toLocaleLowerCase('fr').trim())).size === 4 &&
        q.why &&
        q.chapter === Math.floor(i / 24) &&
        q.lesson === Math.floor(i / 6),
    ) &&
    lessons.every(
      (l, i) =>
        l.id === i && l.parts.length === 3 && l.ids.length === 6 && l.ids.every((id, j) => id === i * 6 + j),
    ),
);
test(
  '120 attendus documentés',
  bank.every((q, i) => q.options.filter((t) => t === expected[i]).length === 1),
);
stats.longest = bank.filter((q, i) =>
  q.options.every((a) => a === expected[i] || a.length < expected[i].length),
).length;
stats.scenes = bank.filter((q) => ['va', 'dr'].includes(q.type)).length;
const ffExe = process.env.FIREFOX_EXECUTABLE;
let stopped = false;
const server = http.createServer((req, res) => {
  if (stopped) {
    req.socket.destroy();
    return;
  }
  let url = new URL(req.url, 'http://localhost').pathname;
  if (!url.startsWith('/civico/')) return res.writeHead(404).end();
  const f = url.slice(8) || 'index.html';
  if (
    !['index.html', 'sw.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'].includes(
      f,
    )
  )
    return res.writeHead(404).end();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader(
    'Content-Type',
    f.endsWith('.js')
      ? 'application/javascript'
      : f.endsWith('.png')
        ? 'image/png'
        : f.endsWith('.webmanifest')
          ? 'application/manifest+json'
          : 'text/html;charset=utf-8',
  );
  res.end(fs.readFileSync(path.join(root, 'Civico-web', f)));
});
async function main(engine) {
  const name = engine.name();
  let browser = await engine.launch(engine === firefox && ffExe ? { executablePath: ffExe } : {});
  stats[name] = { version: browser.version() };
  const t = (s, ...args) => test(name + ' · ' + s, ...args);
  try {
    for (let web of [false, true]) {
      stopped = false;
      const ctx = await browser.newContext({
        viewport: { width: 360, height: 760 },
        hasTouch: true,
        locale: 'fr-FR',
        reducedMotion: 'reduce',
        timezoneId: 'Europe/Paris',
      });
      const p = await ctx.newPage();
      p.setDefaultTimeout(5000);
      p.on('pageerror', (e) => errors.push(name + ' ' + String(e)));
      ctx.on('request', (r) => {
        if (!/^(file:|data:|http:\/\/127\.0\.0\.1:)/.test(r.url())) external.push(r.url());
      });
      const url = web
        ? 'http://127.0.0.1:' + server.address().port + '/civico/'
        : pathToFileURL(path.join(root, 'Civico.html')).href;
      const go = (a) =>
        p
          .locator('[data-act="' + a + '"]:visible')
          .first()
          .click();
      const ev = (expr) => p.evaluate(expr),
        s = web ? 'web' : 'fichier';
      await p.goto(url);
      t(s + ' démarrage', await ev('!saveError && document.querySelectorAll(".lesson").length===4'));
      if (web) {
        await p.waitForFunction('navigator.serviceWorker.controller!==null', {}, { timeout: 11000 });
        stopped = true;
        await p.reload({ waitUntil: 'domcontentloaded' });
        t('PWA sous-dossier, serveur coupé', await ev('document.querySelectorAll(".lesson").length===4'));
      }
      await go('lesson:0');
      await go('practice:0');
      const question = await p.locator('.question').textContent();
      const token = expected[bank.findIndex((q) => q.text === question)];
      const letter = (await p.locator('.choice .grow').allTextContents()).indexOf(token);
      await p.keyboard.press(String(letter + 1));
      await p.keyboard.press('Enter');
      t(s + ' clavier après mélange', (await p.locator('.feedback.correct').count()) === 1);
      await p.reload({ waitUntil: 'domcontentloaded' });
      t(s + ' reprise et XP uniques', await ev('data.run?.checked===true&&xp()===5&&total().n===1'));
      await go('exit');
      await go('quit');
      await go('tab2');
      await go('quick');
      await go('start:quick');
      await go('jump');
      await go('jumpTo:19');
      t(
        s + ' saut à la dernière question sans répondre, barre à zéro',
        await ev('parseFloat(document.querySelector(".track>div").style.width)===0'),
        await ev('document.querySelector(".track>div").style.width'),
      );
      await go('submit');
      await go('confirm');
      t(
        s + ' tout blanc note zéro',
        await ev(
          'document.querySelector(".bigscore").textContent.trim()==="0 / 20"&&data.exams===1&&mistakes().length===20&&xp()===5',
        ),
      );
      await go('back');
      await go('full');
      await go('start:full');
      await p.locator('.choice').nth(2).tap();
      await go('jump');
      await ev('data.run.start=Date.now()-2700001;tick();tick()');
      t(
        s + ' chrono avec fenêtre ouverte, une seule clôture',
        await ev(
          '!modal.open&&!data.run&&result.timedOut&&data.exams===2&&data.history.length===2&&result.ans.filter(a=>a!==null).length===1',
        ),
      );
      if (!web) {
        await ctx.close();
        continue;
      }
      const cases = await p.evaluate((expected) => {
        const fail = [],
          positions = [0, 0, 0, 0],
          counters = { count: 0, choice: 0 };
        const click = (el) => {
          if (!el) throw new Error('contrôle absent');
          el.click();
        };
        function act(a) {
          click(document.querySelector('[data-act="' + a + '"]'));
        }
        data = fresh();
        go(0);
        const positionsSeen = new Set();
        for (let li = 0; li < 20; li++) {
          act('chapter:' + Math.floor(li / 4));
          act('lesson:' + li);
          act('practice:' + li);
          for (let j = 0; j < 6; j++) {
            const i = bank.findIndex((q) => q.text === document.querySelector('h1.question').textContent);
            const choices = () => Array.from(document.querySelectorAll('button.choice'));
            const read = (el) => el.querySelector('.grow').textContent;
            const pos = choices().findIndex((el) => read(el) === expected[i]);
            if (pos === -1) throw Error('clé ' + i);
            positions[pos]++;
            positionsSeen.add(i);
            for (let a = 0; a < 4; a++) {
              const temp = JSON.stringify(data.run);
              click(choices()[a]);
              act('check');
              let b = choices()[a];
              if (
                !document.querySelector('.feedback.' + (a === pos ? 'correct' : 'wrong')) ||
                read(document.querySelector('.choice.correct')) !== expected[i] ||
                !b.disabled ||
                choices().filter((el) => el.classList.contains('correct')).length !== 1 ||
                !document.querySelector('.feedback p').textContent.trim()
              )
                fail.push([i, a]);
              counters.choice++;
              data.run = JSON.parse(temp);
              render();
            }
            click(choices()[pos]);
            act('check');
            act('next');
            counters.count++;
          }
          if (!document.querySelector('.bigscore')?.textContent.includes('6 / 6')) fail.push('lesson ' + li);
          act('back');
        }
        return { fail, positions, size: positionsSeen.size, ...counters };
      }, expected);
      stats[name].choices = cases;
      t(
        '4 réponses × 120 questions par leurs libellés',
        !cases.fail.length &&
          cases.size === 120 &&
          cases.choice === 480 &&
          cases.positions.every((n) => n > 0),
        cases.fail,
      );
      const exams = await p.evaluate((expected) => {
        let failed = [],
          cases = 0;
        data = fresh();
        go(2);
        for (let [mode, n] of [
          ['quick', 20],
          ['full', 40],
        ]) {
          for (let correct = 0; correct <= n; correct++) {
            begin(mode);
            const r = data.run;
            for (let j = 0; j < n; j++) {
              let q = bank[r.ids[j]];
              r.ans[j] =
                j < correct
                  ? q.options.indexOf(expected[q.id])
                  : j % 2
                    ? null
                    : q.options.findIndex((t) => t !== expected[q.id]);
            }
            end();
            const results = document.querySelector('.bigscore').textContent.trim(),
              passed = document.querySelector('.result p').textContent.includes('atteint');
            if (
              results !== correct + ' / ' + n ||
              passed !== correct >= (n === 40 ? 32 : 16) ||
              document.querySelectorAll('details.ok').length !== correct ||
              [...document.querySelectorAll('.breakdown .between b')].reduce(
                (s, b) => s + parseInt(b.textContent),
                0,
              ) !== correct
            )
              failed.push(results);
            cases++;
          }
        }
        return {
          failed,
          cases,
          history: data.history.length,
          exams: data.exams,
          xp: xp(),
          stored: sanitize(JSON.parse(localStorage.getItem(DBKEY))).history.length,
        };
      }, expected);
      stats[name].scores = exams;
      t('62 notes et seuils /20 et /40', !exams.failed.length && exams.cases === 62, exams);
      t(
        '50 résultats et 62 essais, points conservés',
        exams.history === 50 && exams.stored === 50 && exams.exams === 62 && exams.xp === 5150,
      );
      const issues = await ev(`(()=>{
   data=fresh();go(1)
   let problems=[]
   const expect=(v,s)=>{if(!v)problems.push(s)}
   for(let i=0;i<12;i++)record(i,1)
   expect(makeRun('errors').ids.length===10,'10 erreurs')
   for(let i=0;i<11;i++)record(i,0)
   expect(mistakes().join()==='11'&&sample(-1,5)[0]===11,'priorité erreur')
   data.answers[5].time-=2*DAY;expect(sample(-1,5)[1]===5,'révision espacée')
   record(11,0);expect(!makeRun('errors'),'épuisement')
   for(let i=0;i<5;i++){const r=makeRun('theme',i);expect(r.ids.length===10&&r.ids.every(k=>bank[k].chapter===i),'thème '+i)}
   data=fresh();data.days[dayKey(-2)]=4;data.days[dayKey(-1)]=1;expect(series()===2,'avant réponse du jour')
   data.days[dayKey()]=1;expect(series()===3,'après réponse')
   delete data.days[dayKey(-1)];expect(series()===1,'rupture')
   data=fresh()
   for(let i=0;i<2;i++){const r=data.run=makeRun('lesson',0);r.ids.forEach((id,j)=>{r.ans[j]=i;record(id,i)});finish(r)}
   expect(xp()===40&&data.best[0]===6,'bonus non doublé et meilleur score')
   data=fresh();save();go(0)
   return problems
  })()`);
      t('Révisions, répétitions, séries, bonus', !issues.length, issues);
      if (engine === chromium) {
        stats.draw = await ev(`(()=>{
     const groups={s:3,l:2,va:6,v:3,i:2,e:1,r:2,d:3,dr:6,h:3,g:3,p:2,a:1,m:1,w:1,f:1}
     let failed=0,total=0,overlap=0,last=[],max=0,stems=0,scenes=0,seen=new Set(),seenQ=new Set()
     let seed=5467;const orig=Math.random;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
     try{for(let i=0;i<10000;i++)for(let full of [false,true]){
       let ids=draw(full),qs=ids.map(id=>bank[id]),types={},topics=[0,0,0,0,0]
       for(let q of qs){types[q.type]=(types[q.type]||0)+1;topics[q.chapter]++;(full?seen:seenQ).add(q.id)}
       if(ids.length!==(full?40:20)||new Set(ids).size!==ids.length||topics.some(x=>x===0)||types.va!==(full?6:3)||types.dr!==(full?6:3)||full&&(topics.join()!=='11,6,11,8,4'||Object.entries(groups).some(([k,v])=>types[k]!==v)))failed++
       if(full){
        const n=ids.filter(id=>last.includes(id)).length;overlap+=n;max=Math.max(n,max);last=ids
        if(ids.some(id=>id===3||id===4||id===5))stems++
        scenes+=ids.filter(id=>[3,4,5].includes(id)).length
       }
       total++
     }}finally{Math.random=orig}
     return {total,failed,averageRepeat:overlap/9999,max,initialThreeInFull:stems,initialThreeAvg:scenes/10000,seen:seen.size,seenQ:seenQ.size}
    })()`);
        t(
          '20 000 tirages, grille externe et sans doublon',
          !stats.draw.failed && stats.draw.seen === 120 && stats.draw.seenQ === 120,
          stats.draw,
        );
        await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        for (let [page, expr] of Object.entries({
          accueil: 'go(0)',
          leçon: 'handle("lesson:1")',
          question: 'handle("practice:1")',
          correction: 'handle("pick:1");handle("check")',
          réviser: 'handle("quit");go(1)',
          examens: 'go(2)',
          progression: 'go(3)',
          réglages: 'settings()',
        })) {
          await ev(expr);
          const vs = await p.evaluate(async () => {
            let v = (
              await axe.run(document, {
                runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
              })
            ).violations;
            return v.map((v) => ({
              id: v.id,
              severity: v.impact,
              n: v.nodes.length,
              first: v.nodes[0].target.join(' '),
              reason: v.nodes[0].failureSummary.slice(0, 230),
            }));
          });
          scans.push({ page, violations: vs });
        }
        t(
          '8 écrans sans violation WCAG A/AA détectée',
          scans.every((x) => !x.violations.length),
          scans.filter((x) => x.violations.length).map((x) => x.page),
        );
        await ev('hide();data=fresh();save();go(0)');
        const layouts = [];
        for (let [w, h] of [
          [320, 568],
          [360, 740],
          [390, 844],
          [412, 915],
          [568, 320],
          [768, 1024],
          [870, 700],
          [1024, 768],
          [1440, 900],
        ]) {
          await p.setViewportSize({ width: w, height: h });
          let l = await ev(`(()=>{
      let bad=[],cases=0
      function check(s){cases++;if(document.documentElement.scrollWidth>innerWidth+1)bad.push(s)}
      for(let i=0;i<5;i++){handle('chapter:'+i);check('home'+i)}
      for(let i of [1,2,3]){go(i);check('tab'+i)}
      for(let i=0;i<20;i++){handle('lesson:'+i);check('lesson'+i)}
      const r=data.run=makeRun('full')
      for(let q of bank){
       r.ids[0]=q.id;r.ans[0]=null;r.checked=false;render();check('q'+q.id)
       r.ans[0]=1;r.checked=true;render();check('why'+q.id)
      }
      data=fresh();save();go(0)
      return {cases,bad}
     })()`);
          layouts.push({ w, h, ...l });
        }
        stats.layout = layouts;
        t(
          '9 formats sans défilement horizontal',
          layouts.every((l) => !l.bad.length),
          layouts.map((l) => [l.w, l.bad.length]),
        );
      }
      await ctx.close();
      console.log(name, 'OK', s);
    }
  } finally {
    await browser.close();
  }
}
(async () => {
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  for (let engine of [chromium, webkit, firefox])
    try {
      await main(engine);
    } catch (e) {
      test('Exécution ' + engine.name(), false, String(e));
      console.log(String(e.stack).slice(0, 950));
    }
  test('Aucune erreur JS non gérée', !errors.length, errors.slice(0, 3));
  test('Aucune requête sortante', !external.length, external.slice(0, 3));
  const passed = results.filter((r) => r.ok).length;
  fs.writeFileSync(
    out,
    JSON.stringify({ passed, total: results.length, results, stats, scans, errors, external }, null, 2),
  );
  console.log(passed + '/' + results.length, stats.draw);
  if (passed < results.length) process.exitCode = 1;
})().finally(() => server.close());
