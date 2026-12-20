// Mock-up only: lets a reader flip light and dark without changing the system setting.
document.querySelectorAll('[data-set-theme]').forEach((b) => b.addEventListener('click', () => {
  const t = b.getAttribute('data-set-theme');
  if (t === 'system') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
}));
