import { test, expect } from '../../fixtures';
import { requireWrites } from '../../fixtures';
import { randomUUID } from 'node:crypto';
import type { TruckManagementPage } from '../../../pages/truck-management.page';
function truckData(overrides = {}) {
  return {
    name: `QA Truck ${randomUUID().slice(0, 12)}`,
    capacity: '5000',
    distance: '50',
    start: '06:00',
    end: '14:00',
    status: 'Unavailable',
    ...overrides,
  };
}

async function createTruck(trucks: TruckManagementPage) {
  requireWrites();
  const data = truckData();
  trucks.cleanupName = data.name;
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

test('TC-19 Truck list shows a vehicle name and availability', async ({ trucks }) => {
  await expect(trucks.listHeading).toBeVisible();
  await expect(trucks.truckItems.first()).toBeVisible();
  await expect(trucks.truckNames.first()).toHaveText(/\S/);
  await expect(trucks.truckItems.first()).toContainText(/Available|Unavailable/);
});

test('TC-20 Submitting a blank truck form requires a name', async ({ trucks }) => {
  await expect(trucks.newTruckButton).toBeEnabled();
  await trucks.openAddTruck();
  await expect(trucks.addDialog).toBeVisible();
  await trucks.submitAdd();
  await expect(trucks.warning).toHaveText('Truck name is required.');
  await expect(trucks.addDialog).toBeVisible();
  await trucks.cancelAdd();
  await expect(trucks.management).toBeVisible();
});

test('TC-21 Zero capacity triggers a warning and keeps the form open', async ({ trucks }) => {
  await expect(trucks.newTruckButton).toBeEnabled();
  await trucks.openAddTruck();
  await expect(trucks.addDialog).toBeVisible();
  const data = truckData({ capacity: '0' });
  // If validation unexpectedly permits creation, clean up only this QA truck.
  requireWrites();
  trucks.cleanupName = data.name;
  await trucks.fillTruck(trucks.addDialog, data);
  await trucks.submitAdd();
  await expect(trucks.warning).toContainText('Enter a capacity above 0 and up to 10,000 kg');
  await expect(trucks.addDialog).toBeVisible();
  await trucks.cancelAdd();
  await expect(trucks.management).toBeVisible();
});

test('TC-22 A new unavailable truck appears with 5,000 kg capacity', async ({ trucks }) => {
  const data = await createTruck(trucks);
  await expect(trucks.getTruck(data.name)).toContainText('Unavailable');
  // The fixture removes the temporary truck.
});

test('TC-23 Editing a new truck updates its capacity to 6,000 kg', async ({ trucks }) => {
  const data = await createTruck(trucks);
  await trucks.openEdit(data.name);
  await expect(trucks.editDialog).toBeVisible();
  await trucks.updateCapacity('6000');
  await trucks.submitEdit();
  await expect(trucks.editDialog).toBeHidden();
  await expect(trucks.getTruck(data.name)).toContainText('6,000 kg');
  // The fixture removes the temporary truck.
});
