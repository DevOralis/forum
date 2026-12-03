# AtlanticForum2026 — Trois designs, un seul site

Projet statique HTML5, CSS3, JavaScript natif. Aucun framework, serveur Python, base de données, package npm ou installation nécessaire.

## Ouvrir le site

Ouvrez `index.html` dans Chrome, Edge ou Firefox. Pour le développement, ouvrez ce dossier dans VS Code. L’extension Live Server est facultative. Tous les contenus et images sont locaux ; aucun téléchargement de dépendances n’est nécessaire.

## Choisir le design

Dans la barre située sous la navigation, cliquez sur **A · Horizon**, **B · Atlantic** ou **C · Noun**. Le style et la composition de l’accueil changent immédiatement ; les contenus scientifiques, la recherche et le formulaire restent en place. Le dernier choix est mémorisé si le navigateur autorise localStorage. Le lien peut aussi être partagé avec `?theme=a`, `?theme=b` ou `?theme=c`.

Dans `js/config.js` :

```js
defaultTheme: 'b',
showThemeSwitcher: true,
registrationFormUrl: ''
```

- `defaultTheme` : premier design sur un nouveau navigateur (B par défaut).
- `showThemeSwitcher: false` : verrouille le design choisi et masque la barre, ignore la préférence locale et l’URL.
- `registrationFormUrl` : lien public du Google Form officiel, facultatif.

## Inscriptions (aucune base de données)

Par défaut, le formulaire est une démonstration. Aucune donnée personnelle n’est enregistrée ou transmise. Pour ouvrir les inscriptions réelles sans serveur :

1. Créez un formulaire Google Forms avec les champs validés par les organisateurs.
2. Dans Réponses, associez-le à un Google Sheets **privé** ; vérifiez les permissions, la politique de collecte et les exigences CNDP applicables.
3. Publiez le formulaire pour le public prévu et copiez son lien de réponse (pas le lien de modification, ni celui du tableur).
4. Collez ce lien dans `registrationFormUrl` de `js/config.js`. Le formulaire de démonstration sera remplacé par un bouton vers le formulaire officiel. Les réponses pourront être exportées depuis Google Sheets au format Excel ou CSV.
5. Testez une inscription réelle avec un compte de test et vérifiez la présence de la ligne dans Sheets avant publication.

Cette option ouvre Google Forms dans un nouvel onglet : ce projet ne contient pas de backend ni de script Apps Script, et ne prétend pas enregistrer les données directement depuis son formulaire HTML. Ne placez jamais la liste des inscrits dans GitHub. Aucun secret n’est nécessaire dans le code.

## Déployer gratuitement sur GitHub Pages

Le workflow `.github/workflows/pages.yml` déploie automatiquement le site sur GitHub Pages après chaque push sur `main`. Dans Settings > Pages, sélectionnez **GitHub Actions** comme source si ce n’est pas déjà fait. L’URL du site sera `https://devoralis.github.io/forum/`.

Après le premier déploiement, testez la navigation, les trois styles et les inscriptions configurées.

Tous les chemins sont relatifs, compatibles avec une URL de projet GitHub Pages. Le code public ne doit contenir que des éléments autorisés à être publiés. Pour une utilisation institutionnelle, validez les droits des logos et visuels.

## Structure

- `index.html` : contenu commun, trois compositions de la section d’accueil, formulaires et comités.
- `css/base.css` : composants et responsive communs.
- `css/theme-a.css`, `theme-b.css`, `theme-c.css` : styles originaux adaptés aux trois designs.
- `css/switcher.css` : sélecteur et compléments d’accessibilité.
- `js/config.js` : configuration éditable.
- `js/app.js` : changement de style, menu, recherche et mode d’inscription.
- `images/` : visuels mutualisés extraits des prototypes fournis.

## Informations officielles

Le contenu reprend les prototypes A/B/C issus de l’appel à communication. Les cinq axes, trente sous-thématiques, dates, comités et contact sont conservés. Le programme détaillé et les intervenants restent à confirmer. L’appel à communication contient deux consignes d’interligne différentes : le site les signale sans en choisir une arbitrairement. Le panorama est une illustration conceptuelle, et non une photographie documentaire.
