# Civico · Version de test 1.0.1-rc.1

**Usage conseillé** — révision complémentaire. Ce parcours est partiel. Pour préparer l’épreuve, étudie aussi la [liste officielle de naturalisation](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html). Les repères de pages sont ceux du livret fourni. Des liens en fin de corrigé précisent certaines réponses. Le suivi local ne mesure ni l’ensemble du programme ni une probabilité de réussite.

**Pour commencer sur ordinateur**, ouvre `Civico.html` dans ton navigateur habituel. Tout est intégré au fichier, y compris les 20 leçons, les 120 exercices, les illustrations et la police. Aucun compte ni service externe n’est nécessaire. Sélectionne « Commencer », lis la fiche puis réponds à ses six questions.

## Sur téléphone

La version installable se trouve dans `Civico-web`. Elle n’est pas publiée. Pour la rendre accessible par un lien, place uniquement le contenu de ce dossier sur un hébergement statique HTTPS, en conservant tous les fichiers ensemble. Aucun serveur applicatif ni aucune base de données ne sont nécessaires. L’hébergeur peut enregistrer les requêtes d’accès aux fichiers. Les réponses et les scores restent sur l’appareil.

1. Ouvre l’adresse du site sur le téléphone avec une connexion Internet.
2. Sur iPhone, ouvre le menu de partage de Safari puis choisis « Sur l’écran d’accueil ». Sur Android, utilise « Installer l’application » ou « Ajouter à l’écran d’accueil » dans le menu du navigateur, selon la version.
3. Ouvre Civico depuis son icône une première fois en ligne. Après le chargement, teste la réouverture en mode avion. Les liens vers les sources officielles demandent une connexion.

Un aperçu de pièce jointe sur téléphone peut bloquer JavaScript. L’ouverture du fichier HTML seul ne permet pas d’installer la version web.

## Comment réviser

- **Apprendre** propose quatre leçons par chapitre. Une fiche comporte trois repères et renvoie aux pages du livret. Tu peux changer de chapitre à tout moment.
- **Réviser** propose cinq questions rapides, des séries par thème ou tes erreurs par groupes de dix maximum. La sélection privilégie les erreurs, puis les notions à revoir à intervalles croissants. Une bonne réponse retire la question des erreurs.
- **Examens** propose un quiz sur 20 sans limite de temps ou un examen blanc sur 40 en 45 minutes. Tu peux modifier tes réponses avec « Aperçu ». Le chronomètre continue si tu fermes l’application. Au terme du délai, les réponses sont corrigées automatiquement lors du retour à l’application.
- **Progrès** distingue les leçons terminées du taux de bonnes réponses. Une leçon est terminée après les six réponses, quel que soit le score. Les répétitions comptent. Chaque bonne réponse rapporte 5 XP et la première fin de chaque leçon rapporte 10 XP. La série de jours augmente quand tu réponds au moins une fois dans la journée. Les examens comptent une fois validés. L’historique conserve les 50 derniers essais.
- **Clavier** permet de choisir une réponse avec A à D ou 1 à 4, d’avancer avec Entrée et de fermer une fenêtre avec Échap.

## Conserver tes données

Les réponses sont enregistrées dans le stockage local du navigateur. Réouvrir le même fichier au même emplacement ou la même adresse dans le même navigateur permet normalement de retrouver une séance en cours. Pour abandonner une séance, utilise la croix et confirme.

Avant de changer de fichier, d’adresse, de navigateur ou d’appareil, choisis **Réglages → Exporter mes progrès**. Dans la nouvelle copie, utilise **Importer une sauvegarde** et sélectionne le fichier JSON. L’import remplace les progrès existants après confirmation. Il n’y a pas de synchronisation. La navigation privée, la suppression des données, la désinstallation ou le nettoyage du stockage par le navigateur peuvent faire perdre les progrès.

## Contenu et sources

Civico prépare à l’examen civique pour la naturalisation. C’est un outil d’entraînement indépendant, sans valeur d’attestation. Les questions sont originales et ne couvrent pas tout le programme. Les mises en situation de l’épreuve ne sont pas publiques. Les leçons suivent le Livret du citoyen, édition de mai 2026. Le score ne prédit pas la réussite.

L’examen blanc utilise 28 questions de connaissance et 12 mises en situation. Les cinq chapitres fournissent respectivement 11, 6, 11, 8 et 4 questions. Le seuil est fixé à 32 bonnes réponses. Pour le quiz express, 16 sur 20 est un objectif d’entraînement.

- [Livret du citoyen 2026](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/livret-du-citoyen.html)
- [Ministère de l’Intérieur, naturalisation et examen civique](https://www.immigration.interieur.gouv.fr/devenir-francais/procedures-dacces-a-nationalite-francaise)
- [Arrêté du 10 octobre 2025, article 3](https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000052382287/2026-03-05)

## Modifier l’application

Les fichiers prêts à ouvrir sont fournis. Pour les régénérer depuis la racine du dépôt, utilise Node.js 22 ou ultérieur.

```sh
cd sources
npm ci
npm run build
```

La compilation met à jour `Civico.html` et `Civico-web/` dans le dossier parent.

### Lancer les tests

Depuis le dossier `sources/`, installe les navigateurs de test puis lance les deux suites.

```sh
npx playwright install chromium webkit firefox
npm test
npm run audit:local
```

Les tests utilisent des profils temporaires et un serveur limité à l’adresse locale. Les captures d’écran et les rapports JSON restent dans le répertoire de travail. Pour vérifier la reprise des progrès depuis la version 1.0.0, passe le dossier contenant son fichier `Civico.html` à `node qa/migration.cjs .. /chemin/vers/ancienne-version`.

### Modifier les questions

Les références par question figurent dans `sources/references.json`. Le corrigé de contrôle est conservé séparément dans `sources/qa/verites.txt`. Le contenu est dans `sources/cours.txt`. Chaque bloc comporte un titre précédé de #, trois repères et six questions. Les champs d’une question sont la catégorie, l’intitulé, la bonne réponse, trois autres choix et l’explication, séparés par une barre verticale. L’ordre des choix est mélangé au démarrage. Les identifiants sont positionnels. Pour conserver la compatibilité des sauvegardes, garde l’ordre des questions et des choix dans le fichier ou prévois une migration.

La police Nunito est distribuée sous licence SIL OFL. Les pictogrammes d’interface Lucide sont fournis avec leurs licences. Les textes de licence sont inclus dans les fichiers HTML et dans `sources/src`.
