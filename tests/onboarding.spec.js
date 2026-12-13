const { test: base, expect } = require('@playwright/test');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const { LoginPage } = require('../pages/LoginPage');
const { OnboardingPage } = require('../pages/OnboardingPage');
const { AccountPage } = require('../pages/AccountPage');

const CSV_NAME = 'Historical Waste Data.csv';
const CSV_PATH = path.join(__dirname, '../fixtures', CSV_NAME);
const INVALID_FILE = path.join(__dirname, '../fixtures/invalid-file.txt');
const EXPECTED_RECORDS = 1224;


// AUTOMATIC ACCOUNT SETUP AND CLEANUP

const test = base.extend({

    qaAccount: [
        async ({ browser }, use, workerInfo) => {

            if (process.env.ALLOW_TEST_WRITES !== 'true') {
                throw new Error(
                    'Set ALLOW_TEST_WRITES=true for an approved test workspace.'
                );
            }

            const emailBase = process.env.QA_EMAIL_BASE;
            const password = process.env.ONBOARDING_PASSWORD;

            if (!emailBase || !password) {
                throw new Error(
                    'Set QA_EMAIL_BASE and ONBOARDING_PASSWORD in .env.'
                );
            }

            const [local, domain] = emailBase.split('@');

            if (!local || !domain) {
                throw new Error('Invalid QA_EMAIL_BASE.');
            }

            const id = randomUUID()
                .replace(/-/g, '')
                .slice(0, 12);

            const account = {
                fullName: 'Test Account',
                username: `qaonb${id}`,
                email: `${local}+qaonb${id}@${domain}`,
                password
            };

            const baseURL =
                workerInfo.project.use.baseURL ||
                'https://ecorouteai.com/';

            // REGISTER TEMPORARY ACCOUNT

            const setupContext = await browser.newContext({
                baseURL
            });

            try {
                const setupPage = await setupContext.newPage();
                const accountPage = new AccountPage(setupPage);

                await accountPage.register(account);
                account.storageState = await setupContext.storageState();

                console.log(
                    'QA account registered:',
                    account.username
                );

                console.log(
                    'QA email:',
                    account.email
                );

            } finally {
                await setupContext.close();
            }

            try {

                // Run onboarding tests using the new account.
                await use(account);

            } finally {

                // DELETE TEMPORARY ACCOUNT

                const cleanupContext = await browser.newContext({
                    baseURL
                });

                try {
                    const cleanupPage =
                        await cleanupContext.newPage();

                    const login = new LoginPage(cleanupPage);

                    await login.login(
                        account.username,
                        account.password
                    );

                    await expect(cleanupPage).toHaveURL(
                        /\/(dashboard|welcome)\/?(?:[?#].*)?$/,
                        { timeout: 60000 }
                    );

                    const currentPath = new URL(
                        cleanupPage.url()
                    ).pathname.replace(/\/$/, '');

                    if (currentPath === '/dashboard') {

                        const accountPage =
                            new AccountPage(cleanupPage);

                        await accountPage.deleteAccount(account);

                        console.log(
                            'QA account successfully deleted:',
                            account.username
                        );

                    } else {

                        console.warn(
                            'Onboarding incomplete. QA account retained:',
                            account.username
                        );

                    }

                } finally {
                    await cleanupContext.close();
                }
            }
        },

        {
            scope: 'worker',
            timeout: 180000
        }
    ],


    // LOGIN BEFORE EACH ONBOARDING TEST

    storageState: async ({ qaAccount }, use) => {
        await use(qaAccount.storageState);
    },

    onboarding: async ({ page }, use) => {
        await page.goto('/welcome');

        await expect(page).toHaveURL(
            /\/welcome\/?(?:[?#].*)?$/,
            { timeout: 60000 }
        );

        const onboarding = new OnboardingPage(page);

        await onboarding.openAreas();

        await use(onboarding);
    }
});


// RUN TESTS IN DECLARATION ORDER

test.describe.configure({
    mode: 'default',
    retries: 0,
    timeout: 240000
});


// ONB-01: SELECT COLLECTION AREAS

test('ONB-01: Select Talamban collection areas', async ({ onboarding }) => {

    const count = await onboarding.areaCheckboxes.count();

    expect(count).toBeGreaterThan(0);

    await onboarding.clearButton.click();

    await expect(onboarding.selectedAreas).toHaveCount(0);

    await expect(
        onboarding.continueButton
    ).toBeDisabled();

    await onboarding.selectAllButton.click();

    await expect(
        onboarding.selectedAreas
    ).toHaveCount(count);

    await expect(
        onboarding.continueButton
    ).toBeEnabled();
});


// ONB-02: DRAG AND DROP CSV

test('ONB-02: Drag and drop historical waste CSV', async ({ onboarding }) => {

    await onboarding.openImport();

    await onboarding.validateCSV(
        CSV_PATH,
        CSV_NAME,
        EXPECTED_RECORDS
    );

    await expect(
        onboarding.continueToTrucksButton
    ).toBeEnabled();
});


// ONB-03: REMOVE UPLOADED CSV

test('ONB-03: Remove uploaded historical waste CSV', async ({ onboarding }) => {

    await onboarding.openImport();

    await onboarding.validateCSV(
        CSV_PATH,
        CSV_NAME,
        EXPECTED_RECORDS
    );

    await onboarding.removeButton.click();

    await expect(
        onboarding.selectedFilePanel
    ).toBeHidden();

    await expect(
        onboarding.dropZone
    ).toBeVisible();
});


// ONB-04: REJECT INVALID FILE FORMAT

test('ONB-04: Reject unsupported file format', async ({ onboarding }) => {

    await onboarding.openImport();

    await onboarding.uploadCSV(INVALID_FILE);

    await expect(
        onboarding.validationMessage
    ).toContainText('Please select a CSV file.');

    await expect(
        onboarding.selectedFilePanel
    ).toBeHidden();

    await expect(
        onboarding.dropZone
    ).toBeVisible();
});


// ONB-05: COMPLETE ONBOARDING

test('ONB-05: Complete onboarding with waste data and truck', async ({ page, onboarding }) => {

    test.setTimeout(240000);

    await onboarding.openImport();

    await onboarding.validateCSV(
        CSV_PATH,
        CSV_NAME,
        EXPECTED_RECORDS
    );

    await onboarding.continueToTrucksButton.click();

    await expect(
        onboarding.trucksHeading
    ).toBeVisible();

    const truckName = `QA Truck ${Date.now()}`;

    await onboarding.addTruck(
        truckName,
        5000,
        50,
        '06:00',
        '14:00'
    );

    await expect(
        onboarding.finishButton
    ).toBeEnabled();

    await onboarding.finishButton.click();

    await expect(page).toHaveURL(
        /\/dashboard\/?(?:[?#].*)?$/,
        { timeout: 120000 }
    );

    await expect(
        page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        })
    ).toBeVisible();
});