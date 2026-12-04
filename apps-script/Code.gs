const CONFIG = Object.freeze({
  spreadsheetId: '1SrNBO-DD3ZJnPucWyCWiomxH0ZxP9rEvW1cXAk6V_wY',
  sheetName: 'Inscriptions',
  retentionDays: 60,
  duplicateWindowSeconds: 120
});

const HEADERS = [
  'Date d’inscription',
  'Nom',
  'Prénom',
  'E-mail',
  'Institution / organisation',
  'Fonction',
  'Pays',
  'Catégorie',
  'Précision de la catégorie'
];

const CATEGORIES = new Set([
  'institutional', 'expert', 'project', 'company', 'guest', 'researcher', 'other'
]);

function setup() {
  const spreadsheet = SpreadsheetApp.openById(CONFIG.spreadsheetId);
  let sheet = spreadsheet.getSheetByName(CONFIG.sheetName);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(CONFIG.sheetName);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  } else {
    const firstRow = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), HEADERS.length)).getValues()[0];
    if (firstRow.every(value => value === '')) {
      sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
      sheet.setFrozenRows(1);
    } else if (HEADERS.slice(0, 8).some((header, index) => firstRow[index] !== header)) {
      throw new Error('La première ligne de l’onglet Inscriptions doit contenir les en-têtes attendus.');
    } else if (firstRow[8] !== HEADERS[8]) {
      sheet.getRange(1, 9).setValue(HEADERS[8]);
    }
  }

  const hasCleanupTrigger = ScriptApp.getProjectTriggers()
    .some(trigger => trigger.getHandlerFunction() === 'purgeOldRegistrations');
  if (!hasCleanupTrigger) {
    ScriptApp.newTrigger('purgeOldRegistrations').timeBased().everyDays(1).create();
  }
}

function doGet() {
  return HtmlService.createHtmlOutput('Service d’inscription du colloque.');
}

function doPost(event) {
  const parameters = event && event.parameter ? event.parameter : {};
  const nonce = typeof parameters.nonce === 'string' && /^[a-f0-9]{32}$/.test(parameters.nonce)
    ? parameters.nonce
    : '';

  if (!nonce) {
    return response_('', false, 'La requête est invalide. Rechargez la page et réessayez.');
  }

  if (parameters.website) {
    return response_(nonce, true, 'Votre inscription a bien été reçue.');
  }

  const registration = {
    nom: field_(parameters.nom, 150),
    prenom: field_(parameters.prenom, 150),
    email: field_(parameters.email, 254).toLowerCase(),
    institution: field_(parameters.institution, 150),
    fonction: field_(parameters.fonction, 150),
    pays: field_(parameters.pays, 150),
    categorie: field_(parameters.categorie, 40),
    categorieLabel: field_(parameters.categorieLabel, 100),
    otherCategory: field_(parameters.otherCategory, 150)
  };

  if (!registration.nom || !registration.prenom || !registration.email ||
      !registration.institution || !registration.pays || !registration.categorie ||
      parameters.consent !== 'on') {
    return response_(nonce, false, 'Vérifiez les champs obligatoires et votre accord sur l’utilisation des données.');
  }

  const isOtherCategory = registration.categorie === 'other';
  if (isOtherCategory && !registration.otherCategory) {
    return response_(nonce, false, 'Précisez votre catégorie de participant.');
  }
  if (!isOtherCategory) registration.otherCategory = '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registration.email) ||
      !CATEGORIES.has(registration.categorie)) {
    return response_(nonce, false, 'L’adresse e-mail ou la catégorie indiquée est invalide.');
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(5000);
    const cache = CacheService.getScriptCache();
    const duplicateKey = 'registration:' + emailHash_(registration.email);
    if (cache.get(duplicateKey)) {
      return response_(nonce, true, 'Une inscription avec cette adresse a déjà été reçue récemment.');
    }

    const spreadsheet = SpreadsheetApp.openById(CONFIG.spreadsheetId);
    const sheet = spreadsheet.getSheetByName(CONFIG.sheetName);
    if (!sheet) {
      throw new Error('L’onglet Inscriptions est absent. Exécutez setup() avant le déploiement.');
    }

    sheet.appendRow([
      new Date(),
      safeCell_(registration.nom),
      safeCell_(registration.prenom),
      safeCell_(registration.email),
      safeCell_(registration.institution),
      safeCell_(registration.fonction),
      safeCell_(registration.pays),
      safeCell_(registration.categorieLabel || registration.categorie),
      safeCell_(registration.otherCategory)
    ]);
    cache.put(duplicateKey, '1', CONFIG.duplicateWindowSeconds);
    return response_(nonce, true, 'Votre inscription a bien été enregistrée.');
  } catch (error) {
    console.error(error);
    return response_(nonce, false, 'L’enregistrement a échoué. Réessayez ou contactez l’organisation.');
  } finally {
    if (lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

function purgeOldRegistrations() {
  const spreadsheet = SpreadsheetApp.openById(CONFIG.spreadsheetId);
  const sheet = spreadsheet.getSheetByName(CONFIG.sheetName);
  if (!sheet || sheet.getLastRow() < 2) {
    return;
  }

  const cutoff = Date.now() - CONFIG.retentionDays * 24 * 60 * 60 * 1000;
  const dates = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (let index = dates.length - 1; index >= 0; index--) {
    const value = dates[index][0];
    if (value instanceof Date && value.getTime() < cutoff) {
      sheet.deleteRow(index + 2);
    }
  }
}

function field_(value, maxLength) {
  if (typeof value !== 'string') {
    return '';
  }
  const normalized = value.trim();
  return normalized.length <= maxLength ? normalized : '';
}

function safeCell_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function emailHash_(email) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    email,
    Utilities.Charset.UTF_8
  );
  return digest.map(byte => ('0' + (byte & 0xff).toString(16)).slice(-2)).join('');
}

function response_(nonce, ok, message) {
  const payload = JSON.stringify({
    type: 'registration-result',
    nonce: nonce,
    ok: ok,
    message: message
  }).replace(/</g, '\\u003c');
  const html = '<!doctype html><meta charset="utf-8"><script>' +
    'window.parent.postMessage(' + payload + ',"*");' +
    '</script><p>' + message + '</p>';
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
