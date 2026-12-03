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

Par défaut, le formulaire est une démonstration. Aucune donnée personnelle n’est enregistrée ou transmise. Pour utiliser un Google Form, associez ses réponses à un Google Sheets **privé**, puis copiez le lien de réponse public (pas le lien de modification du formulaire ni du tableur) dans `registrationFormUrl` de `js/config.js`.

### Enregistrement direct du formulaire du site dans Google Sheets

Le backend `apps-script/Code.gs` permet d’enregistrer le formulaire du site dans l’onglet `Inscriptions` du tableur configuré. Le tableur doit rester **Restreint** ; seul le déploiement Apps Script est public.

1. Connectez-vous au compte propriétaire du tableur et ouvrez **Extensions > Apps Script**.
2. Remplacez le contenu de `Code.gs` par le fichier `apps-script/Code.gs`, enregistrez, puis exécutez `setup()` et autorisez le script. Cela crée l’onglet et une purge quotidienne des inscriptions de plus de 60 jours.
3. Dans **Déployer > Nouveau déploiement**, choisissez **Application Web**, exécutez en tant que propriétaire et autorisez l’accès à **Tout le monde**. Cela rend le point de réception public, pas le tableur.
4. Copiez l’URL de déploiement se terminant par `/exec` dans `registrationEndpointUrl` de `js/config.js`. Laissez `registrationFormUrl` vide pour utiliser le formulaire du site.
5. Validez le texte d’information affiché, faites un test avec des données fictives, puis vérifiez l’enregistrement dans l’onglet privé.

Le point de réception applique une validation des champs, un champ anti-robot et un délai anti-doublon par adresse e-mail. Comme tout endpoint public, il peut recevoir des soumissions abusives ; surveillez l’onglet et désactivez le déploiement si nécessaire. Ne placez jamais la liste des inscrits dans GitHub. Vérifiez les permissions, les règles de collecte et les exigences CNDP applicables avant l’ouverture.

## Déployer gratuitement sur GitHub Pages

Le workflow `.github/workflows/pages.yml` déploie automatiquement le site sur GitHub Pages après chaque push sur `main`. Dans Settings > Pages, sélectionnez **GitHub Actions** comme source et enregistrez le réglage. L’URL du site sera `https://devoralis.github.io/forum/`.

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
