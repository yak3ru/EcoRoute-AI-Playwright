const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

let login;

test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
});


// AUTH-01: Valid login
test('AUTH-01: Login with valid credentials', async ({ page }) => {

    await login.login(
        process.env.TEST_USERNAME,
        process.env.TEST_PASSWORD
    );

    await expect(page).toHaveURL(/\/dashboard$/);

    await expect(
        page.getByRole('heading', {
            name: 'Dashboard',
            exact: true
        })
    ).toBeVisible();
});


// AUTH-02: Invalid login
test('AUTH-02: Reject invalid credentials', async ({ page }) => {

    await login.login(
        'nonexistent_qa_user',
        'InvalidPassword123!'
    );

    await expect(login.errorMessage).toContainText(
        'Invalid username/email or password.'
    );

    await expect(page).toHaveURL(/\/login$/);
});


// AUTH-03: Empty login fields
test('AUTH-03: Validate empty login fields', async ({ page }) => {

    await login.goto();

    await login.loginButton.click();

    await expect(login.errorMessage).toContainText(
        'Please enter your username or email.'
    );

    await expect(page).toHaveURL(/\/login$/);
});


// AUTH-04: Logout
test('AUTH-04: Logout successfully', async ({ page }) => {

    await login.login(
        process.env.TEST_USERNAME,
        process.env.TEST_PASSWORD
    );

    await expect(page).toHaveURL(/\/dashboard$/);

    await login.logout();

    await expect(page).toHaveURL(/\/login$/);

    await expect(login.loginButton).toBeVisible();
});