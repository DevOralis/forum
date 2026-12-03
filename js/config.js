/* Modifier uniquement ce fichier pour choisir le design par défaut ou activer les inscriptions. */
window.ATLANTIC_CONFIG = Object.freeze({
  defaultTheme: 'b', // a = Horizon, b = Atlantic, c = Noun
  showThemeSwitcher: true, // false pour figer le design choisi ci-dessus
  // Facultatif : URL PUBLIQUE du formulaire Google Forms, jamais celle du tableur privé.
  registrationFormUrl: '',
  // URL publique du déploiement Apps Script /exec, jamais une URL du tableur.
  // Point d’entrée public Apps Script ; le tableur reste privé.
  registrationEndpointUrl: 'https://script.google.com/macros/s/AKfycbzTOEyGkcETvxHA7kLhuKoUbrVeDr9ExricKyWkBI8Hsx6Byp9vVhA3iBu0ml_WcQ9AOg/exec'
});
