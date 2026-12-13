const { test, expect } = require('@playwright/test');
const path = require('node:path');
const fs = require('node:fs/promises');
const { loginForTests, requireTestWrites } = require('../utils/qaSession');
const { WasteDataPage } = require('../pages/WasteDataPage');

const CSV_PATH = path.join(__dirname, '../fixtures/Historical Waste Data.csv');
const CSV_NAME = 'Historical Waste Data.csv';
const RECORD_COUNT = 1224;
const AREA = 'USC Talamban Campus';
let waste;

test.beforeEach(async ({ page }) => {
    await loginForTests(page);
    waste = new WasteDataPage(page);
    await waste.goto();
    await expect(waste.heading).toBeVisible();
});

async function showAllRecords() {
    await waste.selectAllTime();
    await expect(waste.dateRange).toHaveText('All Time');
}

async function prepareImport() {
    await waste.openImport();
    await expect(waste.dialog).toBeVisible();
    await waste.dropCSV(CSV_PATH);
    await expect(waste.fileSummary).toContainText(CSV_NAME, { timeout: 60000 });
    await expect(waste.fileSummary).toContainText(`${RECORD_COUNT} valid records ready to import`);
    await expect(waste.previewRows).toHaveCount(RECORD_COUNT);
    // Conflict validation must finish before proceeding.
    await expect(waste.confirmButton).toBeEnabled({ timeout: 60000 });
}

async function submitFixture() {
    requireTestWrites();
    const hasConflicts = await waste.conflicts.isVisible();
    const response = await waste.confirmImport(hasConflicts);
    expect(response.ok(), 'CSV import request failed').toBeTruthy();
    const result = await response.json();
    expect(result.importedCount).toBeGreaterThan(0);
    expect((result.insertedCount ?? 0) + (result.overwrittenCount ?? 0)).toBeGreaterThan(0);
    await expect(waste.dialog).toBeHidden({ timeout: 60000 });
    await expect(waste.heading).toBeVisible();
}

test('WD-01: Display historical waste collection records', async () => {

    await showAllRecords();

    const firstRow = waste.rows.first();

    await expect(firstRow).toBeVisible();

    const cells = firstRow.locator(':scope > span');

    await expect(cells).toHaveCount(5);

    // Validate collection area
    await expect(cells.nth(1)).toHaveText(/\S/);

    // Validate waste type
    await expect(cells.nth(2)).toHaveText(
        /^\s*(Biodegradable|Non-biodegradable|Mixed)\s*$/i
    );

    // Validate collection status
    await expect(cells.nth(4)).toHaveText(
        /^\s*(Completed|Failed)\s*$/i
    );
});

test('WD-02: Search for an existing collection area', async () => {
    await showAllRecords();
    const response = await waste.search(AREA);
    expect(response.ok()).toBeTruthy();
    await expect(waste.rows.first()).toBeVisible();
    await expect.poll(async () => {
        const cells = await waste.getAreaCells().allTextContents();
        return cells.length > 0 && cells.every(text => text.trim().toLowerCase().includes(AREA.toLowerCase()));
    }).toBe(true);
});

test('WD-03: Search for a nonexistent collection area', async () => {
    await showAllRecords();
    const response = await waste.search('QA Nonexistent Area 987654');
    expect(response.ok()).toBeTruthy();
    await expect(waste.empty).toBeVisible();
    await expect(waste.rows).toHaveCount(0);
});

test('WD-04: Filter biodegradable waste records', async () => {
    await showAllRecords();
    const response = await waste.filterType('Biodegradable');
    expect(response.ok()).toBeTruthy();
    await expect(waste.wasteType).toHaveValue('Biodegradable');
    await expect(waste.rows.first()).toBeVisible();
    await expect.poll(async () => {
        const cells = await waste.getTypeCells().allTextContents();
        return cells.length > 0 && cells.every(text => text.trim() === 'Biodegradable');
    }).toBe(true);
});

test('WD-05: Change the historical date range', async () => {
    await showAllRecords();
    await waste.cycleDateRange();
    await expect(waste.dateRange).toHaveText('Last 30 Days');
    await waste.cycleDateRange();
    await expect(waste.dateRange).toHaveText('Last 7 Days');
    await waste.cycleDateRange();
    await expect(waste.dateRange).toHaveText('All Time');
    await expect(waste.rows.first()).toBeVisible();
});

test('WD-06: Drag and drop and validate historical waste CSV', async () => {
    await prepareImport();
    await expect(waste.status).toContainText(/validated/i);
    await waste.cancel.click();
    await expect(waste.dialog).toBeHidden();
});

test('WD-07: Successfully import historical waste CSV', async () => {
    test.setTimeout(180000);
    requireTestWrites();
    await prepareImport();
    await submitFixture();
    await showAllRecords();
    const response = await waste.search(AREA);
    expect(response.ok()).toBeTruthy();
    await expect(waste.getAreaCells().first()).toContainText(AREA);
});

test('WD-08: Detect existing records and cancel overwrite', async () => {
    test.setTimeout(180000);
    await prepareImport();
    // Seed the exact CSV only when necessary; no dependency on WD-07.
    if (!(await waste.conflicts.isVisible())) {
        await submitFixture();
        await prepareImport();
    }
    await expect(waste.conflicts).toContainText(/existing records found/i);
    await expect(waste.confirmButton).toHaveText('Continue to overwrite');
    await waste.confirmButton.click();
    await expect(waste.overwriteDialog).toBeVisible();
    await expect(waste.overwriteDialog.getByRole('heading')).toHaveText('Overwrite existing records?');
    await waste.goBack.click();
    await expect(waste.overwriteDialog).toBeHidden();
    await expect(waste.dialog).toBeVisible();
    await waste.cancel.click();
    await expect(waste.dialog).toBeHidden();
});

test('WD-09: Export waste data as CSV', async ({}, testInfo) => {
    await showAllRecords();
    await expect(waste.rows.first()).toBeVisible();
    const download = await waste.exportCSV();
    expect(download.suggestedFilename()).toBe('ecoroute-waste-data-all-time.csv');
    const target = testInfo.outputPath(download.suggestedFilename());
    await download.saveAs(target);
    const csv = await fs.readFile(target, 'utf8');
    expect(csv.split(/\r?\n/)[0]).toBe('"Date","Collection Area","Waste Type","Weight (kg)","Status"');
    expect(csv.trim().split(/\r?\n/).length).toBeGreaterThan(1);
    await testInfo.attach('Exported waste CSV', { path: target, contentType: 'text/csv' });
});
