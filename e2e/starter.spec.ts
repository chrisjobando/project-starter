import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Component playground' })).toBeVisible();
  await page.waitForLoadState('networkidle');
});

test('navigation preserves filters across history, direct links and narrow layouts', async ({
  page
}) => {
  const nav = page.getByRole('navigation', { name: 'Starter navigation' });
  const current = nav.locator('[aria-current="page"]');
  await expect(nav).toHaveCount(1);
  await expect(current).toHaveText('Playground');
  await page.getByLabel('Search').fill('Keyboard');
  await nav.getByRole('link', { name: 'Quick start' }).press('Enter');
  await expect(page).toHaveURL(/#quick-start$/);
  await expect(current).toHaveText('Quick start');
  await expect(page.getByLabel('Search')).toBeHidden();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(nav).toHaveCount(1);
  await expect(current).toHaveText('Quick start');
  await page.goBack();
  await expect(page.getByLabel('Search')).toHaveValue('Keyboard');
  await page.goForward();
  await expect(current).toHaveText('Quick start');
  await page.reload();
  await expect(current).toHaveText('Quick start');
  await nav.getByRole('link', { name: 'Playground' }).click();
  await expect(page.getByLabel('Search')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('keyboard menu, dialog validation, and empty-state recovery', async ({ page }) => {
  const actions = page.getByRole('button', { name: 'Actions' });
  await actions.press('Enter');
  const create = page.getByRole('button', { name: 'New entry' });
  await expect(create).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(actions).toBeFocused();
  await actions.click();
  await create.click();
  const dialog = page.getByRole('dialog', { name: 'New entry' });
  await expect(dialog).toBeVisible();
  await dialog.getByText('Create entry').click();
  await expect(dialog.getByRole('alert')).toHaveText('Enter a name.');
  await dialog.getByLabel('Name').fill('Focus behavior');
  await dialog.getByText('Create entry').click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('button', { name: /Focus behavior/ })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await page.getByLabel('Category').selectOption('Engineering');
  await page.getByLabel('Search').fill('Nothing matches');
  await expect(page.getByText('No matching entries.')).toBeVisible();
  await page.getByText('Clear filters').click();
  await expect(page.getByRole('button', { name: /Focus behavior/ })).toBeVisible();
});

test('selection follows the container without opening a drawer on resize', async ({ page }) => {
  await page.getByRole('button', { name: /Responsive layouts/ }).click();
  const aside = page.getByRole('complementary', { name: 'Selected entry' });
  await expect(aside).toContainText('Responsive layouts');
  await page.setViewportSize({ width: 390, height: 844 });
  const trigger = page.getByRole('button', { name: 'View details' });
  await expect(trigger).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await trigger.press('Enter');
  await expect(page.getByRole('dialog')).toContainText('Responsive layouts');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.setViewportSize({ width: 1150, height: 880 });
  await expect(aside).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 740 });
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('new entry combines native form values, keyboard selection and a live switch', async ({
  page
}) => {
  await page.getByRole('button', { name: 'Actions' }).click();
  await page.getByRole('button', { name: 'New entry' }).click();
  const dialog = page.getByRole('dialog', { name: 'New entry' });
  await dialog.getByLabel('Name').fill('Motion checks');
  const group = dialog.getByRole('group', { name: 'Entry category' });
  await group.getByRole('radio', { name: 'Design' }).press('ArrowRight');
  await expect(group.getByRole('radio', { name: 'Engineering' })).toBeChecked();
  const summary = dialog.getByRole('textbox', { name: 'Summary' });
  await expect(summary).toHaveAccessibleDescription('Optional, up to 320 characters.');
  await summary.fill('No motion\nwhen reduced');
  const favorite = dialog.getByRole('checkbox', { name: 'Mark as favorite' });
  await expect(favorite).not.toBeChecked();
  await favorite.press('Space');
  const payload = await dialog.locator('form').evaluate((form) => {
    if (!(form instanceof HTMLFormElement)) throw new Error('Expected the entry form');
    return Object.fromEntries(new FormData(form));
  });
  expect(payload).toEqual({
    name: 'Motion checks',
    category: 'Engineering',
    summary: 'No motion\nwhen reduced',
    favorite: 'on'
  });
  await dialog.getByRole('button', { name: 'Create entry' }).click();
  await expect(page.getByRole('complementary')).toContainText('No motion when reduced');
  const toggle = page.getByRole('switch', { name: 'Show favorites only' });
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect(page.getByRole('button', { name: /Motion checks/ })).toContainText(
    'Engineering · Favorite'
  );
  await expect(page.getByRole('button', { name: /Responsive layouts/ })).toHaveCount(0);
  await toggle.click();
  await expect(page.getByRole('button', { name: /Responsive layouts/ })).toBeVisible();
  await page.getByRole('button', { name: 'Actions' }).click();
  await page.getByRole('button', { name: 'New entry' }).click();
  await expect(summary).toHaveValue('');
  await expect(favorite).not.toBeChecked();
  await expect(group.getByRole('radio', { name: 'Design' })).toBeChecked();
});

test('demo button uses theme accents and the button and drawer honor reduced motion', async ({
  page
}) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  const button = page.getByRole('button', { name: 'Actions' });
  await expect(button).toHaveCSS('background-color', 'rgb(188, 163, 255)');
  await expect(button).toHaveCSS('transition-duration', /^0s(, 0s)*$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'View details' }).click();
  await expect(page.getByRole('dialog')).toHaveCSS('transition-duration', /^0s(, 0s)*$/);
  await page.keyboard.press('Escape');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(button).toHaveCSS('background-color', 'rgb(198, 173, 247)');
});
