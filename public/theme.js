// Blocking, same-origin head script: restore the preference before CSS paints.
// No inline script or unsafe-inline CSP exception is required.
(() => {
  try {
    const saved = JSON.parse(localStorage.getItem('quiet.theme'));
    if (saved === 'light' || saved === 'dark') {
      document.querySelector('meta[name="color-scheme"]').content = saved;
    }
  } catch {
    // Blocked/corrupt storage must not prevent system-aware colors or playback.
  }
})();
