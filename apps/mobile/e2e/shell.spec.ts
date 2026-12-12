import { expect, test } from '@playwright/test';
import { expectNoIssues, openApp, watchPage } from './helpers';

test('all five tabs render with no runtime errors or remote requests', async ({ page }) => {
  const issues = watchPage(page);
  await openApp(page);

  const tabs = [
    { tab: 'Find', heading: 'Find a device' },
    { tab: 'Library', heading: 'Library' },
    { tab: 'Saved', heading: 'Saved' },
    { tab: 'Tools', heading: 'Tools' },
    { tab: 'More', heading: 'More' },
  ];

  for (const item of tabs) {
    await page.getByRole('tab', { name: item.tab }).click();
    await expect(page.getByRole('heading', { name: item.heading })).toBeVisible();
  }

  await expect(page.getByRole('tab')).toHaveCount(5);
  expectNoIssues(issues);
});

test('Amharic switch translates navigation and survives a reload', async ({ page }) => {
  const issues = watchPage(page);
  await page.goto('/');
  await expect(page.getByRole('tab', { name: 'Find' })).toBeVisible();

  await page.getByRole('tab', { name: 'More' }).click();
  await page.getByRole('button', { name: 'አማርኛ' }).click();

  await expect(page.getByRole('tab', { name: 'ፈልግ' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'ተጨማሪ' })).toBeVisible();

  await page.getByRole('tab', { name: 'ፈልግ' }).click();
  await expect(page.getByRole('heading', { name: 'መሣሪያ ይፈልጉ' })).toBeVisible();
  await expect(page.getByLabel('መሣሪያዎችን ይፈልጉ')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('tab', { name: 'ፈልግ' })).toBeVisible();
  expectNoIssues(issues);
});
