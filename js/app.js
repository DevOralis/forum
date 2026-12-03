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
  const urlTheme = new URLSearchParams(location.search).get('theme');
  const previous = savedTheme();
  const initial = !allowSwitch ? defaultTheme : valid(urlTheme) ? urlTheme : valid(previous) ? previous : defaultTheme;
  document.querySelector('#designbar').hidden = !allowSwitch;
  buttons.forEach(button => button.addEventListener('click', () => applyTheme(button.dataset.design, true)));
  applyTheme(initial);
  if (!allowSwitch) document.documentElement.style.scrollPaddingTop = '90px';
  // Original mobile navigation and committee search.
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.links');
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
  const search = document.querySelector('#search');
  const norm = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  search.addEventListener('input', () => {
    const q = norm(search.value.trim()); let count = 0;
    document.querySelectorAll('.person').forEach(person => { person.hidden = !norm(person.textContent).includes(q); if (!person.hidden) count++; });
    if (q) document.querySelectorAll('.committees details').forEach(detail => detail.open = true);
    const status = document.querySelector('#searchstatus'); status.hidden = !q; status.textContent = count + ' membre(s) trouvé(s).';
  });
  // No registration data is stored in GitHub, the browser, or a public CSV.
  const form = document.querySelector('#register');
  const notice = document.querySelector('#registration-notice');
  const official = document.querySelector('#official-registration');
  let officialUrl = null;
  try {
    const url = new URL(config.registrationFormUrl);
    if (url.protocol === 'https:' && ((url.hostname === 'docs.google.com' && /^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[^/]+\/viewform\/?$/.test(url.pathname)) || (url.hostname === 'forms.gle' && url.pathname.length > 1))) officialUrl = url.href;
  } catch { /* no official form configured */ }
  if (officialUrl) {
    form.hidden = true; official.hidden = false;
    document.querySelector('#official-registration-link').href = officialUrl;
    notice.textContent = 'Les inscriptions sont ouvertes via le formulaire officiel des organisateurs.';
  } else {
    form.addEventListener('submit', e => { e.preventDefault(); const status = document.querySelector('#formstatus'); status.hidden = false; status.textContent = 'Formulaire validé en mode démonstration. Aucune inscription ni donnée envoyée ou enregistrée.'; });
    form.querySelector('button[type="submit"]').disabled = false;
  }
})();
