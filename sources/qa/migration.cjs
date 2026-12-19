const { chromium, webkit, firefox } = require('playwright');
const path = require('node:path'),
  fs = require('node:fs'),
  { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict');
const next = path.resolve(process.argv[2] || '..'),
  prev = path.resolve(process.argv[3]),
  rows = [];
const url = (d) => pathToFileURL(path.join(d, 'Civico.html')).href;
const keys = fs
  .readFileSync(path.join(__dirname, 'verites.txt'), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((s) => s.split('|')[1]);
async function suite(engine) {
  let b = await engine.launch(
    engine === firefox && process.env.FIREFOX_EXECUTABLE
      ? { executablePath: process.env.FIREFOX_EXECUTABLE }
      : {},
  );
  try {
    let c = await b.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: 'reduce',
      timezoneId: 'Europe/Paris',
      locale: 'fr-FR',
    });
    let p = await c.newPage();
    p.setDefaultTimeout(4000);
    const act = (a) =>
        p
          .locator('[data-act="' + a + '"]:visible')
          .first()
          .click(),
      ev = (e) => p.evaluate(e);
    await p.goto(url(prev));
    const before = await ev(`(()=>{
 data=fresh();data.goal=20;data.chapter=3
 for(let i=0;i<20;i++){
  const r=data.run=makeRun('lesson',i)
  r.ans=r.ids.map((id,j)=>{const a=j%3===0?1:0;record(id,a);return a})
  finish(r)
 }
 let r=data.run=makeRun('full');r.ans=r.ids.map((id,j)=>j<31?0:null);finish(r)
 begin('quick');handle('pick:1');handle('next');handle('pick:2')
 return {data,bank:bank.map(q=>q.options)}
 })()`);
    await p.goto(url(next));
    // Le format 1.0 omet ce champ temporaire à la relecture. Aucun point ne dépend de ce zéro.
    assert.equal(before.data.history[0].bonus,0);delete before.data.history[0].bonus;
    const reused = await ev('!!data.run');
    if (reused) assert.deepEqual(await ev('data'), before.data);
    await c.close();
    c = await b.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: 'reduce',
      locale: 'fr-FR',
      timezoneId: 'Europe/Paris',
    });
    p = await c.newPage();
    p.setDefaultTimeout(4000);
    await p.goto(url(next));
    await act('settings');
    await p.locator('#import').setInputFiles({
      name: 'test-v1.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(before.data)),
    });
    await act('restore');
    assert.deepEqual(await ev('data'), before.data);
    assert.deepEqual(await ev('bank.map(q=>q.options)'), before.bank);
    await p.reload();
    assert.deepEqual(await ev('data'), before.data);
    await act('exit');
    await act('quit');
    await act('old:0');
    assert.equal(await p.locator('details.ok').count(), 31);
    assert.equal(await p.locator('details:not(.ok)').count(), 9);
    await act('back');
    await act('full');
    await act('start:full');
    const questions = await ev('bank.map(q=>q.text)');
    let seen = new Set();
    for (let i = 0; i < 40; i++) {
      const j = questions.indexOf(await p.locator('h1.question').textContent());
      seen.add(j);
      const choices = await p.locator('.choice .grow').allTextContents(),
        pos = choices.indexOf(keys[j]);
      assert(pos !== -1);
      const pick = i < 32 ? pos : (pos + 1) % 4;
      if (i % 3 === 0) await p.keyboard.press('abcd'[pick]);
      else if (i % 3 === 1) await p.locator('button.choice').nth(pick).tap();
      else await p.keyboard.press(String(pick + 1));
      assert.equal(await p.locator('button.choice[aria-pressed=true] .grow').textContent(), choices[pick]);
      assert.equal(await p.locator('.feedback,.choice.correct,.choice.wrong').count(), 0);
      if (i === 15) {
        await p.reload();
        assert.equal(await p.locator('button.choice[aria-pressed=true] .grow').textContent(), choices[pick]);
      }
      await act(i === 39 ? 'submit' : 'next');
    }
    await act('confirm');
    assert.equal(seen.size, 40);
    assert.equal((await p.locator('.bigscore').textContent()).trim(), '32 / 40');
    assert.equal(await p.locator('details.ok').count(), 32);
    assert.equal(await p.locator('details:not(.ok)').count(), 8);
    await act('sources');
    assert((await p.locator('dialog a[href*="questions-de-connaissance"]').count()) >= 1);
    await act('close');
    await act('back');
    await act('tab3');
    assert.equal(await p.locator('.mastery').count(), 1);
    await p.locator('.summary').scrollIntoViewIfNeeded();
    rows.push({
      engine: engine.name(),
      oldState: true,
      sharedFileStorage: reused,
      optionsPreserved: 120,
      steps: 40,
      result: 32,
      incorrect: 8,
    });
    console.log(engine.name(), 'OK');
  } finally {
    await b.close();
  }
}
(async () => {
  for (let engine of [chromium, webkit, firefox]) await suite(engine);
  fs.writeFileSync(path.resolve(process.argv[4] || 'migration.json'), JSON.stringify(rows, null, 2));
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
