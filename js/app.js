 (async () => {
  'use strict';
  const loadScript = src => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  await loadScript('js/i18n.js');
  for (const dictionary of ['js/i18n/fr.js', 'js/i18n/ar.js', 'js/i18n/en.js']) await loadScript(dictionary);
  const i18n = window.ATLANTIC_I18N;
  const config = window.ATLANTIC_CONFIG || {};
  const names = { a: 'Horizon', b: 'Atlantic', c: 'Noun' };
  const valid = value => typeof value === 'string' && Object.hasOwn(names, value);
  const defaultTheme = valid(config.defaultTheme) ? config.defaultTheme : 'b';
  const allowSwitch = config.showThemeSwitcher !== false;
  const storageKey = 'atlantic2026.theme';
  const hero = document.querySelector('#accueil');
  const buttons = [...document.querySelectorAll('[data-design]')];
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
    title.textContent = i18n.t('hero.arabic', 'المنتدى الدولي للاستثمار');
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
  additions.textContent = '.arabic-title{margin:-4px 0 24px;max-width:950px;font-family:"Amiri","Noto Naskh Arabic","Traditional Arabic",serif;font-size:clamp(1.8rem,4vw,3.6rem);font-weight:700;line-height:1.25;letter-spacing:0;color:var(--accent);direction:rtl;text-align:left}.document-links{display:flex;flex-wrap:wrap;gap:12px}.document-links .btn{min-width:250px}.documents{background:var(--panel)}.language-switcher{display:flex;align-items:center;gap:6px;margin-left:8px}.language-switcher label{font-size:.72rem;color:var(--muted)}.language-switcher select{padding:7px 9px;border:1px solid currentColor;border-radius:var(--radius);background:transparent;color:inherit;font-size:.78rem}.closure-card{margin-top:20px;padding:24px 27px;border-left:4px solid var(--accent);background:var(--panel);border-radius:var(--radius)}.closure-card strong,.closure-card span{display:block}.closure-card strong{font-size:1.35rem}.closure-card span{color:var(--muted);margin-top:5px}.closure-card p{margin:12px 0 0}html[dir="rtl"] .arabic-title{text-align:right}html[dir="rtl"] .language-switcher{margin-left:0;margin-right:8px}html[dir="rtl"] .closure-card{border-left:0;border-right:4px solid var(--accent)}';
  document.head.append(additions);
  const setText = (selector, value, root = document) => { const node = root.querySelector(selector); if (node) node.textContent = value; };
  const setHTML = (selector, value, root = document) => { const node = root.querySelector(selector); if (node) node.innerHTML = value; };
  const setItems = (selector, values, root = document) => { root.querySelectorAll(selector).forEach((node, index) => { if (values[index] !== undefined) node.textContent = values[index]; }); };
  const categoryCodes = ['institutional', 'expert', 'project', 'company', 'guest', 'researcher', 'other'];
  function updateHeroTemplate(template, data) {
    const root = template.content;
    setText('.kicker', data.kicker, root);
    setHTML('h1', data.title, root);
    setHTML('.sub', data.sub, root);
    const meta = root.querySelector('.eventmeta');
    if (meta) meta.innerHTML = `<span>${data.date}</span><span>${data.venue}</span>`;
    setText('.actions .btn', data.primary, root);
    setText('.actions .btn.secondary', data.secondary, root);
    setText('.visualnote', data.note, root);
  }
  function addLanguageSwitcher() {
    if (document.querySelector('.language-switcher')) return;
    const nav = document.querySelector('.nav');
    const links = document.querySelector('#navlinks');
    if (!nav || !links) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'language-switcher';
    const label = document.createElement('label');
    label.htmlFor = 'language-select';
    const select = document.createElement('select');
    select.id = 'language-select';
    select.setAttribute('aria-label', 'Language');
    wrapper.append(label, select);
    nav.insertBefore(wrapper, nav.querySelector('.btn'));
    select.addEventListener('change', () => i18n.setLanguage(select.value));
  }
  function updateLanguageSwitcher(data) {
    const select = document.querySelector('#language-select');
    const label = document.querySelector('.language-switcher label');
    if (!select) return;
    label.textContent = data.languageLabel;
    select.innerHTML = Object.entries(data.languages).map(([value, text]) => `<option value="${value}">${text}</option>`).join('');
    select.value = i18n.language;
  }
  function updateOtherCategoryField(data) {
    const form = document.querySelector('#register');
    const select = form?.querySelector('#categorie');
    if (!form || !select) return;
    let field = form.querySelector('#other-category-field');
    if (!field) {
      field = document.createElement('div');
      field.className = 'field full';
      field.id = 'other-category-field';
      field.innerHTML = '<label for="other-category"></label><input id="other-category" maxlength="150" type="text">';
      const categoryField = select.closest('.field');
      if (categoryField) categoryField.after(field);
      else form.querySelector('.fields').append(field);
    }
    field.querySelector('label').textContent = data.registration.fields.other;
    const input = field.querySelector('input');
    input.name = 'otherCategory';
    const isOther = select.value === 'other';
    field.hidden = !isOther;
    input.disabled = !isOther;
    input.required = isOther;
    if (!isOther) input.value = '';
  }
  function updateRegistration(data) {
    const form = document.querySelector('#register');
    if (!form) return;
    const ids = ['nom', 'prenom', 'email', 'institution', 'fonction', 'pays', 'categorie'];
    ids.forEach(id => setText(`label[for="${id}"]`, data.registration.fields[id]));
    const select = form.querySelector('#categorie');
    if (select) {
      const selected = select.value;
      const selectedIndex = [...select.options].findIndex(option => option.value === selected || option.textContent === selected);
      select.innerHTML = `<option value="">${data.registration.fields.select}</option>` + data.registration.categories.map((category, index) => `<option value="${categoryCodes[index]}">${category}</option>`).join('');
      select.value = selectedIndex > 0 ? categoryCodes[selectedIndex - 1] : categoryCodes.includes(selected) ? selected : '';
      let labelField = form.querySelector('#categorieLabel');
      if (!labelField) {
        labelField = document.createElement('input');
        labelField.type = 'hidden';
        labelField.id = 'categorieLabel';
        labelField.name = 'categorieLabel';
        form.append(labelField);
      }
      const syncCategory = () => { labelField.value = select.selectedOptions[0]?.textContent || ''; updateOtherCategoryField(data); };
      select.onchange = syncCategory;
      syncCategory();
    }
    setText('#register h3', data.registration.formTitle);
    setText('#register button[type="submit"]', data.registration.submit);
    setText('#registration-notice', config.registrationEndpointUrl ? data.messages.contact : data.messages.demo);
    setText('#registration-privacy', data.registration.privacy);
    updateOtherCategoryField(data);
  }
  function renderProgramme(data) {
    const section = document.querySelector('#programme .wrap');
    if (!section) return;
    section.innerHTML = `<span class="kicker">${data.programme.kicker}</span><h2>${data.programme.title}</h2><p class="lead">${data.programme.lead}</p><div class="program">${data.programme.days.map(day => `<article class="day"><span class="kicker">${day.label}</span><strong>${day.date}</strong>${day.items.map(item => `<p>${item}</p>`).join('')}</article>`).join('')}</div><div class="closure-card"><strong>${data.programme.closureTitle}</strong><span>${data.programme.closureDate}</span><p>${data.programme.closureText}</p></div>`;
  }
  function applyLanguage(language, data) {
    document.title = data.documentTitle;
    document.documentElement.lang = language;
    document.documentElement.dir = data.dir;
    updateLanguageSwitcher(data);
    document.querySelectorAll('#navlinks a').forEach((node, index) => { node.textContent = data.nav[index]; });
    setText('.design-label', language === 'ar' ? 'نمط الموقع' : language === 'en' ? 'Site style' : 'Style du site');
    document.querySelectorAll('[data-design]').forEach(button => { const theme = button.dataset.design; button.querySelector('span:last-child').textContent = `${theme.toUpperCase()} · ${data.themes[theme]}`; });
    document.querySelectorAll('.hero').forEach(heroNode => { const title = heroNode.querySelector('.arabic-title'); if (title) title.textContent = data.hero.arabic; });
    document.querySelectorAll('#hero-a, #hero-b, #hero-c').forEach(template => updateHeroTemplate(template, data.hero));
    const activeHero = document.querySelector('#accueil'); if (activeHero) { setText('.kicker', data.hero.kicker, activeHero); setHTML('h1', data.hero.title, activeHero); setText('.arabic-title', data.hero.arabic, activeHero); setHTML('.sub', data.hero.sub, activeHero); const meta = activeHero.querySelector('.eventmeta'); if (meta) meta.innerHTML = `<span>${data.hero.date}</span><span>${data.hero.venue}</span>`; setText('.actions .btn', data.hero.primary, activeHero); setText('.actions .btn.secondary', data.hero.secondary, activeHero); setText('.visualnote', data.hero.note, activeHero); }
    document.querySelectorAll('.fact').forEach((fact, index) => { setText('strong', data.facts[index].strong, fact); setText('small', data.facts[index].small, fact); });
    setText('#vision .kicker', data.vision.kicker); setText('#vision h2', data.vision.title); setText('#vision .lead', data.vision.lead); setText('#vision .split > div:first-child p:nth-of-type(2)', data.vision.text); setText('#vision h3', data.vision.objectivesTitle); setText('#vision .longtext summary', data.vision.summary); setItems('#vision .objectives li', data.vision.objectives); setItems('#vision .longtext p', data.vision.longtext);
    setText('#axes .kicker', data.axes.kicker); setText('#axes h2', data.axes.title); setText('#axes .lead', data.axes.lead); document.querySelectorAll('.axis').forEach((axis, index) => { const item = data.axes.items[index]; setText('.axistitle small', data.axes.label, axis); setText('.axistitle strong', item.title, axis); setItems('.axisbody li', item.points, axis); });
    setText('#dates .kicker', data.dates.kicker); setText('#dates h2', data.dates.title); const milestones = document.querySelectorAll('#dates .milestone'); milestones.forEach((node, index) => { const item = data.dates.items[index]; if (!item) { node.remove(); return; } setText('strong', item.date, node); setText('small', item.month, node); setText('p', item.text, node); });
    setText('#appel .kicker', data.call.kicker); setText('#appel h2', data.call.title); setText('#appel .lead', data.call.lead); setText('#appel .split > div:first-child p:nth-of-type(2)', data.call.text); setText('#appel h3', data.call.publicTitle); setItems('#appel .check li', data.call.public); setText('#appel .actions .btn', data.call.contact); setText('#appel .actions .btn.secondary', data.call.register);
    renderProgramme(data); setText('#comites .kicker', data.committees.kicker); setText('#comites h2', data.committees.title); const committeeDetails = document.querySelectorAll('#comites details'); if (committeeDetails[0]) { setText('summary', data.committees.organizer, committeeDetails[0]); setText('.person strong', data.committees.organizerName, committeeDetails[0]); setText('.person small', data.committees.organizerNote, committeeDetails[0]); } if (committeeDetails[1]) { setText('summary', data.committees.partners, committeeDetails[1]); setItems('.person strong', [data.committees.partnerOne, data.committees.partnerTwo], committeeDetails[1]); setItems('.person small', [data.committees.partnerOneNote, data.committees.partnerTwoNote], committeeDetails[1]); }
    setText('#inscription .kicker', data.registration.kicker); setText('#inscription h2', data.registration.title); setText('#inscription .lead', data.registration.lead); setText('#inscription > .wrap > div:first-child p:nth-of-type(2) strong', data.registration.venue); setText('#inscription > .wrap > div:first-child p:nth-of-type(2)', `${data.registration.venue} | ${data.registration.date}`); setText('#inscription > .wrap > div:first-child p:nth-of-type(3)', data.registration.invitation); setText('#inscription > .wrap > div:first-child .btn', data.registration.contact); setText('#official-registration .kicker', data.registration.officialTitle); setText('#official-registration h3', data.registration.officialHeading); setText('#official-registration p', data.registration.officialText); setText('#official-registration-link', data.registration.officialLink); updateRegistration(data);
    const documents = document.querySelector('#documents'); if (documents) { setText('.kicker', data.documents.kicker, documents); setText('h2', data.documents.title, documents); setText('.lead', data.documents.lead, documents); setText('a:first-child', data.documents.fr, documents); setText('a:last-child', data.documents.ar, documents); } setText('#institutions .kicker', data.institutions.kicker); setText('#institutions h2', data.institutions.title); const people = document.querySelectorAll('#institutions .person'); setItems('.person strong', [data.institutions.one, data.institutions.two, data.institutions.three], document.querySelector('#institutions')); setItems('.person small', [data.institutions.oneSmall, data.institutions.twoSmall, data.institutions.threeSmall], document.querySelector('#institutions')); setText('#institutions .footnote', data.institutions.note); setText('.footer strong', data.footer.brand); setText('.footer .split > div:first-child p', data.footer.text); setText('.footer .split > div:last-child p:nth-of-type(2)', data.footer.source); setText('.footer .split > div:last-child p:last-child a', data.footer.top);
  }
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
  form.querySelector('button[type="submit"]').textContent = 'S’inscrire';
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
    privacy.textContent = 'Les informations collectées (nom, prénom, e-mail, institution, fonction, pays et catégorie) servent uniquement à gérer votre inscription. Elles sont stockées dans un tableur privé. Pour toute demande, contactez atlanticcolloque@gmail.com.';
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
    notice.textContent = 'Contact : atlanticcolloque@gmail.com.';

    let activeNonce = null;
    let timeoutId = null;
    window.addEventListener('message', event => {
      if (event.source !== responseFrame.contentWindow) return;
      const result = event.data;
      if (!result || result.type !== 'registration-result' || result.nonce !== activeNonce) return;
      window.clearTimeout(timeoutId);
      status.hidden = false;
      status.textContent = result.ok ? i18n.t('messages.success') : i18n.t('messages.invalid');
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
        status.textContent = i18n.t('messages.invalid');
        return;
      }

      activeNonce = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
      form.querySelector('[name="nonce"]').value = activeNonce;
      form.method = 'post';
      form.action = endpointUrl;
      form.target = responseFrame.name;
      submitButton.disabled = true;
      status.hidden = false;
      status.textContent = i18n.t('messages.sending');
      form.submit();

      timeoutId = window.setTimeout(() => {
        if (!activeNonce) return;
        activeNonce = null;
        status.hidden = true;
        status.textContent = '';
        submitButton.disabled = false;
      }, 45000);
    });
  } else {
    if (endpointInvalid) {
      notice.textContent = 'Configuration du formulaire invalide : les inscriptions sont suspendues. Contactez l’organisation.';
      form.querySelector('button[type="submit"]').disabled = true;
    } else {
      notice.textContent = 'Mode démonstration : aucune inscription n’est transmise ni enregistrée. Le lien vers le formulaire officiel sera activé par les organisateurs.';
      form.addEventListener('submit', e => { e.preventDefault(); const status = document.querySelector('#formstatus'); status.hidden = false; status.textContent = i18n.t('messages.demo'); });
      form.querySelector('button[type="submit"]').disabled = false;
    }
  }
  addLanguageSwitcher();
  i18n.onChange(applyLanguage);
  i18n.setLanguage(i18n.initialLanguage());
})();
