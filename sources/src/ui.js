const sections = [
  'Les valeurs de la République',
  'Institutions et politique',
  'Droits et devoirs',
  'Histoire, géographie et culture',
  'La vie en France',
];
const colors = ['#3977ff', '#09b292', '#9760ed', '#ff9944', '#ef5576'],
  tints = ['#e3efff', '#dcf9f2', '#f1e9ff', '#fff1d9', '#ffe7ee'],
  badges = ['flag', 'hall', 'scale', 'globe', 'home'];
const act = (a) => 'data-act="' + a + '"',
  button = (a, txt, cls = 'primary', attrs = '') =>
    '<button ' + act(a) + ' class="btn ts-button ' + cls + '" ' + attrs + '>' + txt + '</button>';
const round = (a, ic, title) =>
  '<button ' +
  act(a) +
  ' class="round" title="' +
  title +
  '" aria-label="' +
  title +
  '">' +
  icon(ic, 21) +
  '</button>';
function header(tab, streak, xp) {
  return (
    '<header class="top"><div class="bar between"><button class="logo" ' +
    act('tab0') +
    '>' +
    pic('flag') +
    'Civico</button><nav class="nav" aria-label="Navigation principale">' +
    ['Apprendre', 'Réviser', 'Examens', 'Progrès']
      .map(
        (item, i) =>
          '<button ' +
          act('tab' + i) +
          ' class="navitem" ' +
          (tab === i ? 'aria-current="page"' : '') +
          '>' +
          pic(['book', 'rev', 'exam', 'stats'][i]) +
          item +
          '</button>',
      )
      .join('') +
    '</nav><div class="nums row"><button ' +
    act('streak') +
    ' class="num fire" aria-label="Série de ' +
    streak +
    ' jours">' +
    pic('fire') +
    streak +
    '</button><button ' +
    act('xp') +
    ' class="num star">' +
    pic('star') +
    (xp >= 10000
      ? new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 }).format(xp)
      : xp) +
    ' XP</button>' +
    round('settings', 'Settings', 'Réglages') +
    '</div></div></header>'
  );
}
function track(v, m, c) {
  return (
    '<div class="track" aria-hidden="true"><div style="width:' +
    Math.min((v / m) * 100, 100) +
    '%;--track:' +
    (c || '#3475ff') +
    '"></div></div>'
  );
}
function tile(mark, i) {
  return '<span class="artbox" style="--tint:' + tints[i] + '">' + pic(mark) + '</span>';
}
function goal(n, m) {
  return (
    '<button ' +
    act('goal') +
    ' class="card goal row">' +
    pic('goal') +
    '<span class="grow"><span class="between"><b>Objectif du jour</b><span class="small">' +
    n +
    ' / ' +
    m +
    ' questions</span></span>' +
    track(n, m, n >= m ? '#00b88a' : '') +
    '</span></button>'
  );
}
function hero(c, a, cta) {
  return (
    '<section class="hero">' +
    scenery() +
    rooster() +
    '<div class="hero-left"><div class="tag">Chapitre ' +
    (c + 1) +
    ' sur 5</div><h1>' +
    sections[c] +
    '</h1>' +
    button(a, cta + icon('Play', 16)) +
    '</div></section>'
  );
}
function lesson(id, title, mark, i, current, done, desc) {
  return (
    '<button ' +
    act('lesson:' + id) +
    ' class="lesson card ' +
    (done ? 'done' : current ? 'current' : '') +
    '">' +
    tile(mark, [0, 4, 2, 3, 1][i % 5]) +
    '<span class="grow"><b>' +
    title +
    '</b><small>' +
    desc +
    '</small></span><span class="circle">' +
    icon(done ? 'Check' : current ? 'Play' : 'ChevronRight', current && !done ? 16 : 20) +
    '</span></button>'
  );
}
function chapter(c, n, m, sel = -1) {
  return (
    '<button class="chapter ' +
    (c === sel ? 'activeChap' : '') +
    '" ' +
    act('chapter:' + c) +
    '>' +
    tile(badges[c], c) +
    '<span class="grow"><b>' +
    sections[c] +
    '</b>' +
    track(n, m, colors[c]) +
    '</span><small>' +
    n +
    ' / ' +
    m +
    '</small></button>'
  );
}
function title(txt, sub) {
  return '<div class="titlearea"><h1>' + txt + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>';
}
function option(full) {
  return (
    '<section class="card option ' +
    (full ? 'tint' : '') +
    '">' +
    tile(full ? 'exam' : 'bolt', full ? 0 : 3) +
    (full ? rooster(true) : '') +
    '<h2>' +
    (full ? 'Examen blanc' : 'Quiz express') +
    '</h2><p>' +
    (full ? '40 questions · 45 min' : '20 questions · Sans chrono') +
    '</p>' +
    button(
      full ? 'full' : 'quick',
      full ? 'Lancer l’examen' : 'Faire le quiz',
      full ? 'primary wide' : 'light wide',
    ) +
    '</section>'
  );
}
function metrics(streak, xp, total) {
  return (
    '<div class="card metrics">' +
    [streak, xp, total]
      .map(
        (n, i) =>
          '<div class="metric">' +
          pic(['fire', 'star', 'cup'][i]) +
          '<div class="number">' +
          n +
          '</div><small>' +
          [streak > 1 ? 'Jours de suite' : 'Jour de suite', 'XP gagnés', total > 1 ? 'Examens' : 'Examen'][
            i
          ] +
          '</small></div>',
      )
      .join('') +
    '</div>'
  );
}
function summary(n, m) {
  let pct = Math.round((n / m) * 100);
  return (
    '<div class="card row summary"><div class="ring" style="--p:' +
    pct +
    '%"><b>' +
    pct +
    ' %</b></div><div><h2>Mon parcours</h2><p>' +
    n +
    ' leçon' +
    (n <= 1 ? '' : 's') +
    ' sur ' +
    m +
    ' terminée' +
    (n <= 1 ? '' : 's') +
    '</p><p class="mastery small">Taux de réussite · ' +
    rate(total().ok, total().n) +
    '</p></div></div>'
  );
}
