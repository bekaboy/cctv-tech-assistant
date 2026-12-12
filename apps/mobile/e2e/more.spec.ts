import { expect, test } from '@playwright/test';
import { expectNoIssues, openApp, watchPage } from './helpers';

test('guides, wiring plates, and sources open and return', async ({ page }) => {
  const issues = watchPage(page);
  await openApp(page);

  await page.getByRole('tab', { name: 'More' }).click();
  await page.getByRole('button', { name: 'Field guides' }).click();
  await expect(page.getByRole('heading', { name: 'Field guides' })).toBeVisible();
  await expect(page.getByRole('button', { name: /PoE standards and power budget/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Electrical, height and lightning safety/ })).toBeVisible();

  await page.getByRole('button', { name: /PoE standards and power budget/ }).click();
  await expect(page.getByRole('heading', { name: 'PoE standards and power budget' })).toBeVisible();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { name: 'Field guides' })).toBeVisible();

  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('tab', { name: 'Tools' }).click();
  await page.getByRole('button', { name: 'PoE camera run' }).click();
  await expect(page.getByRole('heading', { name: 'PoE camera run' })).toBeVisible();
  await page.getByRole('button', { name: 'Read the wiring guide' }).click();
  await expect(page.getByRole('heading', { name: 'PoE standards and power budget' })).toBeVisible();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { name: 'PoE camera run' })).toBeVisible();
  await page.getByRole('button', { name: 'Back' }).click();

  await page.getByRole('tab', { name: 'More' }).click();
  await page.getByRole('button', { name: 'View sources' }).first().click();
  await expect(page.getByRole('heading', { name: 'Sources' })).toBeVisible();
  await expect(page.getByText('NetBox Device Type Library', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open source page' })).toHaveCount(6);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { name: 'More' })).toBeVisible();

  expectNoIssues(issues);
});
