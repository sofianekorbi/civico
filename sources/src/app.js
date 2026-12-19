const root = document.getElementById('app'),
  modal = document.getElementById('dialog');
let tab = data.run ? tabFor[data.run.mode] : 0,
  lessonId = null,
  result = null,
  past = false,
  onlyErrors = false,
  imported = null,
  origin = null;
let displayedDay = dayKey();
const sources = [
  [
    'PDF · Questions de naturalisation',
    'https://www.immigration.interieur.gouv.fr/sites/dgef/files/medias/documents/2026-01/examen-civique-naturalisation-questions-de-connaissance-20251212.pdf',
  ],
  [
    'PDF · Livret 2026',
    'https://www.immigration.interieur.gouv.fr/sites/dgef/files/medias/documents/2026-07/LIVRET%20DU%20CITOYEN%202026_0.pdf',
  ],
  [
    'Liste officielle · Naturalisation',
    'https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html',
  ],
  [
    'Livret du citoyen 2026',
    'https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/livret-du-citoyen.html',
  ],
  [
    'Naturalisation et examen civique',
    'https://www.immigration.interieur.gouv.fr/devenir-francais/procedures-dacces-a-nationalite-francaise',
  ],
  [
    'Répartition des questions · article 3',
    'https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000052382287/2026-03-05',
  ],
  [
    'Laïcité à l’école',
    'https://formation-civique.interieur.gouv.fr/fiches-par-thematiques/principes-et-valeurs-de-la-republique/laicite/la-laicite-a-ecole-2/',
  ],
  ['Numéros d’urgence', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F33954'],
  [
    'Carte Vitale et tiers payant',
    'https://www.ameli.fr/assure/remboursements/etre-bien-rembourse/carte-vitale/carte-vitale-application/carte-vitale',
  ],
  ['Temps de travail', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1911'],
  ['Instruction obligatoire', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1898'],
];
function hide() {
  if (modal.open) modal.close();
  document.body.classList.remove('overlay');
}
function show(title, body) {
  if (!modal.open) origin = document.activeElement;
  modal.innerHTML =
    '<div class="between dialogtop"><h2 id="dialogTitle">' +
    title +
    '</h2>' +
    round('close', 'X', 'Fermer') +
    '</div><div class="stack dialogbody">' +
    body +
    '</div>';
  if (!modal.open) modal.showModal();
  document.body.classList.add('overlay');
  modal.scrollTop = 0;
  modal.querySelector('button').focus({ preventScroll: true });
}
const line = (a, ico, txt, end = '') =>
  '<button class="row setting" ' +
  act(a) +
  '>' +
  icon(ico) +
  '<span class="grow">' +
  txt +
  '</span><small>' +
  end +
  '</small>' +
  icon('ChevronRight', 16) +
  '</button>';
function settings() {
  show(
    'Réglages',
    '<div class="stack compact">' +
      line('goal', 'Target', 'Objectif quotidien', data.goal + ' questions') +
      line('sources', 'BookOpen', 'Sources et méthode') +
      line('offline', 'Download', 'Utiliser hors ligne') +
      '</div><div class="stack compact"><h3>Mes données</h3><p class="small">Tout reste dans ce navigateur, sur cet appareil. Effacer ses données ou quitter une session privée peut supprimer tes progrès. Exporte une copie pour les conserver.</p>' +
      line('export', 'Download', 'Exporter mes progrès') +
      line('import', 'Upload', 'Importer une sauvegarde') +
      '<button class="link danger" ' +
      act('reset') +
      '>' +
      icon('Trash2', 17) +
      'Effacer ma progression</button></div>',
  );
}
function setupTest(full) {
  const n = full ? 40 : 20;
  show(
    full ? 'Examen blanc' : 'Quiz express',
    '<div class="row">' +
      tile(full ? 'exam' : 'bolt', full ? 0 : 3) +
      '<div><h3>' +
      n +
      ' questions</h3><p>' +
      (full ? '45 minutes · Objectif 32 / 40' : 'Sans chrono · Objectif 16 / 20') +
      '</p></div></div><p>Choisis une seule réponse par question. Tu peux la modifier avant de terminer. Le corrigé apparaît à la fin.</p><p>' +
      (full
        ? '28 questions de connaissance et 12 cas d’entraînement inspirés des thèmes officiels. Le temps continue de s’écouler si tu fermes l’application.'
        : 'Ce format court couvre les cinq chapitres. La note sur 20 sert de repère pour tes révisions.') +
      '</p><p class="small">Exercices originaux de naturalisation. La banque est partielle et certaines questions peuvent revenir. Chaque réponse juste vaut un point. Une erreur ou une absence de réponse vaut zéro.</p>' +
      button('start:' + (full ? 'full' : 'quick'), 'Commencer ' + icon('Play', 15)),
  );
}
function render(keep = false, focus = '') {
  displayedDay = dayKey();
  hide();
  const run = data.run,
    normal = !run && !result && lessonId === null;
  const html = run
    ? questionPage(run)
    : result
      ? resultPage(result, past)
      : lessonId !== null
        ? lessonPage(lessons[lessonId])
        : [homePage, reviewPage, examsPage, progressPage][tab]();
  document.title =
    'Civico · ' +
    (run
      ? labels[run.mode]
      : result
        ? 'Résultats'
        : lessonId !== null
          ? lessons[lessonId].title
          : ['Apprendre', 'Réviser', 'Examens', 'Mes progrès'][tab]);
  root.innerHTML =
    (normal ? header(tab, series(), xp()) : '') +
    '<main id="main" tabindex="-1" class="stack ' +
    (normal ? '' : 'session') +
    '">' +
    html +
    '</main>';
  document.getElementById('save-error').hidden = !saveError;
  if (!keep) {
    window.scrollTo(0, 0);
    document.getElementById('main').focus({ preventScroll: true });
  }
  if (focus) root.querySelector('[data-act="' + focus + '"]')?.focus({ preventScroll: true });
  if (run && run.checked) root.querySelector('.actions').scrollIntoView({ block: 'nearest' });
}
function markBack() {
  try {
    if (!history.state?.inside) history.pushState({ inside: true }, '', location.href);
  } catch {}
}
function go(next = tab) {
  result = null;
  lessonId = null;
  tab = next;
  onlyErrors = past = false;
  if (tab !== 0) markBack();
  render();
}
function begin(mode, ref = 0, ids) {
  const r = makeRun(mode, ref, ids);
  if (!r) return;
  markBack();
  data.run = r;
  result = null;
  lessonId = null;
  onlyErrors = past = false;
  tab = tabFor[mode];
  save();
  render();
}
function end(timed = false) {
  if (!data.run) return;
  result = finish(data.run, timed);
  onlyErrors = past = false;
  render();
}
function tick() {
  if (displayedDay !== dayKey() && !data.run && !result && lessonId === null && !modal.open)
    render(true, document.activeElement?.dataset.act || '');
  const r = data.run;
  if (!r || r.mode !== 'full') return;
  const secs = remaining(r);
  if (!secs) {
    end(true);
    return true;
  }
  const el = document.getElementById('timer');
  if (el) {
    el.textContent = clock(secs);
    el.classList.toggle('danger', secs < 300);
  }
}
function fileExport() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Civico-' + dayKey() + '.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
document.getElementById('import').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    if (file.size > 2000000) throw Error();
    imported = sanitize(JSON.parse(await file.text()));
    if (data.run) return;
    show(
      'Importer les progrès ?',
      '<p>Cette copie contient ' +
        numText(Object.keys(imported.best).length, 'leçon') +
        ' et ' +
        numText(imported.exams, 'examen') +
        '. Elle remplacera ta progression actuelle sur cet appareil.</p>' +
        button('restore', 'Remplacer mes progrès') +
        button('close', 'Annuler', ''),
    );
  } catch {
    imported = null;
    show(
      'Import impossible',
      '<p>Choisis un fichier JSON exporté depuis Civico. Ta progression actuelle est intacte.</p>' +
        button('import', 'Choisir un autre fichier'),
    );
  }
};
function handle(a) {
  const [k, v] = a.split(':'),
    n = Number(v),
    r = data.run;
  if (tick()) return;
  if (k === 'close') {
    hide();
    origin?.focus({ preventScroll: true });
    return;
  }
  if (r) {
    const i = r.at,
      test = isTest(r.mode),
      left = r.ans.filter((x) => x === null).length;
    switch (k) {
      case 'exit':
        return show(
          'Quitter la séance ?',
          '<p>' +
            (test
              ? 'Cet essai sera abandonné et aucune note ne sera enregistrée.'
              : 'Les réponses déjà vérifiées resteront dans tes progrès. Tu devras recommencer cette série.') +
            '</p>' +
            button('close', 'Poursuivre') +
            button('quit', 'Abandonner', 'danger'),
        );
      case 'quit':
        data.run = null;
        save();
        return go();
      case 'pick':
        if (!r.checked && idx(n, 4)) {
          r.ans[i] = n;
          save();
          render(true, a);
        }
        return;
      case 'check':
        if (!test && !r.checked && r.ans[i] !== null) {
          r.checked = true;
          record(r.ids[i], r.ans[i]);
          save();
          render(true, 'next');
        }
        return;
      case 'prev':
        if (test && i > 0) {
          r.at--;
          save();
          render();
        }
        return;
      case 'next':
        if (!test && !r.checked) return;
        if (i === r.ids.length - 1) {
          if (!test) end();
          return;
        }
        r.at++;
        r.checked = false;
        save();
        return render();
      case 'jump':
        if (test)
          show(
            'Aperçu des réponses',
            '<p class="small">' +
              (r.ids.length - left) +
              ' sur ' +
              r.ids.length +
              ' · Les cases bleues ont une réponse.</p><div class="answers-map">' +
              r.ids
                .map(
                  (id, j) =>
                    '<button ' +
                    act('jumpTo:' + j) +
                    ' aria-label="Question ' +
                    (j + 1) +
                    (r.ans[j] === null ? ', sans réponse' : ', réponse donnée') +
                    '" class="' +
                    (r.ans[j] !== null ? 'filled ' : '') +
                    (i === j ? 'present' : '') +
                    '">' +
                    (j + 1) +
                    '</button>',
                )
                .join('') +
              '</div>' +
              button('submit', 'Terminer'),
          );
        return;
      case 'jumpTo':
        if (test && idx(n, r.ids.length)) {
          r.at = n;
          save();
          render();
        }
        return;
      case 'submit':
        if (test)
          show(
            'Terminer cet essai ?',
            '<p>' +
              (left
                ? 'Il reste ' +
                  numText(left, 'question') +
                  ' sans réponse. Toute question laissée vide vaut zéro.'
                : 'Tu as répondu à toutes les questions. Tu pourras consulter les explications dans le corrigé.') +
              '</p>' +
              (left ? button('jumpTo:' + r.ans.indexOf(null), 'Revoir les questions restantes') : '') +
              button('confirm', 'Valider mes réponses', left ? 'light' : 'primary'),
          );
        return;
      case 'confirm':
        if (test) end();
        return;
    }
    return;
  }
  if (/^tab[0-3]$/.test(k)) {
    go(+k.at(-1));
    return;
  }
  switch (k) {
    case 'back':
      return go();
    case 'lesson':
      lessonId = n;
      result = null;
      tab = 0;
      data.chapter = lessons[n].chapter;
      save();
      markBack();
      return render();
    case 'practice':
      return begin('lesson', n);
    case 'chapters':
      return show('Mes chapitres', '<div>' + chapters(data.chapter) + '</div>');
    case 'chapter':
      data.chapter = n;
      save();
      return go(0);
    case 'mix':
    case 'errors':
      return begin(k);
    case 'train':
      return begin('theme', n);
    case 'quick':
    case 'full':
      return setupTest(k === 'full');
    case 'start':
      return begin(v);
    case 'retry':
      return begin('errors', 0, shuffled(result.ids.filter((id, i) => result.ans[i] !== 0)));
    case 'filter':
      onlyErrors = !onlyErrors;
      return render(true, 'filter');
    case 'history':
      return show('Historique', historyList(50));
    case 'old':
      result = data.history[n];
      past = true;
      onlyErrors = false;
      markBack();
      return render();
    case 'settings':
      return settings();
    case 'export':
      return fileExport();
    case 'import':
      return document.getElementById('import').click();
    case 'reset':
      return show(
        'Effacer tes progrès ?',
        '<p>Tu vas supprimer toutes les leçons terminées, les résultats, les erreurs et les points de ce navigateur. Cette action est définitive.</p>' +
          button('export', 'Exporter une copie', 'light') +
          button('close', 'Annuler') +
          button('wipe', 'Tout effacer', 'danger'),
      );
    case 'restore':
    case 'wipe':
      if (k === 'restore' && !imported) return;
      data = k === 'wipe' ? fresh() : imported;
      imported = null;
      storageBlocked = false;
      save();
      go(data.run ? tabFor[data.run.mode] : 0);
      tick();
      return;
    case 'goal':
      return show(
        'Objectif du jour',
        '<p>Combien de questions veux-tu faire chaque jour ? Toutes les séances comptent. Pour les examens, le compteur avance à la fin de l’essai.</p><div class="stack compact">' +
          [5, 10, 15, 20, 30]
            .map((i) =>
              button(
                'setGoal:' + i,
                i + ' questions' + (i === data.goal ? icon('Check') : ''),
                i === data.goal ? 'light' : '',
              ),
            )
            .join('') +
          '</div>',
      );
    case 'setGoal':
      data.goal = n;
      save();
      return render(true, 'goal');
    case 'streak':
      return show(
        'Ma série',
        '<div class="row">' +
          pic('fire') +
          '<h3>' +
          numText(series(), 'jour') +
          ' de suite</h3></div><p>Réponds à au moins une question par jour pour prolonger ta série. Les examens comptent une fois terminés.</p>' +
          week(),
      );
    case 'xp':
      return show(
        'Mes points',
        '<div class="row">' +
          pic('star') +
          '<h3>' +
          xp() +
          ' XP</h3></div><p>Gagne 5 XP par bonne réponse et 10 XP de plus quand tu termines une leçon pour la première fois.</p>' +
          button('tab3', 'Voir mes progrès'),
      );
    case 'offline':
      return show(
        'Utiliser hors ligne',
        '<p>' +
          (location.protocol === 'file:'
            ? 'Cette copie autonome contient déjà tout le parcours. Garde le fichier au même endroit et ouvre-le avec le même navigateur. Pour installer Civico sur téléphone, utilise la version web servie en HTTPS.'
            : 'Après le premier chargement complet, ouvre le menu du navigateur et choisis « Ajouter à l’écran d’accueil » ou « Installer ». Sur iPhone, cette option se trouve dans le menu de partage de Safari.') +
          '</p><p class="small">Les données dépendent du navigateur et de l’adresse. Pour changer de version ou d’appareil, exporte tes progrès, puis importe le fichier depuis les réglages.</p>' +
          button('settings', 'Retour aux réglages', 'light'),
      );
    case 'sources':
      return show(
        'Sources et méthode',
        '<p>Civico est une application indépendante de préparation à l’examen civique de naturalisation. Les 20 leçons résument le livret de 2026. Les 120 exercices et leurs corrigés ont été rédigés pour s’entraîner.</p><p class="small">Le score est indicatif. Les 120 exercices ne couvrent pas toute la liste officielle. Une partie des cas pratiques vérifie des connaissances en contexte. Une leçon est terminée après ses six questions, quel que soit le score. Une erreur est retirée des révisions après une bonne réponse. L’historique conserve les 50 derniers examens.</p><h3>Ressources officielles</h3><p class="small">Ces liens s’ouvrent sur Internet. Toute la pratique fonctionne sans connexion.</p><div>' +
          sources
            .map(
              ([name, url]) =>
                '<a class="row setting" href="' +
                url +
                '" target="_blank" rel="noopener noreferrer"><span class="grow">' +
                name +
                '</span>' +
                icon('ExternalLink', 17) +
                '</a>',
            )
            .join('') +
          '</div>',
      );
  }
}
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-act]');
  if (target && !target.disabled) {
    handle(target.dataset.act);
    return;
  }
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide();
  }
});
modal.oncancel = (e) => {
  e.preventDefault();
  handle('close');
};
document.addEventListener('keydown', (e) => {
  if (modal.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.key === 'Escape') {
    if (data.run) handle('exit');
    else if (result || lessonId !== null) go();
    return;
  }
  if (data.run) {
    const idx = 'abcd'.indexOf(e.key.toLowerCase()),
      num = idx < 0 ? Number(e.key) - 1 : idx;
    if (Number.isInteger(num) && num >= 0 && num < 4) {
      e.preventDefault();
      handle('pick:' + data.run.orders[data.run.at][num]);
    }
    if (e.key === 'Enter' && (!e.target.closest('button') || e.target.closest('.choice'))) {
      e.preventDefault();
      root.querySelector('.actions .btn')?.click();
    }
  }
});
window.addEventListener('popstate', () => {
  if (modal.open) {
    markBack();
    hide();
    return;
  }
  if (data.run) {
    markBack();
    handle('exit');
    return;
  }
  if (result || lessonId !== null) go();
  else if (tab) go(0);
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tick();
});
window.addEventListener('pageshow', tick);
window.addEventListener('storage', (e) => {
  if (e.key !== DBKEY || !e.newValue || storageBlocked) return;
  try {
    const incoming = sanitize(JSON.parse(e.newValue));
    if (JSON.stringify(incoming) === JSON.stringify(data)) return;
    const wasRunning = data.run;
    data = incoming;
    if (data.run || wasRunning) go(data.run ? tabFor[data.run.mode] : tab);
    else if (!result && !modal.open) render(true);
  } catch {}
});
if (data.run) markBack();
save();
render();
tick();
setInterval(tick, 1000);
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    document.getElementById('offline-error').hidden = false;
  });
}
