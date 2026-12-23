import { LoginPage } from './login.page';
import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export type Account = { fullName: string; username: string; email: string; password: string };
export class AccountPage {
  readonly page;
  readonly information;
  constructor(page: Page) {
    this.page = page;
    this.information = page.locator('.information-grid');
  }

  async register(account: Account) {
    await this.page.goto('/signup', { waitUntil: 'domcontentloaded' });

    await this.page.getByLabel('Full Name', { exact: true }).fill(account.fullName);
    await this.page.getByLabel('Email Address', { exact: true }).fill(account.email);
    await this.page.getByLabel('Username', { exact: true }).fill(account.username);
    await this.page.getByLabel('Password', { exact: true }).fill(account.password);
    await this.page.getByLabel('Confirm Password', { exact: true }).fill(account.password);

    await this.page.locator('.terms-checkbox').click();

    await expect(this.page.locator('input[name="agreeToTerms"]')).toBeChecked();

    await this.page
      .getByRole('button', {
        name: 'Sign Up',
        exact: true,
      })
      .click();

    // Signup may require a separate login before the welcome flow.
    await expect(this.page).toHaveURL(/\/(welcome|login)\/?$/, { timeout: 60000 });
    if (new URL(this.page.url()).pathname.startsWith('/login')) {
      await new LoginPage(this.page).login(account.username, account.password);
    }
    await expect(this.page).toHaveURL(/\/welcome$/, { timeout: 60000 });
  }

  async deleteAccount(account: Account) {
    if (!account.username.startsWith('qaonb')) {
      throw new Error('Refusing to delete a non-QA account.');
    }

    await this.page.goto('/settings/account', { waitUntil: 'domcontentloaded' });

    // Verify the account identity before deleting.
    const information = this.information;

    await expect(information.getByText(account.username, { exact: true })).toBeVisible();

    await expect(information.getByText(account.email, { exact: true })).toBeVisible();

    await this.page.locator('.delete-account-bar').click();

    await this.page.locator('#deletePassword').fill(account.password);

    await this.page.locator('.confirm-delete-button').click();

    await expect(this.page).toHaveURL(/\/login$/, { timeout: 60000 });
  }
}
