import { test, expect } from '../../fixtures';
import fs from 'node:fs/promises';
import type { WasteDataPage } from '../../../pages/waste-data.page';
import { CSV_NAME, CSV_PATH, RECORD_COUNT, AREA, MISSING_AREA } from '../../../test-data/constants';
async function showAllRecords(waste: WasteDataPage) {
  await waste.selectAllTime();
  await expect(waste.dateRange).toHaveText('All Time');
}

async function prepareImport(waste: WasteDataPage) {
  await waste.openImport();
  await expect(waste.dialog).toBeVisible();
  await waste.dropCSV(CSV_PATH);
  await expect(waste.fileSummary).toContainText(CSV_NAME, { timeout: 60000 });
  await expect(waste.fileSummary).toContainText(`${RECORD_COUNT} valid records ready to import`);
  await expect(waste.previewRows).toHaveCount(RECORD_COUNT);
  // Conflict validation must finish before proceeding.
  await expect(waste.confirmButton).toBeEnabled({ timeout: 60000 });
}

async function submitFixture(waste: WasteDataPage) {
  const hasConflicts = await waste.conflicts.isVisible();
  const response = await waste.confirmImport(hasConflicts);
  if (!response.ok()) throw Error('Import HTTP ' + response.status());
  const result = await response.json();
  if (!(result.importedCount > 0)) throw Error('No rows imported');
  if (!((result.insertedCount ?? 0) + (result.overwrittenCount ?? 0) > 0))
    throw Error('No rows written');
  await expect(waste.dialog).toBeHidden({ timeout: 60000 });
  await expect(waste.heading).toBeVisible();
}

test('TC-24 All Time history shows area, waste type and collection status', async ({ waste }) => {
  await showAllRecords(waste);

  const firstRow = waste.rows.first();

  await expect(firstRow).toBeVisible();

  const cells = waste.firstCells;

  await expect(cells).toHaveCount(5);

  // Validate collection area
  await expect(cells.nth(1)).toHaveText(/\S/);

  // Validate waste type
  await expect(cells.nth(2)).toHaveText(/^\s*(Biodegradable|Non-biodegradable|Mixed)\s*$/i);

  // Validate collection status
  await expect(cells.nth(4)).toHaveText(/^\s*(Completed|Failed)\s*$/i);
});

test('TC-25 Campus search limits all displayed rows to matching areas', async ({ waste }) => {
  await showAllRecords(waste);
  await waste.search(AREA);

  await expect(waste.rows.first()).toBeVisible();
  await expect
    .poll(async () => {
      const cells = await waste.getAreaCells().allTextContents();
      return (
        cells.length > 0 &&
        cells.every((text) => text.trim().toLowerCase().includes(AREA.toLowerCase()))
      );
    })
    .toBe(true);
});

test('TC-26 An unknown area shows an empty message and zero rows', async ({ waste }) => {
  await showAllRecords(waste);
  await waste.search(MISSING_AREA);

  await expect(waste.empty).toBeVisible();
  await expect(waste.rows).toHaveCount(0);
});

test('TC-27 Biodegradable filter hides all other waste types', async ({ waste }) => {
  await showAllRecords(waste);
  await waste.filterType('Biodegradable');

  await expect(waste.wasteType).toHaveValue('Biodegradable');
  await expect(waste.rows.first()).toBeVisible();
  await expect
    .poll(async () => {
      const cells = await waste.getTypeCells().allTextContents();
      return cells.length > 0 && cells.every((text) => text.trim() === 'Biodegradable');
    })
    .toBe(true);
});

test('TC-28 Date range cycles through 30 days and 7 days back to All Time', async ({ waste }) => {
  await showAllRecords(waste);
  await waste.cycleDateRange();
  await expect(waste.dateRange).toHaveText('Last 30 Days');
  await waste.cycleDateRange();
  await expect(waste.dateRange).toHaveText('Last 7 Days');
  await waste.cycleDateRange();
  await expect(waste.dateRange).toHaveText('All Time');
  await expect(waste.rows.first()).toBeVisible();
});

test('TC-29 Dropping a valid CSV previews 1,224 rows and allows cancellation', async ({
  waste,
}) => {
  await prepareImport(waste);
  await expect(waste.status).toContainText(/validated/i);
  await waste.cancel.click();
  await expect(waste.dialog).toBeHidden();
});

test('TC-30 Importing historical data writes records and returns a campus match', async ({
  isolatedWaste: waste,
}) => {
  test.setTimeout(180000);

  await prepareImport(waste);
  await submitFixture(waste);
  await showAllRecords(waste);
  await waste.search(AREA);

  await expect(waste.getAreaCells().first()).toContainText(AREA);
});

test('TC-31 Duplicate records trigger an overwrite prompt that can be cancelled', async ({
  isolatedWaste: waste,
}) => {
  test.setTimeout(180000);
  await prepareImport(waste);

  await expect(waste.conflicts).toContainText(/existing records found/i);
  await expect(waste.confirmButton).toHaveText('Continue to overwrite');
  await waste.confirmButton.click();
  await expect(waste.overwriteDialog).toBeVisible();
  await expect(waste.overwriteTitle).toHaveText('Overwrite existing records?');
  await waste.goBack.click();
  await expect(waste.overwriteDialog).toBeHidden();
  await expect(waste.dialog).toBeVisible();
  await waste.cancel.click();
  await expect(waste.dialog).toBeHidden();
});

test('TC-32 All Time export downloads a CSV with five headers and data', async ({
  waste,
}, testInfo) => {
  await showAllRecords(waste);
  await expect(waste.rows.first()).toBeVisible();
  const download = await waste.exportCSV();
  await expect.poll(() => download.suggestedFilename()).toBe('ecoroute-waste-data-all-time.csv');
  const target = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(target);
  const readRows = async () => (await fs.readFile(target, 'utf8')).trim().split(/\r?\n/);
  await expect
    .poll(async () => (await readRows())[0])
    .toBe('"Date","Collection Area","Waste Type","Weight (kg)","Status"');
  await expect.poll(async () => (await readRows()).length).toBeGreaterThan(1);
});
