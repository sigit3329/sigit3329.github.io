(() => {
  const root = document.documentElement;
  let savedTheme;
  try {
    savedTheme = localStorage.getItem('theme') ?? localStorage.getItem('color-theme');
  } catch {
    // Storage may be unavailable in a restricted browser.
  }
  root.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light';

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('themeToggle');
    const frame = document.getElementById('mapFrame');

    function syncTheme() {
      const dark = root.dataset.theme === 'dark';
      if (button) {
        button.textContent = dark ? 'Mode terang' : 'Mode gelap';
        button.setAttribute('aria-pressed', String(dark));
        button.setAttribute('aria-label', dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
      }
      frame?.contentWindow?.postMessage({ type: 'theme', value: root.dataset.theme }, location.origin);
    }

    button?.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', root.dataset.theme);
      } catch {
        // The current page can still change theme.
      }
      syncTheme();
    });

    if (frame?.dataset.src) {
      const mapUrl = new URL(frame.dataset.src, location.href);
      mapUrl.searchParams.set('theme', root.dataset.theme);
      frame.addEventListener('load', syncTheme);
      frame.src = mapUrl.href;
    }
    syncTheme();
  });
})();
