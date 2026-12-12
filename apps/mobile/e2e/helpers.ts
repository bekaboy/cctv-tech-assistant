import { expect, type Page } from '@playwright/test';

export interface PageIssues {
  consoleErrors: string[];
  remoteRequests: string[];
}

/** Collect runtime errors and any request that leaves the local preview. */
export function watchPage(page: Page): PageIssues {
  const consoleErrors: string[] = [];
  const remoteRequests: string[] = [];

  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', error => {
    consoleErrors.push(`pageerror: ${error.message}`);
  });
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && !['127.0.0.1', 'localhost'].includes(url.hostname)) {
      remoteRequests.push(request.url());
    }
  });

  return { consoleErrors, remoteRequests };
}

export function expectNoIssues(issues: PageIssues) {
  expect(issues.consoleErrors).toEqual([]);
  expect(issues.remoteRequests).toEqual([]);
}

export async function openApp(page: Page, query = '?lang=en') {
  await page.goto(`/${query}`);
  await expect(page.getByRole('tab').first()).toBeVisible({ timeout: 15_000 });
}

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - window.innerWidth,
    body: document.body.scrollWidth - window.innerWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(1);
  expect(overflow.body).toBeLessThanOrEqual(1);
}
