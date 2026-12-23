// Apply the saved preference before first paint. CSS handles the system theme.
try {
  const theme = localStorage.getItem('promptpal-theme');
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
} catch {
  // The system preference remains available when storage is disabled.
}
