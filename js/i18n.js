(() => {
  const storageKey = 'atlantic2026.language';
  const state = { languages: {}, current: 'fr', listeners: new Set() };
  const valid = value => Object.hasOwn(state.languages, value);
  window.ATLANTIC_I18N = {
    register(language, dictionary) { state.languages[language] = dictionary; },
    onChange(listener) { state.listeners.add(listener); return () => state.listeners.delete(listener); },
    get language() { return state.current; },
    get languages() { return Object.keys(state.languages); },
    get data() { return state.languages[state.current] || state.languages.fr; },
    t(key, fallback = key) {
      return key.split('.').reduce((value, part) => value?.[part], this.data) ?? fallback;
    },
    setLanguage(language, remember = true) {
      if (!valid(language)) return false;
      state.current = language;
      document.documentElement.lang = language;
      document.documentElement.dir = state.languages[language].dir || 'ltr';
      if (remember) {
        try { localStorage.setItem(storageKey, language); } catch { /* restricted browser */ }
      }
      state.listeners.forEach(listener => listener(language, this.data));
      return true;
    },
    initialLanguage() {
      try {
        const saved = localStorage.getItem(storageKey);
        if (valid(saved)) return saved;
      } catch { /* restricted browser */ }
      return 'fr';
    }
  };
})();
