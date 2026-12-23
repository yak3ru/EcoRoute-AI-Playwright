import type { Page } from '@playwright/test';
export class DashboardPage {
  readonly page;
  readonly heading;
  readonly summary;
  readonly summaryCards;
  readonly values;
  readonly date;
  readonly loading;
  readonly history;
  readonly chart;
  readonly previous;
  readonly next;
  readonly insight;
  readonly insightHeading;
  readonly insightContent;
  readonly predictionBadge;
  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Dashboard', exact: true });
    this.summary = page.locator('.summary-cards');
    this.summaryCards = this.summary.locator('.summary-card');
    this.values = this.summary.locator('.summary-value');
    this.date = page.locator('.dashboard-date .desktop-only');
    this.loading = page.getByRole('status', { name: 'Loading dashboard' });
    this.history = page.locator('.history-card');
    this.chart = this.history.locator('#wasteChart');
    this.previous = page.getByRole('button', { name: 'Previous 7 days' });
    this.next = page.getByRole('button', { name: 'Next 7 days' });
    this.insight = page.locator('.insight-card');
    this.insightHeading = this.insight.getByRole('heading', { name: 'EcoRoute AI Insight' });
    this.insightContent = this.insight.locator(
      '.insight-empty-state, .insight-message.desktop-only',
    );
    this.predictionBadge = this.insight.locator('.prediction-badge');
  }

  async changeHistory(direction: 'previous' | 'next', expectedStart: string) {
    const responsePromise = this.page.waitForResponse((response) => {
      const u = new URL(response.url());
      return (
        response.request().method() === 'GET' &&
        /\/Waste\/?$/i.test(u.pathname) &&
        u.searchParams.get('startDate') === expectedStart &&
        u.searchParams.has('endDate')
      );
    });
    await (direction === 'previous' ? this.previous : this.next).click();
    const response = await responsePromise;
    if (!response.ok()) throw Error('Request failed with HTTP ' + response.status());
    return response;
  }
}
