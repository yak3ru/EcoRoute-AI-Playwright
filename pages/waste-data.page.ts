import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { dragAndDropFile } from '../utils/fileUpload';

export class WasteDataPage {
  readonly page;
  readonly heading;
  readonly dateRange;
  readonly searchBox;
  readonly wasteType;
  readonly rows;
  readonly firstCells;
  readonly overwriteTitle;
  readonly empty;
  readonly exportButton;
  readonly importButton;
  readonly dialog;
  readonly dropZone;
  readonly fileSummary;
  readonly previewRows;
  readonly conflicts;
  readonly status;
  readonly confirmButton;
  readonly overwriteDialog;
  readonly overwriteButton;
  readonly goBack;
  readonly cancel;
  readonly toast;
  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Waste Data Analytics' });
    this.dateRange = page.locator('.header-actions .filter-button');
    this.searchBox = page.getByPlaceholder('Search area...', { exact: true });
    this.wasteType = page.locator('.collection-filters select');
    this.rows = page.locator('.collections-table .collection-row');
    this.firstCells = this.rows.first().locator(':scope > span');
    this.overwriteTitle = page.getByRole('alertdialog').getByRole('heading');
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
    await this.page.goto('/waste-data', { waitUntil: 'domcontentloaded' });
  }

  async cycleDateRange() {
    const previous = (await this.dateRange.innerText()).trim();
    await this.dateRange.click();
    await expect(this.dateRange).not.toHaveText(previous);
  }

  async selectAllTime() {
    await expect(this.dateRange).toHaveText(/^(Last (7|30) Days|All Time)$/);
    for (let i = 0; i < 2; i++) {
      if ((await this.dateRange.innerText()).trim() === 'All Time') return;
      await this.cycleDateRange();
    }
    await expect(this.dateRange).toHaveText('All Time');
  }

  getAreaCells() {
    return this.rows.locator(':scope > span:nth-child(2)');
  }
  getTypeCells() {
    return this.rows.locator(':scope > span:nth-child(3)');
  }

  async filterRequest(action: () => Promise<unknown>, key: string, value: string) {
    const pending = this.page.waitForResponse((response) => {
      const u = new URL(response.url());
      return (
        response.request().method() === 'GET' &&
        /\/Waste\/?$/i.test(u.pathname) &&
        u.searchParams.get(key) === value
      );
    });
    await action();
    const response = await pending;
    if (!response.ok()) throw Error('Request failed with HTTP ' + response.status());
    return response;
  }

  async search(area: string) {
    return this.filterRequest(() => this.searchBox.fill(area), 'searchTerm', area);
  }

  async filterType(type: string) {
    return this.filterRequest(() => this.wasteType.selectOption(type), 'wasteType', type);
  }

  async openImport() {
    await this.importButton.click();
  }
  async dropCSV(path: string) {
    await dragAndDropFile(this.page, this.dropZone, path);
  }

  async confirmImport(overwrite: boolean) {
    // Listen before clicking the button that actually submits the request.
    if (overwrite) {
      await this.confirmButton.click();
      await this.overwriteButton.waitFor({ state: 'visible' });
    }
    const pending = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /\/Waste\/import-historical\/?$/i.test(new URL(response.url()).pathname),
    );
    await (overwrite ? this.overwriteButton : this.confirmButton).click();
    const response = await pending;
    if (!response.ok()) throw Error('Request failed with HTTP ' + response.status());
    return response;
  }

  async exportCSV() {
    const pending = this.page.waitForEvent('download');
    await this.exportButton.click();
    return pending;
  }
}
