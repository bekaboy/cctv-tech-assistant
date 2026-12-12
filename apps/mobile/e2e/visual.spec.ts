import { expect, test } from '@playwright/test';
import {
  expectNoHorizontalOverflow,
  expectNoIssues,
  openApp,
  watchPage,
} from './helpers';

const viewports = [
  { name: '360-phone', width: 360, height: 800 },
  { name: '768-tablet', width: 768, height: 1024 },
  { name: '1024-landscape', width: 1024, height: 768 },
  { name: '1440-desktop', width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test(`all tabs fit ${viewport.name} without horizontal overflow`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    const issues = watchPage(page);
    await openApp(page);

    await expectNoHorizontalOverflow(page);
    await page.screenshot({
      path: testInfo.outputPath(`find-${viewport.name}.png`),
      fullPage: true,
    });

    for (const tab of ['Library', 'Saved', 'Tools', 'More']) {
      await page.getByRole('tab', { name: tab }).click();
      await expectNoHorizontalOverflow(page);
    }
    await page.getByRole('tab', { name: 'Find' }).click();
    await expectNoHorizontalOverflow(page);

    expectNoIssues(issues);
  });
}

test.describe('dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test('pure-neutral dark surfaces and readable text', async ({ page }, testInfo) => {
    const issues = watchPage(page);
    await openApp(page);

    const heading = page.getByRole('heading', { name: 'Find a device' });
    await expect(heading).toBeVisible();
    await expect(heading).toHaveCSS('color', 'rgb(245, 245, 245)');

    const background = await heading.evaluate(element => {
      let node: HTMLElement | null = element.parentElement;
      while (node) {
        const value = getComputedStyle(node).backgroundColor;
        if (value !== 'rgba(0, 0, 0, 0)') return value;
        node = node.parentElement;
      }
      return null;
    });
    expect(background).toBe('rgb(10, 10, 10)');

    await page.screenshot({
      path: testInfo.outputPath('find-dark-en.png'),
      fullPage: true,
    });

    await page.getByLabel('Search devices').fill('hikvision');
    await page.getByRole('button', { name: /Hikvision DS-2CD1021G0-I,/ }).click();
    await expect(page.getByRole('heading', { name: 'Hikvision DS-2CD1021G0-I' })).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath('detail-dark-en.png'),
      fullPage: true,
    });

    await page.goto('/?lang=am');
    await expect(page.getByRole('heading', { name: 'መሣሪያ ይፈልጉ' })).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath('find-dark-am.png'),
      fullPage: true,
    });

    expectNoIssues(issues);
  });
});
