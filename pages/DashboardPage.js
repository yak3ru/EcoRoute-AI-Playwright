class DashboardPage {
    constructor(page) {
        this.page = page;
        this.heading = page.getByRole('heading', { name: 'Dashboard', exact: true });
        this.summary = page.locator('.summary-cards');
        this.summaryCards = this.summary.locator('.summary-card');
        this.values = this.summary.locator('.summary-value');
        this.history = page.locator('.history-card');
        this.chart = this.history.locator('#wasteChart');
        this.previous = page.getByRole('button', { name: 'Previous 7 days' });
        this.next = page.getByRole('button', { name: 'Next 7 days' });
        this.insight = page.locator('.insight-card');
        this.insightHeading = this.insight.getByRole('heading', { name: 'EcoRoute AI Insight' });
        this.insightContent = this.insight.locator('.insight-empty-state, .insight-message.desktop-only');
        this.predictionBadge = this.insight.locator('.prediction-badge');
    }

    async changeHistory(direction) {
        const responsePromise = this.page.waitForResponse(response => {
            const u = new URL(response.url());
            return response.request().method() === 'GET' &&
                /\/Waste\/?$/i.test(u.pathname) &&
                u.searchParams.has('startDate') && u.searchParams.has('endDate');
        });
        await (direction === 'previous' ? this.previous : this.next).click();
        return responsePromise;
    }
}

module.exports = { DashboardPage };
