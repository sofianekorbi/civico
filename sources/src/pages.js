function chapters(sel = -1) {
  return sections.map((s, c) => chapter(c, count(c), 4, sel)).join('');
}
function progressLink() {
  const pct = Math.round((Object.keys(data.best).length / 20) * 100);
  return (
    '<button class="card between" ' +
    act('tab3') +
    '>' +
    tile('stats', 1) +
    '<span class="grow"><b>Ma progression</b><p class="small">' +
    pct +
    ' % du parcours terminé</p></span>' +
    icon('ChevronRight') +
    '</button>'
  );
}
function homePage() {
  const c = data.chapter,
    n = nextLesson(c),
    next = nextOpen(c);
  const target = n ?? next;
  const g = goal(data.days[dayKey()] || 0, data.goal);
  const current = lessons.filter((l) => l.chapter === c);
  const cta =
    n !== undefined
      ? count(c)
        ? 'Continuer'
        : 'Commencer'
      : next !== undefined
        ? 'Chapitre ' + (lessons[next].chapter + 1)
        : 'Réviser';
  return (
    '<div class="grid"><div class="stack">' +
    hero(c, target !== undefined ? 'lesson:' + target : 'tab1', cta) +
    '<div class="mobile">' +
    g +
    '</div>' +
    '<div class="section-title between"><h2>Mes leçons</h2><button class="link" ' +
    act('chapters') +
    '>' +
    icon('Layers3', 17) +
    'Chapitres' +
    icon('ChevronDown', 15) +
    '</button></div><div class="stack lessons">' +
    current
      .map((l, j) =>
        lesson(
          l.id,
          l.title,
          l.mark,
          j,
          l.id === n,
          complete(l.id),
          complete(l.id) ? 'Terminée · ' + data.best[l.id] + ' / 6' : 'Leçon ' + (j + 1) + ' · 5 min',
        ),
      )
      .join('') +
    '</div>' +
    '<button class="link center" ' +
    act('chapter:' + ((c + 1) % 5)) +
    '>' +
    (c === 4 ? 'Premier chapitre' : 'Chapitre suivant') +
    icon('ArrowRight', 16) +
    '</button></div><aside class="desk"><div class="stack">' +
    g +
    '<div class="card"><h3>Mes chapitres</h3>' +
    chapters(c) +
    '</div>' +
    progressLink() +
    '</div></aside></div>'
  );
}
function reviewPage() {
  const errors = mistakes().length;
  return (
    title('Réviser', 'Choisis ce que tu veux retravailler.') +
    '<div class="grid"><div class="stack"><section class="card option tint">' +
    rooster(true) +
    tile('rev', 2) +
    '<h2>Révision rapide</h2><p>5 questions · Sélection personnalisée</p>' +
    button('mix', 'C’est parti ' + icon('Play', 15), 'primary wide') +
    '</section><div class="card stack"><div class="row">' +
    tile('heart', 4) +
    '<div class="grow"><h2>Mes erreurs</h2><p class="small">' +
    (errors ? numText(errors, 'question') + ' à reprendre' : 'Aucune erreur en attente') +
    '</p></div></div>' +
    (errors
      ? button(
          'errors',
          'Revoir ' + Math.min(errors, 10) + ' question' + (errors > 1 ? 's' : ''),
          'wide light',
        )
      : '<p>Si tu te trompes, la question reste ici jusqu’à ta prochaine bonne réponse.</p>') +
    '</div></div><aside class="card"><h3>Réviser par chapitre</h3><p class="small">10 questions par série</p><div class="spacer"></div>' +
    sections
      .map(
        (s, c) =>
          '<button class="chapter" ' +
          act('train:' + c) +
          '>' +
          tile(badges[c], c) +
          '<span class="grow"><b>' +
          s +
          '</b><small>' +
          numText(total(c).seen, 'question') +
          ' sur 24 déjà vue' +
          (total(c).seen > 1 ? 's' : '') +
          '</small></span>' +
          icon('ChevronRight', 17) +
          '</button>',
      )
      .join('') +
    '</aside></div>'
  );
}
function historyList(limit = 5) {
  return data.history.length
    ? '<div class="card history"><div class="between"><h3>Mes résultats</h3>' +
        (data.history.length > limit
          ? '<button class="link" ' + act('history') + '>Tout voir</button>'
          : '') +
        '</div>' +
        data.history
          .slice(0, limit)
          .map(
            (r, i) =>
              '<button class="row hist" ' +
              act('old:' + i) +
              '><span class="grow"><b>' +
              labels[r.mode] +
              '</b><small>' +
              dateLabel(r.end) +
              '</small></span><strong class="' +
              (score(r) >= 0.8 * r.ids.length ? 'good' : '') +
              '">' +
              score(r) +
              ' / ' +
              r.ids.length +
              '</strong>' +
              icon('ChevronRight', 17) +
              '</button>',
          )
          .join('') +
        '</div>'
    : '<div class="card stack compact"><h3>Mes résultats</h3><p>Ton premier résultat apparaîtra ici avec le corrigé.</p></div>';
}
function examsPage() {
  return (
    title('Examens', 'Entraîne-toi sur les cinq chapitres.') +
    '<div class="grid"><div class="stack">' +
    option(false) +
    option(true) +
    '</div><aside class="stack">' +
    historyList() +
    '<div class="card stack compact"><h3>Le format de l’épreuve</h3><p>Pour la naturalisation, vise au moins 32 bonnes réponses sur 40 en 45 minutes.</p><p class="small">Ces exercices originaux couvrent une partie du programme. Les mises en situation officielles restent confidentielles. Complète tes révisions avec la liste du ministère.</p><button class="link" ' +
    act('sources') +
    '>Consulter les sources ' +
    icon('ArrowRight', 16) +
    '</button></div></aside></div>'
  );
}
function week() {
  return (
    '<div class="card stack"><h3>Mes 7 derniers jours</h3><div class="week">' +
    Array.from({ length: 7 }, (_, i) => {
      let d = new Date();
      d.setDate(d.getDate() + i - 6);
      const n = data.days[dayKey(i - 6)] || 0;
      return (
        '<div aria-label="' +
        dateLabel(+d) +
        ' · ' +
        numText(n, 'question') +
        '"><span>' +
        d.toLocaleDateString('fr-FR', { weekday: 'narrow' }) +
        '</span><div class="column"><div style="height:' +
        Math.min(100, (n / data.goal) * 100) +
        '%"></div></div><b>' +
        n +
        '</b></div>'
      );
    }).join('') +
    '</div><small>Questions traitées chaque jour · Objectif de ' +
    data.goal +
    '</small></div>'
  );
}
function progressPage() {
  const n = Object.keys(data.best).length,
    t = total();
  return (
    title('Mes progrès') +
    '<div class="grid"><div class="stack">' +
    metrics(series(), xp(), data.exams) +
    summary(n, 20) +
    '<div class="card"><h3>Par chapitre</h3>' +
    chapters() +
    '</div></div><aside class="stack">' +
    week() +
    '<div class="card stack compact"><div class="between"><h3>Bonnes réponses</h3><strong class="blue">' +
    rate(t.ok, t.n) +
    '</strong></div><p class="small">' +
    (t.n
      ? t.ok + ' sur ' + t.n + ' · Répétitions incluses'
      : 'Réponds à une première question pour voir ton score.') +
    '</p>' +
    sections
      .map((s, i) => {
        let x = total(i);
        return (
          '<button class="stack compact accuracy" ' +
          act('train:' + i) +
          '><span class="between"><b>' +
          s +
          '</b><small>' +
          rate(x.ok, x.n) +
          '</small></span>' +
          track(x.ok, x.n || 1, colors[i]) +
          '</button>'
        );
      })
      .join('') +
    '<p class="small">Touche un thème pour le retravailler.</p></div>' +
    historyList(3) +
    '</aside></div>'
  );
}
function lessonPage(l) {
  const c = l.chapter;
  return (
    '<div class="reader stack"><div class="between">' +
    round('back', 'ArrowLeft', 'Retour au parcours') +
    '<span class="tag">Chapitre ' +
    (c + 1) +
    ' · Leçon ' +
    (1 + (l.id % 4)) +
    '</span><span class="small">5 min</span></div><div class="card reading stack"><div class="row">' +
    tile(l.mark, c) +
    '<h1>' +
    l.title +
    '</h1></div>' +
    l.parts
      .map(
        ([head, body], j) =>
          '<article><h3><span>' + (j + 1) + '</span>' + head + '</h3><p>' + body + '</p></article>',
      )
      .join('') +
    '<div class="row small">' +
    icon('BookOpen', 17) +
    'Livret du citoyen 2026 · p. ' +
    l.pages +
    '</div></div>' +
    button('practice:' + l.id, 'Quiz de 6 questions ' + icon('Play', 15), 'primary wide') +
    '</div>'
  );
}
function answerExplanation(q, ans) {
  const ok = ans === 0;
  return (
    '<div class="feedback ' +
    (ok ? 'correct' : 'wrong') +
    '" role="status"><h3 class="row">' +
    icon(ok ? 'CircleCheck' : 'CircleX') +
    (ok ? 'Bonne réponse !' : ans === null ? 'Sans réponse' : 'À retenir') +
    '</h3>' +
    (ok ? '' : '<b>' + q.options[0] + '</b>') +
    '<p>' +
    q.why +
    '</p><small>Livret du citoyen · p. ' +
    q.pages +
    '</small>' +
    (q.extra
      ? '<a class="small" href="' +
        q.extra[1] +
        '" target="_blank" rel="noopener noreferrer">' +
        q.extra[0] +
        ' ↗</a>'
      : '') +
    '</div>'
  );
}
function questionPage(r) {
  const i = r.at,
    q = bank[r.ids[i]],
    ans = r.ans[i],
    test = isTest(r.mode),
    last = r.ids.length === i + 1,
    timed = r.mode === 'full',
    done = r.checked;
  const text = r.mode === 'lesson' ? lessons[r.ref].title : labels[r.mode];
  return (
    '<div class="reader stack quiz"><div class="row">' +
    round('exit', 'X', 'Quitter la séance') +
    '<strong class="grow">' +
    text +
    '</strong>' +
    (timed
      ? '<span class="row timer">' +
        icon('Clock3', 17) +
        '<span id="timer">' +
        clock(remaining(r)) +
        '</span></span>'
      : '') +
    '</div><div class="stack compact"><div class="between"><small>Question ' +
    (i + 1) +
    ' sur ' +
    r.ids.length +
    '</small>' +
    (test
      ? '<button class="link" ' + act('jump') + '>' + icon('ListChecks', 18) + 'Aperçu</button>'
      : '<small>' + numText(score(r), 'point') + '</small>') +
    '</div>' +
    track(r.ans.filter((a) => a !== null).length, r.ids.length) +
    '</div><div><div class="tag">' +
    (q.type === 'va' || q.type === 'dr' ? 'Mise en situation' : 'Connaissances') +
    '</div><h1 class="question">' +
    q.text +
    '</h1></div><div class="choices" role="group" aria-label="Choix de réponse">' +
    r.orders[i]
      .map((a, j) => {
        let chosen = ans === a,
          kind = done ? (a === 0 ? 'correct' : chosen ? 'wrong' : '') : chosen ? 'selected' : '',
          badge = done && a === 0 ? 'Check' : done && chosen ? 'X' : '';
        return (
          '<button class="card choice ' +
          kind +
          '" ' +
          act('pick:' + a) +
          ' aria-pressed="' +
          chosen +
          '" ' +
          (done ? 'disabled' : '') +
          '><span class="key">' +
          String.fromCharCode(65 + j) +
          '</span><span class="grow">' +
          q.options[a] +
          '</span>' +
          (badge ? icon(badge) : chosen ? icon('CircleCheck') : '') +
          '</button>'
        );
      })
      .join('') +
    '</div>' +
    (done ? answerExplanation(q, ans) : '') +
    '<div class="row actions">' +
    (test && i ? round('prev', 'ChevronLeft', 'Question précédente') : '') +
    button(
      test ? (last ? 'submit' : 'next') : done ? 'next' : 'check',
      test ? (last ? 'Terminer' : 'Suivant') : done ? (last ? 'Voir mon résultat' : 'Continuer') : 'Vérifier',
      'primary grow',
      ans === null && !test ? 'disabled' : '',
    ) +
    '</div>' +
    (test && ans === null && !last
      ? '<div class="small center">Tu peux revenir sur tes réponses avant de terminer.</div>'
      : '') +
    '</div>'
  );
}
function resultPage(r, old = false) {
  const n = r.ids.length,
    s = score(r),
    test = isTest(r.mode),
    great = s / n >= 0.8,
    lessonMode = r.mode === 'lesson',
    next = lessonMode ? nextOpen(Math.floor(r.ref / 4)) : undefined;
  const text = old
    ? labels[r.mode]
    : r.timedOut
      ? 'Temps écoulé'
      : lessonMode
        ? 'Leçon terminée !'
        : great
          ? 'Bravo !'
          : 'Série terminée';
  const errors = r.ids.filter((id, i) => r.ans[i] !== 0);
  const breakdown = test
    ? '<div class="card breakdown"><h3>Résultat par chapitre</h3>' +
      sections
        .map((name, c) => {
          let scores = r.ans.filter((a, i) => bank[r.ids[i]].chapter === c);
          let right = scores.filter((a) => a === 0).length;
          return (
            '<div class="between"><span class="grow">' +
            name +
            '</span><b class="' +
            (right === scores.length ? 'good' : '') +
            '">' +
            right +
            ' / ' +
            scores.length +
            '</b></div>'
          );
        })
        .join('') +
      '</div>'
    : '';
  return (
    '<div class="reader stack"><div class="between">' +
    round('back', 'ArrowLeft', 'Retour') +
    '<span class="small">' +
    (old ? dateLabel(r.end) : labels[r.mode]) +
    '</span></div><div class="card center result stack compact">' +
    (great ? pic('cup') : rooster(true)) +
    '<h1>' +
    text +
    '</h1><div class="bigscore">' +
    s +
    ' <span>/ ' +
    n +
    '</span></div><p>' +
    (test
      ? (great ? 'Objectif atteint' : 'Objectif à atteindre') + ' · ' + 0.8 * n + ' / ' + n
      : great
        ? 'Très beau travail !'
        : 'Revois les points qui t’ont échappé.') +
    '</p>' +
    (test
      ? '<p class="small">Ce score concerne cet entraînement. Il ne prédit pas le résultat de l’épreuve officielle.</p><button class="link" style="margin:auto" ' +
        act('sources') +
        '>Voir la liste officielle</button>'
      : '') +
    (old ? '' : '<div class="row reward">' + pic('star') + '+' + (s * 5 + (r.bonus || 0)) + ' XP</div>') +
    (r.timedOut ? '<p class="small">Le temps est écoulé. Chaque question sans réponse vaut zéro.</p>' : '') +
    '</div>' +
    (errors.length
      ? button('retry', 'Reprendre ' + numText(errors.length, 'question'), 'primary wide')
      : '') +
    (next !== undefined
      ? button(
          'lesson:' + next,
          'Leçon suivante ' + icon('ArrowRight', 17),
          errors.length ? 'light wide' : 'primary wide',
        )
      : button(
          'back',
          test ? (tab === 3 ? 'Retour aux progrès' : 'Retour aux examens') : 'Terminer',
          errors.length ? 'light wide' : 'primary wide',
        )) +
    breakdown +
    '<div class="between wrap"><h2>Corrigé</h2>' +
    (errors.length && s
      ? '<button class="link" ' +
        act('filter') +
        '>' +
        (onlyErrors ? 'Tout afficher' : 'Erreurs seulement') +
        '</button>'
      : '') +
    '</div>' +
    r.ids
      .map((id, i) => {
        const q = bank[id],
          a = r.ans[i],
          ok = a === 0;
        if (ok && onlyErrors) return '';
        return (
          '<details class="card solution ' +
          (ok ? 'ok' : '') +
          '"><summary>' +
          icon(ok ? 'CircleCheck' : 'CircleX', 21) +
          '<span class="grow">' +
          (i + 1) +
          '. ' +
          q.text +
          '</span>' +
          icon('ChevronDown', 16) +
          '</summary><p>Ta réponse · ' +
          (a === null ? 'Sans réponse' : q.options[a]) +
          '</p>' +
          answerExplanation(q, a) +
          '</details>'
        );
      })
      .join('') +
    '</div>'
  );
}
