import { expect, test } from '@playwright/test';
import { expectNoIssues, openApp, watchPage } from './helpers';

test('web scan is manual entry only and never loads a remote worker', async ({ page }) => {
  const issues = watchPage(page);
  await openApp(page);

  await page.getByRole('button', { name: 'Scan model label' }).click();
  await expect(
    page.getByText(
      'Camera scanning is not available in the web preview. Enter the printed code or model below.',
      { exact: true },
    ),
  ).toBeVisible();

  await page.getByLabel('Code or model').fill('DS-2CD1021G0-I');
  await page.getByRole('button', { name: 'Search this code' }).click();

  await expect(page.getByText('Catalogue matches', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('button', { name: /Hikvision DS-2CD1021G0-I,/ }),
  ).toBeVisible();

  await page.getByRole('button', { name: /Hikvision DS-2CD1021G0-I,/ }).click();
  await expect(page.getByRole('heading', { name: 'Hikvision DS-2CD1021G0-I' })).toBeVisible();

  expectNoIssues(issues);
});

test('web scan shows a clear empty result for text without a model', async ({ page }) => {
  const issues = watchPage(page);
  await openApp(page);

  await page.getByRole('button', { name: 'Scan model label' }).click();
  await page.getByLabel('Code or model').fill('qqqqqqqqqqqqqqqqqq');
  await page.getByRole('button', { name: 'Search this code' }).click();

  await expect(page.getByText('No model in this code', { exact: true })).toBeVisible();
  expectNoIssues(issues);
});
