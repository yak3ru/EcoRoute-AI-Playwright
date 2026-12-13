const { test, expect } = require('@playwright/test');
const { loginForTests } = require('../utils/qaSession');
const { DashboardPage } = require('../pages/DashboardPage');

let dashboard;

test.beforeEach(async ({ page }) => {
    await loginForTests(page);

    dashboard = new DashboardPage(page);

    await expect(dashboard.heading).toBeVisible();

    await expect(
        page.getByRole('status', {
            name: 'Loading dashboard'
        })
    ).toBeHidden({ timeout: 60000 });

    await expect(
        page.locator('.dashboard-date .desktop-only')
    ).toHaveText(/\S+/, { timeout: 60000 });
});

test('DASH-01: Display dashboard summary cards', async () => {
    await expect(dashboard.summaryCards).toHaveCount(4);
    await expect(dashboard.summary).toContainText(/Waste Today|Previous Waste/);
    await expect(dashboard.summary).toContainText(/Predicted Waste|Previous Prediction/);
    await expect(dashboard.summary).toContainText(/Routes Today|Route Today|Previous Routes/);
    await expect(dashboard.summary).toContainText(/Vehicles Active|Previous Vehicles/);
    await expect(dashboard.values).toHaveCount(4);
    for (const value of await dashboard.values.all()) {
        await expect(value).toHaveText(/\S/);
    }
});

test('DASH-02: Navigate through waste collection history', async ({ page }) => {
    await expect(dashboard.chart).toBeVisible();

    const dateText = await page.locator(
        '.dashboard-date .desktop-only'
    ).innerText();

    const today = new Date(`${dateText.trim()} UTC`);

    function getDate(offset) {
        const date = new Date(today);
        date.setUTCDate(date.getUTCDate() + offset);
        return date.toISOString().slice(0, 10);
    }

    async function changeHistory(buttonName, expectedStart) {
        const responsePromise = page.waitForResponse(response => {
            const url = new URL(response.url());

            return /\/Waste$/i.test(url.pathname)
                && response.request().method() === 'GET'
                && url.searchParams.get('startDate') === expectedStart;
        });

        await page.getByRole('button', {
            name: buttonName,
            exact: true
        }).click();

        const response = await responsePromise;

        expect(response.ok()).toBeTruthy();
    }

    // Previous seven-day period
    await changeHistory('Previous 7 days', getDate(-13));

    // Return to the original seven-day period
    await changeHistory('Next 7 days', getDate(-6));

    await expect(dashboard.chart).toBeVisible();
});

test('DASH-03: Display AI prediction insight', async () => {
    await expect(dashboard.insightHeading).toBeVisible();
    await expect(dashboard.predictionBadge)
        .toHaveText(/^\s*(Previous\s+)?Prediction\s*$/);
    await expect(dashboard.insightContent).toBeVisible();
    await expect(dashboard.insightContent).toContainText(/\S/);
});
