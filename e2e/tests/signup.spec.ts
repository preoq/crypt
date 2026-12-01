import { expect, test } from '@playwright/test';

test('sign up, land on /, see who you are signed in as', async ({ page }) => {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;

  // Unauthenticated visitors are sent to /login.
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);

  await page.getByRole('button', { name: 'Create an account' }).click();
  await page.getByLabel('Name').fill('E2E Reader');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('correct-horse-battery');
  await page.getByRole('button', { name: 'Sign up', exact: true }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByText('Signed in as E2E Reader')).toBeVisible();

  // The session survives a reload, then signing out returns to /login.
  await page.reload();
  await expect(page.getByText('Signed in as E2E Reader')).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login$/);
});
