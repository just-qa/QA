import { test as base, expect } from '@playwright/test';
import { PortfolioPage } from '../pages/PortfolioPage';

const IGNORED_THIRD_PARTY = /fonts\.(googleapis|gstatic)|ERR_(INTERNET|NAME|CONNECTION)/;

type Fixtures = {
  portfolio: PortfolioPage;
  consoleErrors: string[];
  failedRequests: string[];
};

export const test = base.extend<Fixtures>({
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await use(errors);
  },

  failedRequests: async ({ page }, use) => {
    const failures: string[] = [];
    page.on('response', (res) => {
      if (res.status() >= 400 && !IGNORED_THIRD_PARTY.test(res.url())) {
        failures.push(`${res.status()} ${res.url()}`);
      }
    });
    page.on('requestfailed', (req) => {
      const reason = req.failure()?.errorText ?? 'failed';
      // Ignore intentional aborts caused by fast navigation/teardown and offline font fetches.
      if (!IGNORED_THIRD_PARTY.test(req.url()) && !/ERR_ABORTED/.test(reason)) {
        failures.push(`${reason} ${req.url()}`);
      }
    });
    await use(failures);
  },

  portfolio: async ({ page, consoleErrors, failedRequests }, use) => {
    const portfolio = new PortfolioPage(page);
    await portfolio.goto();
    await use(portfolio);

    const relevantConsole = consoleErrors.filter((e) => !IGNORED_THIRD_PARTY.test(e));
    expect(relevantConsole, `Uncaught console errors:\n${relevantConsole.join('\n')}`).toEqual([]);
    expect(failedRequests, `Broken network responses:\n${failedRequests.join('\n')}`).toEqual([]);
  },
});

export { expect };
