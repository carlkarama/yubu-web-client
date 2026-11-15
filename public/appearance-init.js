// Kept in sync with features/appearance/appearance.ts; runs before the first body paint under CSP.
(() => {
  let preference = 'system';
  try {
    const saved = localStorage.getItem('yubu-appearance-v1');
    if (saved === 'dark' || saved === 'light') preference = saved;
  } catch {
    document.documentElement.dataset.appearanceStorage = 'unavailable';
  }
  const dark =
    preference === 'dark' ||
    (preference === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.appearance = preference;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
})();
