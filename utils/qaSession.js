const { expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

async function loginForTests(page) {
    const login = new LoginPage(page);
    await login.login(process.env.TEST_USERNAME, process.env.TEST_PASSWORD);
    await expect(page).toHaveURL(/\/dashboard\/?(?:[?#].*)?$/);
}

function requireTestWrites() {
    if (process.env.ALLOW_TEST_WRITES !== 'true') {
        throw new Error('Set ALLOW_TEST_WRITES=true only for a dedicated test workspace approved for CSV imports and truck changes.');
    }
}

module.exports = { loginForTests, requireTestWrites };
