import { test, expect } from '../../fixtures';
test('TC-07 Dashboard shows four populated collection summaries', async ({ dashboard }) => {
  await expect(dashboard.summaryCards).toHaveCount(4);
  await expect(dashboard.summary).toContainText(/Waste Today|Previous Waste/);
  await expect(dashboard.summary).toContainText(/Predicted Waste|Previous Prediction/);
  await expect(dashboard.summary).toContainText(/Routes Today|Route Today|Previous Routes/);
  await expect(dashboard.summary).toContainText(/Vehicles Active|Previous Vehicles/);
  await expect(dashboard.values).toHaveCount(4);
  for (const value of await dashboard.values.all()) {
    await expect(value).toHaveText(/\S/);
  }
});

test('TC-08 History goes back seven days and returns to the current week', async ({
  dashboard,
}) => {
  await expect(dashboard.chart).toBeVisible();

  const dateText = await dashboard.date.innerText();
  const today = new Date(`${dateText.trim()} UTC`);

  function getDate(offset: number) {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + offset);
    return date.toISOString().slice(0, 10);
  }

  await dashboard.changeHistory('previous', getDate(-13));
  await expect(dashboard.next).toBeEnabled();
  await dashboard.changeHistory('next', getDate(-6));
  await expect(dashboard.chart).toBeVisible();
});

test('TC-09 AI insight shows a prediction label and explanatory text', async ({ dashboard }) => {
  await expect(dashboard.insightHeading).toBeVisible();
  await expect(dashboard.predictionBadge).toHaveText(/^\s*(Previous\s+)?Prediction\s*$/);
  await expect(dashboard.insightContent).toBeVisible();
  await expect(dashboard.insightContent).toContainText(/\S/);
});
