import { test, expect } from '../../fixtures';
import { AREA, MISSING_AREA } from '../../../test-data/constants';
test('TC-10 Route Planning shows operation controls, metrics and details', async ({ route }) => {
  await expect(route.dateButton).toBeVisible();
  await expect(route.areasButton).toBeVisible();
  await expect(route.trucksButton).toBeVisible();
  for (const label of route.summaryLabels) {
    await expect(label).toBeVisible();
  }
  await expect(route.routeDetails).toBeVisible();
});

test('TC-11 Calendar allows today and disables unavailable dates', async ({ route }) => {
  const currentDate = (await route.dateButton.innerText()).trim();
  await route.openCalendar();

  await expect(route.calendar).toBeVisible();
  await expect(route.today).toBeEnabled();
  await expect(route.selectedDate).toHaveCount(1);
  // The calendar only enables today and dates with historical operations.
  await expect(route.unavailableDates.first()).toBeDisabled();
  await route.chooseToday();
  await expect(route.calendar).toBeHidden();
  await expect(route.dateButton).toHaveText(currentDate);
});

test('TC-12 Area dialog lists USC Talamban Campus with a map and selection count', async ({
  route,
}) => {
  await route.openAreas();
  await expect(route.areasDialog).toBeVisible();
  await expect(route.areaOptions.first()).toBeVisible();
  await expect(route.areaCount).toHaveText(/\d+\s*\/\s*\d+\s*selected/i);
  await expect(route.mapHeading).toBeVisible();
  await expect(route.areaNames).toContainText([AREA]);
  await route.cancelAreas();
  await expect(route.areasDialog).toBeHidden();
});

test('TC-13 Area search shows one campus match or an empty result', async ({ route }) => {
  await route.openAreas();
  await expect(route.areaOptions.first()).toBeVisible();
  await route.searchAreas(AREA);
  await expect(route.areaNames).toHaveCount(1);
  await expect(route.areaNames.first()).toHaveText(AREA);
  await route.searchAreas(MISSING_AREA);
  await expect(route.noAreas).toBeVisible();
  await expect(route.areaOptions).toHaveCount(0);
  await route.cancelAreas();
});
