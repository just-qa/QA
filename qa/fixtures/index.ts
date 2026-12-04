import { test as base, expect } from '@playwright/test';
import { PortfolioPage } from '../pages/PortfolioPage';

type Fixtures = {
  portfolio: PortfolioPage;
  consoleErrors: string[];
};

/** Custom fixtures: a ready-to-use page object plus console-error collection. */
export const test = base.extend<Fixtures>({
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await use(errors);
  },
  portfolio: async ({ page, consoleErrors: _ }, use) => {
    const portfolio = new PortfolioPage(page);
    await portfolio.goto();
    await use(portfolio);
  },
});

export { expect };
