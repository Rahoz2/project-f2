import { expect, test } from '@playwright/test';

test('mock login opens the overview dashboard and navigates to customers', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: /open live demo/i }).click();
  await page.getByRole('button', { name: /sign in to demo/i }).click();

  await expect(
    page.getByRole('heading', { name: /growth quality for aurora labs/i }),
  ).toBeVisible();

  await page.getByRole('link', { name: /customers/i }).click();
  await expect(
    page.getByRole('heading', { name: /customer health and lifecycle/i }),
  ).toBeVisible();
});
