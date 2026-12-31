import { expect, test } from '@playwright/test';

test('discover, inspect, complete and restore a lesson', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Ordinary things/ })).toBeVisible();
  await page.getByLabel('What are you curious about?').fill('Why is my fridge hot?');
  await page.getByRole('button', { name: 'Search lessons' }).click();
  await page.getByRole('heading', { name: 'How does a refrigerator work?' }).click();
  await expect(page.getByRole('heading', { name: 'Meet your heat mover' })).toBeVisible();
  await page.getByRole('button', { name: 'Save lesson', exact: true }).click();
  await page.getByLabel('YOUR LEVEL OF DETAIL').selectOption('engineering');
  await page.getByRole('button', { name: 'Next step', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Give the vapor a squeeze' })).toBeVisible();
  await page.getByRole('button', { name: 'Pause simulation', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Play simulation', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Step 8: Connect the whole cycle', exact: true }).click();
  await page.getByRole('button', { name: /The room gains heat/ }).click();
  await page.getByRole('button', { name: /Heat has a harder time leaving the system/ }).click();
  await page.getByRole('button', { name: 'Complete this lesson', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Lesson completed', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Lesson completed', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Unsave lesson', exact: true })).toBeVisible();
  await expect(page.getByLabel('YOUR LEVEL OF DETAIL')).toHaveValue('engineering');
  expect(errors).toEqual([]);
});

test('cross-domain deep links and mobile layouts', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['toilet', 'light-switch']) {
    await page.goto('/#/lesson/' + id);
    await expect(page.getByRole('button', { name: 'Play simulation', exact: true })).toBeVisible();
    await expect(page.locator('.visual-stage .sim-scene').first()).toBeVisible();
    await page.getByRole('button', { name: 'Next step', exact: true }).click();
    await page.getByRole('button', { name: 'Reset simulation', exact: true }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.goto('/#/explore?q=spacecraft');
  await expect(page.getByText('No lesson for that yet.')).toBeVisible();
  await page.getByRole('button', { name: 'Show all lessons' }).click();
  await expect(page.locator('.lesson-card')).toHaveCount(3);
  await page.setViewportSize({ width: 320, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('desktop and mobile preview captures', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/');
  await page.screenshot({ path: 'docs/screenshots/home-desktop.png', fullPage: true });
  for (const id of ['refrigerator', 'toilet', 'light-switch']) {
    await page.goto('/#/lesson/' + id + '?step=1');
    await expect(page.locator('.visual-stage .sim-scene').first()).toBeVisible();
    await page.screenshot({ path: 'docs/screenshots/' + id + '-desktop.png', fullPage: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.screenshot({ path: 'docs/screenshots/home-mobile.png', fullPage: true });
  await page.goto('/#/lesson/refrigerator?step=4');
  await expect(page.locator('.visual-stage .sim-scene').first()).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/refrigerator-mobile.png', fullPage: true });
  await page.getByRole('button', { name: 'Learning preferences' }).click();
  await page.getByLabel('Appearance').selectOption('dark');
  await page.getByRole('button', { name: 'Close preferences', exact: true }).click();
  await page.screenshot({ path: 'docs/screenshots/refrigerator-dark.png', fullPage: true });
});
