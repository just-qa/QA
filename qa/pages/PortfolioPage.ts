import { expect, type Locator, type Page } from '@playwright/test';

/** Page Object Model for the portfolio single-page site. */
export class PortfolioPage {
  readonly page: Page;

  // Navigation & Boot
  readonly preloader: Locator;
  readonly nav: Locator;
  readonly logo: Locator;
  readonly navToggle: Locator;
  readonly navLinks: Locator;

  // Hero
  readonly heroHeading: Locator;
  readonly viewShowcaseBtn: Locator;
  readonly resumeBtn: Locator;
  readonly coverLetterBtn: Locator;
  readonly contactBtn: Locator;

  // Showcase
  readonly sampleScriptToggle: Locator;
  readonly sampleScriptPanel: Locator;
  readonly testCaseTab: Locator;
  readonly bugReportTab: Locator;
  readonly testCasePanel: Locator;
  readonly bugReportPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.preloader = page.locator('#preloader');
    this.nav = page.locator('#nav');
    this.logo = page.locator('#brandLogo');
    this.navToggle = page.locator('#navToggle');
    this.navLinks = page.locator('#navLinks');

    this.heroHeading = page.getByRole('heading', { level: 1 });
    this.viewShowcaseBtn = page.locator('.hero-actions').getByRole('link', { name: 'View QA Showcase' });
    this.resumeBtn = page.locator('#resumeBtn');
    this.coverLetterBtn = page.locator('#coverLetterBtn');
    this.contactBtn = page.locator('.hero-actions').getByRole('link', { name: 'Contact Me' });

    this.sampleScriptToggle = page.locator('[data-toggle="code1"]');
    this.sampleScriptPanel = page.locator('#code1');
    this.testCaseTab = page.getByRole('tab', { name: 'Sample Test Case Matrix' });
    this.bugReportTab = page.getByRole('tab', { name: 'Sample Bug Report' });
    this.testCasePanel = page.locator('#panel-a');
    this.bugReportPanel = page.locator('#panel-b');
  }

  async goto() {
    await this.page.goto('/');
    await expect(this.preloader).toBeHidden({ timeout: 5000 });
    await expect(this.heroHeading).toBeVisible();
  }

  section(id: string): Locator {
    return this.page.locator(`#${id}`);
  }

  async isMobileLayout(): Promise<boolean> {
    return this.navToggle.isVisible();
  }

  /** Clicks a primary nav link, opening the hamburger menu first on mobile. */
  async navigateTo(label: string) {
    if (await this.isMobileLayout()) {
      await this.navToggle.click();
      await expect(this.navToggle).toHaveAttribute('aria-expanded', 'true');
    }
    await this.navLinks.getByRole('link', { name: label, exact: true }).click();
  }

  skillGroup(title: string): Locator {
    return this.page.locator('.skill-group', { has: this.page.getByRole('heading', { name: title }) });
  }

  projectCard(title: string): Locator {
    return this.page.locator('.project', { has: this.page.getByRole('heading', { name: title }) });
  }

  async openBugReport() {
    await this.bugReportTab.click();
    await expect(this.bugReportPanel).toBeVisible();
  }
}
