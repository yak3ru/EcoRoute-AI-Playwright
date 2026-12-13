const { expect } = require('@playwright/test');

class AccountPage {
    constructor(page) {
        this.page = page;
    }

    async register(account) {
        await this.page.goto('/signup');

        await this.page.locator('#fullName').fill(account.fullName);
        await this.page.locator('#email').fill(account.email);
        await this.page.locator('#username').fill(account.username);
        await this.page.locator('#password').fill(account.password);
        await this.page.locator('#confirmPassword').fill(account.password);

        await this.page.locator('.terms-checkbox').click();

        await expect(
            this.page.locator('input[name="agreeToTerms"]')
        ).toBeChecked();

        await this.page.getByRole('button', {
            name: 'Sign Up',
            exact: true
        }).click();

        await expect(this.page).toHaveURL(
            /\/welcome$/,
            { timeout: 60000 }
        );
    }

    async deleteAccount(account) {
        if (!account.username.startsWith('qaonb')) {
            throw new Error('Refusing to delete a non-QA account.');
        }

        await this.page.goto('/settings/account');

        // Verify the account identity before deleting.
        const information = this.page.locator('.information-grid');

        await expect(information.getByText(
            account.username,
            { exact: true }
        )).toBeVisible();

        await expect(information.getByText(
            account.email,
            { exact: true }
        )).toBeVisible();

        await this.page.locator('.delete-account-bar').click();

        await this.page.locator('#deletePassword')
            .fill(account.password);

        await this.page.locator('.confirm-delete-button').click();

        await expect(this.page).toHaveURL(
            /\/login$/,
            { timeout: 60000 }
        );
    }
}

module.exports = { AccountPage };