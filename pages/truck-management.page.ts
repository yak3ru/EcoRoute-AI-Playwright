import { expect } from '@playwright/test';
import type { Page, Locator } from '@playwright/test';
import { RoutePlanningPage } from './route-planning.page';

export class TruckManagementPage extends RoutePlanningPage {
  cleanupName?: string;
  async cleanup() {
    const name = this.cleanupName;
    if (!name || !/^QA Truck [a-f0-9-]{12}$/.test(name)) return;
    await this.goto();
    const pending = this.page.waitForResponse(
      (r) => r.request().method() === 'GET' && /\/Vehicles\/?$/i.test(new URL(r.url()).pathname),
    );
    await this.openTrucks();
    const response = await pending;
    if (!response.ok()) throw Error('Cannot confirm truck cleanup');
    const records: { vehicleName: string }[] = await response.json();
    if (!records.some((r) => r.vehicleName === name)) return;
    await this.deleteTruck(name);
    await expect(this.deleteDialog).toBeHidden();
    await expect(this.getTruck(name)).toHaveCount(0);
  }
  readonly management;
  readonly listHeading;
  readonly truckItems;
  readonly truckNames;
  readonly newTruckButton;
  readonly addDialog;
  readonly editDialog;
  readonly deleteDialog;
  readonly warning;
  constructor(page: Page) {
    super(page);
    this.management = page.getByRole('dialog', { name: 'Truck Management' });
    this.listHeading = this.management.getByRole('heading', { name: 'Collection Trucks' });
    this.truckItems = this.management.locator('.truck-item');
    this.truckNames = this.management.locator('.truck-name');
    this.newTruckButton = this.management.getByRole('button', { name: /Add Truck/i });
    this.addDialog = page.getByRole('dialog', { name: 'Add Truck', exact: true });
    this.editDialog = page.getByRole('dialog').filter({
      has: page.getByRole('heading', { name: 'Edit Truck Information' }),
    });
    this.deleteDialog = page.getByRole('dialog', { name: 'Delete Truck?' });
    this.warning = page.locator('.toast-warning .toast-message');
  }

  async openTrucks() {
    await this.trucksButton.click();
  }
  async openAddTruck() {
    await this.newTruckButton.click();
  }

  getTruck(name: string) {
    return this.truckItems.filter({
      has: this.page
        .locator('.truck-name')
        .filter({
          hasText: new RegExp('^\\s*' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$'),
        }),
    });
  }

  async fillTruck(
    dialog: Locator,
    { name, capacity, distance, start, end, status = 'Unavailable' }: Record<string, string>,
  ) {
    await dialog.getByLabel('Truck Name', { exact: true }).fill(name);
    await dialog.getByLabel('Capacity', { exact: true }).fill(capacity);
    await dialog.getByLabel('Maximum Route Distance', { exact: true }).fill(distance);
    await dialog.getByLabel('Collection Start Time', { exact: true }).fill(start);
    await dialog.getByLabel('Collection End Time', { exact: true }).fill(end);
    await dialog.getByLabel('Status', { exact: true }).selectOption(status);
  }

  async submitAdd() {
    await this.addDialog.getByRole('button', { name: 'Add Truck', exact: true }).click();
  }

  async cancelAdd() {
    await this.addDialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  }

  async openEdit(name: string) {
    await this.getTruck(name).getByRole('button', { name: 'Edit', exact: true }).click();
  }

  async updateCapacity(capacity: string) {
    await this.editDialog.getByLabel('Capacity', { exact: true }).fill(capacity);
  }

  async submitEdit() {
    await this.editDialog.getByRole('button', { name: 'Save Changes', exact: true }).click();
  }

  async deleteTruck(name: string) {
    await this.getTruck(name).getByRole('button', { name: 'Delete', exact: true }).click();
    await this.deleteDialog.getByRole('button', { name: 'Delete Truck', exact: true }).click();
  }
}
