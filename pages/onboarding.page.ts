import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { dragAndDropFile } from '../utils/fileUpload';

export class OnboardingPage {
  readonly page;
  readonly getStartedButton;
  readonly areasHeading;
  readonly areaOptions;
  readonly areaCheckboxes;
  readonly selectedAreas;
  readonly selectAllButton;
  readonly clearButton;
  readonly continueButton;
  readonly importHeading;
  readonly dropZone;
  readonly selectedFilePanel;
  readonly validationMessage;
  readonly removeButton;
  readonly continueToTrucksButton;
  readonly trucksHeading;
  readonly truckName;
  readonly capacity;
  readonly distance;
  readonly startTime;
  readonly endTime;
  readonly addTruckButton;
  readonly finishButton;
  readonly truckList;
  constructor(page: Page) {
    this.page = page;
    this.getStartedButton = page.getByRole('button', { name: 'Get Started', exact: true });
    this.areasHeading = page.getByRole('heading', { name: 'Choose Talamban Collection Areas' });
    this.areaOptions = page.locator('.area-option');
    this.areaCheckboxes = page.locator('.area-option input[type="checkbox"]');
    this.selectedAreas = page.locator('.area-option input[type="checkbox"]:checked');
    this.selectAllButton = page.getByRole('button', { name: 'Select All', exact: true });
    this.clearButton = page.getByRole('button', { name: 'Clear', exact: true });
    this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
    this.importHeading = page.getByRole('heading', {
      name: 'Import your historical waste records',
    });
    this.dropZone = page.locator('.drop-zone');
    this.selectedFilePanel = page.locator('.selected-csv-panel');
    this.validationMessage = page.locator('.preview-footer');
    this.removeButton = page.getByRole('button', { name: 'Remove', exact: true });
    this.continueToTrucksButton = page.getByRole('button', { name: /Continue to trucks/i });
    this.trucksHeading = page.getByRole('heading', { name: 'Add your collection trucks' });
    this.truckName = page.getByLabel('Truck Name', { exact: true });
    this.capacity = page.getByLabel('Capacity (kg)');
    this.distance = page.getByLabel('Maximum Route Distance (km)');
    this.startTime = page.getByLabel('Collection Start Time');
    this.endTime = page.getByLabel('Collection End Time');
    this.addTruckButton = page.getByRole('button', { name: 'Add Truck', exact: true });
    this.finishButton = page.getByRole('button', { name: /Finish Import/i });
    this.truckList = page.locator('.truck-list');
  }

  async openAreas() {
    await expect(this.getStartedButton).toBeVisible();
    await this.getStartedButton.click();
    await expect(this.areasHeading).toBeVisible();
    await expect(this.areaOptions.first()).toBeVisible();
  }

  async openImport() {
    await this.selectAllButton.click();
    await expect(this.continueButton).toBeEnabled();
    await this.continueButton.click();
    await expect(this.importHeading).toBeVisible();
    // Handle a restored draft without depending on a previous test.
    await expect(this.dropZone.or(this.selectedFilePanel)).toBeVisible();
    if (await this.selectedFilePanel.isVisible()) {
      await this.removeButton.click();
    }
    await expect(this.dropZone).toBeVisible();
  }

  async uploadCSV(filePath: string) {
    await dragAndDropFile(this.page, this.dropZone, filePath);
  }

  async validateCSV(filePath: string, fileName: string, recordCount: number) {
    await this.uploadCSV(filePath);
    await expect(this.selectedFilePanel).toBeVisible({ timeout: 60000 });
    await expect(this.selectedFilePanel).toContainText(fileName);
    await expect(this.selectedFilePanel).toContainText(`${recordCount} records validated`);
    await expect(this.validationMessage).toContainText(/validated successfully/i);
  }

  async addTruck(name: string, capacity: string, distance: string, start: string, end: string) {
    await this.truckName.fill(name);
    await this.capacity.fill(String(capacity));
    await this.distance.fill(String(distance));
    await this.startTime.fill(start);
    await this.endTime.fill(end);
    await this.addTruckButton.click();
    await expect(this.truckList).toContainText(name);
  }
}
