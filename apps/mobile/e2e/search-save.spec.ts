import { expect, test } from '@playwright/test';
import { expectNoIssues, openApp, watchPage } from './helpers';

test('search, open, save, list, and remove a device', async ({ page }) => {
  const issues = watchPage(page);
  await openApp(page);

  await page.getByLabel('Search devices').fill('hikvision');
  const firstResult = page.getByRole('button', { name: /Hikvision DS-2CD1021G0-I,/ });
  await expect(firstResult).toBeVisible();

  await firstResult.click();
  await expect(page.getByRole('heading', { name: 'Hikvision DS-2CD1021G0-I' })).toBeVisible();

  const save = page.getByRole('button', { name: 'Save device' });
  await expect(save).toBeVisible();
  await save.click();
  await expect(page.getByRole('button', { name: 'Remove from saved' })).toBeVisible();

  await page.getByRole('tab', { name: 'Saved' }).click();
  await expect(page.getByRole('heading', { name: 'Saved' })).toBeVisible();
  await expect(page.getByText('1 device', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Hikvision DS-2CD1021G0-I,/ }).first()).toBeVisible();

  await page.getByRole('button', { name: 'Remove from saved' }).click();
  await expect(page.getByText('Nothing saved yet', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Saved' })).toBeVisible();

  expectNoIssues(issues);
});

test('search failure state is not triggered by ordinary empty results', async ({ page }) => {
  const issues = watchPage(page);
  await openApp(page);

  await page.getByLabel('Search devices').fill('zzzz-no-such-device-zzzz');
  await expect(page.getByText('No matching device', { exact: true })).toBeVisible();
  await expect(page.getByText('Search could not run. Try again.', { exact: true })).toHaveCount(0);

  expectNoIssues(issues);
});
