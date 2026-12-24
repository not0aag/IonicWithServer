import { expect, test } from '@playwright/test';

test('shows the login screen', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});

test('opens the shop shell', async ({ page }) => {
  await page.goto('/tabs/shop');
  await expect(page.locator('ion-title')).toContainText('Harbor Market');
});
