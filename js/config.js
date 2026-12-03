/* Modifier uniquement ce fichier pour choisir le design par défaut ou activer les inscriptions. */
window.ATLANTIC_CONFIG = Object.freeze({
  defaultTheme: 'b', // a = Horizon, b = Atlantic, c = Noun
  showThemeSwitcher: true, // false pour figer le design choisi ci-dessus
  // Facultatif : URL PUBLIQUE du formulaire Google Forms, jamais celle du tableur privé.
  registrationFormUrl: '',
  // URL publique du déploiement Apps Script /exec, jamais une URL du tableur.
  // Laisser vide jusqu’à validation de l’information sur les données et déploiement du script.
  registrationEndpointUrl: ''
});
