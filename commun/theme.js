(() => {
  const key = 'pedagogie-theme';
  const root = document.documentElement;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  let theme;

  try {
    theme = localStorage.getItem(key);
  } catch {
    // Le stockage peut être indisponible pour une page ouverte comme fichier.
  }

  function applyTheme() {
    const dark = theme === 'sombre' || (theme !== 'clair' && systemTheme.matches);
    root.dataset.theme = dark ? 'sombre' : 'clair';
    document.querySelector('#basculer-theme')?.setAttribute('aria-pressed', String(dark));
  }

  applyTheme();
  systemTheme.addEventListener('change', applyTheme);
  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.bandeau, header') ?? document.querySelector('h1');
    let actions = header?.querySelector('.actions');
    if (header?.matches('header, .bandeau')) {
      header.classList.add('entete-commandes');
      if (!actions) {
        actions = document.createElement('div');
        actions.className = 'actions';
        (header.querySelector(':scope > div') ?? header).append(actions);
      }
      actions.classList.add('actions-entete');
      if (root.hasAttribute('data-menu-chapitres')) {
        const indexLink = [...actions.querySelectorAll('a[href]')].find(link =>
          /^(?:\.\.\/(?:index\.html)?|\.\.\/\.\.\/CoursLycee-public\/(?:seconde|premiere|terminale)\/index\.html)$/.test(link.getAttribute('href'))
        ) ?? document.createElement('a');
        indexLink.href = '../index.html';
        indexLink.removeAttribute('target');
        indexLink.classList.add('lien-tous-chapitres');
        indexLink.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 5-5 5 5 5m7.25-10-5 5 5 5"/></svg><span>Tous les chapitres</span>';
        actions.prepend(indexLink);
      }
      if (root.dataset.page === 'revision') {
        const returnLink = header.querySelector('a[href]');
        if (returnLink && !actions.contains(returnLink)) actions.prepend(returnLink);
        const newSeries = document.getElementById('nouvelle');
        if (newSeries) actions.append(newSeries);
      }
    }

    let themeButton = document.querySelector('#basculer-theme');
    if (!themeButton) {
      themeButton = document.createElement('button');
      themeButton.type = 'button';
      themeButton.id = 'basculer-theme';
      themeButton.textContent = 'Mode sombre';
      if (!actions) themeButton.className = 'theme-bandeau';
      const container = actions ?? header?.querySelector(':scope > div') ?? header?.parentElement ?? document.body;
      container.append(themeButton);
    }
    if (actions && !actions.contains(themeButton)) actions.append(themeButton);
    applyTheme();
    themeButton.addEventListener('click', () => {
      theme = root.dataset.theme === 'sombre' ? 'clair' : 'sombre';
      applyTheme();
      try {
        localStorage.setItem(key, theme);
      } catch {
        // Le mode choisi reste actif sur la page ouverte.
      }
    });

    if (header) {
      const top = document.getElementById('haut') ?? header;
      if (!top.id) top.id = 'haut';
      let backToTop = document.querySelector('.retour-haut');
      if (!backToTop) {
        backToTop = document.createElement('a');
        backToTop.className = 'retour-haut';
        backToTop.setAttribute('aria-label', 'Retour en haut de page');
        backToTop.textContent = '↑';
        backToTop.hidden = true;
        document.body.append(backToTop);
      }
      backToTop.href = '#' + top.id;
      backToTop.addEventListener('click', event => {
        event.preventDefault();
        if (!top.hasAttribute('tabindex')) top.setAttribute('tabindex', '-1');
        top.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
      new IntersectionObserver(([entry]) => {
        backToTop.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
      }).observe(header);
    }

    const contents = document.querySelector('.sommaire details');
    if (contents) {
      const nav = contents.closest('.sommaire');
      const compact = matchMedia('(max-width: 60rem)');
      const adjustAnchors = () =>
        root.style.setProperty('--hauteur-sommaire', nav.offsetHeight + 'px');

      if (compact.matches) {
        contents.open = false;
      }
      adjustAnchors();
      new ResizeObserver(adjustAnchors).observe(nav);

      contents.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !contents.open) return;
        contents.open = false;
        contents.querySelector('summary').focus();
      });

      contents.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (!compact.matches || !link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        contents.open = false;
        adjustAnchors();
      });
    }
  });
})();
