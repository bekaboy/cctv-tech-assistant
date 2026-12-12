import { expect, test } from '@playwright/test';
import { expectNoIssues, openApp, watchPage } from './helpers';

test('calculators reject bad input and return deterministic results', async ({ page }) => {
  const issues = watchPage(page);
  await openApp(page);

  await page.getByRole('tab', { name: 'Tools' }).click();
  await expect(page.getByRole('heading', { name: 'Tools' })).toBeVisible();

  const calculate = page.getByRole('button', { name: 'Calculate' });

  await page.getByLabel('Switch or injector budget (W)').fill('0');
  await calculate.nth(0).click();
  await expect(page.getByText('Enter a number greater than zero.', { exact: true })).toBeVisible();

  await page.getByLabel('Switch or injector budget (W)').fill('130');
  await page.getByLabel('Load per device (W)').fill('7.5');
  await page.getByLabel('Device count').fill('8');
  await calculate.nth(0).click();
  await expect(page.getByText('60 W', { exact: true })).toBeVisible();
  await expect(page.getByText('70 W', { exact: true })).toBeVisible();
  await expect(page.getByText('Within budget', { exact: true })).toBeVisible();

  await page.getByLabel('Bitrate per camera (Mbps)').fill('4');
  await page.getByLabel('Camera count').fill('8');
  await page.getByLabel('Retention (days)').fill('14');
  await page.getByLabel('Recording hours per day').fill('24');
  await calculate.nth(1).click();
  await expect(page.getByText('Estimated storage', { exact: true })).toBeVisible();

  await page.getByLabel('IPv4 address').fill('999.1.1.1');
  await page.getByLabel('Prefix length').fill('24');
  await calculate.nth(2).click();
  await expect(page.getByText('Enter a valid IPv4 address.', { exact: true })).toBeVisible();

  await page.getByLabel('IPv4 address').fill('192.168.1.10');
  await page.getByLabel('Prefix length').fill('24');
  await calculate.nth(2).click();
  await expect(page.getByText('192.168.1.0', { exact: true })).toBeVisible();
  await expect(page.getByText('192.168.1.255', { exact: true })).toBeVisible();
  await expect(page.getByText('192.168.1.1', { exact: true })).toBeVisible();
  await expect(page.getByText('192.168.1.254', { exact: true })).toBeVisible();
  await expect(page.getByText('254', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Reset' }).nth(2).click();
  await expect(page.getByLabel('IPv4 address')).toHaveValue('192.168.1.10');
  await expect(page.getByText('Network', { exact: true })).toHaveCount(0);

  expectNoIssues(issues);
});
