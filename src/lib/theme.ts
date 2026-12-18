export type Theme = 'system' | 'light' | 'dark';

export function applyTheme(theme: Theme) {
  const { dataset } = document.documentElement;
  if (theme === 'system') delete dataset.theme;
  else dataset.theme = theme;

  try {
    if (theme === 'system') localStorage.removeItem('obando-theme');
    else localStorage.setItem('obando-theme', theme);
  } catch {
    // The live theme still works when persistence is unavailable.
  }
}
