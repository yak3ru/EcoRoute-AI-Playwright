const { RoutePlanningPage } = require('./RoutePlanningPage');

class TruckManagementPage extends RoutePlanningPage {
    constructor(page) {
        super(page);
        this.management = page.getByRole('dialog', { name: 'Truck Management' });
        this.truckItems = this.management.locator('.truck-item');
        this.truckNames = this.management.locator('.truck-name');
        this.newTruckButton = this.management.getByRole('button', { name: /Add Truck/i });
        this.addDialog = page.getByRole('dialog', { name: 'Add Truck', exact: true });
        this.editDialog = page.getByRole('dialog').filter({
            has: page.getByRole('heading', { name: 'Edit Truck Information' })
        });
        this.deleteDialog = page.getByRole('dialog', { name: 'Delete Truck?' });
        this.warning = page.locator('.toast-warning .toast-message');
    }

    async openTrucks() { await this.trucksButton.click(); }
    async openAddTruck() { await this.newTruckButton.click(); }

    getTruck(name) {
        return this.truckItems.filter({
            has: this.page.locator('.truck-name').filter({ hasText: new RegExp('^\\s*' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') })
        });
    }

    async fillTruck(dialog, { name, capacity, distance, start, end, status = 'Unavailable' }) {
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

    async openEdit(name) {
        await this.getTruck(name).getByRole('button', { name: 'Edit', exact: true }).click();
    }

    async updateCapacity(capacity) {
        await this.editDialog.getByLabel('Capacity', { exact: true }).fill(capacity);
    }

    async submitEdit() {
        await this.editDialog.getByRole('button', { name: 'Save Changes', exact: true }).click();
    }

    async deleteTruck(name) {
        await this.getTruck(name).getByRole('button', { name: 'Delete', exact: true }).click();
        await this.deleteDialog.getByRole('button', { name: 'Delete Truck', exact: true }).click();
    }
}

module.exports = { TruckManagementPage };
