import { test as base, expect, type Page, type BrowserContext } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { DashboardPage } from '../../pages/dashboard.page';
import { RoutePlanningPage } from '../../pages/route-planning.page';
import { TruckManagementPage } from '../../pages/truck-management.page';
import { WasteDataPage } from '../../pages/waste-data.page';
import { OnboardingPage } from '../../pages/onboarding.page';
import { AccountPage } from '../../pages/account.page';
import { randomUUID } from 'node:crypto';
import { CSV_NAME, CSV_PATH, RECORD_COUNT } from '../../test-data/constants';
export { expect };
type Fixtures = {
  login: LoginPage;
  signedIn: Page;
  appPage: Page;
  dashboard: DashboardPage;
  route: RoutePlanningPage;
  trucks: TruckManagementPage;
  waste: WasteDataPage;
  onboarding: OnboardingPage;
  temporary: Page;
  seeded: Page;
  isolatedWaste: WasteDataPage;
};
type WorkerFixtures = { session: Awaited<ReturnType<BrowserContext['storageState']>> };
export const test = base.extend<Fixtures, WorkerFixtures>({
  // Each worker signs in once for app features. Every test gets a fresh context.
  // Auth scenarios use signedIn instead so logging out cannot invalidate this session.
  session: [
    async ({ browser }, use, workerInfo) => {
      const { baseURL, ignoreHTTPSErrors, timezoneId } = workerInfo.project.use;
      const context = await browser.newContext({ baseURL, ignoreHTTPSErrors, timezoneId });
      try {
        const page = await context.newPage();
        await new LoginPage(page).login(
          process.env.TEST_USERNAME || '',
          process.env.TEST_PASSWORD || '',
        );
        await expect(page).toHaveURL(/\/dashboard\/?$/);
        const state = await context.storageState();
        await use(state);
      } finally {
        await context.close();
      }
    },
    { scope: 'worker' },
  ],
  appPage: async ({ page, session }, use) => {
    await page.context().setStorageState(session);
    await use(page);
  },
  login: async ({ page }, use) => use(new LoginPage(page)),
  signedIn: async ({ page, login }, use) => {
    await login.login(process.env.TEST_USERNAME || '', process.env.TEST_PASSWORD || '');
    await expect(page).toHaveURL(/\/dashboard\/?(?:[?#].*)?$/);
    await use(page);
  },
  dashboard: async ({ appPage }, use) => {
    await appPage.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    const dashboard = new DashboardPage(appPage);
    await expect(dashboard.heading).toBeVisible();
    await expect(dashboard.loading).toBeHidden({ timeout: 60000 });
    await expect(dashboard.date).toHaveText(/\S+/, { timeout: 60000 });
    await use(dashboard);
  },
  route: async ({ appPage }, use) => {
    const route = new RoutePlanningPage(appPage);
    await route.goto();
    await expect(route.heading).toBeVisible();
    await use(route);
  },
  waste: async ({ appPage }, use) => use(await openWaste(appPage)),
  isolatedWaste: async ({ seeded }, use) => use(await openWaste(seeded)),
  trucks: async ({ appPage }, use) => {
    const trucks = new TruckManagementPage(appPage);
    await trucks.goto();
    await expect(trucks.heading).toBeVisible();
    await trucks.openTrucks();
    await expect(trucks.management).toBeVisible();
    try {
      await use(trucks);
    } finally {
      await trucks.cleanup();
    }
  },
  temporary: [
    async ({ page }, use) => {
      requireWrites();
      const email = process.env.QA_EMAIL_BASE,
        password = process.env.ONBOARDING_PASSWORD;
      if (!email || !/^[^@\s]+@[^@\s]+$/.test(email) || !password)
        throw Error('Set QA_EMAIL_BASE and ONBOARDING_PASSWORD in .env.test');
      const [local, domain] = email.split('@');
      const username = 'qaonb' + randomUUID().replaceAll('-', '').slice(0, 12);
      const account = {
        fullName: 'Test Account',
        username,
        email: local + '+' + username + '@' + domain,
        password,
      };
      const accounts = new AccountPage(page);
      try {
        await accounts.register(account);
      } catch (error) {
        console.warn('Check registration for ' + username);
        throw error;
      }
      try {
        await use(page);
      } finally {
        // Incomplete onboarding blocks account settings. Finish the draft for cleanup.
        try {
          await finishIfNeeded(page);
          await accounts.deleteAccount(account);
        } catch (error) {
          console.warn('Check temporary account cleanup for ' + username);
          throw error;
        }
      }
    },
    { timeout: 300000 },
  ],
  onboarding: async ({ temporary }, use) => {
    const onboarding = new OnboardingPage(temporary);
    await onboarding.openAreas();
    await use(onboarding);
  },
  seeded: [
    async ({ temporary }, use) => {
      await completeSetup(temporary);
      await use(temporary);
    },
    { timeout: 240000 },
  ],
});
async function openWaste(page: Page) {
  const waste = new WasteDataPage(page);
  await waste.goto();
  await expect(waste.heading).toBeVisible();
  return waste;
}
export function requireWrites() {
  if (process.env.ALLOW_TEST_WRITES !== 'true')
    throw Error('Enable ALLOW_TEST_WRITES only for an approved QA workspace.');
}
async function completeSetup(page: Page) {
  const start = new OnboardingPage(page);
  await start.openAreas();
  await start.openImport();
  await start.validateCSV(CSV_PATH, CSV_NAME, RECORD_COUNT);
  await start.continueToTrucksButton.click();
  await expect(start.trucksHeading).toBeVisible();
  await start.addTruck('QA Truck ' + Date.now(), '5000', '50', '06:00', '14:00');
  await start.finishButton.click();
  await expect(page).toHaveURL(/\/dashboard\/?$/, { timeout: 120000 });
}

export async function finishIfNeeded(page: Page) {
  await page.goto('/settings/account', { waitUntil: 'domcontentloaded' });
  const start = new OnboardingPage(page);
  const details = new AccountPage(page);
  await expect(start.getStartedButton.or(details.information)).toBeVisible({ timeout: 60000 });
  if (await start.getStartedButton.isVisible()) await completeSetup(page);
}
