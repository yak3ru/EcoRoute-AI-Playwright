import { test, expect } from '../../fixtures';
import { DashboardPage } from '../../../pages/dashboard.page';

test('TC-01 Valid credentials open the dashboard', async ({ signedIn }) => {
  await expect(new DashboardPage(signedIn).heading).toBeVisible();
});
test('TC-02 Invalid credentials show an error and keep the user on Login', async ({
  page,
  login,
}) => {
  await login.login('nonexistent_qa_user', 'InvalidPassword123!');
  await expect(login.errorMessage).toContainText('Invalid username/email or password.');
  await expect(page).toHaveURL(/\/login$/);
});
test('TC-03 Empty login requires a username or email', async ({ page, login }) => {
  await login.goto();
  await login.loginButton.click();
  await expect(login.errorMessage).toContainText('Please enter your username or email.');
  await expect(page).toHaveURL(/\/login$/);
});
test('TC-04 Logout clears access to the dashboard', async ({ signedIn, login }) => {
  await login.logout();
  await expect(signedIn).toHaveURL(/\/login$/);
  await expect(login.loginButton).toBeVisible();
  await signedIn.goto('/dashboard');
  await expect(signedIn).toHaveURL(/\/login$/);
});
test('TC-05 Guests opening Route Planning are redirected to Login', async ({ page, login }) => {
  await page.goto('/route-planning');
  await expect(page).toHaveURL(/\/login$/);
  await expect(login.loginButton).toBeVisible();
});
test('TC-06 Mobile users can reveal and mask a password without losing it', async ({
  page,
  login,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await login.goto();
  await login.password.fill('SampleOnly!');
  await expect(login.password).toHaveAttribute('type', 'password');
  await login.passwordToggle.click();
  await expect(login.password).toHaveAttribute('type', 'text');
  await login.passwordToggle.click();
  await expect(login.password).toHaveAttribute('type', 'password');
  await expect(login.password).toHaveValue('SampleOnly!');
  await expect(login.loginButton).toBeVisible();
});
