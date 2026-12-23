import { test, expect } from '../../fixtures';
import { DashboardPage } from '../../../pages/dashboard.page';
import { CSV_NAME, CSV_PATH, INVALID_FILE, RECORD_COUNT } from '../../../test-data/constants';
test('TC-14 Clearing all areas disables Continue and selecting all enables it', async ({
  onboarding,
}) => {
  const count = await onboarding.areaCheckboxes.count();

  await expect(onboarding.areaCheckboxes.first()).toBeAttached();

  await onboarding.clearButton.click();

  await expect(onboarding.selectedAreas).toHaveCount(0);

  await expect(onboarding.continueButton).toBeDisabled();

  await onboarding.selectAllButton.click();

  await expect(onboarding.selectedAreas).toHaveCount(count);

  await expect(onboarding.continueButton).toBeEnabled();
});

test('TC-15 Dropping 1,224 valid CSV records enables the truck step', async ({ onboarding }) => {
  await onboarding.openImport();

  await onboarding.validateCSV(CSV_PATH, CSV_NAME, RECORD_COUNT);

  await expect(onboarding.continueToTrucksButton).toBeEnabled();
});

test('TC-16 Removing a validated CSV restores the drop zone', async ({ onboarding }) => {
  await onboarding.openImport();

  await onboarding.validateCSV(CSV_PATH, CSV_NAME, RECORD_COUNT);

  await onboarding.removeButton.click();

  await expect(onboarding.selectedFilePanel).toBeHidden();

  await expect(onboarding.dropZone).toBeVisible();
});

test('TC-17 A text file shows a CSV error and leaves no preview', async ({ onboarding }) => {
  await onboarding.openImport();

  await onboarding.uploadCSV(INVALID_FILE);

  await expect(onboarding.validationMessage).toContainText('Please select a CSV file.');

  await expect(onboarding.selectedFilePanel).toBeHidden();

  await expect(onboarding.dropZone).toBeVisible();
});

test('TC-18 Finishing onboarding with a CSV and truck opens the dashboard', async ({
  page,
  onboarding,
}) => {
  test.setTimeout(240000);

  await onboarding.openImport();

  await onboarding.validateCSV(CSV_PATH, CSV_NAME, RECORD_COUNT);

  await onboarding.continueToTrucksButton.click();

  await expect(onboarding.trucksHeading).toBeVisible();

  const truckName = `QA Truck ${Date.now()}`;

  await onboarding.addTruck(truckName, '5000', '50', '06:00', '14:00');

  await expect(onboarding.finishButton).toBeEnabled();

  await onboarding.finishButton.click();

  await expect(page).toHaveURL(/\/dashboard\/?(?:[?#].*)?$/, { timeout: 120000 });

  await expect(new DashboardPage(page).heading).toBeVisible();
});
