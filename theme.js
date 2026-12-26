(() => {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem('qr-theme'); } catch {}
  const isDark = () => preference ? preference === 'dark' : system.matches;
  root.classList.toggle('dark', isDark());

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme');
    function render() {
      root.classList.toggle('dark', isDark());
      button.setAttribute('aria-pressed', String(isDark()));
      button.title = isDark() ? 'Use light theme' : 'Use dark theme';
    }
    render();
    button.hidden = false;
    button.addEventListener('click', () => {
      preference = isDark() ? 'light' : 'dark';
      try { localStorage.setItem('qr-theme', preference); } catch {}
      render();
    });
    system.addEventListener('change', render);
  });
})();
