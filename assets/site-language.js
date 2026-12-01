(() => {
  const defaultLanguage = 'en';
  const languages = new Set([defaultLanguage, 'et', 'ru']);
  const storageKey = 'quicksite-language';

  function preferred() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (languages.has(saved)) return saved;
    } catch { /* The browser may disable storage. */ }
    return defaultLanguage;
  }

  const currentUrl = new URL(location.href);
  const requested = currentUrl.searchParams.get('lang');
  const isRussianPath = /^\/ru(?:\/|$)/.test(currentUrl.pathname);
  window.qseLanguage = {
    initial: isRussianPath ? 'ru' : languages.has(requested) ? requested : preferred(),
    path: (route, language) => language === 'ru' ? '/ru' + route : route + '?lang=' + language
  };

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const option = event.target.closest('a[data-language], a[data-lang], button[data-language], button[data-lang]');
    const language = option?.dataset.language ?? option?.dataset.lang;
    if (!languages.has(language)) return;
    try { localStorage.setItem(storageKey, language); } catch { /* The browser may disable storage. */ }
  });

  if (document.currentScript.hasAttribute('data-restore-language') && !isRussianPath && !currentUrl.searchParams.has('lang') && window.qseLanguage.initial !== defaultLanguage) {
    if (window.qseLanguage.initial === 'ru') currentUrl.pathname = '/ru' + currentUrl.pathname;
    else currentUrl.searchParams.set('lang', window.qseLanguage.initial);
    location.replace(currentUrl.href);
  }
})();
