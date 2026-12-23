import type { Page } from '@playwright/test';
export class RoutePlanningPage {
  readonly page;
  readonly heading;
  readonly dateButton;
  readonly routeDetails;
  readonly summaryLabels;
  readonly calendar;
  readonly today;
  readonly unavailableDates;
  readonly selectedDate;
  readonly areasButton;
  readonly trucksButton;
  readonly areasDialog;
  readonly areaOptions;
  readonly areaNames;
  readonly areaSearch;
  readonly noAreas;
  readonly areaCount;
  readonly mapHeading;
  readonly cancelAreasButton;
  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Route Planning', exact: true });
    this.dateButton = page.locator('.date-button');
    this.routeDetails = page.getByRole('heading', { name: 'Route Details' });
    this.summaryLabels = [
      'ACTIVE ROUTES',
      'VEHICLES DEPLOYED',
      'TOTAL DISTANCE',
      'COLLECTION WINDOW',
    ].map((text) => page.getByText(text, { exact: true }));
    this.calendar = page.locator('.calendar-popup');
    this.today = this.calendar.locator('.calendar-day.today');
    this.unavailableDates = this.calendar.locator('.calendar-day:not(.available):not(.today)');
    this.selectedDate = this.calendar.locator('.calendar-day.selected');
    this.areasButton = page.getByRole('button', { name: /View Areas/i });
    this.trucksButton = page.getByRole('button', { name: /View Trucks/i });
    this.areasDialog = page.getByRole('dialog', { name: 'Choose Talamban Collection Areas' });
    this.areaOptions = this.areasDialog.locator('.view-area-option');
    this.areaNames = this.areasDialog.locator('.view-area-name');
    this.areaSearch = this.areasDialog.getByRole('textbox', { name: 'Search collection areas' });
    this.noAreas = this.areasDialog.getByText('No matching collection areas found.', {
      exact: true,
    });
    this.areaCount = this.areasDialog.locator('.view-areas-count');
    this.mapHeading = this.areasDialog.getByRole('heading', { name: 'Collection Area Map' });
    this.cancelAreasButton = this.areasDialog.locator('.view-areas-cancel');
  }

  async goto() {
    await this.page.goto('/route-planning', { waitUntil: 'domcontentloaded' });
  }

  async openCalendar() {
    const pending = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'GET' &&
        /\/routes\/history\/dates\/?$/i.test(new URL(response.url()).pathname),
    );
    await this.dateButton.click();
    const response = await pending;
    if (!response.ok()) throw Error('Request failed with HTTP ' + response.status());
    return response;
  }
  async chooseToday() {
    await this.today.click();
  }
  async openAreas() {
    await this.areasButton.click();
  }
  async searchAreas(value: string) {
    await this.areaSearch.fill(value);
  }
  async cancelAreas() {
    await this.cancelAreasButton.click();
  }
}
