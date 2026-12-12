import { expect, test } from '@playwright/test';
import { expectNoIssues, openApp, watchPage } from './helpers';

test('library filters, paginates, and expands brands', async ({ page }) => {
  const issues = watchPage(page);
  await openApp(page);

  await page.getByRole('tab', { name: 'Library' }).click();
  await expect(page.getByRole('heading', { name: 'Library' })).toBeVisible();
  await expect(page.getByText('30,182', { exact: true })).toBeVisible();
  await expect(page.getByText('4,544', { exact: true })).toBeVisible();
  await expect(page.getByText('1,895', { exact: true })).toBeVisible();
  await expect(page.getByText('324', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: /^Recorders/ }).click();
  await expect(page.getByText('96 results', { exact: true })).toBeVisible();
  await expect(page.getByText('Showing 40 / 96', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Load more' }).click();
  await expect(page.getByText('Showing 80 / 96', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: /^NVR/ }).click();
  await expect(page.getByText('95 results', { exact: true })).toBeVisible();

  const showMore = page.getByRole('button', { name: 'Show more' });
  await showMore.click();
  await expect(page.getByRole('button', { name: 'Show less' })).toBeVisible();

  await page.getByRole('button', { name: /^Network devices/ }).click();
  await expect(page.getByRole('button', { name: /^PoE switch/ })).toBeVisible();

  expectNoIssues(issues);
});
