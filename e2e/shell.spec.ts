import { expect, test } from '@playwright/test';

test('theme override survives reload and System returns to the OS preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const theme = page.getByRole('banner').getByRole('combobox', { name: 'Theme' });
  const root = page.locator('html');
  await expect(theme).toHaveValue('system');
  await expect(root).toHaveCSS('background-color', 'rgb(18, 20, 26)');

  await theme.selectOption('light');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(theme).toHaveValue('light');
  await expect(root).toHaveCSS('background-color', 'rgb(246, 246, 243)');

  await theme.selectOption('system');
  await expect(root).not.toHaveAttribute('data-theme');
  await page.reload();
  await expect(theme).toHaveValue('system');
  await expect(root).toHaveCSS('background-color', 'rgb(18, 20, 26)');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).toHaveCSS('background-color', 'rgb(246, 246, 243)');
});

test('only the background moves with the pointer and reduced motion stops it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const dots = page.locator('.ob-depth > .ob-dots');
  const main = page.getByRole('main');
  await expect(dots).toHaveCSS('--ob-pan-x', '0px');
  await page.evaluate(() => document.fonts.ready);
  const bounds = await main.boundingBox();
  const shift = () =>
    dots.evaluate((el) => new DOMMatrix(getComputedStyle(el, '::before').transform).m41);
  await page.mouse.move(120, 240);
  await expect.poll(shift).toBeGreaterThan(0);
  await page.mouse.move(1100, 240);
  await expect.poll(shift).toBeLessThan(0);
  expect(await main.boundingBox()).toEqual(bounds);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(120, 240);
  await expect
    .poll(() =>
      dots.evaluate((el) => {
        const style = getComputedStyle(el, '::before');
        return [style.transform, style.transitionDuration];
      })
    )
    .toEqual(['none', '0s']);
});
