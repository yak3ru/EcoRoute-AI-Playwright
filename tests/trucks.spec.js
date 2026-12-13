const { test, expect } = require('@playwright/test');
const { loginForTests, requireTestWrites } = require('../utils/qaSession');
const { TruckManagementPage } = require('../pages/TruckManagementPage');

let trucks;
let cleanupName;

function truckData(overrides = {}) {
    return {
        name: `QA Truck ${Date.now()}`,
        capacity: '5000',
        distance: '50',
        start: '06:00',
        end: '14:00',
        status: 'Unavailable',
        ...overrides
    };
}

test.beforeEach(async ({ page }) => {
    cleanupName = undefined;
    await loginForTests(page);
    trucks = new TruckManagementPage(page);
    await trucks.goto();
    await expect(trucks.heading).toBeVisible();
    await trucks.openTrucks();
    await expect(trucks.management).toBeVisible();
});

// Delete only the unique truck created by the current test.
test.afterEach(async () => {
    if (!cleanupName || !trucks) return;
    // Re-open the management dialog if a failed test left a different modal open.
    await trucks.goto();
    await expect(trucks.heading).toBeVisible();
    // Wait for the normal vehicle list request when opening the modal.
    const pending = trucks.page.waitForResponse(response =>
        response.request().method() === 'GET' &&
        /\/Vehicles\/?$/i.test(new URL(response.url()).pathname)
    );
    await trucks.openTrucks();
    const response = await pending;
    expect(response.ok(), 'Could not check truck cleanup').toBeTruthy();
    const records = await response.json();
    if (!records.some(record => record.vehicleName === cleanupName)) return;
    await expect(trucks.getTruck(cleanupName)).toBeVisible();
    await trucks.deleteTruck(cleanupName);
    await expect(trucks.deleteDialog).toBeHidden();
    await expect(trucks.getTruck(cleanupName)).toHaveCount(0);
});

async function createTruck() {
    requireTestWrites();
    const data = truckData();
    cleanupName = data.name;
    await expect(trucks.newTruckButton).toBeEnabled();
    await trucks.openAddTruck();
    await expect(trucks.addDialog).toBeVisible();
    await trucks.fillTruck(trucks.addDialog, data);
    await trucks.submitAdd();
    await expect(trucks.addDialog).toBeHidden();
    await expect(trucks.management).toBeVisible();
    await expect(trucks.getTruck(data.name)).toBeVisible();
    await expect(trucks.getTruck(data.name)).toContainText('5,000 kg');
    return data;
}

test('TRK-01: View registered collection trucks', async () => {
    await expect(trucks.management.getByRole('heading', { name: 'Collection Trucks' })).toBeVisible();
    await expect(trucks.truckItems.first()).toBeVisible();
    await expect(trucks.truckNames.first()).toHaveText(/\S/);
    await expect(trucks.truckItems.first()).toContainText(/Available|Unavailable/);
});

test('TRK-02: Reject missing required truck information', async () => {
    await expect(trucks.newTruckButton).toBeEnabled();
    await trucks.openAddTruck();
    await expect(trucks.addDialog).toBeVisible();
    await trucks.submitAdd();
    await expect(trucks.warning).toHaveText('Truck name is required.');
    await expect(trucks.addDialog).toBeVisible();
    await trucks.cancelAdd();
    await expect(trucks.management).toBeVisible();
});

test('TRK-03: Reject invalid truck capacity', async () => {
    await expect(trucks.newTruckButton).toBeEnabled();
    await trucks.openAddTruck();
    await expect(trucks.addDialog).toBeVisible();
    const data = truckData({ capacity: '0' });
    // If validation unexpectedly permits creation, clean up only this QA truck.
    requireTestWrites();
    cleanupName = data.name;
    await trucks.fillTruck(trucks.addDialog, data);
    await trucks.submitAdd();
    await expect(trucks.warning).toContainText('Enter a capacity above 0 and up to 10,000 kg');
    await expect(trucks.addDialog).toBeVisible();
    await trucks.cancelAdd();
    await expect(trucks.management).toBeVisible();
});

test('TRK-04: Successfully register a collection truck', async () => {
    const data = await createTruck();
    await expect(trucks.getTruck(data.name)).toContainText('Unavailable');
    // The afterEach hook removes the temporary truck.
});

test('TRK-05: Update collection truck information', async () => {
    const data = await createTruck();
    await trucks.openEdit(data.name);
    await expect(trucks.editDialog).toBeVisible();
    await trucks.updateCapacity('6000');
    await trucks.submitEdit();
    await expect(trucks.editDialog).toBeHidden();
    await expect(trucks.getTruck(data.name)).toContainText('6,000 kg');
    // The afterEach hook removes the temporary truck.
});
