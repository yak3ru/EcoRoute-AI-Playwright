const { test, expect } = require('@playwright/test');
const { loginForTests } = require('../utils/qaSession');
const { RoutePlanningPage } = require('../pages/RoutePlanningPage');

let route;

test.beforeEach(async ({ page }) => {
    await loginForTests(page);
    route = new RoutePlanningPage(page);
    await route.goto();
    await expect(route.heading).toBeVisible();
});

test('RP-01: Display Route Planning dashboard', async () => {
    await expect(route.dateButton).toBeVisible();
    await expect(route.areasButton).toBeVisible();
    await expect(route.trucksButton).toBeVisible();
    for (const label of route.summaryLabels) {
        await expect(label).toBeVisible();
    }
    await expect(route.routeDetails).toBeVisible();
});

test('RP-02: Select today and validate unavailable operation dates', async () => {
    const currentDate = (await route.dateButton.innerText()).trim();
    const response = await route.openCalendar();
    expect(response.ok()).toBeTruthy();
    await expect(route.calendar).toBeVisible();
    await expect(route.today).toBeEnabled();
    await expect(route.selectedDate).toHaveCount(1);
    // The calendar only enables today and dates with historical operations.
    await expect(route.unavailableDates.first()).toBeDisabled();
    await route.chooseToday();
    await expect(route.calendar).toBeHidden();
    await expect(route.dateButton).toHaveText(currentDate);
});

test('RP-03: View predefined Talamban collection areas', async () => {
    await route.openAreas();
    await expect(route.areasDialog).toBeVisible();
    await expect(route.areaOptions.first()).toBeVisible();
    await expect(route.areaCount).toHaveText(/\d+\s*\/\s*\d+\s*selected/i);
    await expect(route.mapHeading).toBeVisible();
    const names = await route.areaNames.allTextContents();
    expect(names.length).toBeGreaterThan(0);
    expect(names.map(n => n.trim())).toContain('USC Talamban Campus');
    await route.cancelAreas();
    await expect(route.areasDialog).toBeHidden();
});

test('RP-04: Search predefined collection areas', async () => {
    await route.openAreas();
    await expect(route.areaOptions.first()).toBeVisible();
    await route.searchAreas('USC Talamban Campus');
    await expect(route.areaNames).toHaveCount(1);
    await expect(route.areaNames.first()).toHaveText('USC Talamban Campus');
    await route.searchAreas('QA Nonexistent Area 987654');
    await expect(route.noAreas).toBeVisible();
    await expect(route.areaOptions).toHaveCount(0);
    await route.cancelAreas();
});
