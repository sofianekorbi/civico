const DBKEY = 'civico-local-v1',
  DAY = 86400000;
const quotas = {
  s: 3,
  l: 2,
  va: 6,
  v: 3,
  i: 2,
  e: 1,
  r: 2,
  d: 3,
  dr: 6,
  h: 3,
  g: 3,
  p: 2,
  a: 1,
  m: 1,
  w: 1,
  f: 1,
};
const tabFor = { lesson: 0, mix: 1, errors: 1, theme: 1, quick: 2, full: 2 };
const labels = {
  lesson: 'Leçon',
  mix: 'Révision rapide',
  errors: 'Mes erreurs',
  theme: 'Révision ciblée',
  quick: 'Quiz express',
  full: 'Examen blanc',
};
const isTest = (m) => m === 'quick' || m === 'full';
function shuffled(items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function draw(full) {
  let q = quotas;
  if (!full) {
    const more = Math.random() < 0.5,
      life = shuffled(['a', 'm', 'w', 'f']),
      extra = Math.random() < 0.5;
    q = {
      s: more ? 2 : 1,
      l: 1,
      va: 3,
      v: extra ? 1 : 2,
      i: 1,
      e: extra ? 1 : 0,
      r: 1,
      d: more ? 1 : 2,
      dr: 3,
      h: extra ? 2 : 1,
      g: extra ? 1 : 2,
      p: 1,
      [life[0]]: 1,
      [life[1]]: 1,
    };
  }
  return shuffled(
    Object.entries(q).flatMap(([k, n]) =>
      shuffled(bank.filter((b) => b.type === k))
        .slice(0, n)
        .map((b) => b.id),
    ),
  );
}
const idx = (n, m) => Number.isInteger(n) && n >= 0 && n < m;
const integer = (n) => Number.isSafeInteger(n) && n >= 0;
const isDate = (n) => integer(n) && n < 8640000000000000;
function check(ok) {
  if (!ok) throw Error('Sauvegarde incorrecte');
}
function cleanResult(r, running) {
  check(r && Object.hasOwn(tabFor, r.mode) && idx(r.ref, 20) && isDate(r.start));
  check(
    Array.isArray(r.ids) &&
      r.ids.length > 0 &&
      r.ids.length <= 120 &&
      new Set(r.ids).size === r.ids.length &&
      r.ids.every((id) => idx(id, bank.length)),
  );
  check(Array.isArray(r.ans) && r.ans.length === r.ids.length && r.ans.every((a) => idx(a, 4) || a === null));
  const { mode, ref, start, ids, ans } = r;
  check(typeof mode === 'string' && start <= Date.now() + 300000);
  const size = { lesson: 6, quick: 20, full: 40, mix: 5, theme: 10 };
  if (size[mode]) check(ids.length === size[mode]);
  if (mode === 'theme') check(ref < 5 && ids.every((id) => bank[id].chapter === ref));
  if (mode === 'lesson') check(ids.every((id) => bank[id].lesson === ref));
  if (running) {
    if (isTest(mode)) check(!r.checked);
    else
      check(ans.every((a, j) => (j < r.at ? a !== null : j > r.at ? a === null : !r.checked || a !== null)));
  }
  if (!running) {
    check(isTest(mode) && isDate(r.end) && r.end >= start && r.end <= Date.now() + 300000);
    return { mode, ref, ids, ans, start, end: r.end, timedOut: !!r.timedOut };
  }
  check(
    idx(r.at, ids.length) &&
      Array.isArray(r.orders) &&
      r.orders.length === ids.length &&
      r.orders.every(
        (arr) =>
          Array.isArray(arr) && arr.length === 4 && new Set(arr).size === 4 && arr.every((a) => idx(a, 4)),
      ),
  );
  return { mode, ref, start, ids, ans, at: r.at, orders: r.orders, checked: !!r.checked };
}
function fresh() {
  return {
    version: 1,
    chapter: 0,
    goal: 10,
    days: {},
    answers: {},
    best: {},
    exams: 0,
    history: [],
    run: null,
  };
}
function sanitize(v) {
  check(v && v.version === 1 && idx(v.chapter, 5) && [5, 10, 15, 20, 30].includes(v.goal));
  for (const obj of [v.days, v.best, v.answers]) check(obj && typeof obj === 'object' && !Array.isArray(obj));
  check(v.exams === undefined || integer(v.exams));
  let d = fresh();
  d.goal = v.goal;
  d.chapter = v.chapter;
  for (let [key, n] of Object.entries(v.best)) {
    check(String(+key) === key && idx(+key, 20) && idx(n, 7));
    d.best[+key] = n;
  }
  for (let [day, n] of Object.entries(v.days)) {
    check(/^\d{4}-\d\d-\d\d$/.test(day) && integer(n));
    const parsed = Date.parse(day + 'T00:00:00Z');
    check(Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === day && n > 0);
    d.days[day] = n;
  }
  for (let [key, a] of Object.entries(v.answers)) {
    check(
      String(+key) === key &&
        idx(+key, bank.length) &&
        a &&
        integer(a.n) &&
        a.n > 0 &&
        a.row <= a.ok &&
        integer(a.ok) &&
        a.n >= a.ok &&
        isDate(a.time) &&
        integer(a.row),
    );
    d.answers[+key] = { n: a.n, ok: a.ok, time: a.time, row: a.row };
  }
  check(
    Array.isArray(v.history) &&
      v.history.length <= 50 &&
      (v.exams === undefined || v.exams >= v.history.length),
  );
  d.exams = integer(v.exams) ? Math.max(v.exams, v.history.length) : v.history.length;
  d.history = v.history.slice(0, 50).map((r) => cleanResult(r, false));
  if (v.run) d.run = cleanResult(v.run, true);
  return d;
}
let saveError = false,
  storageBlocked = false;
function loadData() {
  try {
    let s = localStorage.getItem(DBKEY);
    if (s) return sanitize(JSON.parse(s));
  } catch (e) {
    saveError = true;
    storageBlocked = true;
  }
  return fresh();
}
let data = loadData();
function save() {
  if (!storageBlocked)
    try {
      localStorage.setItem(DBKEY, JSON.stringify(data));
      saveError = false;
    } catch {
      saveError = true;
    }
  const n = document.getElementById('save-error');
  if (n) n.hidden = !saveError;
}
function dayKey(offset = 0, at = Date.now()) {
  let d = new Date(at);
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
function series() {
  let k = data.days[dayKey()] ? 0 : -1,
    n = 0;
  while (data.days[dayKey(k--)]) n++;
  return n;
}
function total(ch = -1) {
  const sum = { n: 0, ok: 0, seen: 0 };
  for (let [key, a] of Object.entries(data.answers)) {
    if (ch !== -1 && bank[key].chapter !== ch) continue;
    sum.n += a.n;
    sum.ok += a.ok;
    sum.seen++;
  }
  return sum;
}
const xp = () => total().ok * 5 + Object.keys(data.best).length * 10;
const mistakes = () => bank.filter((q) => data.answers[q.id]?.row === 0).map((q) => q.id);
const complete = (i) => Object.hasOwn(data.best, i);
const count = (c) => lessons.filter((l) => l.chapter === c && complete(l.id)).length;
function nextLesson(c) {
  return lessons.find((l) => l.chapter === c && !complete(l.id))?.id;
}
function nextOpen(c) {
  for (let j = 0; j < 5; j++) {
    const n = nextLesson((c + j) % 5);
    if (n !== undefined) return n;
  }
}
function record(id, ans, at = Date.now()) {
  let a = (data.answers[id] ??= { n: 0, ok: 0, row: 0, time: 0 });
  a.n++;
  a.time = at;
  a.ok += Number(ans === 0);
  a.row = ans === 0 ? a.row + 1 : 0;
  if (ans !== null) {
    let day = dayKey(0, at);
    data.days[day] = (data.days[day] || 0) + 1;
  }
}
function sample(c, n) {
  const rank = (q) => {
    const a = data.answers[q.id];
    if (!a) return 1;
    if (!a.row) return 0;
    return a.time + DAY * Math.min(30, 2 ** Math.min(5, a.row - 1)) <= Date.now() ? 0.5 : 2;
  };
  return shuffled(bank.filter((q) => c < 0 || q.chapter === c))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, n)
    .map((q) => q.id);
}
function makeRun(mode, ref = 0, ids) {
  if (!ids)
    switch (mode) {
      case 'lesson':
        ids = shuffled(lessons[ref].ids);
        break;
      case 'mix':
        ids = sample(-1, 5);
        break;
      case 'theme':
        ids = sample(ref, 10);
        break;
      case 'errors':
        ids = shuffled(mistakes()).slice(0, 10);
        break;
      default:
        ids = draw(mode === 'full');
    }
  if (!ids.length) return;
  return {
    mode,
    ref,
    ids,
    ans: ids.map(() => null),
    at: 0,
    checked: false,
    start: Date.now(),
    orders: ids.map(() => shuffled([0, 1, 2, 3])),
  };
}
const score = (r) => r.ans.filter((a) => a === 0).length;
const remaining = (r) => Math.max(0, Math.ceil((r.start + 2700000 - Date.now()) / 1000));
const clock = (n) => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
const dateLabel = (t) =>
  new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const numText = (n, txt) => n + ' ' + txt + (n > 1 ? 's' : '');
const rate = (a, b) => (b ? Math.round((a / b) * 100) + ' %' : '—');
function finish(r, timedOut = false) {
  if (!r || data.run !== r) return;
  const { ids, ans, mode, ref, start } = r;
  let bonus = 0;
  const endTime = timedOut && mode === 'full' ? start + 45 * 60 * 1000 : Math.max(start, Date.now());
  if (isTest(mode)) ids.forEach((id, i) => record(id, ans[i], endTime));
  if (mode === 'lesson') {
    if (!complete(ref)) bonus = 10;
    data.best[ref] = Math.max(data.best[ref] || 0, score(r));
    const next = nextOpen(Math.floor(ref / 4));
    if (next !== undefined) data.chapter = Math.floor(next / 4);
  }
  const result = { ids, ans, mode, ref, start, end: endTime, timedOut, bonus };
  if (isTest(mode)) {
    data.exams++;
    data.history.unshift(result);
    data.history = data.history.slice(0, 50);
  }
  data.run = null;
  save();
  return result;
}
