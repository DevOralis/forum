(() => {
  'use strict';
  const config = window.ATLANTIC_CONFIG || {};
  const names = { a: 'Horizon', b: 'Atlantic', c: 'Noun' };
  const valid = value => typeof value === 'string' && Object.hasOwn(names, value);
  const defaultTheme = valid(config.defaultTheme) ? config.defaultTheme : 'b';
  const allowSwitch = config.showThemeSwitcher !== false;
  const storageKey = 'atlantic2026.theme';
  const hero = document.querySelector('#accueil');
  const buttons = [...document.querySelectorAll('[data-design]')];
  const arabicTitle = 'المنتدى الدولي للاستثمار';
  let activeTheme = 'b';
  const savedTheme = () => { try { return localStorage.getItem(storageKey); } catch { return null; } };
  function applyTheme(theme, remember = false) {
    if (!valid(theme)) return;
    // Keep the active content section and the form intact when the hero changes height.
    const anchor = [...document.querySelectorAll('main section')].find(el => el.getBoundingClientRect().bottom > 140);
    const oldTop = anchor?.getBoundingClientRect().top;
    if (theme !== activeTheme) {
      hero.replaceChildren(document.querySelector('#hero-' + theme).content.cloneNode(true));
      document.documentElement.dataset.theme = theme;
      document.querySelector('#axes-layout').classList.toggle('axes-layout', theme === 'a');
      document.querySelector('#axes-list').classList.toggle('axisgrid', theme === 'c');
      activeTheme = theme;
      ensureArabicTitle();
      if (remember && anchor && anchor !== hero && Number.isFinite(oldTop)) {
        const shift = anchor.getBoundingClientRect().top - oldTop;
        if (shift) window.scrollBy({top: shift, behavior: 'instant'});
      }
    }
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.design === theme)));
    if (remember) {
      try { localStorage.setItem(storageKey, theme); } catch { /* local file / restricted browser */ }
      try { const url = new URL(location.href); url.searchParams.set('theme', theme); history.replaceState(null, '', url.href); } catch { /* local file */ }
      document.querySelector('#designstatus').textContent = 'Design ' + names[theme] + ' sélectionné.';
    }
  }
  function ensureArabicTitle() {
    const heading = hero?.querySelector('h1');
    if (!heading || hero.querySelector('.arabic-title')) return;
    const title = document.createElement('p');
    title.className = 'arabic-title';
    title.dir = 'rtl';
    title.lang = 'ar';
    title.textContent = arabicTitle;
    heading.insertAdjacentElement('afterend', title);
  }
  function addDocumentsSection() {
    const main = document.querySelector('#main');
    const anchor = document.querySelector('#institutions');
    if (!main || !anchor || document.querySelector('#documents')) return;
    const section = document.createElement('section');
    section.className = 'section documents';
    section.id = 'documents';
    section.innerHTML = `<div class="wrap"><span class="kicker">08 / Documents officiels</span><h2>Propositions d’emblème du Forum.</h2><p class="lead">Consultez les propositions graphiques officielles en français et en arabe.</p><div class="document-links"><a class="btn" href="documents/proposition-embleme-4-investissement-fr.pdf" target="_blank" rel="noopener">Proposition française (PDF) ↗</a><a class="btn secondary" href="documents/proposition-embleme-4-investissement-ar.pdf" target="_blank" rel="noopener" dir="rtl">المقترح باللغة العربية (PDF) ↗</a></div></div>`;
    anchor.querySelector('.kicker').textContent = '09 / Identité institutionnelle';
    main.insertBefore(section, anchor);
  }
  const additions = document.createElement('style');
  additions.textContent = '.arabic-title{margin:-4px 0 24px;max-width:950px;font-family:"Noto Naskh Arabic","Segoe UI",Tahoma,Arial,sans-serif;font-size:clamp(1.8rem,4vw,3.6rem);font-weight:800;line-height:1.25;letter-spacing:0;color:var(--accent);direction:rtl;text-align:left}.document-links{display:flex;flex-wrap:wrap;gap:12px}.document-links .btn{min-width:250px}.documents{background:var(--panel)}';
  document.head.append(additions);
  document.title = `${arabicTitle} — Forum international de l’investissement 2026`;
  const urlTheme = new URLSearchParams(location.search).get('theme');
  const previous = savedTheme();
  const initial = !allowSwitch ? defaultTheme : valid(urlTheme) ? urlTheme : valid(previous) ? previous : defaultTheme;
  document.querySelector('#designbar').hidden = !allowSwitch;
  buttons.forEach(button => button.addEventListener('click', () => applyTheme(button.dataset.design, true)));
  applyTheme(initial);
  ensureArabicTitle();
  addDocumentsSection();
  if (!allowSwitch) document.documentElement.style.scrollPaddingTop = '90px';
  // Original mobile navigation.
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.links');
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
  // The site never persists registration data itself.
  const form = document.querySelector('#register');
  const notice = document.querySelector('#registration-notice');
  const official = document.querySelector('#official-registration');
  let officialUrl = null;
  let endpointUrl = null;
  let endpointInvalid = false;
  try {
    const url = new URL(config.registrationFormUrl);
    if (url.protocol === 'https:' && ((url.hostname === 'docs.google.com' && /^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[^/]+\/viewform\/?$/.test(url.pathname)) || (url.hostname === 'forms.gle' && url.pathname.length > 1))) officialUrl = url.href;
  } catch { /* no official form configured */ }
  if (config.registrationEndpointUrl) {
    try {
      const url = new URL(config.registrationEndpointUrl);
      if (url.protocol === 'https:' && url.hostname === 'script.google.com' && /^\/macros\/s\/[A-Za-z0-9_-]+\/exec\/?$/.test(url.pathname)) endpointUrl = url.href;
      else endpointInvalid = true;
    } catch {
      endpointInvalid = true;
    }
  }
  if (officialUrl) {
    form.hidden = true; official.hidden = false;
    document.querySelector('#official-registration-link').href = officialUrl;
    notice.textContent = 'Les inscriptions sont ouvertes via le formulaire officiel des organisateurs.';
  } else if (endpointUrl) {
    const status = document.querySelector('#formstatus');
    const submitButton = form.querySelector('button[type="submit"]');
    for (const field of form.querySelectorAll('input[id], select[id]')) {
      field.name = field.id;
    }

    const consentField = document.createElement('div');
    consentField.className = 'field full consent-field';
    const privacy = document.createElement('p');
    privacy.className = 'visualnote';
    privacy.textContent = 'Les informations collectées (nom, prénom, e-mail, institution, fonction, pays et catégorie) servent uniquement à gérer votre inscription. Elles sont stockées dans un tableur privé et supprimées 60 jours après leur envoi. Pour toute demande, contactez atlanticcolloque@gmail.com.';
    const consent = document.createElement('input');
    consent.id = 'consent';
    consent.name = 'consent';
    consent.required = true;
    consent.type = 'checkbox';
    consent.setAttribute('aria-describedby', 'registration-privacy');
    privacy.id = 'registration-privacy';
    const consentLabel = document.createElement('label');
    consentLabel.htmlFor = consent.id;
    consentLabel.append(consent, document.createTextNode(' J’ai lu cette information et j’accepte l’utilisation de mes données pour la gestion de mon inscription.'));
    consentField.append(privacy, consentLabel);
    form.querySelector('.fields').append(consentField);

    const honeypot = document.createElement('input');
    honeypot.className = 'honeypot';
    honeypot.name = 'website';
    honeypot.type = 'text';
    honeypot.tabIndex = -1;
    honeypot.autocomplete = 'off';
    honeypot.setAttribute('aria-hidden', 'true');
    const nonceField = document.createElement('input');
    nonceField.name = 'nonce';
    nonceField.type = 'hidden';
    form.append(honeypot, nonceField);

    const responseFrame = document.createElement('iframe');
    responseFrame.name = 'registration-response';
    responseFrame.title = 'Réponse du formulaire';
    responseFrame.hidden = true;
    document.body.append(responseFrame);

    submitButton.disabled = false;
    notice.textContent = 'Les inscriptions utilisent le formulaire du site. Les données sont conservées 60 jours. Contact : atlanticcolloque@gmail.com.';

    let activeNonce = null;
    let timeoutId = null;
    window.addEventListener('message', event => {
      if (event.source !== responseFrame.contentWindow) return;
      const result = event.data;
      if (!result || result.type !== 'registration-result' || result.nonce !== activeNonce) return;
      window.clearTimeout(timeoutId);
      status.hidden = false;
      status.textContent = result.message;
      if (result.ok) form.reset();
      activeNonce = null;
      submitButton.disabled = false;
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      const bytes = new Uint8Array(16);
      try {
        window.crypto.getRandomValues(bytes);
      } catch {
        status.hidden = false;
        status.textContent = 'Votre navigateur ne permet pas de sécuriser l’envoi. Réessayez avec un navigateur récent.';
        return;
      }

      activeNonce = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
      form.querySelector('[name="nonce"]').value = activeNonce;
      form.method = 'post';
      form.action = endpointUrl;
      form.target = responseFrame.name;
      submitButton.disabled = true;
      status.hidden = false;
      status.textContent = 'Envoi de votre inscription…';
      form.submit();

      timeoutId = window.setTimeout(() => {
        if (!activeNonce) return;
        activeNonce = null;
        status.textContent = 'L’envoi n’a pas pu être confirmé. Réessayez ou contactez l’organisation.';
        submitButton.disabled = false;
      }, 45000);
    });
  } else {
    if (endpointInvalid) {
      notice.textContent = 'Configuration du formulaire invalide : les inscriptions sont suspendues. Contactez l’organisation.';
      form.querySelector('button[type="submit"]').disabled = true;
    } else {
      notice.textContent = 'Mode démonstration : aucune inscription n’est transmise ni enregistrée. Le lien vers le formulaire officiel sera activé par les organisateurs.';
      form.addEventListener('submit', e => { e.preventDefault(); const status = document.querySelector('#formstatus'); status.hidden = false; status.textContent = 'Formulaire validé en mode démonstration. Aucune inscription ni donnée envoyée ou enregistrée.'; });
      form.querySelector('button[type="submit"]').disabled = false;
    }
  }
})();
