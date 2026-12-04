(() => {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    window.__webcraftrInstallPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    window.__webcraftrInstallPrompt = null;
  });
})();
