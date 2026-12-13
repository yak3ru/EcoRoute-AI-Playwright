const { dragAndDropFile } = require('../utils/fileUpload');

class WasteDataPage {
    constructor(page) {
        this.page = page;
        this.heading = page.getByRole('heading', { name: 'Waste Data Analytics' });
        this.dateRange = page.locator('.header-actions .filter-button');
        this.searchBox = page.getByPlaceholder('Search area...', { exact: true });
        this.wasteType = page.locator('.collection-filters select');
        this.rows = page.locator('.collections-table .collection-row');
        this.empty = page.getByText('No matching waste collection records', { exact: true });
        this.exportButton = page.getByRole('button', { name: 'Export CSV' });
        this.importButton = page.getByRole('button', { name: 'Import Data', exact: true });
        this.dialog = page.getByRole('dialog', { name: 'Import historical data' });
        this.dropZone = this.dialog.locator('.import-drop-zone');
        this.fileSummary = this.dialog.locator('.import-file-summary');
        this.previewRows = this.dialog.locator('.import-preview-table tbody tr');
        this.conflicts = this.dialog.locator('.import-conflict-notice');
        this.status = this.dialog.locator('.import-status-message');
        this.confirmButton = this.dialog.locator('.import-confirm-button');
        this.overwriteDialog = page.getByRole('alertdialog');
        this.overwriteButton = this.overwriteDialog.getByRole('button', { name: 'Confirm Overwrite' });
        this.goBack = this.overwriteDialog.getByRole('button', { name: 'Go back' });
        this.cancel = this.dialog.getByRole('button', { name: 'Cancel', exact: true });
        this.toast = page.locator('.toast-success .toast-message');
    }

    async goto() {
        await this.page.goto('/waste-data');
    }

    async cycleDateRange() {
        await this.dateRange.click();
    }

    async selectAllTime() {
        for (let i = 0; i < 3; i++) {
            await this.dateRange.waitFor({ state: 'visible' });
            if ((await this.dateRange.innerText()).trim() === 'All Time') return;
            await this.cycleDateRange();
        }
        await this.dateRange.waitFor({ state: 'visible' });
        if ((await this.dateRange.innerText()).trim() !== 'All Time')
            throw new Error('Could not select All Time.');
    }

    getAreaCells() { return this.rows.locator(':scope > span:nth-child(2)'); }
    getTypeCells() { return this.rows.locator(':scope > span:nth-child(3)'); }

    async filterRequest(action, key, value) {
        const pending = this.page.waitForResponse(response => {
            const u = new URL(response.url());
            return response.request().method() === 'GET' &&
                /\/Waste\/?$/i.test(u.pathname) && u.searchParams.get(key) === value;
        });
        await action();
        return pending;
    }

    async search(area) {
        return this.filterRequest(() => this.searchBox.fill(area), 'searchTerm', area);
    }

    async filterType(type) {
        return this.filterRequest(() => this.wasteType.selectOption(type), 'wasteType', type);
    }

    async openImport() { await this.importButton.click(); }
    async dropCSV(path) { await dragAndDropFile(this.page, this.dropZone, path); }

    async confirmImport(overwrite) {
        // Listen before clicking the button that actually submits the request.
        if (overwrite) {
            await this.confirmButton.click();
            await this.overwriteButton.waitFor({ state: 'visible' });
        }
        const pending = this.page.waitForResponse(response =>
            response.request().method() === 'POST' &&
            /\/Waste\/import-historical\/?$/i.test(new URL(response.url()).pathname)
        );
        await (overwrite ? this.overwriteButton : this.confirmButton).click();
        return pending;
    }

    async exportCSV() {
        const pending = this.page.waitForEvent('download');
        await this.exportButton.click();
        return pending;
    }
}

module.exports = { WasteDataPage };
