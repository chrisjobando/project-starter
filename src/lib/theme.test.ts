import { afterEach, expect, it, vi } from 'vitest';
import { applyTheme } from './theme';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('removes both overrides when returning to the system preference', () => {
  const dataset = {};
  const storage = { setItem: vi.fn(), removeItem: vi.fn() };
  vi.stubGlobal('document', { documentElement: { dataset } });
  vi.stubGlobal('localStorage', storage);

  applyTheme('dark');
  expect(dataset).toEqual({ theme: 'dark' });
  expect(storage.setItem).toHaveBeenCalledWith('obando-theme', 'dark');
  applyTheme('system');
  expect(dataset).not.toHaveProperty('theme');
  expect(storage.removeItem).toHaveBeenCalledWith('obando-theme');
});

it('applies a manual theme even if storage is blocked', () => {
  const dataset = {};
  vi.stubGlobal('document', { documentElement: { dataset } });
  vi.stubGlobal('localStorage', {
    setItem() {
      throw new Error('Storage disabled');
    }
  });
  applyTheme('light');
  expect(dataset).toEqual({ theme: 'light' });
});
